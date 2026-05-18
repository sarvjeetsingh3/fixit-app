const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
  name:          { type: String, required: true, trim: true },
  email:         { type: String, required: true, unique: true, lowercase: true },
  password:      { type: String, required: true, minlength: 6 },
  role:          { type: String, enum: ["user", "admin", "technician"], default: "user" },
  avatar:        { type: String, default: "" },
  reportsCount:  { type: Number, default: 0 },
  resolvedCount: { type: Number, default: 0 },
  // Technician specific
  specialization: { type: String, default: "" }, // e.g. "roads", "lighting"
  jobsAssigned:   { type: Number, default: 0 },
  jobsCompleted:  { type: Number, default: 0 },
}, { timestamps: true });

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.matchPassword = async function (entered) {
  return await bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model("User", userSchema);