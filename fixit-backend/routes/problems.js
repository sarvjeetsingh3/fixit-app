const router = require("express").Router();
const Problem = require("../models/Problem");
const User = require("../models/User");
const { protect, adminOnly } = require("../middleware/auth");
const nodemailer = require("nodemailer");

const sendStatusEmail = async (toEmail, toName, problemTitle, newStatus) => {
  if (!process.env.EMAIL_USER) return;
  try {
    const transporter = nodemailer.createTransport({ service:"gmail", auth:{ user:process.env.EMAIL_USER, pass:process.env.EMAIL_PASS } });
    const statusColors = { pending:"#ffe066", reviewing:"#00f5ff", "in-progress":"#c8f135", resolved:"#4ade80", rejected:"#ff4d6d" };
    await transporter.sendMail({
      from:`"FixIt Platform" <${process.env.EMAIL_USER}>`, to:toEmail,
      subject:`Your report status updated — ${newStatus.toUpperCase()}`,
      html:`<div style="background:#080a0f;color:#e8f0fe;padding:32px;font-family:monospace;max-width:500px;margin:0 auto"><div style="background:#c8f135;color:#000;padding:8px 16px;font-size:18px;font-weight:700;margin-bottom:24px">FIXIT PLATFORM</div><p style="margin-bottom:8px">Hi <strong>${toName}</strong>,</p><p style="color:#7a9bb5;margin-bottom:24px">Your problem report status has been updated.</p><div style="border:1px solid #1e2733;padding:16px;margin-bottom:24px"><div style="font-size:11px;color:#3d4f63;margin-bottom:4px">PROBLEM</div><div style="font-size:15px;font-weight:600">${problemTitle}</div></div><div style="border:1px solid #1e2733;padding:16px;margin-bottom:24px"><div style="font-size:11px;color:#3d4f63;margin-bottom:4px">NEW STATUS</div><div style="font-size:15px;font-weight:700;color:${statusColors[newStatus]||"#c8f135"}">${newStatus.toUpperCase()}</div></div><p style="color:#3d4f63;font-size:11px">FixIt Community Problem Solver</p></div>`,
    });
  } catch (err) { console.log("Email error:", err.message); }
};

// GET all problems
router.get("/", protect, async (req, res) => {
  try {
    const { search, status, category, priority, page=1, limit=20 } = req.query;
    const query = {};
    if (req.user.role !== "admin") query.submittedBy = req.user._id;
    if (search)   query.$or = [{ title:{$regex:search,$options:"i"} },{ description:{$regex:search,$options:"i"} },{ location:{$regex:search,$options:"i"} }];
    if (status)   query.status = status;
    if (category) query.category = category;
    if (priority) query.priority = priority;
    const total = await Problem.countDocuments(query);
    const problems = await Problem.find(query)
      .populate("submittedBy","name email")
      .populate("comments.user","name")
      .sort({ createdAt:-1 })
      .skip((page-1)*limit).limit(Number(limit));
    res.json({ problems, total, pages:Math.ceil(total/limit) });
  } catch (err) { res.status(500).json({ message:err.message }); }
});

// GET single problem
router.get("/:id", protect, async (req, res) => {
  try {
    const problem = await Problem.findById(req.params.id)
      .populate("submittedBy","name email")
      .populate("comments.user","name");
    if (!problem) return res.status(404).json({ message:"Not found" });
    res.json(problem);
  } catch (err) { res.status(500).json({ message:err.message }); }
});

// POST create problem
router.post("/", protect, async (req, res) => {
  try {
    const problem = await Problem.create({ ...req.body, submittedBy:req.user._id });
    await User.findByIdAndUpdate(req.user._id, { $inc:{ reportsCount:1 } });
    const populated = await problem.populate("submittedBy","name email");
    res.status(201).json(populated);
  } catch (err) { res.status(500).json({ message:err.message }); }
});

// PATCH update status (admin only)
router.patch("/:id/status", protect, adminOnly, async (req, res) => {
  try {
    const { status, adminNote } = req.body;
    const problem = await Problem.findById(req.params.id).populate("submittedBy","name email");
    if (!problem) return res.status(404).json({ message:"Not found" });
    problem.status = status;
    if (adminNote !== undefined) problem.adminNote = adminNote;
    if (status === "resolved") {
      problem.resolvedAt = new Date();
      await User.findByIdAndUpdate(problem.submittedBy._id, { $inc:{ resolvedCount:1 } });
    }
    await problem.save();
    await sendStatusEmail(problem.submittedBy.email, problem.submittedBy.name, problem.title, status);
    res.json(problem);
  } catch (err) { res.status(500).json({ message:err.message }); }
});

// POST upvote / un-upvote
router.post("/:id/upvote", protect, async (req, res) => {
  try {
    const problem = await Problem.findById(req.params.id);
    if (!problem) return res.status(404).json({ message:"Not found" });
    const idx = problem.upvotes.indexOf(req.user._id);
    if (idx === -1) {
      problem.upvotes.push(req.user._id);
    } else {
      problem.upvotes.splice(idx, 1);
    }
    await problem.save();
    res.json({ upvotes: problem.upvotes.length, upvoted: idx === -1 });
  } catch (err) { res.status(500).json({ message:err.message }); }
});

// POST add comment
router.post("/:id/comments", protect, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text?.trim()) return res.status(400).json({ message:"Comment cannot be empty" });
    const problem = await Problem.findById(req.params.id);
    if (!problem) return res.status(404).json({ message:"Not found" });
    problem.comments.push({ user:req.user._id, text:text.trim() });
    await problem.save();
    await problem.populate("comments.user","name");
    res.json(problem.comments[problem.comments.length - 1]);
  } catch (err) { res.status(500).json({ message:err.message }); }
});

// DELETE comment
router.delete("/:id/comments/:commentId", protect, async (req, res) => {
  try {
    const problem = await Problem.findById(req.params.id);
    if (!problem) return res.status(404).json({ message:"Not found" });
    const comment = problem.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ message:"Comment not found" });
    if (comment.user.toString() !== req.user._id.toString() && req.user.role !== "admin")
      return res.status(403).json({ message:"Not authorized" });
    comment.deleteOne();
    await problem.save();
    res.json({ message:"Deleted" });
  } catch (err) { res.status(500).json({ message:err.message }); }
});

// DELETE problem (admin only)
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    await Problem.findByIdAndDelete(req.params.id);
    res.json({ message:"Deleted" });
  } catch (err) { res.status(500).json({ message:err.message }); }
});

// GET analytics (admin only)
router.get("/admin/analytics", protect, adminOnly, async (req, res) => {
  try {
    const total      = await Problem.countDocuments();
    const byStatus   = await Problem.aggregate([{ $group:{ _id:"$status",   count:{ $sum:1 } } }]);
    const byCategory = await Problem.aggregate([{ $group:{ _id:"$category", count:{ $sum:1 } } }]);
    const byPriority = await Problem.aggregate([{ $group:{ _id:"$priority", count:{ $sum:1 } } }]);
    const recent     = await Problem.find().sort({ createdAt:-1 }).limit(5).populate("submittedBy","name");
    const topUpvoted = await Problem.find().sort({ "upvotes":-1 }).limit(5).populate("submittedBy","name");
    res.json({ total, byStatus, byCategory, byPriority, recent, topUpvoted });
  } catch (err) { res.status(500).json({ message:err.message }); }
});

module.exports = router;