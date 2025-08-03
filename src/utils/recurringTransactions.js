const cron = require("node-cron");
const Transaction = require("../models/Transaction");

// Function to add recurring transactions
const processRecurringTransactions = async () => {
  try {
    const today = new Date();
    const transactions = await Transaction.find({
      "recurring.isRecurring": true,
      "recurring.endDate": { $gte: today },
    });

    transactions.forEach(async (transaction) => {
      let nextDate = new Date(transaction.date);
      switch (transaction.recurring.frequency) {
        case "daily":
          nextDate.setDate(nextDate.getDate() + 1);
          break;
        case "weekly":
          nextDate.setDate(nextDate.getDate() + 7);
          break;
        case "monthly":
          nextDate.setMonth(nextDate.getMonth() + 1);
          break;
      }

      if (nextDate <= transaction.recurring.endDate) {
        const newTransaction = new Transaction({
          ...transaction.toObject(),
          _id: undefined, // Create a new transaction
          date: nextDate,
        });
        await newTransaction.save();
      }
    });
  } catch (error) {
    console.error("Error processing recurring transactions:", error);
  }
};

// Schedule the job to run at midnight daily
cron.schedule("0 0 * * *", processRecurringTransactions);

module.exports = processRecurringTransactions;
