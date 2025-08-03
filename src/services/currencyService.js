const axios = require("axios");
require("dotenv").config();

const API_KEY = process.env.API_KEY_CURRENCY;
const BASE_CURRENCY = "LKR";

async function getExchangeRate(targetCurrency) {
  try {
    const response = await axios.get(
      `https://v6.exchangerate-api.com/v6/${API_KEY}/latest/${BASE_CURRENCY}`
    );
    return response.data.conversion_rates[targetCurrency] || null;
  } catch (error) {
    console.error("Error fetching exchange rate:", error);
    return null;
  }
}

async function convertToBaseCurrency(amount, currency) {
  if (currency === BASE_CURRENCY)
    return { convertedAmount: amount, exchangeRate: 1 };

  const exchangeRate = await getExchangeRate(currency);
  if (!exchangeRate) return { convertedAmount: null, exchangeRate: null };

  return {
    convertedAmount: amount / exchangeRate,
    exchangeRate,
  };
}

module.exports = { getExchangeRate, convertToBaseCurrency };
