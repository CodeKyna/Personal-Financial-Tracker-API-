const express = require("express");
const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");
const router = express.Router();
const Transaction = require("../models/Transaction");
const authMiddleware = require("../middlewares/auth");

router.get("/download", authMiddleware, async (req, res) => {
  try {
    const { startDate, endDate, category, tags } = req.query;

    let filters = { userId: req.user.id };
    if (startDate && endDate) {
      filters.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }
    if (category) {
      filters.category = category;
    }
    if (tags) {
      filters.tags = { $in: tags.split(",") };
    }

    const transactions = await Transaction.find(filters);

    const doc = new PDFDocument();
    const filePath = path.join(
      __dirname,
      `../reports/financial_report_${req.user.id}.pdf`
    );
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    doc.fontSize(18).text("Financial Report", { align: "center" }).moveDown();
    doc
      .fontSize(12)
      .text(`Generated on: ${new Date().toLocaleDateString()}`)
      .moveDown();

    if (startDate && endDate) {
      doc.fontSize(12).text(`Date Range: ${startDate} - ${endDate}`).moveDown();
    }
    if (category) {
      doc.fontSize(12).text(`Category: ${category}`).moveDown();
    }
    if (tags) {
      doc.fontSize(12).text(`Tags: ${tags}`).moveDown();
    }

    doc.fontSize(14).text("Transactions:", { underline: true }).moveDown();
    transactions.forEach((t) => {
      doc
        .fontSize(12)
        .text(
          `- ${t.date.toISOString().split("T")[0]}: ${t.category} - $${
            t.amount
          } (${t.tags.join(", ")})`
        );
    });

    let totalIncome = transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);
    let totalExpense = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);

    doc
      .moveDown()
      .fontSize(14)
      .text("Summary:", { underline: true })
      .moveDown();
    doc.fontSize(12).text(`Total Income: $${totalIncome}`);
    doc.fontSize(12).text(` Total Expenses: $${totalExpense}`);
    doc
      .fontSize(12)
      .text(`Net Balance: $${totalIncome - totalExpense}`)
      .moveDown();

    doc.end();

    stream.on("finish", () => {
      res.download(filePath, `financial_report.pdf`, (err) => {
        if (!err) fs.unlinkSync(filePath);
      });
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
