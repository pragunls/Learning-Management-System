import express from "express";
import { getUsers, getUserById, updateUserRole } from "../controllers/userController.js";
import { checkRole, ROLES } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get("/", getUsers);
router.get("/:user_id", getUserById);
router.put("/:user_id/role", checkRole([ROLES.SUPERADMIN]), updateUserRole);

export default router;