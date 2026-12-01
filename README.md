# Kambaz Quizzes: Server

The HTTP API behind Kambaz Quizzes, an integrated quiz and assessment system for the Kambaz learning management system.

## Table of Contents

- [About](#about)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Running the Tests](#running-the-tests)
- [Usage](#usage)
- [Deployment](#deployment)
- [Built Using](#built-using)
- [Authors](#authors)
- [Acknowledgements](#acknowledgements)

## About

Kambaz Quizzes is the CS 5610 final project, extending the existing Kambaz course application with an integrated quiz and assessment system. Faculty members can create quizzes with multiple-choice, true/false, and fill-in-the-blank questions, configure quiz settings such as availability dates, due dates, access codes, and attempt limits, and preview quizzes before publishing them. Students can take published quizzes, while the server automatically grades and stores their submitted attempts.

This repository contains the server-side application, built using Node.js and Express, with MongoDB for data storage. It stores users, courses, modules, assignments, enrollments, quizzes, and quiz attempts, and exposes these resources through a REST API.

The client-side application, built using Next.js, is available in the [webdev-client](https://github.com/savsuth/webdev-client/tree/project) repository. The project design and user documentation are available in [docs/design-and-user-guide.md](https://github.com/savsuth/webdev-client/blob/project/docs/design-and-user-guide.md) in the client repository.

The project is maintained on the `project` branch.

## Getting Started

Follow the steps below to run the server locally using a MongoDB database on your computer.

### Prerequisites

- Node.js and npm installed
- MongoDB Community Server running at `mongodb://127.0.0.1:27017`
- MongoDB Database Tools installed, including `mongoimport`

### Installation

Clone the repository and install its dependencies:

```bash
git clone -b project https://github.com/savsuth/webdev-server.git
cd webdev-server
npm install
```

Load the seed data, including users, courses, modules, assignments, and enrollments, into a local database named `kambaz_project`. The seeded courses do not include quizzes; faculty can create quizzes through the application.

```bash
for c in users courses modules assignments enrollments; do
  mongoimport --uri mongodb://127.0.0.1:27017/kambaz_project --collection $c --drop --jsonArray --file Kambaz/Database/$c.json
done
```

Create a `.env` file in the project root to configure the database connection and client URL. This file is not committed to version control.

```env
DATABASE_CONNECTION_STRING=mongodb://127.0.0.1:27017/kambaz_project
CLIENT_URL=http://localhost:3000
SERVER_ENV=development
```

Start the server using the development command. The server automatically restarts when changes are detected and listens on port `4000`.

```bash
npm run dev
```

When signed out, sending a `POST` request to `http://localhost:4000/api/users/profile` returns a `401 Unauthorized` response, confirming that the server is running and session-based authentication is being enforced.

## Environment Variables

The server uses the following environment variables to configure its database connection, client access, sessions, and deployment settings.

| Variable | Purpose | Default |
|---|---|---|
| `DATABASE_CONNECTION_STRING` | MongoDB connection string | `mongodb://127.0.0.1:27017/kambaz` |
| `CLIENT_URL` | Client address allowed by CORS | `http://localhost:3000` |
| `SESSION_SECRET` | Secret used to sign the session cookie | `kambaz` |
| `SERVER_ENV` | Set to `development` to disable the cross-site cookie settings used in deployment | Unset |
| `SERVER_URL` | Server's domain used for the session cookie when deployed | Unset |
| `PORT` | Port on which the server listens | `4000` |
| `TZ` | Time zone used by the server when evaluating quiz dates | System time zone |

## Running the Tests

Run the following command to check the TypeScript code for type errors without executing it:

```bash
npx tsc --noEmit
```

## Usage

Sign in through the client application using one of the preconfigured test accounts:

| Role | Username | Password |
|---|---|---|
| Faculty | `bruce_banner` | `banner123` |
| Student | `iron_man` | `stark123` |

### Quiz API Routes

The following routes handle quiz creation, management, access validation, submissions, and attempt retrieval.

| Method and Path | Access | Description |
|---|---|---|
| `GET /api/courses/:cid/quizzes` | Signed-in users | Retrieves quizzes for a course. Students, teaching assistants, and administrators receive published quizzes only, without access codes or answer keys. |
| `POST /api/courses/:cid/quizzes` | Faculty | Creates a quiz with its default name and settings. |
| `GET /api/quizzes/:qid` | Signed-in users | Retrieves a quiz with role-based access and response formatting. |
| `PUT /api/quizzes/:qid` | Faculty | Updates a quiz's settings or questions. |
| `DELETE /api/quizzes/:qid` | Faculty | Deletes a quiz and its associated attempts. |
| `POST /api/quizzes/:qid/access` | Signed-in users | Validates whether the user can start the quiz. Returns `200` if access is permitted or `403` if access is denied due to restrictions such as availability dates, attempt limits, or access codes. |
| `POST /api/quizzes/:qid/attempts` | Signed-in users | Grades submitted answers and stores the attempt for students. For faculty, the result is returned without storing an attempt, allowing quiz preview. |
| `GET /api/quizzes/:qid/attempts/last` | Signed-in users | Retrieves the user's most recent attempt or returns `null` if no attempt exists. |

The remaining API routes handle users, sign-up, sign-in, sign-out, profile management, courses, modules, assignments, and enrollments. All routes require authentication except sign-up, sign-in, and sign-out. Faculty members are responsible for creating, editing, and deleting courses and course content.

## Deployment

The project branch is deployed on Render:

[webdev-server-aasav-project.onrender.com](https://webdev-server-aasav-project.onrender.com)

The deployed server uses MongoDB Atlas for database storage. The Render service is configured with `DATABASE_CONNECTION_STRING` pointing to the Atlas database `kambaz_project`, `CLIENT_URL` pointing to the deployed client, and the required session and deployment settings, including `SESSION_SECRET`, `SERVER_URL`, and `TZ=America/New_York`. The service starts using `npm start`.

To populate the deployed database, load the seed data into Atlas using the same `mongoimport` loop described in the Installation section, with the MongoDB Atlas connection string.

## Built Using

- **Node.js and Express 5** – Server-side application and HTTP API
- **MongoDB and Mongoose 9** – Database and data modeling
- **express-session** – Session-based authentication
- **tsx and nodemon** – TypeScript execution and automatic server restarts during development

## Authors

**Aasav Suthar**  
CS 5610, Section 2  
Design and Implementation

## Acknowledgements

- The Kambaz application and the CS 5610 course materials on which this project is based
- The project requirements available at [kambaz.dev/project/quizzes](https://kambaz.dev/project/quizzes)
