import model from "./model";
import { v4 as uuidv4 } from "uuid";
// Everyone but faculty reads published quizzes only, without the answer key or the access code.
const STUDENT_FIELDS = "-questions.answers -accessCode";
export default function QuizzesDao() {
  function findQuizzesForCourse(courseId) {
    return model.find({ course: courseId });
  }
  function findPublishedQuizzesForCourse(courseId) {
    return model.find({ course: courseId, published: true }).select(STUDENT_FIELDS);
  }
  function findQuizById(quizId) {
    return model.findById(quizId);
  }
  function findPublishedQuizById(quizId) {
    return model.findOne({ _id: quizId, published: true }).select(STUDENT_FIELDS);
  }
  function createQuiz(quiz) {
    const newQuiz = { ...quiz, _id: uuidv4() };
    return model.create(newQuiz);
  }
  function deleteQuiz(quizId) {
    return model.deleteOne({ _id: quizId });
  }
  function deleteQuizzesForCourse(courseId) {
    return model.deleteMany({ course: courseId });
  }
  function updateQuiz(quizId, quizUpdates) {
    return model.updateOne({ _id: quizId }, { $set: quizUpdates });
  }
  return {
    findQuizzesForCourse, findPublishedQuizzesForCourse, findQuizById,
    findPublishedQuizById, createQuiz, deleteQuiz, deleteQuizzesForCourse,
    updateQuiz,
  };
}
