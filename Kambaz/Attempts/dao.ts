import model from "./model";
import { v4 as uuidv4 } from "uuid";
export default function AttemptsDao() {
  // Attempts of one student on one quiz are numbered from 1, so the highest number is the last one.
  function findLastAttempt(quizId, userId) {
    return model.findOne({ quiz: quizId, user: userId }).sort({ attempt: -1 });
  }
  function createAttempt(attempt) {
    const newAttempt = { ...attempt, _id: uuidv4() };
    return model.create(newAttempt);
  }
  function deleteAttemptsForQuizzes(quizIds) {
    return model.deleteMany({ quiz: { $in: quizIds } });
  }
  return { findLastAttempt, createAttempt, deleteAttemptsForQuizzes };
}
