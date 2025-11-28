import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getJobs } from "../api";

export default function JobList() {
  const [jobs, setJobs] = useState([]);
  const [filters, setFilters] = useState({
    q: "",
    location: "",
    jobType: "",
    category: "",
  });
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  useEffect(() => {
    loadJobs();
  }, []);

  async function loadJobs(customFilters = filters) {
    setLoading(true);
    try {
      const data = await getJobs(customFilters);
      setJobs(data.jobs || []);
    } catch (err) {
      console.error(err);
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }

  function updateFilters(e) {
    const next = { ...filters, [e.target.name]: e.target.value };
    setFilters(next);
  }

  return (
    <div className="job-list-page">

      <section className="hero">
        
        {/* ◀ SMALL BACK ARROW BUTTON */}
        <button className="back-arrow" onClick={() => nav(-1)}>
          ←
        </button>

        <div className="hero-content">
          <p className="eyebrow">Job Portal</p>
          <h1>Find your next role</h1>
          <p className="subtitle">
            Explore curated opportunities across tech, product, design, and business roles.
          </p>
        </div>
      </section>

      <section className="filters card">
        <input
          name="q"
          value={filters.q}
          onChange={updateFilters}
          placeholder="Search by title or company"
        />
        <input
          name="location"
          value={filters.location}
          onChange={updateFilters}
          placeholder="Location"
        />
        <select name="jobType" value={filters.jobType} onChange={updateFilters}>
          <option value="">Job Type</option>
          <option>Full-time</option>
          <option>Part-time</option>
          <option>Remote</option>
          <option>Contract</option>
        </select>
        <select
          name="category"
          value={filters.category}
          onChange={updateFilters}
        >
          <option value="">Category</option>
          <option>IT</option>
          <option>HR</option>
          <option>Sales</option>
          <option>Marketing</option>
          <option>Operations</option>
        </select>
        <button
          className="btn btn-primary"
          onClick={() => loadJobs()}
          disabled={loading}
        >
          {loading ? "Loading..." : "Apply Filters"}
        </button>
      </section>

      <section className="job-results">
        {loading && <p>Loading jobs...</p>}
        {!loading && jobs.length === 0 && (
          <p>No jobs found. Try adjusting your filters.</p>
        )}

        <div className="job-grid">
          {jobs.map((job) => (
            <article key={job.id} className="job-card card">
              <div className="job-card-header">
                <h3>{job.title}</h3>
                <span className="badge">{job.jobType}</span>
              </div>
              <p className="company">{job.company}</p>
              <p className="meta">{job.location}</p>
              {job.salaryMin && (
                <p className="meta">
                  ₹{job.salaryMin} - ₹{job.salaryMax || job.salaryMin}
                </p>
              )}
              <p className="preview">
                {job.description?.slice(0, 120)}
                {job.description?.length > 120 ? "..." : ""}
              </p>
              <button
                className="btn btn-outline"
                onClick={() => nav(`/jobs/${job.id}`)}
              >
                View details
              </button>
            </article>
          ))}
        </div>
      </section>

      <style>{`
        .job-list-page {
          padding: 40px;
          max-width: 1200px;
          margin: 0 auto;
        }

        /* SMALL BACK ARROW */
        .back-arrow {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          border: none;
          font-size: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255,255,255,0.25);
          backdrop-filter: blur(4px);
          color: white;
          cursor: pointer;
          margin-bottom: 20px;
          transition: 0.2s;
        }

        .back-arrow:hover {
          background: rgba(255,255,255,0.45);
        }

        .hero {
          padding: 40px;
          border-radius: 24px;
          background: linear-gradient(135deg, var(--deep-blue), var(--secondary-teal));
          color: white;
          margin-bottom: 30px;
          position: relative;
        }

        .hero-content {
          margin-top: 10px;
        }

        .hero .eyebrow {
          text-transform: uppercase;
          letter-spacing: 0.08em;
          opacity: 0.8;
          font-size: 13px;
        }

        .hero h1 {
          margin: 8px 0;
          font-size: 36px;
        }

        .hero .subtitle {
          max-width: 520px;
          color: rgba(255,255,255,0.8);
        }

        .filters {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
          gap: 16px;
          margin-bottom: 30px;
        }

        .filters input,
        .filters select {
          padding: 12px;
          border: 2px solid var(--soft-gray);
          border-radius: 10px;
          font-size: 14px;
        }

        .job-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 20px;
        }

        @media (max-width: 768px) {
          .job-list-page {
            padding: 20px;
          }
        }
      `}</style>
    </div>
  );
}
