const express = require("express");
const router = express.Router();
const { getExchangeRate } = require("../services/currencyService");

router.get("/:currency", async (req, res) => {
  try {
    const currency = req.params.currency.toUpperCase();
    const exchangeRate = await getExchangeRate(currency);

    if (!exchangeRate) {
      return res
        .status(400)
        .json({ message: "Invalid or unsupported currency" });
    }

    res.json({ baseCurrency: "LKR", targetCurrency: currency, exchangeRate });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
