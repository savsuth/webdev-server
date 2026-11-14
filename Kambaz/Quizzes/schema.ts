import mongoose from "mongoose";
// answers is the answer key: the correct choice, "True" or "False", or every accepted blank answer.
const questionSchema = new mongoose.Schema({
  _id: String,
  type: { type: String, default: "MULTIPLE_CHOICE" },
  title: String,
  points: Number,
  question: String,
  choices: [String],
  answers: [String],
});
const quizSchema = new mongoose.Schema({
  _id: String,
  title: { type: String, default: "Unnamed Quiz" },
  course: String,
  description: String,
  published: { type: Boolean, default: false },
  quizType: { type: String, default: "Graded Quiz" },
  assignmentGroup: { type: String, default: "Quizzes" },
  shuffleAnswers: { type: Boolean, default: true },
  timeLimit: { type: Number, default: 20 },
  multipleAttempts: { type: Boolean, default: false },
  howManyAttempts: { type: Number, default: 1 },
  showCorrectAnswers: { type: String, default: "Immediately" },
  accessCode: { type: String, default: "" },
  oneQuestionAtATime: { type: Boolean, default: true },
  webcamRequired: { type: Boolean, default: false },
  lockQuestionsAfterAnswering: { type: Boolean, default: false },
  due: String,
  available: String,
  until: String,
  questions: [questionSchema],
},
{ collection: "quizzes" });
export default quizSchema;
