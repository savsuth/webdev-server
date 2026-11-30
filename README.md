<h3 align="center">Kambaz Quizzes: Server</h3>

<p align="center">The HTTP API behind Kambaz Quizzes, a quiz tool added to the Kambaz learning management system.</p>

---

## Table of Contents
- [About](#about)
- [Getting Started](#getting_started)
- [Running the Tests](#tests)
- [Usage](#usage)
- [Deployment](#deployment)
- [Built Using](#built_using)
- [Authors](#authors)
- [Acknowledgements](#acknowledgement)

## About <a name = "about"></a>
Kambaz Quizzes is the CS 5610 final project. It extends the Kambaz course application with
quizzes: faculty create quizzes with multiple choice, true/false and fill in the blank questions,
set when and how students may take them, and preview them; students take published quizzes, and
the server grades and stores every attempt.

This repository is the server: a Node.js and Express application that stores users, courses,
modules, assignments, enrollments, quizzes and attempts in MongoDB and exposes them as a REST API.
The client, a Next.js application, is at
[github.com/savsuth/webdev-client](https://github.com/savsuth/webdev-client/tree/project). The design and user
document is
[docs/design-and-user-guide.md](https://github.com/savsuth/webdev-client/blob/project/docs/design-and-user-guide.md)
in the client repository.

The project lives on the `project` branch.

## Getting Started <a name = "getting_started"></a>
These steps run the server on your own computer, with a local database.

### Prerequisites
- [Node.js](https://nodejs.org/) and npm
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) running on
  `mongodb://127.0.0.1:27017`, and the MongoDB Database Tools for `mongoimport`

### Installing
Clone the repository and install the packages:

```bash
git clone -b project https://github.com/savsuth/webdev-server.git
cd webdev-server
npm install
```

Load the seed data (users, courses, modules, assignments and enrollments) into a local database
named `kambaz_project`. No course starts with quizzes; faculty create them in the app.

```bash
for c in users courses modules assignments enrollments; do
  mongoimport --uri mongodb://127.0.0.1:27017/kambaz_project --collection $c --drop --jsonArray --file Kambaz/Database/$c.json
done
```

Create a file named `.env` in the project folder (it is not committed):

```bash
DATABASE_CONNECTION_STRING=mongodb://127.0.0.1:27017/kambaz_project
CLIENT_URL=http://localhost:3000
SERVER_ENV=development
```

Start the server; it restarts on every change and listens on port 4000:

```bash
npm run dev
```

Signed out, `POST http://localhost:4000/api/users/profile` answers 401, which shows the server
and its session handling are running.

### Environment variables
| Variable | Purpose | Default |
| --- | --- | --- |
| `DATABASE_CONNECTION_STRING` | MongoDB connection string | `mongodb://127.0.0.1:27017/kambaz` |
| `CLIENT_URL` | The client's address, allowed by CORS | `http://localhost:3000` |
| `SESSION_SECRET` | Secret that signs the session cookie | `kambaz` |
| `SERVER_ENV` | `development` turns off the cross-site cookie settings used when deployed | unset |
| `SERVER_URL` | The server's domain for the session cookie when deployed | unset |
| `PORT` | Port to listen on | `4000` |
| `TZ` | Time zone of the server's clock, which decides quiz dates | the computer's |

## Running the Tests <a name = "tests"></a>
Check the TypeScript code without running it:

```bash
npx tsc --noEmit
```

## Usage <a name = "usage"></a>
Sign in through the client with one of the seeded test accounts:

| Role | Username | Password |
| --- | --- | --- |
| Faculty | `bruce_banner` | `banner123` |
| Student | `iron_man` | `stark123` |

The quiz routes:

| Method and path | Who | What it does |
| --- | --- | --- |
| `GET /api/courses/:cid/quizzes` | signed in | The course's quizzes; students, TAs and administrators get published quizzes only, without the answer key or the access code |
| `POST /api/courses/:cid/quizzes` | faculty | Creates a quiz with the default name and settings |
| `GET /api/quizzes/:qid` | signed in | One quiz, shaped the same way by role |
| `PUT /api/quizzes/:qid` | faculty | Updates a quiz's settings or questions |
| `DELETE /api/quizzes/:qid` | faculty | Deletes a quiz and its attempts |
| `POST /api/quizzes/:qid/access` | signed in | 200 when the user may start the quiz now, or 403 with the reason (dates, attempts left, access code) |
| `POST /api/quizzes/:qid/attempts` | signed in | Grades `{ answers, accessCode }`; stores the attempt for a student, returns it unstored for faculty (the preview) |
| `GET /api/quizzes/:qid/attempts/last` | signed in | The user's last attempt, or `null` |

The other routes cover users (`/api/users`, sign up, sign in, sign out, profile), courses,
modules, assignments and enrollments. Every route except sign up, sign in, sign out and profile
requires a signed-in user, and only faculty create, edit or delete courses and course content.

## Deployment <a name = "deployment"></a>
The `project` branch is deployed on Render at
[webdev-server-aasav-project.onrender.com](https://webdev-server-aasav-project.onrender.com),
with the database on MongoDB Atlas. The Render service sets `DATABASE_CONNECTION_STRING` (the
Atlas database `kambaz_project`), `CLIENT_URL` (the deployed client), `SESSION_SECRET`,
`SERVER_URL` and `TZ=America/New_York`, and starts with `npm start`. Load the seed into Atlas
with the same `mongoimport` loop and the Atlas connection string.

## Built Using <a name = "built_using"></a>
- [Node.js](https://nodejs.org/) and [Express 5](https://expressjs.com/) - server
- [MongoDB](https://www.mongodb.com/) and [Mongoose 9](https://mongoosejs.com/) - database
- [express-session](https://github.com/expressjs/session) - sign-in sessions
- [tsx](https://tsx.is/) and [nodemon](https://nodemon.io/) - running TypeScript

## Authors <a name = "authors"></a>
- Aasav Suthar, CS 5610, Section 2 - design and implementation

## Acknowledgements <a name = "acknowledgement"></a>
- The Kambaz application and the CS 5610 course material it is built on
- The project requirements at [kambaz.dev/project/quizzes](https://kambaz.dev/project/quizzes)
