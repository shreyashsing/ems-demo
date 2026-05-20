# Module: Auth

## Overview

This module handles user authentication.
It allows an admin to sign up and lets both admin and employees log in.

It exists to make sure only valid users can access the system.

---

## What this module does

* Create a new admin account (signup)
* Log in users (admin or employee)
* Check user credentials (email + password)
* Generate a secure token (JWT) after login

---

## What this module does NOT do

* Does not manage employees (handled in Users module)
* Does not protect routes (handled by middleware)
* Does not handle user roles beyond login

---

## How to use

### Signup (Admin only)

```bash
POST /api/auth/signup
```

```json
{
  "name": "Yash",
  "email": "yash@test.com",
  "password": "123456"
}
```

---

### Login

```bash
POST /api/auth/login
```

```json
{
  "email": "yash@test.com",
  "password": "123456"
}
```

Response:

```json
{
  "success": true,
  "token": "JWT_TOKEN",
  "user": {
    "id": "...",
    "name": "Yash",
    "role": "admin"
  }
}
```

---

## Main functions / API

### `signup(data)`

* Creates a new admin user
* Input: name, email, password
* Output: created user info

---

### `login(data)`

* Verifies user credentials
* Input: email, password
* Output: token + user info

---

## Dependencies

* `bcryptjs` → used to hash passwords
* `jsonwebtoken` → used to create login tokens
* `User model` → used to store and fetch users from database

---

## Notes

* Passwords are stored securely using hashing
* JWT token is used for authentication in other modules
* Only admin can sign up (employees are created by admin)

---

## Limitations

* No password reset feature
* No email verification
* Token secret is basic (should be stronger in production)

---

## File structure

```text
auth/
├── auth.controller.js
├── auth.routes.js
├── auth.service.js
```

---
