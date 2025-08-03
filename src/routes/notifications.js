const express = require("express");
const router = express.Router();
const Transaction = require("../models/Transaction");
const Budget = require("../models/Budget");
const authMiddleware = require("../middlewares/auth");

router.get("/alerts", authMiddleware, async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.user.id });

    let alerts = [];
    for (let t of transactions) {
      const budget = await Budget.findOne({
        userId: req.user.id,
        category: t.category,
      });

      if (budget && t.amount > budget.amount * 1.5) {
        alerts.push({
          message: `Unusual spending detected in ${t.category}: $${t.amount} (Budget: $${budget.amount})`,
        });
      }
    }

    res.json({ alerts });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
