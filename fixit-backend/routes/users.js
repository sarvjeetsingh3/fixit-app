const router = require("express").Router();
const User = require("../models/User");
const Problem = require("../models/Problem");
const { protect, adminOnly } = require("../middleware/auth");

// GET my profile + my reports
router.get("/profile", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    const query = req.user.role === "technician"
      ? { assignedTo: req.user._id }
      : { submittedBy: req.user._id };
    const myProblems = await Problem.find(query)
      .populate("assignedTo","name")
      .sort({ createdAt: -1 });
    res.json({ user, problems: myProblems });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PATCH update profile
router.patch("/profile", protect, async (req, res) => {
  try {
    const { name, avatar, specialization } = req.body;
    const update = { name, avatar };
    if (req.user.role === "technician") update.specialization = specialization;
    const user = await User.findByIdAndUpdate(req.user._id, update, { new: true }).select("-password");
    res.json(user);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET leaderboard
router.get("/leaderboard", protect, async (req, res) => {
  try {
    const users = await User.find({ role: "user" })
      .select("name reportsCount resolvedCount createdAt")
      .sort({ reportsCount: -1 })
      .limit(10);
    res.json(users);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET all technicians (admin only) — for assign dropdown
router.get("/technicians", protect, adminOnly, async (req, res) => {
  try {
    const technicians = await User.find({ role: "technician" })
      .select("name email jobsAssigned jobsCompleted specialization")
      .sort({ name: 1 });
    res.json(technicians);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET all users (admin only)
router.get("/", protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PATCH promote/demote user (admin only)
router.patch("/:id/role", protect, adminOnly, async (req, res) => {
  try {
    const { role } = req.body;
    if (!["user", "admin", "technician"].includes(role))
      return res.status(400).json({ message: "Invalid role" });
    if (req.params.id === req.user._id.toString())
      return res.status(400).json({ message: "Cannot change your own role" });
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE user (admin only)
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString())
      return res.status(400).json({ message: "Cannot delete yourself" });
    await User.findByIdAndDelete(req.params.id);
    await Problem.deleteMany({ submittedBy: req.params.id });
    res.json({ message: "User deleted" });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;