const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const app = express();

app.use(cors({ origin: ["http://localhost:5173", "https://fixit-app-nine.vercel.app"], credentials: true }));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use("/api/auth",          require("./routes/auth"));
app.use("/api/problems",      require("./routes/problems"));
app.use("/api/users",         require("./routes/users"));
app.use("/api/announcements", require("./routes/announcements"));

app.get("/", (req, res) => res.json({ status: "FixIt API running ✅" }));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected");
    app.listen(process.env.PORT || 5000, () =>
      console.log(`🚀 Server running on port ${process.env.PORT || 5000}`)
    );
  })
  .catch((err) => console.error("❌ MongoDB error:", err));