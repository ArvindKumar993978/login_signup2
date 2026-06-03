const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

/* =========================
   ✅ SIGNUP
========================= */
router.post("/signup", async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log("📦 BODY:", req.body);

    // validation
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }

    // check existing user
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "User already exists" });
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // save user
    const user = await User.create({
      email,
      password: hashedPassword,
    });

    console.log("✅ USER SAVED:", user);

    res.status(201).json({
      message: "User created successfully",
      userId: user._id,
    });

  } catch (err) {
    console.log("❌ SIGNUP ERROR:", err);
    res.status(500).json({ error: "Signup failed" });
  }
});

/* =========================
   ✅ LOGIN
========================= */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ error: "Invalid password" });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      token,
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Login failed" });
  }
});

/* =========================
   ✅ GET ALL USERS
========================= */
router.get("/users", async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

/* =========================
   ✅ GET USER BY ID
========================= */
router.get("/user/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(user);

  } catch (err) {
    res.status(500).json({ error: "Error fetching user" });
  }
});

module.exports = router;