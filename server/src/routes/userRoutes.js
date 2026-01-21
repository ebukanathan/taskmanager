import express from "express";
import {
  getAllUsers,
  createUser,
  loginUser,
  profileUser,
} from "../controllers/userController.js";
import { authMiddleware } from "../middleware/authmiddleware.js";

const router = express.Router();

router.get("/", getAllUsers);
router.post("/", createUser);
router.post("/login", loginUser);
router.get("/profile", authMiddleware, profileUser);

export default router;
