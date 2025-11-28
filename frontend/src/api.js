const API_BASE = "http://localhost:5000/api";
const AUTH_BASE = `${API_BASE}/auth`;

async function handleResponse(res) {
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.msg || "Request failed");
  }
  return data;
}

const isFormData = (body) =>
  typeof FormData !== "undefined" && body instanceof FormData;

async function authorizedFetch(url, options = {}) {
  const token = localStorage.getItem("token");
  const headers = { ...(options.headers || {}) };

  if (!isFormData(options.body) && options.method && options.method !== "GET") {
    headers["Content-Type"] = headers["Content-Type"] || "application/json";
  }

  if (token) headers.Authorization = `Bearer ${token}`;

  return fetch(url, { ...options, headers });
}

export async function signup(name, email, password, confirmPassword, role = "Applicant") {
  const res = await fetch(`${AUTH_BASE}/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password, confirmPassword, role }),
  });
  return handleResponse(res);
}

export async function login(email, password) {
  const res = await fetch(`${AUTH_BASE}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return handleResponse(res);
}

export async function getProfile() {
  const res = await authorizedFetch(`${API_BASE}/profile`, { method: "GET" });
  return handleResponse(res);
}

export async function updateProfile(formData) {
  const res = await authorizedFetch(`${API_BASE}/profile`, {
    method: "POST",
    body: formData,
  });
  return handleResponse(res);
}

export async function getJobs(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, value);
    }
  });
  const query = params.toString();
  const url = query ? `${API_BASE}/jobs?${query}` : `${API_BASE}/jobs`;
  const res = await fetch(url);
  return handleResponse(res);
}

export async function getJob(id) {
  const res = await fetch(`${API_BASE}/jobs/${id}`);
  return handleResponse(res);
}

export async function getMyJobs() {
  const res = await authorizedFetch(`${API_BASE}/jobs/me/list`, { method: "GET" });
  return handleResponse(res);
}

export async function createJob(payload) {
  const res = await authorizedFetch(`${API_BASE}/jobs`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function updateJob(id, payload) {
  const res = await authorizedFetch(`${API_BASE}/jobs/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function deleteJob(id) {
  const res = await authorizedFetch(`${API_BASE}/jobs/${id}`, {
    method: "DELETE",
  });
  return handleResponse(res);
}

export async function applyToJob(formData) {
  const res = await authorizedFetch(`${API_BASE}/applications`, {
    method: "POST",
    body: formData,
  });
  return handleResponse(res);
}

export async function getMyApplications() {
  const res = await authorizedFetch(`${API_BASE}/applications/me`, {
    method: "GET",
  });
  return handleResponse(res);
}

export async function getJobApplications(jobId) {
  const res = await authorizedFetch(`${API_BASE}/applications/job/${jobId}`, {
    method: "GET",
  });
  return handleResponse(res);
}

export async function updateApplicationStatus(id, status) {
  const res = await authorizedFetch(`${API_BASE}/applications/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
  return handleResponse(res);
}

export async function adminGetUsers() {
  const res = await authorizedFetch(`${API_BASE}/admin/users`, { method: "GET" });
  return handleResponse(res);
}

export async function adminApproveUser(id) {
  const res = await authorizedFetch(`${API_BASE}/admin/users/${id}/approve`, {
    method: "PATCH",
  });
  return handleResponse(res);
}

export async function adminDeleteJob(id) {
  const res = await authorizedFetch(`${API_BASE}/admin/jobs/${id}`, {
    method: "DELETE",
  });
  return handleResponse(res);
}
