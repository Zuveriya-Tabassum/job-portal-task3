import React, { useState, useEffect } from "react";
import { login } from "../api";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const nav = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (user?.role) {
      if (user.role === "Applicant") nav("/applicant-dashboard", { replace: true });
      else if (user.role === "Employer") nav("/employer-dashboard", { replace: true });
      else if (user.role === "Admin") nav("/admin-dashboard", { replace: true });
    }
  }, []);

  const colors = {
    aqua: "var(--primary-light)",
    teal: "var(--secondary-teal)",
    deepBlue: "var(--deep-blue)",
    softGray: "var(--soft-gray)",
  };

  const submit = async (e) => {
    e.preventDefault();

    try {
      const res = await login(email, password);
      if (res.success && res.user && res.token) {
        localStorage.setItem("user", JSON.stringify(res.user));
        localStorage.setItem("token", res.token);

        const role = res.user.role;

        if (role === "Applicant")
          nav("/applicant-dashboard", { replace: true });
        else if (role === "Employer")
          nav("/employer-dashboard", { replace: true });
        else if (role === "Admin")
          nav("/admin-dashboard", { replace: true });
        else nav("/", { replace: true });
      } else {
        window.alert(res.msg || "Login failed");
      }
    } catch (err) {
      console.error("Login Error:", err);
      window.alert(err.message || "Login failed");
    }
  };

  return (
    <div className="scroll-container">
      <div className="left-side">
        <div className="form-card">
          <h2>Login to Your Account</h2>

          <form onSubmit={submit}>
            <input
              placeholder="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <input
              placeholder="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button type="submit">Login</button>
          </form>

          <p>
            Don’t have an account?{" "}
            <Link to="/signup" style={{ color: colors.aqua, fontWeight: 600 }}>
              Sign Up
            </Link>
          </p>
        </div>
      </div>

      <div className="right-side">
        <img
          src="https://eduauraapublic.s3.ap-south-1.amazonaws.com/webassets/images/blogs/highest-paying-jobs-in-india.jpg"
          alt="Login Illustration"
        />
      </div>

      <style>{`
        .scroll-container {
          display: flex;
          height: 100vh;
          width: 100vw;
          overflow: hidden;
          background: white;
        }

        .left-side {
          flex: 1;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 40px;
        }

        .form-card {
          width: 100%;
          max-width: 400px;
          display: flex;
          flex-direction: column;
        }

        .form-card h2 {
          font-size: 28px;
          font-weight: 700;
          margin-bottom: 12px;
          color: ${colors.deepBlue};
        }

        input {
          width: 100%;
          padding: 12px;
          margin-bottom: 12px;
          border: 2px solid ${colors.teal};
          border-radius: 8px;
          font-size: 15px;
          outline: none;
          transition: 0.2s;
        }

        input:focus {
          border-color: ${colors.deepBlue};
          box-shadow: 0 0 6px rgba(15,74,81,0.2);
        }

        button {
          width: 100%;
          padding: 12px;
          margin-top: 10px;
          background: ${colors.deepBlue};
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-size: 16px;
          font-weight: 600;
          transition: 0.2s;
        }

        button:hover {
          background: ${colors.teal};
        }

        .right-side {
          flex: 1;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 40px;
        }

        .right-side img {
          width: 110%;
          height: auto;
          object-fit: contain;
        }

        @media (max-width: 900px) {
          .scroll-container {
            flex-direction: column;
          }
          .left-side, .right-side {
            padding: 20px;
          }
          .right-side img {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}
