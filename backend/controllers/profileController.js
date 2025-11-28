import Profile from "../models/Profile.js";
import User from "../models/User.js";

export const getProfile = async (req, res) => {
  try {
    const profile = await Profile.findOne({
      where: { userId: req.user.id },
      include: [{ model: User, as: "user", attributes: ["name", "email", "role"] }]
    });

    return res.json({ success: true, profile });
  } catch (err) {
    console.log("Get Profile Error:", err);
    return res.status(500).json({ success: false, msg: "Server error" });
  }
};

export const createOrUpdateProfile = async (req, res) => {
  try {
    const { phone, skills, experience, bio } = req.body;

    let resumeUrl = null;
    if (req.file) {
      resumeUrl = "/uploads/" + req.file.filename;
    }

    const existing = await Profile.findOne({ where: { userId: req.user.id } });

    if (existing) {
      await existing.update({
        phone,
        skills,
        experience,
        bio,
        resumeUrl: resumeUrl || existing.resumeUrl
      });
      return res.json({ success: true, msg: "Profile updated successfully" });
    }

    await Profile.create({
      userId: req.user.id,
      phone,
      skills,
      experience,
      bio,
      resumeUrl
    });

    return res.json({ success: true, msg: "Profile created successfully" });
  } catch (err) {
    console.log("Save Profile Error:", err);
    return res.status(500).json({ success: false, msg: "Server error" });
  }
};
