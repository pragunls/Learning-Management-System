import { api } from "../api.js";
import { supabase } from "../config/supabaseClient.js";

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
          // This should be unreachable if Supabase throws error correctly, but kept for safety
          return res.status(401).json({ error: "Invalid credentials or user not confirmed." });
        }
      } catch (e) {
        // CATCH 1: Catches specific sign-in failures (e.g., wrong password)
        console.error("Sign-In Failure:", e.message);
        return res.status(401).json({ error: e.message || "Invalid credentials." });
      }

    } else {
      // Logic for new user (REGISTER)
      try {
        // This is where the sign-up policy errors happen (e.g., weak password)
        sessionData = await api.createUser(email, password);
        
        if (!sessionData || !sessionData.session) {
          // Success: Account created, but requires confirmation
          return res.status(201).json({ 
              message: 'Account created! Please check your email to log in.',
              requiresConfirmation: true
          });
        }
      } catch (e) {
        // CATCH 2: Catches specific sign-up failures (e.g., policy violation, email already exists)
        console.error("Sign-Up Failure:", e.message);
        return res.status(400).json({ error: e.message || "Registration failed due to an authentication policy error." });
      }
    }

    // Success! (Login successful OR Registration successful and logged in)
    return res.json({ 
      user: sessionData.user, 
      session: sessionData.session,
      message: "Authentication successful" 
    });

  } catch (err) {
    // This outermost catch now ONLY handles catastrophic server errors (e.g., database connection down)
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