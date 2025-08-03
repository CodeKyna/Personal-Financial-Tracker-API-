const express = require("express");
const router = express.Router();

const Transaction = require("../models/Transaction");
const Budget = require("../models/Budget");
const authMiddleware = require("../middlewares/auth");

router.post("/", authMiddleware, async (req, res) => {
  try {
    const transaction = new Transaction({ userId: req.user.id, ...req.body });
    await transaction.save();

    const budget = await Budget.findOne({
      userId: req.user.id,
      category: req.body.category,
      month: new Date().toISOString().slice(0, 7),
    });

    if (budget) {
      budget.spent += req.body.amount;
      await budget.save();

      if (budget.spent >= budget.amount * 0.9) {
        console.log(`Warning: Near budget limit for ${budget.category}`);
      }
      if (budget.spent >= budget.amount) {
        console.log(`Alert: Budget exceeded for ${budget.category}`);
      }
    }

    res.status(202).json(transaction);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/", authMiddleware, async (req, res) => {
  try {
    const { category, tags } = req.query;
    console.log(req.query);
    const query = { userId: req.user.id };
    if (category) query.category = category;
    if (tags) query.tags = { $in: tags.split(",") };

    const transaction = await Transaction.find(query);
    res.json(transaction);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });
    if (!transaction)
      return res.status(404).json({ message: "Transaction not found" });
    res.json(transaction);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true }
    );
    if (!transaction)
      return res.status(404).json({ message: "Transaction not found" });
    res.json(transaction);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });
    if (!transaction)
      return res.status(404).json({ message: "Transaction not found" });
    res
      .status(200)
      .json(
        "Transaction deletion success. Deleted transaction id " +
          transaction._id
      );
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
