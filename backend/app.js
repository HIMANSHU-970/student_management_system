
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const app = express();
const path = require("path");

const allowedOrigins = [
  "http://localhost:5173",
   "http://localhost:5174",
  "http://localhost:5175",
  "https://student-management-system-phi-lovat.vercel.app"
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true
}));

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ROUTES
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/student", require("./routes/studentRoutes"));
app.use("/api/teacher", require("./routes/teacherRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/analytics", require("./routes/analyticsRoutes"));
app.use("/api/messages", require("./routes/messageRoutes"));

app.get("/", (req, res) => res.send("🚀 Campus Quantum API Running"));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Internal Server Error"
  });
});

module.exports = app;
