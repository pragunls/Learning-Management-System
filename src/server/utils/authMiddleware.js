import { supabase } from "../config/supabaseClient.js";

const authMiddleware = async (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: "Access token not provided." });
    }

    try {
        const { data: { user }, error } = await supabase.auth.getUser(token);

        if (error) {
            return res.status(401).json({ error: "Invalid token." });
        }

        const { data: profile, error: profileError } = await supabase
            .from('profile')
            .select('user_role')
            .eq('user_id', user.id)
            .single();

        if (profileError) {
            console.error('Error fetching user profile:', profileError);
            // Don't fail the request, just set default role
            req.user = { ...user, role: 'student' };
        } else {
            req.user = { ...user, role: profile?.user_role || 'student' };
        }
        next();
    } catch (err) {
        console.error('Auth middleware error:', err);
        res.status(500).json({ error: "An unexpected server error occurred." });
    }
};

export default authMiddleware;