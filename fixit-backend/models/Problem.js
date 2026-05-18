const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema({
  user:     { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  text:     { type: String, required: true, trim: true },
  createdAt:{ type: Date, default: Date.now },
});

const problemSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  category:    { type: String, required: true, enum: ["infrastructure","safety","cleanliness","lighting","roads","other"] },
  status:      { type: String, default: "pending", enum: ["pending","reviewing","in-progress","resolved","rejected"] },
  priority:    { type: String, default: "medium", enum: ["low","medium","high"] },
  location:    { type: String, default: "" },
  lat:         { type: Number, default: 0 },
  lng:         { type: Number, default: 0 },
  image:       { type: String, default: "" },
  images:      [{ type: String }],
  adminNote:   { type: String, default: "" },
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  resolvedAt:  { type: Date },
  upvotes:     [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  comments:    [commentSchema],

  // Technician assignment
  assignedTo:  { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  assignedAt:  { type: Date, default: null },
}, { timestamps: true });

module.exports = mongoose.model("Problem", problemSchema);