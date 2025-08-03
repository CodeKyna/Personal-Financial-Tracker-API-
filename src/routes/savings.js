const express = require("express");
const router = express.Router();
const Transaction = require("../models/Transaction");
const Goal = require("../models/Goals");
const authMiddleware = require("../middlewares/auth");

//Allocate Savings Automatically
router.post("/allocate", authMiddleware, async (req, res) => {
  try {
    const { savingsPercentage } = req.body;
    const transactions = await Transaction.find({
      userId: req.user.id,
      type: "income",
    });

    let totalIncome = 0;
    transactions.forEach((t) => (totalIncome += t.amount));

    const totalSavings = (totalIncome * savingsPercentage) / 100;

    const goals = await Goal.find({ userId: req.user.id });
    let remainingSavings = totalSavings;

    for (let goal of goals) {
      const remainingGoalAmount = goal.targetAmount - goal.currentAmount;
      const allocation = Math.min(remainingSavings, remainingGoalAmount);

      goal.currentAmount += allocation;
      remainingSavings -= allocation;

      await goal.save();

      if (remainingSavings <= 0) break;
    }

    res.json({ message: "Savings allocated successfully", remainingSavings });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
