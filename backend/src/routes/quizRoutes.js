
const express = require("express");
const router = express.Router();

const {
  getQuizzes,
  getQuizById,
  submitQuiz,
  getRewards,
} = require("../controllers/quizController");

const authMiddleware = require("../middleware/authMiddleware");

router.get("/", authMiddleware, getQuizzes);
router.get("/rewards", authMiddleware, getRewards);
router.get("/:id", authMiddleware, getQuizById);
router.post("/:id/submit", authMiddleware, submitQuiz);

module.exports = router;
