import express from "express";
import { loginOrRegister, register, logout } from "../controllers/authController.js";

const router = express.Router();

router.post("/login", loginOrRegister);
router.post("/register", register);
router.post("/logout", logout);

export default router;