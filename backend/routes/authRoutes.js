import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();
const SECRET = process.env.JWT_SECRET || "supersecretkey123";


router.post("/signup", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role)
      return res.json({ success: false, msg: "Missing fields" });

    const exists = await User.findOne({ where: { email } });
    if (exists) return res.json({ success: false, msg: "Email already registered" });

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashed,
      role,
    });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      SECRET,
      { expiresIn: "7d" }
    );

    return res.json({
      success: true,
      msg: "Signup successful",
      token,
      user,
    });
  } catch (err) {
    console.error("Signup error:", err);
    res.json({ success: false, msg: "Signup failed" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user)
      return res.json({ success: false, msg: "User not found" });

    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return res.json({ success: false, msg: "Incorrect password" });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      SECRET,
      { expiresIn: "7d" }
    );

    return res.json({ success: true, token, user });
  } catch (err) {
    console.error("Login error:", err);
    res.json({ success: false, msg: "Login failed" });
  }
});

export default router;
