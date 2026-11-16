import QuizzesDao from "./dao";
import AttemptsDao from "../Attempts/dao";
import { requireUser, requireFaculty } from "../authorize";
export default function QuizRoutes(app) {
  const dao = QuizzesDao();
  const attemptsDao = AttemptsDao();
  const isFaculty = (req) => req.session["currentUser"].role === "FACULTY";
  const findQuizzesForCourse = async (req, res) => {
    const { cid } = req.params;
    const quizzes = isFaculty(req)
      ? await dao.findQuizzesForCourse(cid)
      : await dao.findPublishedQuizzesForCourse(cid);
    res.json(quizzes);
  };
  const findQuizById = async (req, res) => {
    const { qid } = req.params;
    const quiz = isFaculty(req)
      ? await dao.findQuizById(qid)
      : await dao.findPublishedQuizById(qid);
    if (!quiz) {
      res.sendStatus(404);
      return;
    }
    res.json(quiz);
  };
  const createQuizForCourse = async (req, res) => {
    const { cid } = req.params;
    const quiz = { ...req.body, course: cid };
    const newQuiz = await dao.createQuiz(quiz);
    res.json(newQuiz);
  };
  const deleteQuiz = async (req, res) => {
    const { qid } = req.params;
    const status = await dao.deleteQuiz(qid);
    await attemptsDao.deleteAttemptsForQuizzes([qid]);
    res.send(status);
  };
  const updateQuiz = async (req, res) => {
    const { qid } = req.params;
    const quizUpdates = req.body;
    const status = await dao.updateQuiz(qid, quizUpdates);
    res.send(status);
  };
  app.get("/api/courses/:cid/quizzes", requireUser, findQuizzesForCourse);
  app.post("/api/courses/:cid/quizzes", requireFaculty, createQuizForCourse);
  app.get("/api/quizzes/:qid", requireUser, findQuizById);
  app.put("/api/quizzes/:qid", requireFaculty, updateQuiz);
  app.delete("/api/quizzes/:qid", requireFaculty, deleteQuiz);
}
