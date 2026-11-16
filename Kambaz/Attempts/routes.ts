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
  const submitAttempt = async (req, res) => {
    const { qid } = req.params;
    const currentUser = req.session["currentUser"];
    const quiz = await findQuiz(req);
    if (!quiz) {
      res.sendStatus(404);
      return;
    }
    const graded = grade(quiz, req.body?.answers ?? {});
    // The faculty preview is graded and sent back without being stored.
    if (isFaculty(req)) {
      res.json(graded);
      return;
    }
    const last = await dao.findLastAttempt(qid, currentUser._id);
    const used = last ? last.attempt : 0;
    const allowed = quiz.multipleAttempts ? quiz.howManyAttempts : 1;
    if (used >= allowed) {
      res.sendStatus(403);
      return;
    }
    const attempt = await dao.createAttempt({
      ...graded, quiz: qid, user: currentUser._id, attempt: used + 1,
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
  app.post("/api/quizzes/:qid/attempts", requireUser, submitAttempt);
  app.get("/api/quizzes/:qid/attempts/last", requireUser, findLastAttempt);
}
