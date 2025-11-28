import express from "express";
import multer from "multer";
import auth from "../middleware/auth.js";
import Profile from "../models/Profile.js";
import path from "path";
import { fileURLToPath } from "url";

const router = express.Router();


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const uploadsPath = path.join(__dirname, "..", "uploads");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsPath);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });


router.get("/", auth, async (req, res) => {
  try {
    const profile = await Profile.findOne({ where: { userId: req.user.id } });
    if (!profile) {
      return res.json({ success: true, profile: null });
    }

    res.json({
      success: true,
      profile: {
        phone: profile.phone,
        skills: profile.skills,
        experience: profile.experience,
        bio: profile.bio,
        resumeUrl: profile.resumeUrl ? `/uploads/${profile.resumeUrl}` : null,
        updatedAt: profile.updatedAt,
      }
    });

  } catch (err) {
    console.error("PROFILE GET ERROR:", err);
    res.status(500).json({ success: false, msg: "Server error" });
  }
});

router.post("/", auth, upload.single("resume"), async (req, res) => {
  try {
    const { phone, skills, experience, bio } = req.body;

    const updateData = { phone, skills, experience, bio };

    if (req.file) {
      updateData.resumeUrl = req.file.filename;
    }

    await Profile.upsert({
      ...updateData,
      userId: req.user.id
    });

    const profile = await Profile.findOne({ where: { userId: req.user.id } });

    res.json({
      success: true,
      msg: "Profile updated",
      profile: {
        phone: profile.phone,
        skills: profile.skills,
        experience: profile.experience,
        bio: profile.bio,
        resumeUrl: profile.resumeUrl ? `/uploads/${profile.resumeUrl}` : null,
        updatedAt: profile.updatedAt,
      }
    });

  } catch (err) {
    console.error("PROFILE SAVE ERROR:", err);
    res.status(500).json({ success: false, msg: "Server error" });
  }
});

export default router;
