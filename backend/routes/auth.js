import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();
const SECRET = process.env.JWT_SECRET || "supersecretkey123";

const formatUser = (user) => ({
  id: user.id,
  name: user.username,
  email: user.email,
  role: user.role,
  isApproved: user.isApproved,
});

const signToken = (user) =>
  jwt.sign(
    {
      id: user.id,
      role: user.role,
      name: user.username,
      isApproved: user.isApproved,
    },
    SECRET,
    { expiresIn: "7d" }
  );


router.post("/signup", async (req, res) => {
  const { name, email, password, confirmPassword, role = "Applicant" } = req.body;
  if (!name || !email || !password || !confirmPassword) {
    return res.status(400).json({ success: false, msg: "All fields are required" });
  }

  if (password !== confirmPassword)
    return res.status(400).json({ success: false, msg: "Passwords do not match" });

  try {
    const exists = await User.findOne({ where: { email } });
    if (exists) {
      return res.status(400).json({ success: false, msg: "Email already registered" });
    }

    const normalizedRole = ["Applicant", "Employer", "Admin"].includes(role)
      ? role
      : "Applicant";
    const isEmployer = normalizedRole === "Employer";

    const user = await User.create({
      username: name,
      email,
      password,
      role: normalizedRole,
      isApproved: isEmployer ? false : true,
    });

    const token = signToken(user);

    res.json({
      success: true,
      msg: isEmployer
        ? "Signup successful! Awaiting admin approval."
        : "Signup successful!",
      token,
      user: formatUser(user),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, msg: "Registration failed" });
  }
});


router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, msg: "Email and password required" });
  }

  try {
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ success: false, msg: "Invalid credentials" });

    const valid = await user.validatePassword(password);
    if (!valid) return res.status(401).json({ success: false, msg: "Invalid credentials" });

    if (user.role === "Employer" && !user.isApproved) {
      return res
        .status(403)
        .json({ success: false, msg: "Employer awaiting admin approval" });
    }

    const token = signToken(user);

    res.json({
      success: true,
      msg: "Login successful",
      token,
      user: formatUser(user),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, msg: "Login failed" });
  }
});

export default router;
