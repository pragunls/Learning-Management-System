import express from "express";
import { loginOrRegister, logout } from "../controllers/authController.js";

const router = express.Router();

router.post("/login", loginOrRegister);
router.post("/logout", logout);

export default router;