# Taskora Backend API

## Overview

**Taskora** is a task management application that helps individuals organize their responsibilities, manage priorities, and track their productivity.

## Related Links

- **Backend API:** Deployed Backend URL
- **Frontend Application:** Deployed Frontend URL
- **Frontend Repository:** Frontend Github Repository URL

## Technologies Used

- Node.js
- Express
- MongoDB
- Mongoose
- JSON Web Tokens
- bcrypt
- dotenv
- Morgan
- cors
- Jest
- Supertest


## Features

- User registration
- User login and logout
- Authentication middleware
- CRUD API endpoints
- Request validation
- MongoDB relationships
- Rate Limiting
- Clear Error Handling with proper status codes
- Search and filtering
- Automated API tests
- Role-based or ownership-based authorization
- Any other features you want to highlight


## Project Structure

```text
└── backend/
    ├── config/
    │   └── db.js
    ├── controllers/
    │   ├── auth.controller.js
    │   ├── category.controller.js
    │   └── task.controller.js
    ├── middleware/
    │   ├── rateLimiters.js
    │   ├── validateObjectId.js
    │   └── verifyToken.js
    ├── models/
    │   ├── Category.js
    │   ├── Task.js
    │   └── User.js
    ├── routes/
    │   ├── auth.routes.js
    │   ├── category.routes.js
    │   └── task.router.js
    ├── .gitignore
    ├── package-lock.json
    ├── package.json
    ├── README.md
    └── server.js
```

### Folder Responsibilities

| Folder        | Purpose                                         |
| ------------- | ----------------------------------------------- |
| `config`      | Database and application configuration          |
| `controllers` | HTTP request and response handling              |
| `middleware`  | Authentication, validation and error middleware |
| `models`      | Mongoose schemas and models                     |
| `routes`      | Express route definitions                       |
| `tests`       | Automated tests                                 |
| `app.js`      | Express application configuration               |
| `server.js`   | Database connection and server startup          |

## Getting Started

### Prerequisites

Install:

- node.js
- MongoDB locally or a MongoDB Atlas account

## Installation

### 1. Clone the repository

```bash
git clone BACKEND_REPOSITORY_URL
cd BACKEND_REPOSITORY_NAME
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create the environment file

Create `.env` in the root directory:

```env
PORT=3000
MONGODB_URI=your-connection-string
CLIENT_URL=http://localhost:5173
JWT_SECRET=unique-password-no-one-would-guess
```


### 4. Start the development server

```bash
npm run dev
```

The API should be available at:

```text
http://localhost:3000
```

## Database Models

### User

| Field      | Type   | Notes                                |
|------------|--------|--------------------------------------|
| `username` | String | Required, unique, trimmed, lowercase |
| `email`    | String | Required, unique, trimmed, lowercase |
| `password` | String | Required, min: 6                     |

### Category

| Field   | Type     | Notes               |
|---------|----------|---------------------|
| `name`  | String   | Required, trimmed   |
| `color` | String   | Default: #c9a0a0    |
| `user`  | ObjectId | Ref: User, required |

### Task

| Field         | Type     | Notes                                               |
|---------------|----------|-----------------------------------------------------|
| `title`       | String   | Required, trimmed                                   |
| `description` | String   | Trimmed                                             |
| `priority`    | String   | low, medium, high, urgent, (default: medium)        |
| `status`      | String   | pending, in-progress, completed, (default: pending) |
| `dueDate`     | Date     |                                                     |
| `createdBy`   | ObjectId | Ref: User, required                                 |
| `category`    | ObjectId | Ref: Category                                       |


## Entity Relationships

Add your ERD image here:



## API Base URL

Local development:

```text
http://localhost:3000
```

Production:

```text
https://your-deployed-api.com
```

## Endpoints

### User

| Method | Endpoint        | Auth | Description            |
|--------|-----------------|------|------------------------|
| `POST` | `/auth/sign-up` | No   | Create a new account   |
| `POST` | `/auth/sign-in` | No   | Log in and get a token |
| `GET`  | `/auth/me`      | Yes  | Get the current user   |

### Category

| Method   | Endpoint              | Auth | Description          |
|----------|-----------------------|------|----------------------|
| `GET`    | `/api/categories`     | Yes  | List your categories |
| `POST`   | `/api/categories`     | Yes  | Create a category    |
| `PUT`    | `/api/categories/:id` | Yes  | Update a category    |
| `DELETE` | `/api/categories/:id` | Yes  | Delete a category    |

### Task

| Method   | Endpoint           | Auth | Description                        |
|----------|--------------------|------|------------------------------------|
| `GET`    | `/api/tasks`       | Yes  | List your tasks (supports filters) |
| `GET`    | `/api/tasks/stats` | Yes  | Dashboard statistics               |
| `GET`    | `/api/tasks/:id`   | Yes  | Get a single task                  |
| `POST`   | `/api/tasks`       | Yes  | Create a task                      |
| `PUT`    | `/api/tasks/:id`   | Yes  | Update a task                      |
| `DELETE` | `/api/tasks/:id`   | Yes  | Delete a task                      |

## Status Codes
Use these or any other status codes you implemented

| Status | Meaning in this API                |
| -----: | ---------------------------------- |
|  `200` | Successful request                 |
|  `201` | Resource created                   |
|  `400` | Invalid request                    |
|  `401` | Authentication required or invalid |
|  `404` | Resource not found                 |
|  `500` | Unexpected server error            |

## Testing

Run tests:

```bash
npm test
```

Tests should use a dedicated test database or an in-memory database.

## Future Enhancements

- Task collaboration and sharing
- Team workspaces
- Notifications and reminders
- Recurring tasks
- Calendar integration
- File attachments
- Advanced productivity analytics
- Password reset


## Credits
