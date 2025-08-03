require("dotenv").config();

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const connectDatabase = require("./config/db");

const authRoutes = require("./routes/auth");
const adminRoutes = require("./routes/admin");
const transactionRoutes = require("./routes/transactions");
const budgetRoutes = require("./routes/budget");
const budgetRecommendations = require("./routes/budget-recommendations");
const reportsRoutes = require("./routes/reports");
const notificationsRoutes = require("./routes/notifications");
const goalsRoutes = require("./routes/goals");
const savingsRoutes = require("./routes/savings");
const currencyRoutes = require("./routes/currency");

const app = express();

//Middleware config
app.use(express.json());
app.use(cors());
app.use(morgan("dev"));

//Database connection
connectDatabase();

//Routes
app.use("/auth", authRoutes);
app.use("/admin", adminRoutes);
app.use("/transaction", transactionRoutes);
app.use("/budgets", budgetRoutes);
app.use("/budget-recommendations", budgetRecommendations);
app.use("/reports", reportsRoutes);
app.use("/notifications", notificationsRoutes);
app.use("/goals", goalsRoutes);
app.use("/savings", savingsRoutes);
app.use("/exchange", currencyRoutes);
//Server running only if test cases not running
if (process.env.NODE_ENV !== "test") {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}
module.exports = app;
