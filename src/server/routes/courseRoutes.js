import express from "express";
import { getCourses, getCourseById, createCourse, updateCourse, deleteCourse } from "../controllers/courseController.js";
import authMiddleware from "../utils/authMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", getCourses);
router.get("/:id", getCourseById);
router.post("/", createCourse);
router.put("/:id", updateCourse);
router.delete("/:id", deleteCourse);

export default router;