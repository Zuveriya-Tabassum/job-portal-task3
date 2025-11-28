import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  createJob,
  deleteJob,
  getJobApplications,
  getMyJobs,
  updateApplicationStatus,
  updateJob,
} from "../api";

export default function EmployerDashboard() {
  const nav = useNavigate();
  const [user, setUser] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState({
    title: "",
    company: "",
    location: "",
    salaryMin: "",
    salaryMax: "",
    jobType: "Full-time",
    category: "IT",
    description: "",
  });
  const [selectedJob, setSelectedJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
    if (!storedUser || storedUser.role !== "Employer") {
      nav("/");
      return;
    }
    setUser(storedUser);
    loadJobs();
  }, [nav]);

  async function loadJobs() {
    setLoading(true);
    try {
      const data = await getMyJobs();
      setJobs(data.jobs || []);
    } catch (err) {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function submit(e) {
    e.preventDefault();
    try {
      await createJob(form);
      alert("Job posted!");
      setForm({
        title: "",
        company: "",
        location: "",
        salaryMin: "",
        salaryMax: "",
        jobType: "Full-time",
        category: "IT",
        description: "",
      });
      loadJobs();
    } catch (err) {
      alert(err.message);
    }
  }

  async function openApplicants(job) {
    setSelectedJob(job);
    try {
      const data = await getJobApplications(job.id);
      setApplications(data.applications || []);
    } catch (err) {
      setApplications([]);
    }
  }

  async function changeStatus(applicationId, status) {
    await updateApplicationStatus(applicationId, status);
    if (selectedJob) openApplicants(selectedJob);
  }

  async function closeJob(jobId) {
    await updateJob(jobId, { status: "Closed" });
    loadJobs();
  }

  async function removeJob(jobId) {
    if (!window.confirm("Remove this job?")) return;
    await deleteJob(jobId);
    loadJobs();
  }

  if (!user) return null;

  return (
    <div className="employer-page">
      <header className="hero">
        <div>
          <p className="eyebrow">Employer workspace</p>
          <h1>Welcome back, {user.name}</h1>
          <p>Manage postings and review applicants in one place.</p>
        </div>
        <button
          className="btn btn-outline"
          onClick={() => {
            localStorage.removeItem("user");
            localStorage.removeItem("token");
            nav("/");
          }}
        >
          Logout
        </button>
      </header>

      {!user.isApproved && (
        <div className="card warning">
          Awaiting admin approval before postings go live.
        </div>
      )}

      <section className="grid">
        <article className="card">
          <h2>Post a new job</h2>
          <form className="job-form" onSubmit={submit}>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Job title"
              required
            />
            <input
              name="company"
              value={form.company}
              onChange={handleChange}
              placeholder="Company"
              required
            />
            <input
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="Location"
              required
            />
            <div className="two-col">
              <input
                name="salaryMin"
                value={form.salaryMin}
                onChange={handleChange}
                placeholder="Min salary"
              />
              <input
                name="salaryMax"
                value={form.salaryMax}
                onChange={handleChange}
                placeholder="Max salary"
              />
            </div>
            <div className="two-col">
              <select name="jobType" value={form.jobType} onChange={handleChange}>
                <option>Full-time</option>
                <option>Part-time</option>
                <option>Remote</option>
                <option>Contract</option>
              </select>
              <select name="category" value={form.category} onChange={handleChange}>
                <option>IT</option>
                <option>HR</option>
                <option>Sales</option>
                <option>Marketing</option>
                <option>Operations</option>
              </select>
            </div>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Role description"
              rows={5}
              required
            />
            <button className="btn btn-primary" type="submit">
              Publish job
            </button>
          </form>
        </article>

        <article className="card jobs-list">
          <h2>My postings</h2>
          {loading && <p>Loading jobs...</p>}
          {!loading && jobs.length === 0 && <p>No jobs posted yet.</p>}
          <div className="job-items">
            {jobs.map((job) => (
              <div key={job.id} className="job-item">
                <div>
                  <h3>{job.title}</h3>
                  <p className="meta">
                    {job.location} · {job.jobType} · {job.status}
                  </p>
                </div>
                <div className="actions">
                  <button onClick={() => openApplicants(job)}>Applicants</button>
                  {job.status === "Open" && (
                    <button onClick={() => closeJob(job.id)}>Close</button>
                  )}
                  <button onClick={() => removeJob(job.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      {selectedJob && (
        <section className="card applicants">
          <header>
            <h2>Applicants for {selectedJob.title}</h2>
            <button onClick={() => setSelectedJob(null)}>Close</button>
          </header>
          {applications.length === 0 && <p>No applicants yet.</p>}
          <div className="application-grid">
            {applications.map((app) => (
              <div key={app.id} className="application-card">
                <p className="meta">
                  Applied on {new Date(app.createdAt).toLocaleDateString()}
                </p>
                <p>{app.coverLetter?.slice(0, 140)}...</p>
                {app.resumeUrl && (
                  <a
                    href={`http://localhost:5000/uploads/${app.resumeUrl}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Download resume
                  </a>
                )}
                <div className="status-row">
                  <span>Status: {app.status}</span>
                  <select
                    value={app.status}
                    onChange={(e) => changeStatus(app.id, e.target.value)}
                  >
                    <option value="Applied" disabled>
                      Applied
                    </option>
                    <option value="Shortlisted">Shortlisted</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Hired">Hired</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <style>{`
        .employer-page {
          padding: 30px;
          max-width: 1200px;
          margin: 0 auto 60px;
        }

        .hero {
          border-radius: 20px;
          padding: 30px;
          background: var(--deep-blue);
          color: white;
          margin-bottom: 30px;
          display: flex;
          justify-content: space-between;
        }

        .grid {
          display: grid;
          gap: 24px;
          grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
        }

        .job-form input,
        .job-form select,
        .job-form textarea {
          border: 2px solid var(--soft-gray);
          border-radius: 10px;
          padding: 10px;
          font-size: 14px;
        }

        .job-form .two-col {
          display: grid;
          grid-template-columns: repeat(2, minmax(0,1fr));
          gap: 12px;
        }

        .jobs-list .job-item {
          border: 1px solid rgba(0,0,0,0.06);
          border-radius: 12px;
          padding: 16px;
          margin-bottom: 14px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
        }

        .jobs-list .actions button {
          margin-left: 6px;
          border: none;
          padding: 8px 12px;
          border-radius: 8px;
          cursor: pointer;
          background: var(--secondary-teal);
          color: white;
        }

        .applicants header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .application-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 16px;
          margin-top: 20px;
        }

        .application-card {
          border: 1px solid rgba(0,0,0,0.08);
          border-radius: 12px;
          padding: 14px;
        }

        .status-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 10px;
        }

        .status-row select {
          border-radius: 8px;
          padding: 6px 10px;
        }

        .warning {
          background: rgba(255,180,0,0.15);
          color: #946200;
          margin-bottom: 20px;
        }

        @media (max-width: 768px) {
          .hero {
            flex-direction: column;
            gap: 16px;
          }
        }
      `}</style>
    </div>
  );
}
