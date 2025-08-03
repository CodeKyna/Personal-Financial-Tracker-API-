[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/xIbq4TFL)

# API Documentation

_Developed by: Wimalasena H M K P (IT22005908)_

This document outlines the API's functionality, endpoints, middleware, installation steps, testing, and future enhancements while maintaining best practices for clarity, structure, and usability.

---

## **Admin Endpoints**

- **`GET /admin/dashboard`**  
  Access the admin dashboard.  
  _**Requires**: Admin role._

---

## **User Endpoints**

- **`POST /auth/register`**  
  Register a new user.

- **`POST /auth/login`**  
  Authenticate and log in a user.

---

## Transaction Endpoint

This defines the routes for managing transactions in the application. These routes enable creating, retrieving, updating, and deleting transaction entries while ensuring user authentication and budget integration. Below is an explanation of the various functionalities provided.

### **Dependencies**

- `express`: Used to create the router instance.
- `Transaction`: The model representing a transaction entry.
- `Budget`: The model representing a budget entry (used for budget updates).
- `authMiddleware`: Middleware to ensure that the user is authenticated.

### **1. `POST /transaction/`**

- **Description**: Create a new transaction entry.
- **Middleware**: `authMiddleware` (authentication required).
- **Functionality**:
  - Saves a new transaction to the database for the authenticated user.
  - Updates the related budget entry by increasing the `spent` value if a matching budget entry exists for the category and month.
  - Logs warnings and alerts if the user approaches or exceeds their budget limit.
- **Response**:
  - Returns the created transaction with a status of `202 Accepted`.
  - Returns a `500 Internal Server Error` on failure.

### **2. `GET /transaction/`**

- **Description**: Retrieve all transactions for the authenticated user.
- **Middleware**: `authMiddleware` (authentication required).
- **Query Parameters**:
  - `category`: (optional) Filter transactions by category.
  - `tags`: (optional) Filter transactions by tags (comma-separated).
- **Functionality**:
  - Fetches transactions based on the query parameters.
- **Response**:
  - Returns a list of transactions as a JSON array.
  - Returns a `500 Internal Server Error` on failure.

### **3. `GET /transaction/:id`**

- **Description**: Retrieve a specific transaction by its ID.
- **Middleware**: `authMiddleware` (authentication required).
- **Functionality**:
  - Fetches a transaction for the authenticated user based on its ID.
  - Validates that the transaction exists and belongs to the user.
- **Response**:
  - Returns the transaction details if found.
  - Returns a `404 Not Found` error if the transaction does not exist.
  - Returns a `500 Internal Server Error` on failure.

### **4. `PUT transaction/:id`**

- **Description**: Update an existing transaction by its ID.
- **Middleware**: `authMiddleware` (authentication required).
- **Functionality**:
  - Finds and updates the specified transaction with new data.
  - Ensures the transaction belongs to the authenticated user.
- **Response**:
  - Returns the updated transaction details.
  - Returns a `404 Not Found` error if the transaction does not exist.
  - Returns a `500 Internal Server Error` on failure.

### **5. `DELETE transaction/:id`**

- **Description**: Delete a transaction by its ID.
- **Middleware**: `authMiddleware` (authentication required).
- **Functionality**:
  - Deletes the specified transaction from the database for the authenticated user.
  - Ensures the transaction belongs to the user.
- **Response**:
  - Returns a success message and the ID of the deleted transaction.
  - Returns a `404 Not Found` error if the transaction does not exist.
  - Returns a `500 Internal Server Error` on failure.

### **Budget Integration**

- Each transaction creation (`POST /`) checks the associated budget for the authenticated user.
- If the budget exists:
  - Updates the `spent` value with the transaction amount.
  - Logs warnings if the `spent` value exceeds 90% of the budgeted amount.
  - Logs alerts if the budget is exceeded.

### **Error Handling**

- Provides clear responses with appropriate HTTP status codes:
  - `202 Accepted` for successful creation.
  - `200 OK` for successful retrieval, updates, and deletions.
  - `404 Not Found` for missing resources.
  - `500 Internal Server Error` for server-side issues.

### **Export**

- The router is exported as a module to be used in the main application.

---

## **Budget Management Endpoints**

- **`POST /budget`**  
  Create a new budget entry.  
  _**Requires**: Authentication._

- **`GET /budget`**  
  Retrieve all budget entries.  
  _**Requires**: Authentication._

- **`GET /budget/:id`**  
  Get details of a specific budget entry by ID.  
  _**Requires**: Authentication._

- **`PUT /budget/:id`**  
  Update a specific budget entry.  
  _**Requires**: Authentication._

- **`DELETE /budget/:id`**  
  Delete a specific budget entry.  
  _**Requires**: Authentication._

---

## Goals Route

This defines the route for managing goals within the application. The route enables authenticated users to create goals by specifying the name, target amount, and deadline for the goal.

## **Dependencies**

- `express`: Used to create the router instance.
- `Goal`: The model representing a goal entry.
- `authMiddleware`: Middleware to ensure that the user is authenticated before accessing the route.

### **1. `POST /goals/`**

- **Description**: Create a new goal for the authenticated user.
- **Middleware**: `authMiddleware` (authentication required).
- **Request Body**:
  - `name` (string): The name of the goal.
  - `targetAmount` (number): The target amount for the goal.
  - `deadline` (string, date): The deadline for the goal.
- **Functionality**:
  - A new goal object is created with the `name`, `targetAmount`, `deadline`, and the authenticated user's ID.
  - The goal is saved to the database.
- **Response**:
  - **Success**: Returns the created goal object with a status of `201 Created`.
  - **Failure**: Returns a `500 Internal Server Error` with an error message if an issue occurs during processing.

### **Error Handling**

- Provides clear responses with appropriate HTTP status codes:
  - `201 Created` for successful creation.
  - `500 Internal Server Error` for server-side issues or unexpected errors.

## **Middleware**

- **Authentication Middleware (`authMiddleware`)**  
  Validates user authentication before granting access to protected routes.

- **Role-Based Access Control Middleware (`roleMiddleware`)**  
  Ensures that only authorized roles can access specific endpoints.

---

## **Installation and Setup**

### **Prerequisites**

- Node.js and npm must be installed.
- A MongoDB database.

---

### **Steps to Set Up**

---

## 1. Clone the repository:

```bash
git clone <repository-url>
```

---

## 2. Install Dependencies:

```bash
npm install
```

---

## 3 Set Up the Environment File

Create a .env file with the following keys:
MONGO_URI=mongodb_connection_string
JWT_SECRET=secret_key

---

## 4.Start the Server

```bash
npm start
```

---

## 5.Testing

Run automated Jest tests with the following command:

```bash
 npm test # for unit and intergration testing
 npm run perf #performance testing using artillary
```

---
