import express from "express";
import auth from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import User from "../models/User.js";
import Job from "../models/Job.js";

const router = express.Router();


router.get(
  "/users",
  auth,
  requireRole("Admin"),
  async (req, res) => {
    try {
      const users = await User.scope("withoutPassword").findAll({
        order: [["createdAt", "DESC"]],
      });
      res.json({ success: true, users });
    } catch (err) {
      console.error("ADMIN USERS ERROR:", err);
      res.status(500).json({ success: false, msg: "Unable to fetch users" });
    }
  }
);


router.patch(
  "/users/:id/approve",
  auth,
  requireRole("Admin"),
  async (req, res) => {
    try {
      const user = await User.findByPk(req.params.id);
      if (!user) return res.status(404).json({ success: false, msg: "User not found" });

      await user.update({ isApproved: true });
      res.json({ success: true, user });
    } catch (err) {
      console.error("ADMIN APPROVE ERROR:", err);
      res.status(500).json({ success: false, msg: "Unable to approve user" });
    }
  }
);

router.delete(
  "/jobs/:id",
  auth,
  requireRole("Admin"),
  async (req, res) => {
    try {
      const job = await Job.findByPk(req.params.id);
      if (!job) return res.status(404).json({ success: false, msg: "Job not found" });

      await job.destroy();
      res.json({ success: true, msg: "Job removed" });
    } catch (err) {
      console.error("ADMIN JOB DELETE ERROR:", err);
      res.status(500).json({ success: false, msg: "Unable to delete job" });
    }
  }
);

export default router;

