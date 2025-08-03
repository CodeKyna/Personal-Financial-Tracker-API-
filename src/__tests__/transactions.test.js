const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../index");
const User = require("../models/User");
const Transaction = require("../models/Transaction");
const Budget = require("../models/Budget");
const jwt = require("jsonwebtoken");
const { test } = require("@jest/globals");
const bcrypt = require("bcryptjs");

const dbURI = "mongodb://localhost:27017/testdb";

describe("Transaction Routes", () => {
  let userToken;
  let userId;
  let transactionId;
  let budgetId;

  beforeAll(async () => {
    // Connect to the local test database
    let conn = await mongoose.connect(dbURI);

    // Setup: Create a user and authenticate to get a token
    const password = await bcrypt.hash("password123", 10);
    const user = await User.create({
      username: "transactionuser",
      email: "transactionuser@example.com",
      password: password,
      role: "user",
    });
    const loginCredentials = {
      email: "transactionuser@example.com",
      password: "password123",
    };

    const res = await request(app).post("/auth/login").send(loginCredentials);
    userId = res.body.user.id;
    userToken = res.body.token;

    // Setup: Create a budget
    const budget = await Budget.create({
      userId: userId,
      category: "Food",
      amount: 500,
      month: "2025-03",
    });

    budgetId = budget._id;
  }, 10000);

  afterAll(async () => {
    // Cleanup: Remove user, budget, and transactions
    await Transaction.deleteMany({});
    await Budget.deleteMany({});
    await User.deleteMany({});
    mongoose.connection.close();
  });

  test("should create a new transaction", async () => {
    const newTransaction = {
      type: "expense",
      amount: 50,
      category: "Food",
      tags: ["groceries"],
      recurring: {
        isRecurring: false,
        frequency: "daily",
        endDate: "",
      },
    };

    const res = await request(app)
      .post("/transaction")
      .set("Authorization", userToken)
      .send(newTransaction);

    expect(res.status).toBe(202);
    expect(res.body).toHaveProperty("userId", userId);
    expect(res.body).toHaveProperty("type", "expense");
    expect(res.body).toHaveProperty("amount", 50);

    // Store the transaction ID for further tests
    transactionId = res.body._id;
  });

  test("should get all transactions", async () => {
    const res = await request(app)
      .get("/transaction")
      .set("Authorization", userToken);

    expect(res.status).toBe(200);
    expect(res.body).toBeInstanceOf(Array);
    expect(res.body.length).toBeGreaterThan(0);
  });

  test("should get a single transaction by ID", async () => {
    const res = await request(app)
      .get(`/transaction/${transactionId}`)
      .set("Authorization", userToken);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("_id", transactionId);
    expect(res.body).toHaveProperty("userId", userId);
  });

  test("should update a transaction", async () => {
    const updatedTransaction = {
      type: "income",
      amount: 100,
      category: "Salary",
      tags: ["work"],
    };

    const res = await request(app)
      .put(`/transaction/${transactionId}`)
      .set("Authorization", userToken)
      .send(updatedTransaction);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("amount", 100);
    expect(res.body).toHaveProperty("category", "Salary");
  });

  test("should delete a transaction", async () => {
    const res = await request(app)
      .delete(`/transaction/${transactionId}`)
      .set("Authorization", userToken);

    expect(res.status).toBe(200);
    expect(res.body).toContain("Transaction deletion success");
  });
}, 10000);
