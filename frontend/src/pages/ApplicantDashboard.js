import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getJobs, getMyApplications } from "../api";

export default function ApplicantDashboard() {
  const nav = useNavigate();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ jobs: [], applications: [] });

  const colors = {
    lightBlue: "var(--primary-light)",
    mediumBlue: "var(--secondary-teal)",
    deepTeal: "var(--deep-blue)",
    darkGray: "var(--dark-gray)",
    softGray: "var(--soft-gray)",
  };

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (!storedUser || storedUser.role !== "Applicant") {
      nav("/");
    } else {
      setUser(storedUser);
      loadData();
    }
  }, [nav]);

  async function loadData() {
    try {
      const [jobsRes, appsRes] = await Promise.all([
        getJobs({ status: "Open" }),
        getMyApplications().catch(() => ({ applications: [] })),
      ]);
      setStats({
        jobs: jobsRes.jobs?.slice(0, 3) || [],
        applications: appsRes.applications || [],
      });
    } catch (err) {
      console.error("Dashboard load error", err);
    }
  }

  if (!user) return null;

  const applicationCount = stats.applications.length;
  const shortlisted = stats.applications.filter(
    (a) => a.status === "Shortlisted"
  ).length;

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <div className="sidebar">
        <h2>Applicant</h2>
        <button onClick={() => nav("/profile")}>My Profile</button>
        <button onClick={() => nav("/jobs")}>Job Search</button>
        <button onClick={() => nav("/applications")}>My Applications</button>
        <button
          onClick={() => {
            localStorage.removeItem("user");
            localStorage.removeItem("token");
            nav("/");
          }}
        >
          Logout
        </button>
      </div>

      {/* Main Content */}
      <div className="main">
        <h1>Welcome, {user.name}</h1>
        <p className="subtitle">Track your progress and find new roles</p>

        <div className="highlight-cards">
          <div className="summary-card">
            <p className="label">Applications</p>
            <h2>{applicationCount}</h2>
            <span>Total submitted</span>
          </div>
          <div className="summary-card">
            <p className="label">Shortlisted</p>
            <h2>{shortlisted}</h2>
            <span>Awaiting interviews</span>
          </div>
          <div className="summary-card">
            <p className="label">Recommended Jobs</p>
            <h2>{stats.jobs.length}</h2>
            <span>Fresh opportunities</span>
          </div>
        </div>

        <div className="cards">
          <div className="card">
            <h3>Complete Your Profile</h3>
            <p>Improve your chances of getting hired</p>
            <button onClick={() => nav("/profile")}>Go to Profile</button>
          </div>

          <div className="card">
            <h3>Find Jobs</h3>
            <p>Search and apply for your dream job</p>
            <button onClick={() => nav("/jobs")}>Search Jobs</button>
          </div>

          <div className="card">
            <h3>Track Applications</h3>
            <p>Check your application status anytime</p>
            <button onClick={() => nav("/applications")}>
              View Applications
            </button>
          </div>
        </div>

        <section className="jobs-section">
          <header>
            <h2>Newest roles</h2>
            <button className="btn btn-outline" onClick={() => nav("/jobs")}>
              View all
            </button>
          </header>
          <div className="job-grid">
            {stats.jobs.map((job) => (
              <article key={job.id} className="job-card">
                <h3>{job.title}</h3>
                <p className="company">{job.company}</p>
                <p className="meta">
                  {job.location} • {job.jobType}
                </p>
                <p className="desc">
                  {job.description?.slice(0, 110)}
                  {job.description?.length > 110 ? "..." : ""}
                </p>
                <button
                  className="btn btn-primary"
                  onClick={() => nav(`/jobs/${job.id}`)}
                >
                  View & Apply
                </button>
              </article>
            ))}
            {stats.jobs.length === 0 && <p>No jobs available right now.</p>}
          </div>
        </section>
      </div>

      {/* STYLES */}
      <style>{`
        .dashboard-container {
          display: flex;
          min-height: 100vh;
          width: 100%;
          background: var(--bg-light);
        }

        /* Sidebar */
        .sidebar {
          width: 240px;
          background: ${colors.deepTeal};
          color: white;
          padding: 25px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .sidebar h2 {
          margin-bottom: 20px;
          font-size: 22px;
        }

        .sidebar button {
          background: ${colors.mediumBlue};
          color: white;
          padding: 12px;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-size: 15px;
          transition: 0.2s;
        }

        .sidebar button:hover {
          background: ${colors.lightBlue};
        }

        /* Main Section */
        .main {
          flex: 1;
          padding: 40px;
          overflow-y: auto;
        }

        .main h1 {
          color: ${colors.deepTeal};
          font-size: 30px;
          margin-bottom: 6px;
        }

        .subtitle {
          color: ${colors.softGray};
          margin-bottom: 25px;
        }

        .highlight-cards {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 16px;
          margin-bottom: 30px;
        }

        .summary-card {
          background: white;
          border-radius: 16px;
          padding: 18px;
          box-shadow: var(--shadow-soft);
        }

        .summary-card .label {
          font-size: 13px;
          text-transform: uppercase;
          color: ${colors.softGray};
          margin-bottom: 4px;
          letter-spacing: 0.04em;
        }

        .summary-card h2 {
          margin: 0;
          color: ${colors.deepTeal};
          font-size: 34px;
        }

        /* Cards */
        .cards {
          display: flex;
          gap: 20px;
          flex-wrap: wrap;
        }

        .card {
          background: white;
          flex: 1;
          min-width: 220px;
          border-radius: 16px;
          padding: 20px;
          box-shadow: var(--shadow-soft);
          display: flex;
          flex-direction: column;
          gap: 10px;
          border-left: 6px solid ${colors.mediumBlue};
        }

        .card h3 {
          color: ${colors.deepTeal};
          margin: 0;
        }

        .card button {
          margin-top: auto;
          background: ${colors.mediumBlue};
          border: none;
          color: white;
          padding: 10px;
          border-radius: 8px;
          cursor:pointer;
        }

        .jobs-section {
          margin-top: 40px;
        }

        .jobs-section header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .job-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 20px;
        }

        .job-card {
          background: white;
          border-radius: 16px;
          padding: 20px;
          box-shadow: var(--shadow-soft);
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .job-card .company {
          color: ${colors.mediumBlue};
          font-weight: 600;
        }

        .job-card .meta {
          color: ${colors.softGray};
          font-size: 14px;
        }

        .job-card .desc {
          flex: 1;
          color: ${colors.darkGray};
          font-size: 14px;
        }

        /* Responsive */
        @media (max-width: 900px) {
          .dashboard-container {
            flex-direction: column;
          }

          .sidebar {
            width: 100%;
            flex-direction: row;
            overflow-x: auto;
            gap: 10px;
          }

          .main {
            padding: 20px;
          }
        }
      `}</style>
    </div>
  );
}
