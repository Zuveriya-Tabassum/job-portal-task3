import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { applyToJob, getJob } from "../api";

export default function JobDetails() {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [error, setError] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isApplicant = user?.role === "Applicant";

  useEffect(() => {
    getJob(id)
      .then((data) => setJob(data.job))
      .catch(() => {
        setJob(null);
        setError("Job not found or inactive.");
      });
  }, [id]);

  async function submitApplication(e) {
    e.preventDefault();
    if (!isApplicant) {
      nav("/");
      return;
    }
    if (!coverLetter.trim()) {
      alert("Please add a short cover letter");
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("jobId", id);
      fd.append("coverLetter", coverLetter);
      if (resumeFile) fd.append("resume", resumeFile);
      await applyToJob(fd);
      alert("Application submitted!");
      setCoverLetter("");
      setResumeFile(null);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (!job && !error) return <p style={{ padding: 40 }}>Loading job...</p>;
  if (error)
    return (
      <div style={{ padding: 40 }}>
        <p>{error}</p>
        <button className="btn btn-outline" onClick={() => nav("/jobs")}>
          Back to listings
        </button>
      </div>
    );

  return (
    <div className="job-detail">
      <section className="card job-summary">
        <button className="back-link" onClick={() => nav(-1)}>
          ← Back
        </button>
        <p className="eyebrow">{job.category}</p>
        <h1>{job.title}</h1>
        <p className="company">{job.company}</p>
        <p className="meta">
          {job.location} · {job.jobType}
        </p>
        {job.salaryMin && (
          <p className="meta">
            ₹{job.salaryMin} - ₹{job.salaryMax || job.salaryMin} / year
          </p>
        )}
        <p className="desc">{job.description}</p>
      </section>

      <section className="card apply-card">
        <h3>Apply for this role</h3>
        {!isApplicant && (
          <p>
            Please <button className="text-link" onClick={() => nav("/")}>login as an applicant</button> to submit an application.
          </p>
        )}
        {isApplicant && (
          <form onSubmit={submitApplication}>
            <label>Cover Letter / Summary</label>
            <textarea
              rows={6}
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              placeholder="Why are you a great fit for this role?"
            />

            <label>Resume (optional, overrides profile resume)</label>
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
            />

            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? "Submitting..." : "Submit Application"}
            </button>
          </form>
        )}
      </section>

      <style>{`
        .job-detail {
          max-width: 900px;
          margin: 40px auto;
          display: grid;
          gap: 24px;
        }

        .job-summary h1 {
          margin: 8px 0;
          color: var(--deep-blue);
        }

        .job-summary .company {
          font-size: 20px;
          color: var(--secondary-teal);
          margin-bottom: 8px;
        }

        .job-summary .meta {
          color: var(--soft-gray);
          margin-bottom: 4px;
        }

        .job-summary .desc {
          margin-top: 20px;
          line-height: 1.6;
        }

        .apply-card form {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        textarea {
          border-radius: 10px;
          border: 2px solid var(--soft-gray);
          padding: 12px;
          font-size: 14px;
        }

        label {
          font-weight: 600;
          color: var(--dark-gray);
        }

        .back-link {
          border: none;
          background: transparent;
          color: var(--secondary-teal);
          cursor: pointer;
          margin-bottom: 12px;
          font-weight: 600;
        }

        .text-link {
          background: none;
          border: none;
          color: var(--secondary-teal);
          font-weight: 600;
          cursor: pointer;
        }
      `}</style>
    </div>
  );
}

