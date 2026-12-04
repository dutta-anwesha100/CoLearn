# CoLearn API Documentation

## Overview

CoLearn is a community education platform designed to connect students and educators.

This document describes the available backend API endpoints.

**Base URL:** `http://localhost:3000`

**Technology Stack:**

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs

## Authentication

CoLearn uses JSON Web Tokens (JWT) for user authentication.

Protected endpoints require the following HTTP header:

`Authorization: Bearer <your-jwt-token>`

## 1. User Registration

**Endpoint:** `/api/auth/register`

**Method:** `POST`

**Authentication:** Not required.

### Request Body

```json
{
  "name": "Test Student",
  "email": "teststudent@example.com",
  "password": "Password123",
  "role": "student",
  "phone": "9876543210"
}
```

### Fields

| Field    | Required | Description                                    |
| -------- | -------- | ---------------------------------------------- |
| name     | Yes      | User's name                                    |
| email    | Yes      | User's email address                           |
| password | Yes      | Minimum 8 characters                           |
| role     | No       | `student` or `educator`; defaults to `student` |
| phone    | No       | User's phone number                            |

### Successful Response

**Status:** `201 Created`

```json
{
  "message": "User registered successfully!",
  "user": {
    "id": "USER_ID",
    "name": "Test Student",
    "email": "teststudent@example.com",
    "role": "student",
    "phone": "9876543210"
  }
}
```

### Possible Error Responses

| Status | Meaning                  |
| ------ | ------------------------ |
| 400    | Invalid or missing input |
| 409    | Email already registered |
| 500    | Internal server error    |

## 2. User Login

**Endpoint:** `/api/auth/login`

**Method:** `POST`

**Authentication:** Not required.

### Request Body

```json
{
  "email": "teststudent@example.com",
  "password": "Password123"
}
```

### Successful Response

**Status:** `200 OK`

```json
{
  "message": "Login successful!",
  "token": "JWT_TOKEN",
  "user": {
    "id": "USER_ID",
    "name": "Test Student",
    "email": "teststudent@example.com",
    "role": "student"
  }
}
```

### Possible Error Responses

| Status | Meaning                   |
| ------ | ------------------------- |
| 400    | Missing or invalid input  |
| 401    | Invalid email or password |
| 500    | Internal server error     |

## 3. Get User Profile

**Endpoint:** `/api/auth/profile`

**Method:** `GET`

**Authentication:** Required.

### Request Headers

```http
Authorization: Bearer <your-jwt-token>
```

### Successful Response

**Status:** `200 OK`

```json
{
  "message": "Access granted!",
  "user": {
    "userId": "USER_ID",
    "role": "student",
    "iat": 1790000000,
    "exp": 1790086400
  }
}
```

### Possible Error Responses

| Status | Meaning                           |
| ------ | --------------------------------- |
| 401    | Missing, invalid or expired token |

## Authentication and Authorization Flow

1. A user registers using the registration endpoint.
2. The user's password is hashed using bcryptjs before being stored in MongoDB.
3. The user logs in using their registered email and password.
4. The server verifies the password and generates a JWT.
5. The client sends the JWT with subsequent protected requests using the Authorization header.
6. The `protect` middleware verifies the JWT and attaches the decoded user information to `req.user`.
7. The `authorize` middleware checks whether the authenticated user's role permits access to a particular endpoint.

## Security Measures

- Passwords are hashed using bcryptjs.
- JWTs are used for authentication.
- JWTs expire after one day.
- Password hashes are excluded from ordinary Mongoose query results.
- Role-based authorization restricts access to permitted users.
- Sensitive environment variables are stored in `.env`.
