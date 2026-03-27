import { api } from "../api.js";


export const login = async (req, res) => {
  try {
    const { emailOrUsername, password } = req.body;
    const email = emailOrUsername;

    if (!email || !password)
      return res.status(400).json({ error: "Email and password are required." });

    const userExists = await api.userExists(email);
    if (!userExists)
      return res.status(404).json({ error: "User not found. Please register." });

    let sessionData;
    try {
      sessionData = await api.signInUser(email, password);
      if (!sessionData || !sessionData.session)
        return res.status(401).json({ error: "Invalid credentials or user not confirmed." });
    } catch (e) {
      console.error("Sign-In Failure:", e.message);
      return res.status(401).json({ error: e.message || "Invalid credentials." });
    }

    if (sessionData && sessionData.user) {
      try {
        const profile = await api.getUserProfile(sessionData.user.id);
        sessionData.user.role = profile?.user_role || "student";
      } catch (profileError) {
        console.error(`Error fetching profile for user ${sessionData.user.id}:`, profileError.message);
        sessionData.user.role = "student";
      }
    }
    
    return res.json({
      user: sessionData.user,
      session: sessionData.session,
      message: "Login successful",
    });

  } catch (err) {
    console.error("FATAL Login Error:", err.message);
    res.status(500).json({ error: "An unexpected server error occurred." });
  }
};


export const register = async (req, res) => {
  try {
    const { fullName, emailOrUsername, password } = req.body;
    const email = emailOrUsername;

    if (!fullName || !email || !password)
      return res.status(400).json({ error: "Full name, email, and password are required." });

    const userExists = await api.userExists(email);
    if (userExists)
      return res.status(409).json({ error: "User already exists. Please log in instead." });

    let sessionData;
    try {
      sessionData = await api.createUser(fullName, email, password);
      if (!sessionData || !sessionData.session) {
        return res.status(201).json({
          message: "Account created! Please check your email to log in.",
          requiresConfirmation: true,
        });
      }
    } catch (e) {
      console.error("Sign-Up Failure:", e.message);
      return res.status(400).json({
        error: e.message || "Registration failed due to an authentication policy error.",
      });
    }

    if (sessionData && sessionData.user) {
      try {
        const profile = await api.getUserProfile(sessionData.user.id);
        sessionData.user.role = profile?.user_role || "student";
      } catch (profileError) {
        console.error(`Error fetching profile for user ${sessionData.user.id}:`, profileError.message);
        sessionData.user.role = "student";
      }
    }

    return res.json({
      user: sessionData.user,
      session: sessionData.session,
      message: "Registration successful",
    });

  } catch (err) {
    console.error("FATAL Register Error:", err.message);
    res.status(500).json({ error: "An unexpected server error occurred." });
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
