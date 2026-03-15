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

        const { data: userData, error: userError } = await supabase
            .from('users')
            .select('role')
            .eq('id', user.id)
            .single();

        if (userError) {
            return res.status(500).json({ error: "Error retrieving user data." });
        }

        req.user = { ...user, role: userData.role };
        next();
    } catch (error) {
        res.status(500).json({ error: "An unexpected server error occurred." });
    }
};

export default authMiddleware;