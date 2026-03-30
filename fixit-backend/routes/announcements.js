const router = require("express").Router();
const Announcement = require("../models/Announcement");
const { protect, adminOnly } = require("../middleware/auth");

// GET all active announcements (all users)
router.get("/", protect, async (req, res) => {
  try {
    const announcements = await Announcement.find({ active: true })
      .populate("createdBy", "name")
      .sort({ createdAt: -1 });
    res.json(announcements);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET all announcements (admin)
router.get("/all", protect, adminOnly, async (req, res) => {
  try {
    const announcements = await Announcement.find()
      .populate("createdBy", "name")
      .sort({ createdAt: -1 });
    res.json(announcements);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST create announcement (admin only)
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { title, message, type } = req.body;
    const announcement = await Announcement.create({
      title, message, type, createdBy: req.user._id
    });
    await announcement.populate("createdBy", "name");
    res.status(201).json(announcement);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PATCH toggle active (admin only)
router.patch("/:id", protect, adminOnly, async (req, res) => {
  try {
    const announcement = await Announcement.findByIdAndUpdate(
      req.params.id, { active: req.body.active }, { new: true }
    );
    res.json(announcement);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE announcement (admin only)
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;