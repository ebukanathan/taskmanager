import bcrypt from "bcrypt";
import { prisma } from "../lib/prisma.ts";
import { generateToken, signRefreshToken } from "../services/token.js";

const getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany();
    res.json({ status: "success", users });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch users" });
  }
};

const createUser = async (req, res) => {
  try {
    // Validate that req.body exists
    if (!req.body) {
      return res.status(400).json({ error: "Request body is required" });
    }

    const { name, email, password } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ error: "Name, email, and password are required" });
    }

    //check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });
    if (existingUser) {
      return res.status(400).json({ error: "User already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await prisma.user.create({
      data: { name, email, password: hashedPassword, updatedAt: new Date() },
    });
    res.status(201).json(newUser);
  } catch (error) {
    console.error("Error creating user:", error);
    res.status(500).json({ error: "Failed to create user" });
  }
};

const loginUser = async (req, res) => {
  try {
    // Validate that req.body exists
    if (!req.body) {
      return res.status(400).json({ error: "Request body is required" });
    }

    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });
    if (!user) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const payload = { userId: user.id, email: user.email };

    const accessToken = generateToken(payload);
    const refreshToken = signRefreshToken(payload);

    // Optionally set token in HttpOnly cookie

    res.cookie("refreshToken", refreshToken, {
      maxage: 3600000, // 1 hour,
      expires: new Date(Date.now() + 3600000),
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });
    // return res.redirect("/api/users/profile");
    res.json({ accessToken });
  } catch (error) {
    // console.error("Error logging in user:", error);
    res.status(500).json({ message: error.message });
  }
};

const profileUser = async (req, res) => {
  console.log("id of user:", req.user.userId);
  try {
    const currentUser = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!currentUser) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json({ user: currentUser });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch user profile" });
  }
};

export { getAllUsers, createUser, loginUser, profileUser };
