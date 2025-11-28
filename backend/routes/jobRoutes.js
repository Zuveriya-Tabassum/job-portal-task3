import express from "express";
import { Op } from "sequelize";
import auth from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import Job from "../models/Job.js";

const router = express.Router();
router.get("/", async (req, res) => {
  try {
    const { q, location, jobType, category, status = "Open" } = req.query;
    const where = {};

    if (status) where.status = status;
    if (location) where.location = location;
    if (jobType) where.jobType = jobType;
    if (category) where.category = category;
    if (q) {
      where[Op.or] = [
        { title: { [Op.like]: `%${q}%` } },
        { company: { [Op.like]: `%${q}%` } },
      ];
    }

    const jobs = await Job.findAll({
      where,
      order: [["createdAt", "DESC"]],
    });

    res.json({ success: true, jobs });
  } catch (err) {
    console.error("JOB LIST ERROR:", err);
    res.status(500).json({ success: false, msg: "Unable to fetch jobs" });
  }
});

router.get(
  "/me/list",
  auth,
  requireRole("Employer", "Admin"),
  async (req, res) => {
    try {
      const where =
        req.user.role === "Admin" ? {} : { employerId: req.user.id };
      const jobs = await Job.findAll({
        where,
        order: [["createdAt", "DESC"]],
      });
      res.json({ success: true, jobs });
    } catch (err) {
      console.error("MY JOBS ERROR:", err);
      res.status(500).json({ success: false, msg: "Unable to fetch jobs" });
    }
  }
);


router.get("/:id", async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.id);
    if (!job) return res.status(404).json({ success: false, msg: "Job not found" });
    res.json({ success: true, job });
  } catch (err) {
    console.error("JOB DETAIL ERROR:", err);
    res.status(500).json({ success: false, msg: "Unable to fetch job" });
  }
});


router.post("/", auth, requireRole("Employer", "Admin"), async (req, res) => {
  try {
    if (req.user.role === "Employer" && !req.user.isApproved) {
      return res.status(403).json({
        success: false,
        msg: "Employer is awaiting approval",
      });
    }

    const {
      title,
      company,
      location,
      salaryMin,
      salaryMax,
      jobType,
      category,
      description,
    } = req.body;

    if (!title || !company || !location || !description) {
      return res
        .status(400)
        .json({ success: false, msg: "Missing required fields" });
    }

    const job = await Job.create({
      title,
      company,
      location,
      salaryMin,
      salaryMax,
      jobType,
      category,
      description,
      employerId: req.user.id,
    });

    res.json({ success: true, job });
  } catch (err) {
    console.error("JOB CREATE ERROR:", err);
    res.status(500).json({ success: false, msg: "Unable to create job" });
  }
});


router.put(
  "/:id",
  auth,
  requireRole("Employer", "Admin"),
  async (req, res) => {
    try {
      const job = await Job.findByPk(req.params.id);
      if (!job) return res.status(404).json({ success: false, msg: "Job not found" });

      if (req.user.role !== "Admin" && job.employerId !== req.user.id) {
        return res.status(403).json({ success: false, msg: "Not allowed" });
      }

      await job.update(req.body);
      res.json({ success: true, job });
    } catch (err) {
      console.error("JOB UPDATE ERROR:", err);
      res.status(500).json({ success: false, msg: "Unable to update job" });
    }
  }
);


router.delete(
  "/:id",
  auth,
  requireRole("Employer", "Admin"),
  async (req, res) => {
    try {
      const job = await Job.findByPk(req.params.id);
      if (!job) return res.status(404).json({ success: false, msg: "Job not found" });

      if (req.user.role !== "Admin" && job.employerId !== req.user.id) {
        return res.status(403).json({ success: false, msg: "Not allowed" });
      }

      await job.destroy();
      res.json({ success: true, msg: "Job removed" });
    } catch (err) {
      console.error("JOB DELETE ERROR:", err);
      res.status(500).json({ success: false, msg: "Unable to delete job" });
    }
  }
);

export default router;

