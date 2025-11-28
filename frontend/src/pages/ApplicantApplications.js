import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMyApplications } from "../api";

export default function ApplicantApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const nav = useNavigate();

  useEffect(() => {
    getMyApplications()
      .then((data) => setApplications(data.applications || []))
      .catch(() => setApplications([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="applications-page">

      <button className="back-arrow" onClick={() => nav(-1)}>
        ←
      </button>

      <header>
        <h1>Your Applications</h1>
        <p>Track every application and its latest status.</p>
      </header>

      {loading && <p>Loading applications...</p>}
      {!loading && applications.length === 0 && <p>No applications yet.</p>}

      <div className="timeline">
        {applications.map((app) => (
          <article key={app.id} className="card application-card">
            <div>
              <h3>Job #{app.jobId}</h3>
              <p className="meta">Applied on {new Date(app.createdAt).toLocaleDateString()}</p>
              <p>{app.coverLetter?.slice(0, 120)}</p>
            </div>
            <div className={`status ${app.status.toLowerCase()}`}>
              {app.status}
            </div>
            <button className="btn btn-outline" onClick={() => nav(`/jobs/${app.jobId}`)}>
              View job
            </button>
          </article>
        ))}
      </div>

      <style>{`
        .applications-page {
          max-width: 900px;
          margin: 40px auto;
          padding: 0 20px;
          position: relative;
        }

        /* 🔙 Back Arrow Style */
        .back-arrow {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          border: none;
          font-size: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(76, 179, 193, 0.18);
          color: var(--deep-blue);
          cursor: pointer;
          margin-bottom: 20px;
          transition: 0.2s;
        }

        .back-arrow:hover {
          background: rgba(76, 179, 193, 0.35);
        }

        header h1 {
          margin-bottom: 8px;
          color: var(--deep-blue);
        }

        header p {
          color: var(--soft-gray);
          margin-bottom: 24px;
        }

        .timeline {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .application-card {
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 16px;
          align-items: center;
        }

        .application-card .status {
          padding: 6px 12px;
          border-radius: 999px;
          font-weight: 600;
          text-transform: capitalize;
        }

        .status.applied {
          background: rgba(76,179,193,0.2);
          color: var(--deep-blue);
        }
        .status.shortlisted {
          background: rgba(44,124,139,0.2);
          color: var(--secondary-teal);
        }
        .status.rejected {
          background: rgba(220,53,69,0.15);
          color: #dc3545;
        }
        .status.hired {
          background: rgba(76,193,120,0.2);
          color: #2b8a3e;
        }

        @media (max-width: 640px) {
          .application-card {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
