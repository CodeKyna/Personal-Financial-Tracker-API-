const mongoose = require("mongoose");
const request = require("supertest");
const app = require("../index");
const User = require("../models/User");
const connectDatabase = require("../config/db");
const { test } = require("@jest/globals");
const bcrypt = require("bcryptjs");

beforeAll(async () => {
  const dbURI = (process.env.MONGO_URI = "mongodb://localhost:27017/testdb");

  let conn = await mongoose.connect(dbURI);
  console.log(`Connect to the ${conn.connection.name}`);

  const password = await bcrypt.hash("password123", 10);
  user = new User({
    username: "loginuser",
    email: "loginuser@example.com",
    password: password,
    role: "user",
  });
  await user.save();
});

afterAll(async () => {
  await mongoose.connection.db.dropDatabase();
  await mongoose.connection.close();
});

describe("POST /register", () => {
  test("should register a new user successfully", async () => {
    const newUser = {
      username: "testuser",
      email: "testuser@example.com",
      password: "password123",
      role: "user",
    };

    const response = await request(app).post("/auth/register").send(newUser);

    expect(response.status).toBe(201);
    expect(response.body.message).toBe("User registered successfully");

    const user = await User.findOne({ email: newUser.email });
    expect(user).not.toBeNull();
    expect(user.username).toBe(newUser.username);
  });
  test("should return an error if the email is already taken", async () => {
    const existingUser = new User({
      username: "existinguser",
      email: "existinguser@example.com",
      password: "password123",
      role: "user",
    });
    await existingUser.save();

    const newUser = {
      username: "newuser",
      email: "existinguser@example.com",
      password: "password123",
      role: "user",
    };

    const response = await request(app).post("/auth/register").send(newUser);

    expect(response.status).toBe(400);
    expect(response.body.error).toContain("duplicate key error");
  });
  test("should return an error if required fields are missing", async () => {
    const incompleteUser = {
      username: "incompleteuser",
      email: "incompleteuser@example.com",
    };

    const response = await request(app)
      .post("/auth/register")
      .send(incompleteUser);

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Password is required");
  });
}, 10000);

describe("POST /login", () => {
  it("should login successfully with valid credentials", async () => {
    const loginUser = {
      email: "loginuser@example.com",
      password: "password123",
    };

    const response = await request(app).post("/auth/login").send(loginUser);

    expect(response.status).toBe(200);
    expect(response.body.token).toBeDefined();
    expect(response.body.user.username).toBe(user.username);
    expect(response.body.user.role).toBe(user.role);
  });

  it("should return an error if the user is not found", async () => {
    const loginUser = {
      email: "nonexistentuser@example.com",
      password: "password123",
    };

    const response = await request(app).post("/auth/login").send(loginUser);

    expect(response.status).toBe(400);
    expect(response.body.messege).toBe("User not found");
  });

  it("should return an error if the password is incorrect", async () => {
    const loginUser = {
      email: "loginuser@example.com",
      password: "wrongpassword",
    };

    const response = await request(app).post("/auth/login").send(loginUser);

    expect(response.status).toBe(400);
    expect(response.body.messege).toBe("Invalid Credentials");
  });

  it("should return an error if email or password is missing", async () => {
    const loginUser = {
      email: "loginuser@example.com",
      // Missing password
    };

    const response = await request(app).post("/auth/login").send(loginUser);

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Password is required");
  });
}, 10000);
