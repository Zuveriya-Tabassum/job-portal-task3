import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProfile, updateProfile } from "../api";

const colors = {
  lightBlue: "var(--primary-light)",
  mediumBlue: "var(--secondary-teal)",
  deepTeal: "var(--deep-blue)",
  darkGray: "var(--dark-gray)",
  softGray: "var(--soft-gray)",
};

export default function ApplicantProfile() {
  const nav = useNavigate();
  const [user, setUser] = useState(null);

  const [form, setForm] = useState({
    phone: "",
    skills: "",
    experience: "",
    bio: "",
  });

  const [resumeFile, setResumeFile] = useState(null);
  const [resumePreview, setResumePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploadInfo, setUploadInfo] = useState(null);
  const [toast, setToast] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef(null);
  const API_BASE = "http://localhost:5000";

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user") || "{}");

    if (!storedUser || storedUser.role !== "Applicant") {
      nav("/");
      return;
    }
    setUser(storedUser);
    loadProfile();
  }, [nav]);

  async function loadProfile() {
    try {
      const data = await getProfile();
      if (data.success && data.profile) {
        const p = data.profile;

        setForm({
          phone: p.phone || "",
          skills: p.skills || "",
          experience: p.experience || "",
          bio: p.bio || "",
        });

        if (p.resumeUrl) {
          let url = p.resumeUrl.startsWith("http")
            ? p.resumeUrl
            : `${API_BASE}${p.resumeUrl.startsWith("/") ? "" : "/"}${p.resumeUrl}`;

          setResumePreview(url);
          setUploadInfo({
            name: p.resumeUrl.split("/").pop(),
            updatedAt: p.updatedAt,
            url,
          });
        }
      }
    } catch (err) {
      console.error("PROFILE LOAD ERROR", err);
    }
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleFile(files) {
    const f = files?.[0];
    if (!f) return;

    const previewURL = URL.createObjectURL(f);
    setResumeFile(f);
    setResumePreview(previewURL);

    setUploadInfo({
      name: f.name,
      updatedAt: new Date().toISOString(),
      url: previewURL,
    });

    setToast({ type: "info", message: `${f.name} ready to upload` });
  }

  function onDrop(e) {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) handleFile(e.dataTransfer.files);
  }

  async function submit(e) {
    e.preventDefault();
    setLoading(true);

    const fd = new FormData();
    fd.append("phone", form.phone);
    fd.append("skills", form.skills);
    fd.append("experience", form.experience);
    fd.append("bio", form.bio);
    if (resumeFile) fd.append("resume", resumeFile);

    try {
      const res = await updateProfile(fd);

      if (res.success) {
        setToast({ type: "success", message: "Profile updated successfully!" });
        loadProfile();
      } else {
        setToast({ type: "error", message: res.msg || "Error!" });
      }
    } catch (err) {
      setToast({ type: "error", message: "Something went wrong." });
    }

    setLoading(false);
  }

  if (!user) return null;

  return (
    <div className="profile-page">

      {/* Header with Back Arrow */}
      <header className="header">
        <button className="back-btn" onClick={() => nav(-1)}>
          ←
        </button>
        <h2>My Profile</h2>
      </header>

      <main className="main">

        {toast && (
          <div className={`toast ${toast.type}`}>
            {toast.message}
            <button onClick={() => setToast(null)}>×</button>
          </div>
        )}

        <form className="form" onSubmit={submit}>
          <div className="form-grid">

            <div className="field">
              <label>Phone</label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Phone Number"
              />
            </div>

            <div className="field">
              <label>Skills</label>
              <input
                name="skills"
                value={form.skills}
                onChange={handleChange}
                placeholder="React, Node, SQL"
              />
            </div>

            <div className="field span-2">
              <label>Experience / Summary</label>
              <textarea
                name="experience"
                value={form.experience}
                onChange={handleChange}
              />
            </div>

            <div className="field span-2">
              <label>Bio</label>
              <textarea
                name="bio"
                value={form.bio}
                onChange={handleChange}
              />
            </div>

          </div>

          {/* Upload Section */}
          <section className="uploads">

            <div className="upload-card">
              <div
                className={`dropzone ${isDragging ? "dragging" : ""}`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
                onDrop={onDrop}
              >
                <p className="title">Upload your resume</p>
                <p className="subtitle">
                  Drag & drop or <span>browse</span>
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx"
                  style={{ display: "none" }}
                  onChange={(e) => handleFile(e.target.files)}
                />
              </div>

              {uploadInfo && (
                <div className="file-chip">
                  <strong>{uploadInfo.name}</strong>
                  {resumePreview && (
                    <a href={resumePreview} target="_blank" rel="noreferrer">
                      View
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="tips-card">
              <h4>Tips</h4>
              <ul>
                <li>Keep file under 5MB</li>
                <li>Highlight major projects</li>
                <li>Update resume regularly</li>
              </ul>
            </div>

          </section>

          <button type="submit" disabled={loading}>
            {loading ? "Saving..." : "Save Profile"}
          </button>

        </form>

      </main>

      <style>{`
        .profile-page {
          width: 100%;
          min-height: 100vh;
          background: #fff;
        }

        /* Header */
        .header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 18px 28px;
          border-bottom: 2px solid ${colors.softGray};
        }

        .back-btn {
          font-size: 22px;
          background: ${colors.mediumBlue};
          color: white;
          width: 38px;
          height: 38px;
          border-radius: 8px;
          border: none;
          cursor: pointer;
        }

        .main {
          padding: 36px;
          max-width: 1000px;
          margin: auto;
        }

        .toast {
          position: fixed;
          top: 18px;
          right: 18px;
          padding: 12px 18px;
          color: #fff;
          border-radius: 8px;
          display: flex;
          gap: 10px;
        }
        .toast.success { background:#1a9a6d; }
        .toast.error { background:#cc4747; }
        .toast.info { background:${colors.mediumBlue}; }

        .form-grid {
          display: grid;
          gap: 16px;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        }

        .field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .span-2 { grid-column: span 2; }

        input, textarea {
          padding: 12px;
          border-radius: 10px;
          border: 2px solid ${colors.softGray};
        }

        .uploads {
          display: grid;
          grid-template-columns: 1fr 300px;
          gap: 20px;
          margin-top: 20px;
        }

        .upload-card, .tips-card {
          background: #fff;
          padding: 20px;
          border-radius: 14px;
          box-shadow: var(--shadow-soft);
        }

        .dropzone {
          border: 2px dashed ${colors.softGray};
          padding: 30px;
          text-align: center;
          border-radius: 14px;
          cursor: pointer;
        }

        button[type="submit"] {
          margin-top: 20px;
          padding: 12px 22px;
          background: ${colors.mediumBlue};
          color: #fff;
          border-radius: 10px;
          border: none;
          cursor: pointer;
        }

        @media (max-width: 900px) {
          .uploads {
            grid-template-columns: 1fr;
          }
          .span-2 {
            grid-column: span 1;
          }
        }
      `}</style>
    </div>
  );
}
