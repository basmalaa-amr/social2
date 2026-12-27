import express from "express";
import cors from "cors";
import passport from "./config/passport";
import authRoutes from "./modules/auth/auth.routes";
import userRoutes from "./modules/user/user.routes";
import postRoutes from "./modules/post/post.routes";
import reactionRoutes from "./modules/reaction/reaction.routes";
import uploadRoutes from "./modules/upload/upload.routes";
import { notFound, errorHandler } from "./middleware/error.middleware";

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());
app.use(passport.initialize());

app.get("/health", (_req, res) => res.json({ success: true, message: "Social App API is running" }));
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/reactions", reactionRoutes);
app.use("/api/uploads", uploadRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
