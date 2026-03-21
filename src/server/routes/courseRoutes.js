import express from "express";
import { getCourses, getCourseById, createCourse, updateCourse, deleteCourse } from "../controllers/courseController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { checkRole, ROLES } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", getCourses);
router.get("/:id", getCourseById);
router.post("/", checkRole([ROLES.TEACHER, ROLES.SUPERADMIN]), createCourse);
router.put("/:id", checkRole([ROLES.TEACHER, ROLES.SUPERADMIN]), updateCourse);
router.delete("/:id", checkRole([ROLES.TEACHER, ROLES.SUPERADMIN]), deleteCourse);

export default router;