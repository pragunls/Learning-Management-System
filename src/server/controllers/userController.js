import { api } from "../api.js";
import { ROLES } from "../middleware/roleMiddleware.js";

export const getUsers = async (req, res) => {
  try {
    const authList = await api.getUsers();
    const users = authList?.users || [];

    const usersWithProfiles = await Promise.all(users.map(async (u) => {
      try {
        const profile = await api.getUserProfile(u.id);

        return { 
          ...u, 
          role: profile?.user_role || ROLES.STUDENT,
          full_name: profile?.full_name || 'Unknown'
        };
      } catch (_) {
        return { 
          ...u, 
          role: ROLES.STUDENT, 
          full_name: 'Unknown'
        };
      }
    }));

    res.json({ users: usersWithProfiles });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const getUserById = async (req, res) => {
    try {
        const { user_id } = req.params;
        const user = await api.getUserById(user_id)
        let role = ROLES.STUDENT;
        try {
          const profile = await api.getUserProfile(user_id);
          role = profile?.user_role || ROLES.STUDENT;
        } catch (_) {}
        res.json({ ...user, role });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const updateUserRole = async (req, res) => {
  try {
    const { user_id } = req.params;
    const { role } = req.body;

    if (!role) {
      return res.status(400).json({ error: "Role is required" });
    }

    await api.updateUserRole(role, user_id);

    res.status(200).json({ user_id, role });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};