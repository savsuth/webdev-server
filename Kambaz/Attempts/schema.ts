import mongoose from "mongoose";
// Each question is copied as it was when the quiz was taken, with the given answer and its mark.
const answeredQuestionSchema = new mongoose.Schema({
  _id: String,
  type: String,
  title: String,
  points: Number,
  question: String,
  choices: [String],
  answers: [String],
  given: String,
  correct: Boolean,
});
const attemptSchema = new mongoose.Schema({
  _id: String,
  quiz: String,
  user: String,
  attempt: Number,
  score: Number,
  points: Number,
  submitted: Date,
  questions: [answeredQuestionSchema],
},
{ collection: "attempts" });
export default attemptSchema;
