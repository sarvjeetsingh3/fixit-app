const router = require("express").Router();
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { protect } = require("../middleware/auth");

const genToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

// Register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role, adminCode } = req.body;
    if (await User.findOne({ email }))
      return res.status(400).json({ message: "Email already exists" });

    let userRole = "user";
    if (role === "admin"      && adminCode === process.env.ADMIN_CODE)      userRole = "admin";
    if (role === "technician" && adminCode === process.env.TECHNICIAN_CODE) userRole = "technician";

    const user = await User.create({ name, email, password, role: userRole });
    res.status(201).json({
      _id: user._id, name: user.name, email: user.email,
      role: user.role, token: genToken(user._id),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: "Invalid email or password" });

    res.json({
      _id: user._id, name: user.name, email: user.email,
      role: user.role, token: genToken(user._id),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get current user
router.get("/me", protect, async (req, res) => {
  res.json(req.user);
});

module.exports = router;