import express from "express";
import multer from "multer";
import auth from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import Application from "../models/Application.js";
import Job from "../models/Job.js";

const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({ storage });


router.post(
  "/",
  auth,
  requireRole("Applicant"),
  upload.single("resume"),
  async (req, res) => {
    try {
      const { jobId, coverLetter } = req.body;
      if (!jobId) {
        return res.status(400).json({ success: false, msg: "jobId required" });
      }

      const job = await Job.findByPk(jobId);
      if (!job || job.status !== "Open") {
        return res.status(404).json({ success: false, msg: "Job not available" });
      }

      const existing = await Application.findOne({
        where: { jobId, applicantId: req.user.id },
      });
      if (existing) {
        return res.status(400).json({ success: false, msg: "Already applied" });
      }

      const application = await Application.create({
        jobId,
        applicantId: req.user.id,
        coverLetter,
        resumeUrl: req.file ? req.file.filename : null,
      });

      res.json({ success: true, application });
    } catch (err) {
      console.error("APPLICATION CREATE ERROR:", err);
      res.status(500).json({ success: false, msg: "Unable to apply" });
    }
  }
);


router.get("/me", auth, requireRole("Applicant"), async (req, res) => {
  try {
    const applications = await Application.findAll({
      where: { applicantId: req.user.id },
      order: [["createdAt", "DESC"]],
    });
    res.json({ success: true, applications });
  } catch (err) {
    console.error("MY APPLICATIONS ERROR:", err);
    res.status(500).json({ success: false, msg: "Unable to fetch applications" });
  }
});


router.get(
  "/job/:jobId",
  auth,
  requireRole("Employer", "Admin"),
  async (req, res) => {
    try {
      const job = await Job.findByPk(req.params.jobId);
      if (!job) return res.status(404).json({ success: false, msg: "Job not found" });

      if (req.user.role !== "Admin" && job.employerId !== req.user.id) {
        return res.status(403).json({ success: false, msg: "Not allowed" });
      }

      const applications = await Application.findAll({
        where: { jobId: job.id },
        order: [["createdAt", "DESC"]],
      });
      res.json({ success: true, applications });
    } catch (err) {
      console.error("JOB APPLICATIONS ERROR:", err);
      res.status(500).json({ success: false, msg: "Unable to fetch applications" });
    }
  }
);

router.patch(
  "/:id/status",
  auth,
  requireRole("Employer", "Admin"),
  async (req, res) => {
    try {
      const { status } = req.body;
      const allowed = ["Shortlisted", "Rejected", "Hired"];
      if (!allowed.includes(status)) {
        return res.status(400).json({ success: false, msg: "Invalid status" });
      }

      const application = await Application.findByPk(req.params.id);
      if (!application)
        return res.status(404).json({ success: false, msg: "Application not found" });

      const job = await Job.findByPk(application.jobId);
      if (!job) return res.status(404).json({ success: false, msg: "Job missing" });

      if (req.user.role !== "Admin" && job.employerId !== req.user.id) {
        return res.status(403).json({ success: false, msg: "Not allowed" });
      }

      await application.update({ status });

      res.json({ success: true, application });
    } catch (err) {
      console.error("APPLICATION STATUS ERROR:", err);
      res.status(500).json({ success: false, msg: "Unable to update status" });
    }
  }
);

export default router;

