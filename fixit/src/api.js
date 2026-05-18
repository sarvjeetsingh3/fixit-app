import axios from "axios";

const API = axios.create({ baseURL: "https://fixit-backend-4ly5.onrender.com/api" });

API.interceptors.request.use((req) => {
  const user = JSON.parse(sessionStorage.getItem("fixit_user") || "{}");
  if (user.token) req.headers.Authorization = `Bearer ${user.token}`;
  return req;
});

// AUTH
export const register    = (data) => API.post("/auth/register", data);
export const login       = (data) => API.post("/auth/login", data);
export const getMe       = ()     => API.get("/auth/me");

// PROBLEMS
export const getProblems    = (params)         => API.get("/problems", { params });
export const getProblem     = (id)             => API.get(`/problems/${id}`);
export const createProblem  = (data)           => API.post("/problems", data);
export const updateStatus   = (id, data)       => API.patch(`/problems/${id}/status`, data);
export const deleteProblem  = (id)             => API.delete(`/problems/${id}`);
export const getAnalytics   = ()               => API.get("/problems/admin/analytics");
export const upvoteProblem  = (id)             => API.post(`/problems/${id}/upvote`);
export const addComment     = (id, text)       => API.post(`/problems/${id}/comments`, { text });
export const deleteComment  = (id, cId)        => API.delete(`/problems/${id}/comments/${cId}`);
export const assignProblem  = (id, techId)     => API.patch(`/problems/${id}/assign`, { technicianId: techId });
export const unassignProblem= (id)             => API.patch(`/problems/${id}/unassign`);

// USERS
export const getProfile      = ()           => API.get("/users/profile");
export const updateProfile   = (data)       => API.patch("/users/profile", data);
export const getLeaderboard  = ()           => API.get("/users/leaderboard");
export const getAllUsers      = ()           => API.get("/users");
export const getTechnicians  = ()           => API.get("/users/technicians");
export const updateUserRole  = (id, role)   => API.patch(`/users/${id}/role`, { role });
export const deleteUser      = (id)         => API.delete(`/users/${id}`);

// ANNOUNCEMENTS
export const getAnnouncements   = ()           => API.get("/announcements");
export const getAllAnnouncements = ()           => API.get("/announcements/all");
export const createAnnouncement = (data)       => API.post("/announcements", data);
export const toggleAnnouncement = (id, active) => API.patch(`/announcements/${id}`, { active });
export const deleteAnnouncement = (id)         => API.delete(`/announcements/${id}`);