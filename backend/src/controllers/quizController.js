
const User = require("../models/User");
const Reward = require("../models/Reward");

const quizzes = [
  {
    id: "general",
    title: "General Knowledge",
    subject: "General",
    description: "Test your everyday knowledge",
    questions: [
      {
        id: "g1",
        question: "Which is the largest planet in our solar system?",
        options: ["Earth", "Jupiter", "Mars", "Venus"],
        answer: 1,
      },
      {
        id: "g2",
        question: "How many days are there in a leap year?",
        options: ["364", "365", "366", "367"],
        answer: 2,
      },
      {
        id: "g3",
        question: "Which ocean is the largest?",
        options: ["Atlantic", "Indian", "Arctic", "Pacific"],
        answer: 3,
      },
      {
        id: "g4",
        question: "What is the capital of Japan?",
        options: ["Seoul", "Tokyo", "Beijing", "Bangkok"],
        answer: 1,
      },
      {
        id: "g5",
        question: "How many continents are there?",
        options: ["Five", "Six", "Seven", "Eight"],
        answer: 2,
      },
      { id: "g6", question: "Which country is home to the Great Pyramid of Giza?", options: ["Mexico", "Egypt", "Greece", "India"], answer: 1 },
      { id: "g7", question: "What is the currency of Japan?", options: ["Won", "Yuan", "Yen", "Ringgit"], answer: 2 },
      { id: "g8", question: "Which animal is the tallest in the world?", options: ["Elephant", "Giraffe", "Ostrich", "Camel"], answer: 1 },
      { id: "g9", question: "How many sides does a hexagon have?", options: ["Five", "Six", "Seven", "Eight"], answer: 1 },
      { id: "g10", question: "Which language is primarily spoken in Brazil?", options: ["Spanish", "French", "Portuguese", "Italian"], answer: 2 },
      { id: "g11", question: "What is the smallest prime number?", options: ["0", "1", "2", "3"], answer: 2 },
      { id: "g12", question: "Which instrument has black and white keys?", options: ["Flute", "Piano", "Violin", "Drum"], answer: 1 },
      { id: "g13", question: "What is the capital city of Australia?", options: ["Sydney", "Melbourne", "Canberra", "Perth"], answer: 2 },
      { id: "g14", question: "How many colors are traditionally in a rainbow?", options: ["Five", "Six", "Seven", "Eight"], answer: 2 },
      { id: "g15", question: "Which month has an extra day in a leap year?", options: ["January", "February", "March", "April"], answer: 1 },
    ],
  },
  {
    id: "science",
    title: "Science Quiz",
    subject: "Science",
    description: "Explore science and nature",
    questions: [
      {
        id: "s1",
        question: "What is the chemical symbol for water?",
        options: ["CO2", "O2", "H2O", "NaCl"],
        answer: 2,
      },
      {
        id: "s2",
        question: "Which planet is known as the Red Planet?",
        options: ["Mars", "Venus", "Saturn", "Mercury"],
        answer: 0,
      },
      {
        id: "s3",
        question: "What force pulls objects toward Earth?",
        options: ["Friction", "Gravity", "Magnetism", "Pressure"],
        answer: 1,
      },
      {
        id: "s4",
        question: "Which organ pumps blood?",
        options: ["Lungs", "Brain", "Heart", "Kidney"],
        answer: 2,
      },
      {
        id: "s5",
        question: "What gas do plants absorb?",
        options: ["Oxygen", "Nitrogen", "Hydrogen", "Carbon dioxide"],
        answer: 3,
      },
      { id: "s6", question: "What is the center of an atom called?", options: ["Electron", "Nucleus", "Cell", "Molecule"], answer: 1 },
      { id: "s7", question: "At what temperature does water freeze in Celsius?", options: ["0°", "10°", "32°", "100°"], answer: 0 },
      { id: "s8", question: "Which part of a plant absorbs water from soil?", options: ["Leaves", "Flowers", "Roots", "Stem"], answer: 2 },
      { id: "s9", question: "How many legs does an insect have?", options: ["Four", "Six", "Eight", "Ten"], answer: 1 },
      { id: "s10", question: "Which star is closest to Earth?", options: ["Sirius", "Polaris", "The Sun", "Vega"], answer: 2 },
      { id: "s11", question: "What do bees collect from flowers to make honey?", options: ["Nectar", "Leaves", "Seeds", "Sap"], answer: 0 },
      { id: "s12", question: "Which organ helps humans breathe?", options: ["Stomach", "Lungs", "Liver", "Kidneys"], answer: 1 },
      { id: "s13", question: "What is the process by which plants make food called?", options: ["Digestion", "Photosynthesis", "Evaporation", "Respiration"], answer: 1 },
      { id: "s14", question: "Which state of matter has a fixed shape and volume?", options: ["Solid", "Liquid", "Gas", "Plasma"], answer: 0 },
      { id: "s15", question: "How many bones are in the typical adult human body?", options: ["106", "206", "306", "406"], answer: 1 },
    ],
  },
  {
    id: "technology",
    title: "Technology Quiz",
    subject: "Technology",
    description: "Challenge your tech knowledge",
    questions: [
      {
        id: "t1",
        question: "What does CPU stand for?",
        options: [
          "Central Processing Unit",
          "Computer Personal Unit",
          "Central Program Utility",
          "Control Processing User",
        ],
        answer: 0,
      },
      {
        id: "t2",
        question: "Which language is commonly used with React Native?",
        options: ["PHP", "JavaScript", "SQL", "C"],
        answer: 1,
      },
      {
        id: "t3",
        question: "What does HTML stand for?",
        options: [
          "HyperText Markup Language",
          "HighText Machine Language",
          "Hyper Transfer Main Link",
          "Home Tool Markup Language",
        ],
        answer: 0,
      },
      {
        id: "t4",
        question: "Which one is a database?",
        options: ["Express", "React", "MongoDB", "Node.js"],
        answer: 2,
      },
      {
        id: "t5",
        question: "What does API stand for?",
        options: [
          "Application Programming Interface",
          "Applied Program Internet",
          "Advanced Process Integration",
          "Application Process Input",
        ],
        answer: 0,
      },
      { id: "t6", question: "What does Wi-Fi let devices do?", options: ["Connect wirelessly to a network", "Print without ink", "Charge without power", "Store paper files"], answer: 0 },
      { id: "t7", question: "Which company created the Windows operating system?", options: ["Apple", "Microsoft", "Google", "Sony"], answer: 1 },
      { id: "t8", question: "What is a web browser used for?", options: ["Viewing websites", "Editing photos only", "Making phone calls", "Charging a laptop"], answer: 0 },
      { id: "t9", question: "Which of these is a programming language?", options: ["Python", "Bluetooth", "Ethernet", "Pixel"], answer: 0 },
      { id: "t10", question: "What does USB commonly connect?", options: ["Devices and accessories", "Only televisions", "Printed books", "Household plumbing"], answer: 0 },
      { id: "t11", question: "What does the cloud mean in computing?", options: ["Remote internet servers", "Weather radar", "A computer screen", "A type of keyboard"], answer: 0 },
      { id: "t12", question: "Which device is used to move a pointer on a desktop computer?", options: ["Router", "Mouse", "Speaker", "Scanner"], answer: 1 },
      { id: "t13", question: "What is a strong password best described as?", options: ["Long and hard to guess", "Your first name", "The word password", "Your birthday only"], answer: 0 },
      { id: "t14", question: "Which component displays images on a computer?", options: ["Monitor", "Microphone", "Keyboard", "Router"], answer: 0 },
      { id: "t15", question: "What does an operating system manage?", options: ["Computer hardware and apps", "Internet weather", "Only the keyboard", "Printed documents"], answer: 0 },
    ],
  },
  {
    id: "mathematics",
    title: "Mathematics Quiz",
    subject: "Mathematics",
    description: "Sharpen your numbers and logic",
    questions: [
      { id: "m1", question: "What is 15% of 200?", options: ["20", "25", "30", "35"], answer: 2 },
      { id: "m2", question: "What is the value of 12 × 12?", options: ["124", "132", "144", "156"], answer: 2 },
      { id: "m3", question: "What is the square root of 81?", options: ["7", "8", "9", "10"], answer: 2 },
      { id: "m4", question: "How many degrees are in a triangle?", options: ["90°", "180°", "270°", "360°"], answer: 1 },
      { id: "m5", question: "What is 3/4 expressed as a percentage?", options: ["60%", "70%", "75%", "80%"], answer: 2 },
      { id: "m6", question: "If x + 7 = 19, what is x?", options: ["10", "11", "12", "13"], answer: 2 },
      { id: "m7", question: "What is the perimeter of a square with side length 6?", options: ["12", "18", "24", "36"], answer: 2 },
      { id: "m8", question: "Which number is a prime number?", options: ["15", "21", "29", "35"], answer: 2 },
      { id: "m9", question: "What is 2 to the power of 5?", options: ["16", "25", "32", "64"], answer: 2 },
      { id: "m10", question: "What is the average of 10, 20, and 30?", options: ["15", "20", "25", "30"], answer: 1 },
      { id: "m11", question: "How many minutes are in 2.5 hours?", options: ["120", "135", "150", "160"], answer: 2 },
      { id: "m12", question: "What is the area of a rectangle 8 cm by 5 cm?", options: ["13 cm²", "26 cm²", "40 cm²", "45 cm²"], answer: 2 },
      { id: "m13", question: "What is 1,000 divided by 25?", options: ["25", "40", "45", "50"], answer: 1 },
      { id: "m14", question: "Which fraction is equivalent to 0.5?", options: ["1/3", "1/2", "2/3", "3/4"], answer: 1 },
      { id: "m15", question: "What comes next in the sequence: 2, 4, 8, 16, ...?", options: ["20", "24", "32", "64"], answer: 2 },
    ],
  },
  {
    id: "history",
    title: "History & Geography",
    subject: "History",
    description: "Journey across places and time",
    questions: [
      { id: "h1", question: "Which river flows through Cairo?", options: ["Amazon", "Nile", "Danube", "Thames"], answer: 1 },
      { id: "h2", question: "In which year did humans first land on the Moon?", options: ["1965", "1969", "1972", "1975"], answer: 1 },
      { id: "h3", question: "Which mountain range separates Europe from Asia?", options: ["Andes", "Alps", "Urals", "Rockies"], answer: 2 },
      { id: "h4", question: "Who was the first President of the United States?", options: ["Thomas Jefferson", "Abraham Lincoln", "George Washington", "John Adams"], answer: 2 },
      { id: "h5", question: "Which ancient civilization built Machu Picchu?", options: ["Maya", "Inca", "Aztec", "Roman"], answer: 1 },
      { id: "h6", question: "Which desert is the largest hot desert in the world?", options: ["Gobi", "Kalahari", "Sahara", "Mojave"], answer: 2 },
      { id: "h7", question: "What city was the Titanic sailing toward on its maiden voyage?", options: ["Boston", "New York", "Philadelphia", "Halifax"], answer: 1 },
      { id: "h8", question: "Which European country is shaped like a boot?", options: ["Spain", "Greece", "Italy", "Portugal"], answer: 2 },
      { id: "h9", question: "Who invented the movable-type printing press in Europe?", options: ["Johannes Gutenberg", "Galileo Galilei", "Isaac Newton", "Leonardo da Vinci"], answer: 0 },
      { id: "h10", question: "Which ocean lies between Africa and Australia?", options: ["Atlantic Ocean", "Pacific Ocean", "Indian Ocean", "Arctic Ocean"], answer: 2 },
      { id: "h11", question: "The Great Wall was primarily built in which country?", options: ["Mongolia", "China", "Korea", "India"], answer: 1 },
      { id: "h12", question: "Which island country is located southeast of India?", options: ["Madagascar", "Sri Lanka", "Cyprus", "Iceland"], answer: 1 },
      { id: "h13", question: "Which empire was ruled by Julius Caesar as dictator?", options: ["Greek Empire", "Roman Republic", "Persian Empire", "Ottoman Empire"], answer: 1 },
      { id: "h14", question: "What is the capital city of France?", options: ["Lyon", "Nice", "Paris", "Marseille"], answer: 2 },
      { id: "h15", question: "Which strait connects the Mediterranean Sea to the Atlantic Ocean?", options: ["Bering Strait", "Strait of Gibraltar", "Strait of Malacca", "Strait of Hormuz"], answer: 1 },
    ],
  },
];

const publicQuiz = (quiz) => ({
  id: quiz.id,
  title: quiz.title,
  subject: quiz.subject,
  description: quiz.description,
  totalQuestions: 10,
});

const chooseRandomQuestions = (questions, count = 10) => {
  const shuffled = [...questions];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled.slice(0, count);
};

exports.getQuizzes = async (req, res) => {
  res.json(quizzes.map(publicQuiz));
};

exports.getQuizById = async (req, res) => {
  const quiz = quizzes.find((item) => item.id === req.params.id);

  if (!quiz) {
    return res.status(404).json({ message: "Quiz not found" });
  }

  // Never send correct answers to the app.
  const selectedQuestions = chooseRandomQuestions(quiz.questions);
  res.json({
    ...publicQuiz(quiz),
    questions: selectedQuestions.map(({ answer, ...question }) => question),
  });
};

exports.submitQuiz = async (req, res) => {
  try {
    const quiz = quizzes.find((item) => item.id === req.params.id);

    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }

    const { answers } = req.body;

    if (!Array.isArray(answers)) {
      return res.status(400).json({ message: "Answers must be an array" });
    }

    if (answers.length !== 10) {
      return res.status(400).json({
        message: "Please answer all 10 questions before submitting",
      });
    }

    const submitted = new Map();

    for (const item of answers) {
      if (
        !item ||
        typeof item.questionId !== "string" ||
        !Number.isInteger(item.selectedOption) ||
        item.selectedOption < -1 ||
        submitted.has(item.questionId)
      ) {
        return res.status(400).json({ message: "Invalid answers submitted" });
      }

      submitted.set(item.questionId, item.selectedOption);
    }

    const questionById = new Map(quiz.questions.map((question) => [question.id, question]));
    const questionSet = [];

    for (const item of answers) {
      const question = questionById.get(item.questionId);
      if (!question) {
        return res.status(400).json({ message: "Invalid quiz questions submitted" });
      }
      questionSet.push(question);
    }

    let score = 0;
    const review = [];

    for (const question of questionSet) {
      const selected = submitted.get(question.id);

      if (
        !Number.isInteger(selected) ||
        selected >= question.options.length
      ) {
        return res.status(400).json({ message: "Invalid answer option" });
      }

      if (selected === question.answer) {
        score++;
      }
      review.push({
        questionId: question.id,
        question: question.question,
        options: question.options,
        selectedOption: selected,
        correctOption: question.answer,
        isCorrect: selected === question.answer,
      });
    }

    // Ten points for every correct answer.
    const pointsEarned = score * 10;

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $inc: { points: pointsEarned } },
      { new: true, runValidators: true }
    ).select("name email points");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const reward = await Reward.create({
      user: req.userId,
      quizId: quiz.id,
      quizTitle: quiz.title,
      score,
      totalQuestions: 10,
      pointsEarned,
    });

    res.json({
      message: "Quiz completed!",
      score,
      totalQuestions: 10,
      pointsEarned,
      totalPoints: user.points,
      rewardId: reward._id,
      review,
    });
  } catch (error) {
    console.error("Quiz submission error:", error);
    res.status(500).json({ message: "Unable to submit quiz" });
  }
};

exports.getRewards = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("points");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const history = await Reward.find({ user: req.userId })
      .sort({ createdAt: -1 })
      .limit(50)
      .select("quizId quizTitle score totalQuestions pointsEarned createdAt");

    res.json({
      totalPoints: user.points,
      history,
    });
  } catch (error) {
    console.error("Rewards error:", error);
    res.status(500).json({ message: "Unable to load rewards" });
  }
};
