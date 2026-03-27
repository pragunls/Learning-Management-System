import { api } from '../api.js';

export const protect = async (req, res, next) => {
  try {
    const user = await api.verifyToken(req);

    try {
        const profile = await api.getUserProfile(user.id);
        
        user.role = profile?.user_role || 'student';

    } catch (profileError) {
        console.error(`Middleware: Error fetching profile for user ${user.id}:`, profileError.message);
        user.role = 'student';
    }

    req.user = user;
    next();
    
  } catch (error) {
    console.error('Authentication Error:', error.message);
    res.status(401).json({ error: 'Not authorized, token failed' });
  }
};

export default protect;