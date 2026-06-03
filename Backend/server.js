const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const connectDB = require("./db");
connectDB();

const app = express();

/* =========================
   MIDDLEWARE
========================= */
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// log requests
app.use((req, res, next) => {
  console.log("➡️", req.method, req.url);
  next();
});

/* =========================
   ROUTES
========================= */
app.use("/api/auth", require("./routes/auth"));

/* =========================
   SERVER START
========================= */
app.listen(5002, () => {
  console.log("🚀 Server running on port 5002");
});