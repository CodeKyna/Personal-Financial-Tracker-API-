const express = require("express");
const router = express.Router();
const Budget = require("../models/Budget");
const Transaction = require("../models/Transaction");
const authMiddleware = require("../middlewares/auth");

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { category, amount, month } = req.body;

    const existingBudget = await Budget.findOne({
      userId: req.user.id,
      category,
      month,
    });
    if (existingBudget)
      return res
        .status(400)
        .json({ message: "Budget for this category already set" });

    const budget = new Budget({ userId: req.user.id, category, amount, month });
    await budget.save();
    res.status(201).json(budget);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/", authMiddleware, async (req, res) => {
  try {
    const budgets = await Budget.find({ userId: req.user.id });
    res.json(budgets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/:category/:month", authMiddleware, async (req, res) => {
  try {
    const budget = await Budget.findOne({
      userId: req.user.id,
      category: req.params.category,
      month: req.params.month,
    });

    if (!budget) return res.status(404).json({ message: "Budget not found" });
    res.json(budget);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const budget = await Budget.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true }
    );

    if (!budget) return res.status(404).json({ message: "Budget not found" });
    res.json(budget);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const budget = await Budget.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!budget) return res.status(404).json({ message: "Budget not found" });
    res.json({ message: "Budget deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
