const mongoose = require("mongoose");

const announcementSchema = new mongoose.Schema({
  title:    { type: String, required: true, trim: true },
  message:  { type: String, required: true, trim: true },
  type:     { type: String, enum: ["info","warning","success","urgent"], default: "info" },
  active:   { type: Boolean, default: true },
  createdBy:{ type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });

module.exports = mongoose.model("Announcement", announcementSchema);