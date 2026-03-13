import { api } from "../api.js";

// Combined "Login-or-Register" Route
export const loginOrRegister = async (req, res) => {
  try {
    const { emailOrUsername, password } = req.body;
    const email = emailOrUsername; 

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const userExists = await api.userExists(email);
    let sessionData;

    if (userExists) {
      // Logic for existing user (SIGN IN)
      try {
        sessionData = await api.signInUser(email, password);
        
        if (!sessionData || !sessionData.session) {
          return res.status(401).json({ error: "Invalid credentials or user not confirmed." });
        }
      } catch (e) {
        console.error("Sign-In Failure:", e.message);
        return res.status(401).json({ error: e.message || "Invalid credentials." });
      }

    } else {
      // Logic for new user (REGISTER)
      try {
        sessionData = await api.createUser(email, password);
        
        if (!sessionData || !sessionData.session) {
          return res.status(201).json({ 
              message: 'Account created! Please check your email to log in.',
              requiresConfirmation: true
          });
        }
      } catch (e) {
        console.error("Sign-Up Failure:", e.message);
        return res.status(400).json({ error: e.message || "Registration failed due to an authentication policy error." });
      }
    }

    // If authentication was successful, fetch the user's role and add it to the user object
    if (sessionData && sessionData.user) {
        try {
            const profile = await api.getUserProfile(sessionData.user.id);
            // Use the consistent property name 'role'
            console.log('User profile:', profile);
            sessionData.user.role = profile?.user_role || 'student';
        } catch (profileError) {
            console.error(`Error fetching profile for user ${sessionData.user.id}:`, profileError.message);
            sessionData.user.role = 'student'; // Default role on error
        }
    }

    // Success! The user object now contains the correct 'role' property.
    return res.json({ 
      user: sessionData.user, 
      session: sessionData.session,
      message: "Authentication successful" 
    });

  } catch (err) {
    console.error("FATAL Server Error:", err.message);
    res.status(500).json({ error: "An unexpected server error occurred." });
  }
};

export const register = async (req, res) => {
  try {
    const { email, password } = req.body;
    const created = await api.createUser(email, password);
    res.status(201).json({ 
        user: created.user,
        session: created.session,
        message: 'Registration successful! Please check your email to confirm.'
    });
  } catch (err) {
    console.error('Error creating user:', err.message);
    res.status(400).json({ error: err.message });
  }
};

export const logout = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]; 

    if (!token) {
      return res.status(400).json({ error: "No token provided." });
    }

    await api.signOutUser(token);
    
    res.status(200).json({ message: "Logout successful." });
  } catch (err) {
    console.error(`Error during logout:`, err.message);
    res.status(500).json({ error: "Failed to sign out." });
  }
};
