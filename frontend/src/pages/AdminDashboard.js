import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  adminApproveUser,
  adminDeleteJob,
  adminGetUsers,
  getJobs,
} from "../api";

export default function AdminDashboard() {
  const nav = useNavigate();
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (!storedUser || storedUser.role !== "Admin") nav("/");
    else {
      setUser(storedUser);
      loadData();
    }
  }, [nav]);

  async function loadData() {
    setLoading(true);
    try {
      const [usersRes, jobsRes] = await Promise.all([
        adminGetUsers(),
        getJobs({ status: "" }),
      ]);
      setUsers(usersRes.users || []);
      setJobs(jobsRes.jobs || []);
    } catch (err) {
      setUsers([]);
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }

  async function approve(id) {
    await adminApproveUser(id);
    loadData();
  }

  async function removeJob(id) {
    if (!window.confirm("Delete this job?")) return;
    await adminDeleteJob(id);
    loadData();
  }

  if (!user) return null;

  const pendingEmployers = users.filter(
    (u) => u.role === "Employer" && !u.isApproved
  );

  return (
    <div className="admin-dashboard">
      <header className="hero">
        <div>
          <p className="eyebrow">System Control Center</p>
          <h1>Welcome, {user.name}</h1>
          <p>Monitor platform health and manage approvals.</p>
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

      {loading && <p>Loading dashboard...</p>}

      {!loading && (
        <>
          <section className="stats">
            <article className="card">
              <p className="label">Total Users</p>
              <h2>{users.length}</h2>
            </article>
            <article className="card">
              <p className="label">Pending Employers</p>
              <h2>{pendingEmployers.length}</h2>
            </article>
            <article className="card">
              <p className="label">Live Jobs</p>
              <h2>{jobs.filter((j) => j.status === "Open").length}</h2>
            </article>
          </section>

          <section className="card">
            <h2>Pending employer approvals</h2>
            {pendingEmployers.length === 0 && <p>All employers approved.</p>}
            {pendingEmployers.map((emp) => (
              <div key={emp.id} className="list-item">
                <div>
                  <strong>{emp.username}</strong>
                  <p>{emp.email}</p>
                </div>
                <button className="btn btn-primary" onClick={() => approve(emp.id)}>
                  Approve
                </button>
              </div>
            ))}
          </section>

          <section className="card">
            <h2>Jobs overview</h2>
            {jobs.map((job) => (
              <div key={job.id} className="list-item">
                <div>
                  <strong>{job.title}</strong>
                  <p>
                    {job.company} · {job.location} · {job.status}
                  </p>
                </div>
                <button className="btn btn-outline" onClick={() => removeJob(job.id)}>
                  Remove
                </button>
              </div>
            ))}
          </section>
        </>
      )}

      <style>{`
        .admin-dashboard {
          max-width: 1100px;
          margin: 0 auto 60px;
          padding: 30px 20px;
        }

        .hero {
          background: var(--deep-blue);
          color: white;
          border-radius: 20px;
          padding: 30px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
        }

        .stats {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
          gap: 16px;
          margin-bottom: 24px;
        }

        .label {
          text-transform: uppercase;
          font-size: 12px;
          color: var(--soft-gray);
          letter-spacing: 0.08em;
        }

        .list-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 0;
          border-bottom: 1px solid rgba(0,0,0,0.06);
        }

        .list-item:last-child {
          border-bottom: none;
        }

        @media (max-width: 700px) {
          .hero {
            flex-direction: column;
            gap: 16px;
          }
        }
      `}</style>
    </div>
  );
}

