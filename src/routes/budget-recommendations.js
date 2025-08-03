const express = require("express");
const router = express.Router();
const Transaction = require("../models/Transaction");
const Budget = require("../models/Budget");
const authMiddleware = require("../middlewares/auth");

router.get("/", authMiddleware, async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.user.id });

    let spendingTrends = {};
    transactions.forEach((t) => {
      if (!spendingTrends[t.category]) spendingTrends[t.category] = [];
      spendingTrends[t.category].push(t.amount);
    });

    let recommendations = [];
    for (let category in spendingTrends) {
      const totalSpent = spendingTrends[category].reduce((a, b) => a + b, 0);
      const avgSpent = totalSpent / spendingTrends[category].length;

      const budget = await Budget.findOne({ userId: req.user.id, category });
      const recommendedBudget = budget
        ? Math.max(avgSpent, budget.amount)
        : avgSpent;

      recommendations.push({ category, recommendedBudget });
    }

    res.json(recommendations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
