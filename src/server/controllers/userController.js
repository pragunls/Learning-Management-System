import { api } from "../api.js";

export const getUsers = async (req, res) => {
    try {
      const users = await api.getUsers();
      res.json(users);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  };

export const getUserById = async (req, res) => {
    try {
        const { user_id } = req.params;
        const user = await api.getUserById(user_id)
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};