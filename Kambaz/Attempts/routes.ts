import AttemptsDao from "./dao";
import QuizzesDao from "../Quizzes/dao";
import { requireUser } from "../authorize";
// An answer is right when it equals an entry of the answer key, ignoring case and outer spaces.
const matches = (answer, given) =>
  answer.trim().toLowerCase() === given.trim().toLowerCase();
const grade = (quiz, answers) => {
  const questions = quiz.questions.map((question) => {
    const given = String(answers[question._id] ?? "");
    const correct = question.answers.some((answer) => matches(answer, given));
    return { ...question.toObject(), given, correct };
  });
  const sum = (list) => list.reduce((total, question) => total + question.points, 0);
  return {
    questions,
    score: sum(questions.filter((question) => question.correct)),
    points: sum(questions),
    submitted: new Date(),
  };
};
// "After due date" compares the server's clock with the due date, which is stored as local time.
const showsAnswers = (quiz) =>
  quiz.showCorrectAnswers === "Immediately" ||
  (quiz.showCorrectAnswers === "After due date" && quiz.due && new Date() > new Date(quiz.due));
// Dates are stored as local date and time, such as 2026-11-20T13:00, and written as Nov 20 at 1:00 PM.
const formatDate = (date) => {
  const d = new Date(date);
  const day = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return `${day} at ${time}`;
};
const allowedAttempts = (quiz) => (quiz.multipleAttempts ? quiz.howManyAttempts : 1);
// A student may begin or submit a quiz only between its dates, with an attempt left and the exact access code.
const refusal = (quiz, used, accessCode) => {
  const now = new Date();
  if (quiz.available && now < new Date(quiz.available)) {
    return { message: `This quiz is not available until ${formatDate(quiz.available)}.`, codeRequired: false };
  }
  if (quiz.until && now > new Date(quiz.until)) {
    return { message: "This quiz is closed.", codeRequired: false };
  }
  if (used >= allowedAttempts(quiz)) {
    return { message: "You have no attempts left for this quiz.", codeRequired: false };
  }
  if (quiz.accessCode && !accessCode) {
    return { message: "This quiz requires an access code.", codeRequired: true };
  }
  if (quiz.accessCode && accessCode !== quiz.accessCode) {
    return { message: "Incorrect access code.", codeRequired: true };
  }
  return null;
};
// A student receives the answer key of an attempt only when the quiz shows correct answers.
const forStudent = (quiz, attempt) =>
  showsAnswers(quiz)
    ? attempt
    : { ...attempt, questions: attempt.questions.map(({ answers, ...question }) => question) };
export default function AttemptRoutes(app) {
  const dao = AttemptsDao();
  const quizzesDao = QuizzesDao();
  const isFaculty = (req) => req.session["currentUser"].role === "FACULTY";
  // Grading needs the answer key, so the whole quiz is read; only faculty reach an unpublished one.
  const findQuiz = async (req) => {
    const quiz = await quizzesDao.findQuizById(req.params.qid);
    return quiz && (quiz.published || isFaculty(req)) ? quiz : null;
  };
  const attemptsUsed = async (quizId, userId) => {
    const last = await dao.findLastAttempt(quizId, userId);
    return last ? last.attempt : 0;
  };
  // The take screen asks before showing the questions, and every submission is checked again.
  const checkAccess = async (req, res) => {
    const quiz = await findQuiz(req);
    if (!quiz) {
      res.sendStatus(404);
      return;
    }
    if (isFaculty(req)) {
      res.sendStatus(200);
      return;
    }
    const used = await attemptsUsed(quiz._id, req.session["currentUser"]._id);
    const reason = refusal(quiz, used, req.body?.accessCode);
    if (reason) {
      res.status(403).json(reason);
      return;
    }
    res.sendStatus(200);
  };
  const submitAttempt = async (req, res) => {
    const { qid } = req.params;
    const currentUser = req.session["currentUser"];
    const quiz = await findQuiz(req);
    if (!quiz) {
      res.sendStatus(404);
      return;
    }
    // The faculty preview is graded and sent back without being stored, whatever the dates and access code.
    if (isFaculty(req)) {
      res.json(grade(quiz, req.body?.answers ?? {}));
      return;
    }
    const used = await attemptsUsed(qid, currentUser._id);
    const reason = refusal(quiz, used, req.body?.accessCode);
    if (reason) {
      res.status(403).json(reason);
      return;
    }
    const attempt = await dao.createAttempt({
      ...grade(quiz, req.body?.answers ?? {}), quiz: qid, user: currentUser._id, attempt: used + 1,
    });
    res.json(forStudent(quiz, attempt.toObject()));
  };
  const findLastAttempt = async (req, res) => {
    const { qid } = req.params;
    const currentUser = req.session["currentUser"];
    const quiz = await findQuiz(req);
    if (!quiz) {
      res.sendStatus(404);
      return;
    }
    const attempt = await dao.findLastAttempt(qid, currentUser._id);
    res.json(attempt && forStudent(quiz, attempt.toObject()));
  };
  app.post("/api/quizzes/:qid/access", requireUser, checkAccess);
  app.post("/api/quizzes/:qid/attempts", requireUser, submitAttempt);
  app.get("/api/quizzes/:qid/attempts/last", requireUser, findLastAttempt);
}
