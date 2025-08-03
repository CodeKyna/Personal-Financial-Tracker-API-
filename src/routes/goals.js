const express = require("express");
const router = express.Router();
const Goal = require("../models/Goals");
const authMiddleware = require("../middlewares/auth");

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { name, targetAmount, deadline } = req.body;

    const goal = new Goal({
      userId: req.user.id,
      name,
      targetAmount,
      deadline,
    });

    await goal.save();
    res.status(201).json(goal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
