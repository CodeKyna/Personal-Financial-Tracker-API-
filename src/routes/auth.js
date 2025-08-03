const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const router = express.Router();
require("dotenv").config();

router.post("/register", async (req, res) => {
  try {
    const { username, email, password, role } = req.body;
    if (!password || password == "") {
      return res.status(400).json({ error: "Password is required" });
    }
    const hashPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ username, email, password: hashPassword, role });
    await newUser.save();

    res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Password is required" });
    }
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ messege: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ messege: "Invalid Credentials" });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );
    res
      .json({
        token,
        user: { id: user._id, username: user.username, role: user.role },
      })
      .status(200);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
