import { api } from '../api.js';

export const protect = async (req, res, next) => {
  try {
    // 1. Use verifyToken to get the base user object from the JWT
    const user = await api.verifyToken(req);

    // 2. Fetch the user's profile to get their specific role
    try {
        const profile = await api.getUserProfile(user.id);
        
        // 3. Attach the role to the user object. Default to 'student' if no profile is found.
        //    This ensures req.user.role is always available.
        user.role = profile?.user_role || 'student';

    } catch (profileError) {
        console.error(`Middleware: Error fetching profile for user ${user.id}:`, profileError.message);
        // If the profile fetch fails for any reason, assign the default role and continue.
        // This prevents a user from being locked out if the profile table has an issue.
        user.role = 'student';
    }

    // 4. Attach the complete user object (with the role) to the request
    req.user = user;
    next();
    
  } catch (error) {
    // This catch block handles errors from api.verifyToken (e.g., an invalid or expired token)
    console.error('Authentication Error:', error.message);
    res.status(401).json({ error: 'Not authorized, token failed' });
  }
};

export default protect;