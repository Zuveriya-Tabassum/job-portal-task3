import React, { useState, useEffect } from "react";
import { signup } from "../api";
import { Link, useNavigate } from "react-router-dom";

export default function Signup() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "Applicant",
  });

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

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function submit(e) {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    try {
      const res = await signup(
        form.name,
        form.email,
        form.password,
        form.confirmPassword,
        form.role
      );

      if (res.success && res.user && res.token) {
        alert("Account created successfully!");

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
        alert(res.msg || "Signup failed");
      }
    } catch (err) {
      alert("Signup error: " + err.message);
    }
  }

  return (
    <div className="scroll-container">
      <div className="left-side">
        <div className="form-card">
          <h2>Create an Account</h2>
          <p>Sign up and unlock your potential!</p>

          <form onSubmit={submit}>
            <input name="name" value={form.name} onChange={handleChange} placeholder="Full Name" required />

            <input name="email" value={form.email} onChange={handleChange} placeholder="Email Address" type="email" required />

            <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Password" required />

            <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} placeholder="Confirm Password" required />

            <select name="role" value={form.role} onChange={handleChange}>
              <option>Applicant</option>
              <option>Employer</option>
              <option>Admin</option>
            </select>

            <button type="submit">Sign Up</button>
          </form>

          <p>
            Already signed up?{" "}
            <Link to="/" style={{ color: colors.aqua, fontWeight: 600 }}>
              Click to Login
            </Link>
          </p>
        </div>
      </div>

      <div className="right-side">
        <img
          src="https://unblast.com/wp-content/uploads/2022/11/Man-Going-to-Work-Illustration.jpg"
          alt="Job Portal Illustration"
        />
      </div>
    </div>
  );
}
