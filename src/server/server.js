import express from "express";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import errorMiddleware from "./utils/errorMiddleware.js";
import { protect } from "./middleware/authMiddleware.js";

const env = dotenv.config().parsed || {};
const app = express();
app.use(express.json());

// Auth routes are public
app.use("/api/auth", authRoutes);

// --- THIS IS THE FIX ---
// Course and User routes are now protected by the JWT middleware
app.use("/api/courses", protect, courseRoutes);
app.use("/api/users", protect, userRoutes);

app.use(errorMiddleware);

// Start server
const PORT = env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
