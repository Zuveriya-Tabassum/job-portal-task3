import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret";

export const signup = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, msg: "All fields required" });
    }

    
    const normalizedRole = ["Applicant","Employer","Admin"].includes(role)
      ? role
      : role?.charAt(0).toUpperCase() + role?.slice(1);

    const exists = await User.findOne({ where: { email } });
    if (exists) return res.status(400).json({ success: false, msg: "Email already registered" });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      username: name,
      email,
      password: hashed,
      role: normalizedRole || "Applicant",
    });

    return res.json({ success: true, msg: "Signup success", user: { id: user.id, name: user.username, email: user.email, role: user.role } });
  } catch (err) {
    console.error("Signup error:", err);
    return res.status(500).json({ success: false, msg: err.message || "Signup failed" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, msg: "Missing fields" });

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ success: false, msg: "User not found" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ success: false, msg: "Wrong password" });

    const token = jwt.sign({ id: user.id, role: user.role, name: user.username }, process.env.JWT_SECRET, { expiresIn: '7d' });


    return res.json({
      success: true,
      msg: "Login success",
      token,
      user: { id: user.id, name: user.username, email: user.email, role: user.role }
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ success: false, msg: err.message || "Login failed" });
  }
};
