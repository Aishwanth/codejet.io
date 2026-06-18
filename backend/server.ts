import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import cors from "cors";
import bodyParser from "body-parser";
import morgan from "morgan";
import { v4 as uuidv4 } from "uuid";
import { exec } from "child_process";
import { existsSync, mkdirSync } from "fs";
import fs from "fs/promises";
import { GoogleGenAI } from "@google/genai";
import crypto from "crypto";
import mongoose from "mongoose";

const PORT = Number(process.env.PORT || 3000);
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/codejet_online_judge";
const RUNTIME_DIR = process.env.RUNTIME_DIR || path.join(process.cwd(), "backend", "tmp");

if (!existsSync(RUNTIME_DIR)) {
  mkdirSync(RUNTIME_DIR, { recursive: true });
}

const app = express();

app.use(cors());
app.use(bodyParser.json());
app.use(morgan("dev"));

const openSchema = new mongoose.Schema({}, { strict: false, versionKey: false, id: false });
const ProblemModel = mongoose.model<any>("Problem", openSchema, "problems");
const SubmissionModel = mongoose.model<any>("Submission", openSchema, "submissions");
const QuizModel = mongoose.model<any>("Quiz", openSchema, "quizzes");
const QuizResultModel = mongoose.model<any>("QuizResult", openSchema, "quiz_results");
const UserModel = mongoose.model<any>("User", openSchema, "users");
const BugHuntModel = mongoose.model<any>("BugHunt", openSchema, "bug_hunts");
const BattleModel = mongoose.model<any>("Battle", openSchema, "battles");
const PeerChallengeModel = mongoose.model<any>("PeerChallenge", openSchema, "peer_challenges");
const TeamLeagueModel = mongoose.model<any>("TeamLeague", openSchema, "team_leagues");

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    })
  : null;

const jsBoilerplates: Record<string, string> = {
  p1: `function solve(a, b) {
  return a + b;
}

const fs = require("fs");
const input = fs.readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);
console.log(solve(input[0], input[1]));`,
  p2: `function solve(s) {
  return s.split("").reverse().join("");
}

const fs = require("fs");
const input = fs.readFileSync(0, "utf8").trim();
console.log(solve(input));`,
  p3: `function solve(values) {
  const n = values[0];
  return Math.max(...values.slice(1, n + 1));
}

const fs = require("fs");
const input = fs.readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);
console.log(solve(input));`,
  p4: `function solve(s) {
  return [...s.toLowerCase()].filter((ch) => "aeiou".includes(ch)).length;
}

const fs = require("fs");
const input = fs.readFileSync(0, "utf8").trim();
console.log(solve(input));`,
  p5: `function solve(n) {
  let answer = 1;
  for (let i = 2; i <= n; i++) answer *= i;
  return answer;
}

const fs = require("fs");
const input = Number(fs.readFileSync(0, "utf8").trim());
console.log(solve(input));`,
  p6: `function solve(s) {
  let balance = 0;
  for (const ch of s) {
    balance += ch === "(" ? 1 : -1;
    if (balance < 0) return "NO";
  }
  return balance === 0 ? "YES" : "NO";
}

const fs = require("fs");
const input = fs.readFileSync(0, "utf8").trim();
console.log(solve(input));`,
};

const defaultProblems = [
  {
    id: "p1",
    title: "Sum of Two Numbers",
    description: "Write a function that returns the sum of two numbers `a` and `b`.\n\n### Input\nA single line containing two space-separated integers `a` and `b`.\n\n### Output\nA single integer representing `a + b`.",
    difficulty: "Easy",
    testCases: [
      { input: "2 3", expected: "5" },
      { input: "10 20", expected: "30" },
      { input: "-5 5", expected: "0" },
    ],
    tags: ["math", "basics"],
    boilerplate: { javascript: jsBoilerplates.p1 },
  },
  {
    id: "p2",
    title: "Reverse a String",
    description: "Given a string `s`, reverse it and print the result.\n\n### Input\nA single line containing a string `s`.\n\n### Output\nThe reversed string.",
    difficulty: "Easy",
    testCases: [
      { input: "hello", expected: "olleh" },
      { input: "world", expected: "dlrow" },
      { input: "CodeJet", expected: "teJedoC" },
    ],
    tags: ["string", "basics"],
    boilerplate: { javascript: jsBoilerplates.p2 },
  },
  {
    id: "p3",
    title: "Maximum Element",
    description: "Given `n` integers, print the largest number.\n\n### Input\nThe first value is `n`, followed by `n` integers.\n\n### Output\nThe maximum integer.",
    difficulty: "Easy",
    testCases: [
      { input: "5 1 9 3 7 2", expected: "9" },
      { input: "4 -10 -3 -7 -1", expected: "-1" },
      { input: "1 42", expected: "42" },
    ],
    tags: ["array", "basics"],
    boilerplate: { javascript: jsBoilerplates.p3 },
  },
  {
    id: "p4",
    title: "Count Vowels",
    description: "Given a string, count how many characters are vowels.\n\n### Input\nA single string.\n\n### Output\nThe number of vowels in the string.",
    difficulty: "Easy",
    testCases: [
      { input: "education", expected: "5" },
      { input: "rhythm", expected: "0" },
      { input: "CodeJet", expected: "3" },
    ],
    tags: ["string", "counting"],
    boilerplate: { javascript: jsBoilerplates.p4 },
  },
  {
    id: "p5",
    title: "Factorial",
    description: "Given a non-negative integer `n`, print `n!`.\n\n### Input\nA single integer `n`.\n\n### Output\nThe factorial of `n`.",
    difficulty: "Medium",
    testCases: [
      { input: "5", expected: "120" },
      { input: "0", expected: "1" },
      { input: "7", expected: "5040" },
    ],
    tags: ["math", "loops"],
    boilerplate: { javascript: jsBoilerplates.p5 },
  },
  {
    id: "p6",
    title: "Balanced Parentheses",
    description: "Given a string containing only `(` and `)`, print `YES` if it is balanced, otherwise print `NO`.\n\n### Input\nA parentheses string.\n\n### Output\n`YES` or `NO`.",
    difficulty: "Medium",
    testCases: [
      { input: "(()())", expected: "YES" },
      { input: "())(", expected: "NO" },
      { input: "((()))", expected: "YES" },
    ],
    tags: ["stack", "string"],
    boilerplate: { javascript: jsBoilerplates.p6 },
  },
];

const defaultQuizzes = [
  {
    id: "q_arrays",
    title: "Arrays and Loops",
    description: "Five questions on array traversal, indexes, and loop basics.",
    difficulty: "Easy",
    questions: [
      { id: "q_arr_1", question: "What is the first index of an array in JavaScript arrays?", options: ["0", "1", "-1", "Depends on array length"], correctOption: 0 },
      { id: "q_arr_2", question: "Which loop is commonly used when you know exactly how many times to iterate?", options: ["for loop", "try block", "switch", "import"], correctOption: 0 },
      { id: "q_arr_3", question: "For an array of length `n`, what is the last valid zero-based index?", options: ["n", "n - 1", "n + 1", "1"], correctOption: 1 },
      { id: "q_arr_4", question: "What does a linear scan do?", options: ["Checks elements one by one", "Sorts instantly", "Skips all elements", "Compiles code"], correctOption: 0 },
      { id: "q_arr_5", question: "What is the time complexity of finding the maximum by checking every element?", options: ["O(1)", "O(log n)", "O(n)", "O(n^2)"], correctOption: 2 },
    ],
  },
  {
    id: "q_strings",
    title: "Strings",
    description: "Five questions based on string traversal, reversal, and character checks.",
    difficulty: "Easy",
    questions: [
      { id: "q_str_1", question: "Which operation creates `olleh` from `hello`?", options: ["Reverse", "Sort", "Count", "Split only"], correctOption: 0 },
      { id: "q_str_2", question: "Which of these is a vowel?", options: ["b", "e", "z", "x"], correctOption: 1 },
      { id: "q_str_3", question: "What should you usually do before comparing string output in judges?", options: ["Trim extra whitespace", "Add random spaces", "Ignore input", "Delete the code"], correctOption: 0 },
      { id: "q_str_4", question: "What is the length of `CodeJet`?", options: ["5", "6", "7", "8"], correctOption: 2 },
      { id: "q_str_5", question: "Which data structure is useful for checking balanced parentheses?", options: ["Stack", "Printer", "Image", "Database only"], correctOption: 0 },
    ],
  },
  {
    id: "q_js",
    title: "JavaScript Basics",
    description: "Five questions covering JavaScript values, arrays, and functions.",
    difficulty: "Medium",
    questions: [
      { id: "q_js_1", question: "Which keyword declares a block-scoped variable?", options: ["let", "var only", "echo", "className"], correctOption: 0 },
      { id: "q_js_2", question: "Which method adds an item to the end of an array?", options: ["push", "pop", "shift", "slice only"], correctOption: 0 },
      { id: "q_js_3", question: "What does `JSON.stringify` return?", options: ["A string", "A database", "A component", "A number always"], correctOption: 0 },
      { id: "q_js_4", question: "Which operator compares value and type?", options: ["===", "=", "+=", "=>"], correctOption: 0 },
      { id: "q_js_5", question: "What does `fs.readFileSync(0, \"utf8\")` commonly read in Node solutions?", options: ["Standard input", "CSS files only", "Browser localStorage", "MongoDB indexes"], correctOption: 0 },
    ],
  },
];

const defaultBugHunts = [
  {
    id: "bug_reverse",
    title: "Broken Reverse",
    difficulty: "Easy",
    prompt: "The function should reverse the input string, but it currently returns the original string.",
    brokenCode: `const fs = require("fs");
const input = fs.readFileSync(0, "utf8").trim();

function solve(s) {
  return s;
}

console.log(solve(input));`,
    testCases: [
      { input: "hello", expected: "olleh" },
      { input: "CodeJet", expected: "teJedoC" },
    ],
    tags: ["string", "debugging"],
  },
  {
    id: "bug_max",
    title: "Maximum Trap",
    difficulty: "Medium",
    prompt: "The code should print the maximum number, but it accidentally starts from zero.",
    brokenCode: `const fs = require("fs");
const nums = fs.readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);
const n = nums[0];
let best = 0;
for (let i = 1; i <= n; i++) {
  if (nums[i] > best) best = nums[i];
}
console.log(best);`,
    testCases: [
      { input: "4 -10 -3 -7 -1", expected: "-1" },
      { input: "5 1 9 3 7 2", expected: "9" },
    ],
    tags: ["array", "debugging"],
  },
];

const memeVault = [
  "When your code passes first try, you immediately distrust reality.",
  "I don't always write bugs, but when I do, they hide in edge cases.",
  "Debugging: being the detective in a story where you are also the suspect.",
  "It works on localhost, which is basically a signed confession.",
];

async function seedData() {
  for (const problem of defaultProblems) {
    await ProblemModel.updateOne({ id: problem.id }, { $set: problem }, { upsert: true });
  }

  for (const quiz of defaultQuizzes) {
    await QuizModel.updateOne({ id: quiz.id }, { $set: quiz }, { upsert: true });
  }

  await QuizModel.deleteMany({ id: { $in: ["q1", "q2", "q_ds"] } });

  for (const hunt of defaultBugHunts) {
    await BugHuntModel.updateOne({ id: hunt.id }, { $set: hunt }, { upsert: true });
  }
}

function normalizeUsername(username: string) {
  return String(username || "").trim();
}

function hashPassword(password: string, salt: string) {
  return crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
}

function publicUser(user: any) {
  return {
    id: user.id,
    username: user.username,
    createdAt: user.createdAt,
  };
}

function summarizeTopics(problems: any[]) {
  const counts = problems
    .flatMap((problem: any) => problem.tags || [])
    .reduce<Record<string, number>>((acc, tag) => {
      acc[tag] = (acc[tag] || 0) + 1;
      return acc;
    }, {});

  return Object.entries(counts)
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count);
}

function buildBadges({
  solvedCount,
  quizResults,
  topics,
}: {
  solvedCount: number;
  quizResults: any[];
  topics: Array<{ topic: string; count: number }>;
}) {
  const badges = [];
  if (solvedCount >= 1) badges.push("First Accepted");
  if (solvedCount >= 3) badges.push("Problem Finisher");
  if (quizResults.length >= 1) badges.push("Quiz Champion");
  if (topics.some((entry) => entry.topic === "array" && entry.count >= 2)) badges.push("Array Master");
  if (topics.some((entry) => entry.topic === "debugging")) badges.push("Debug Ninja");
  return badges;
}

function buildStreakGarden(submissions: any[]) {
  const solvedDays = Array.from(
    new Set(submissions.map((submission: any) => new Date(submission.createdAt).toISOString().slice(0, 10)))
  ).sort();
  let streak = 0;
  const cursor = new Date();

  while (solvedDays.includes(cursor.toISOString().slice(0, 10))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  return {
    streak,
    stage: streak >= 7 ? "Blooming tree" : streak >= 3 ? "Growing plant" : streak >= 1 ? "Fresh sprout" : "Dry soil",
    health: streak > 0 ? "Healthy" : "Needs today's solve",
  };
}

app.post("/api/auth/signup", async (req, res) => {
  const username = normalizeUsername(req.body.username);
  const password = String(req.body.password || "");

  if (username.length < 3) {
    return res.status(400).json({ error: "Username must be at least 3 characters." });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters." });
  }

  const existing = (await UserModel.findOne({ username }).lean()) as any;
  if (existing) {
    return res.status(409).json({ error: "Username already exists. Please sign in." });
  }

  const salt = crypto.randomBytes(16).toString("hex");
  const user = await UserModel.create({
    id: uuidv4(),
    username,
    passwordHash: hashPassword(password, salt),
    salt,
    createdAt: new Date(),
  });

  res.json({ user: publicUser(user) });
});

app.post("/api/auth/signin", async (req, res) => {
  const username = normalizeUsername(req.body.username);
  const password = String(req.body.password || "");
  const user = (await UserModel.findOne({ username }).lean()) as any;

  if (!user || hashPassword(password, user.salt) !== user.passwordHash) {
    return res.status(401).json({ error: "Invalid username or password." });
  }

  res.json({ user: publicUser(user) });
});

app.get("/api/problems", async (req, res) => {
  const problems = (await ProblemModel.find({}).sort({ id: 1 }).lean()) as any[];
  res.json(problems);
});

app.get("/api/problems/:id", async (req, res) => {
  const problem = await ProblemModel.findOne({ id: req.params.id }).lean();
  if (!problem) return res.status(404).json({ error: "Problem not found" });
  res.json(problem);
});

app.get("/api/quizzes", async (req, res) => {
  const quizzes = await QuizModel.find({}).sort({ id: 1 }).lean();
  res.json(quizzes);
});

app.get("/api/quizzes/:id", async (req, res) => {
  const quiz = (await QuizModel.findOne({ id: req.params.id }).lean()) as any;
  if (!quiz) return res.status(404).json({ error: "Quiz not found" });
  res.json(quiz);
});

app.post("/api/quizzes/:id/submit", async (req, res) => {
  const { username, answers } = req.body;
  const quiz = (await QuizModel.findOne({ id: req.params.id }).lean()) as any;
  if (!quiz) return res.status(404).json({ error: "Quiz not found" });

  let score = 0;
  quiz.questions.forEach((q: any, i: number) => {
    if (answers[i] === q.correctOption) score++;
  });

  const result = await QuizResultModel.create({
    username,
    quizId: quiz.id,
    score,
    total: quiz.questions.length,
    createdAt: new Date(),
  });
  res.json(result);
});

app.get("/api/leaderboard", async (req, res) => {
  const submissions = await SubmissionModel.find({ status: "Accepted" }).lean();
  const quizResults = await QuizResultModel.find({}).lean();
  const leaderboard: Record<string, { solved: Set<string>; quizScore: number }> = {};

  submissions.forEach((s: any) => {
    if (!leaderboard[s.username]) leaderboard[s.username] = { solved: new Set(), quizScore: 0 };
    leaderboard[s.username].solved.add(s.problemId);
  });

  quizResults.forEach((r: any) => {
    if (!leaderboard[r.username]) leaderboard[r.username] = { solved: new Set(), quizScore: 0 };
    leaderboard[r.username].quizScore += r.score;
  });

  const result = Object.entries(leaderboard)
    .map(([username, data]) => ({
      username,
      solvedCount: data.solved.size,
      quizScore: data.quizScore,
    }))
    .sort((a, b) => b.solvedCount * 10 + b.quizScore - (a.solvedCount * 10 + a.quizScore));

  res.json(result);
});

app.get("/api/user-solved/:username", async (req, res) => {
  const { username } = req.params;
  const submissions = await SubmissionModel.find({ username, status: "Accepted" }).lean();
  const solvedProblemIds = Array.from(new Set(submissions.map((s: any) => s.problemId)));
  res.json({ solvedProblemIds });
});

app.post("/api/submit", async (req, res) => {
  const { problemId, code, language, username } = req.body;
  if (language !== "javascript") {
    return res.status(400).json({ error: "Only JavaScript is supported in this MERN version." });
  }

  const problem = (await ProblemModel.findOne({ id: problemId }).lean()) as any;
  if (!problem) return res.status(404).json({ error: "Problem not found" });

  const submissionId = uuidv4();
  await SubmissionModel.create({
    id: submissionId,
    submissionId,
    problemId,
    username,
    code,
    language: "javascript",
    status: "Pending",
    createdAt: new Date(),
    results: [],
  });

  setImmediate(async () => {
    try {
      const results = [];
      let overallStatus = "Accepted";

      for (const testCase of problem.testCases) {
        const testResult = await executeJavaScriptWithInput(code, testCase.input);
        const passed = testResult.output?.trim() === (testCase.expected || "").trim();
        results.push({
          input: testCase.input,
          expected: testCase.expected,
          actual: testResult.output || testResult.error,
          error: testResult.error,
          passed,
        });

        if (!passed || testResult.error) {
          overallStatus = testResult.error
            ? testResult.error.includes("Time Limit")
              ? "Time Limit Exceeded"
              : "Runtime Error"
            : "Wrong Answer";
        }
      }

      await SubmissionModel.updateOne({ submissionId }, { $set: { status: overallStatus, results } });
    } catch (err) {
      console.error("Execution error:", err);
      await SubmissionModel.updateOne({ submissionId }, { $set: { status: "Internal Error" } });
    }
  });

  res.json({ submissionId });
});

app.get("/api/submissions/:id", async (req, res) => {
  const submission = await SubmissionModel.findOne({
    $or: [{ id: req.params.id }, { submissionId: req.params.id }],
  }).lean();
  res.json(submission);
});

app.get("/api/submissions", async (req, res) => {
  const submissions = await SubmissionModel.find({}).sort({ createdAt: -1 }).lean();
  res.json(submissions);
});

app.post("/api/ai/explain", async (req, res) => {
  if (!ai) return res.status(503).json({ error: "AI service not available" });

  const { code, error, problemDescription, status } = req.body;

  try {
    const prompt =
      status === "Accepted"
        ? `As a JavaScript mentor, review this accepted Node.js solution for the given problem. Analyze its time and space complexity and suggest one cleaner way to write it.\n\nProblem: ${problemDescription}\nCode:\n\`\`\`javascript\n${code}\n\`\`\``
        : `As a JavaScript tutor, explain why this Node.js solution is failing for the given problem.\n\nProblem: ${problemDescription}\nCode:\n\`\`\`javascript\n${code}\n\`\`\`\nError/Actual Output: ${error}\n\nProvide a concise explanation and a small hint without giving the full solution.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    res.json({ explanation: response.text });
  } catch (err) {
    console.error("AI Error:", err);
    res.status(500).json({ error: "Failed to get AI explanation" });
  }
});

app.get("/api/labs/overview/:username", async (req, res) => {
  const username = normalizeUsername(req.params.username);
  const submissions = await SubmissionModel.find({ username }).sort({ createdAt: -1 }).lean();
  const accepted = submissions.filter((s: any) => s.status === "Accepted");
  const solvedIds = Array.from(new Set(accepted.map((s: any) => s.problemId)));
  const solvedProblems = await ProblemModel.find({ id: { $in: solvedIds } }).lean();
  const quizResults = await QuizResultModel.find({ username }).lean();
  const topics = summarizeTopics(solvedProblems);
  const badges = buildBadges({ solvedCount: solvedIds.length, quizResults, topics });
  const streak = buildStreakGarden(accepted);

  res.json({
    badges,
    streak,
    skills: topics,
    resumeReport: {
      solvedCount: solvedIds.length,
      quizAttempts: quizResults.length,
      strongestTopic: topics[0]?.topic || "Not enough data",
      readyFor: badges.length >= 3 ? "Internship coding rounds" : "More guided practice",
    },
  });
});

app.get("/api/learning-path/:username", async (req, res) => {
  const username = normalizeUsername(req.params.username);
  const submissions = await SubmissionModel.find({ username, status: "Accepted" }).lean();
  const solvedIds = Array.from(new Set(submissions.map((s: any) => s.problemId)));
  const problems = await ProblemModel.find({}).sort({ id: 1 }).lean();
  const solvedProblems = problems.filter((problem: any) => solvedIds.includes(problem.id));
  const topicCounts = summarizeTopics(solvedProblems);
  const weakTopics = ["array", "string", "math", "stack", "loops"].filter(
    (topic) => !topicCounts.some((entry) => entry.topic === topic)
  );
  const suggestedProblems = problems
    .filter((problem: any) => !solvedIds.includes(problem.id))
    .slice(0, 3)
    .map((problem: any) => ({ id: problem.id, title: problem.title, reason: `Practice ${problem.tags[0] || "basics"}` }));

  res.json({
    focus: weakTopics[0] || topicCounts.at(-1)?.topic || "advanced problem solving",
    roadmap: [
      "Review the weakest topic with one short note.",
      "Solve one recommended problem without hints.",
      "Attempt a matching quiz.",
      "Use AI mentor feedback only after your first submission.",
    ],
    suggestedProblems,
  });
});

app.get("/api/bug-hunts", async (req, res) => {
  const hunts = await BugHuntModel.find({}).sort({ id: 1 }).lean();
  res.json(hunts);
});

app.post("/api/bug-hunts/:id/submit", async (req, res) => {
  const hunt = (await BugHuntModel.findOne({ id: req.params.id }).lean()) as any;
  if (!hunt) return res.status(404).json({ error: "Bug hunt not found" });

  const results = [];
  let status = "Accepted";
  for (const testCase of hunt.testCases) {
    const testResult = await executeJavaScriptWithInput(String(req.body.code || ""), testCase.input);
    const passed = testResult.output?.trim() === testCase.expected.trim();
    results.push({ input: testCase.input, expected: testCase.expected, actual: testResult.output || testResult.error, passed });
    if (!passed) status = testResult.error ? "Runtime Error" : "Wrong Answer";
  }

  res.json({ status, results });
});

app.post("/api/battles", async (req, res) => {
  const problem = await ProblemModel.findOne({ id: req.body.problemId }).lean();
  if (!problem) return res.status(404).json({ error: "Problem not found" });

  const battle = await BattleModel.create({
    id: uuidv4(),
    problemId: req.body.problemId,
    players: [normalizeUsername(req.body.username)],
    submissions: [],
    status: "open",
    createdAt: new Date(),
  });

  res.json(battle);
});

app.post("/api/battles/:id/join", async (req, res) => {
  const username = normalizeUsername(req.body.username);
  const battle = (await BattleModel.findOne({ id: req.params.id }).lean()) as any;
  if (!battle) return res.status(404).json({ error: "Battle not found" });
  const players = Array.from(new Set([...(battle.players || []), username]));
  await BattleModel.updateOne({ id: req.params.id }, { $set: { players, status: players.length > 1 ? "active" : "open" } });
  res.json(await BattleModel.findOne({ id: req.params.id }).lean());
});

app.get("/api/battles", async (req, res) => {
  const battles = await BattleModel.find({}).sort({ createdAt: -1 }).limit(10).lean();
  res.json(battles);
});

app.post("/api/battles/:id/submit", async (req, res) => {
  const battle = (await BattleModel.findOne({ id: req.params.id }).lean()) as any;
  if (!battle) return res.status(404).json({ error: "Battle not found" });
  const problem = (await ProblemModel.findOne({ id: battle.problemId }).lean()) as any;
  if (!problem) return res.status(404).json({ error: "Problem not found" });

  const startedAt = new Date(battle.createdAt).getTime();
  const elapsedSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
  let passedCount = 0;
  for (const testCase of problem.testCases) {
    const testResult = await executeJavaScriptWithInput(String(req.body.code || ""), testCase.input);
    if (testResult.output?.trim() === testCase.expected.trim()) passedCount++;
  }
  const score = passedCount * 1000 - elapsedSeconds;
  const entry = {
    username: normalizeUsername(req.body.username),
    passedCount,
    total: problem.testCases.length,
    elapsedSeconds,
    score,
    createdAt: new Date(),
  };
  const submissions = [...(battle.submissions || []), entry].sort((a: any, b: any) => b.score - a.score);
  await BattleModel.updateOne({ id: req.params.id }, { $set: { submissions, status: "active" } });
  res.json({ entry, leaderboard: submissions });
});

app.get("/api/escape-room/:username", async (req, res) => {
  const username = normalizeUsername(req.params.username);
  const accepted = await SubmissionModel.find({ username, status: "Accepted" }).lean();
  const solvedIds = Array.from(new Set(accepted.map((s: any) => s.problemId)));
  const clues = [
    { id: "gate-array", label: "Array Gate", unlocked: solvedIds.length >= 1, clue: "Index zero opens the archive." },
    { id: "mirror-string", label: "Mirror Lock", unlocked: solvedIds.length >= 2, clue: "The answer reads backward before it moves forward." },
    { id: "stack-vault", label: "Stack Vault", unlocked: solvedIds.length >= 4, clue: "Balance the last symbol before the first door closes." },
  ];
  res.json({
    clues,
    finalUnlocked: clues.every((clue) => clue.unlocked),
    finalChallenge: "Solve any unsolved Medium problem to escape the room.",
  });
});

app.get("/api/mystery-problem/:username", async (req, res) => {
  const problems = (await ProblemModel.find({}).sort({ id: 1 }).lean()) as any[];
  const seed = `${req.params.username}-${new Date().toISOString().slice(0, 10)}`;
  const index = Array.from(seed).reduce((sum, char) => sum + char.charCodeAt(0), 0) % Math.max(problems.length, 1);
  const problem = problems[index];
  res.json(problem ? { id: problem.id, title: "Mystery Box", difficulty: problem.difficulty, reward: "+25 bonus points" } : null);
});

app.get("/api/memes/random", async (req, res) => {
  const index = Math.floor(Math.random() * memeVault.length);
  res.json({ meme: memeVault[index], competitionPrompt: "Submit your own one-line programming meme this week." });
});

app.post("/api/peer-challenges", async (req, res) => {
  const challenge = await PeerChallengeModel.create({
    id: uuidv4(),
    creator: normalizeUsername(req.body.creator),
    friend: normalizeUsername(req.body.friend),
    problemId: req.body.problemId,
    message: String(req.body.message || "Beat my solve time."),
    status: "sent",
    createdAt: new Date(),
  });
  res.json(challenge);
});

app.get("/api/replay/:submissionId", async (req, res) => {
  const submission = (await SubmissionModel.findOne({
    $or: [{ id: req.params.submissionId }, { submissionId: req.params.submissionId }],
  }).lean()) as any;
  if (!submission) return res.status(404).json({ error: "Submission not found" });

  const lines = String(submission.code || "").split("\n");
  res.json({
    submissionId: req.params.submissionId,
    steps: lines.map((line, index) => ({
      second: (index + 1) * 3,
      action: `Line ${index + 1}`,
      code: lines.slice(0, index + 1).join("\n"),
      note: index === 0 ? "Set up input/output." : "Incrementally built the solution.",
    })),
  });
});

app.post("/api/interview", async (req, res) => {
  const topic = String(req.body.topic || "DSA");
  const answer = String(req.body.answer || "");
  if (!answer.trim()) {
    return res.json({
      question: `Explain one ${topic} concept and give a JavaScript example.`,
      feedback: "Answer the prompt to receive targeted feedback.",
    });
  }

  if (!ai) {
    return res.json({
      question: `Follow-up: what edge case would you test for this ${topic} answer?`,
      feedback: answer.length > 120 ? "Good detail. Add one complexity note to make it interview-ready." : "Good start. Expand with an example and edge case.",
    });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Act as a technical interviewer. Topic: ${topic}. Candidate answer: ${answer}. Give one follow-up question and concise feedback.`,
  });
  res.json({ question: `Follow-up on ${topic}`, feedback: response.text });
});

app.get("/api/team-leagues", async (req, res) => {
  const teams = await TeamLeagueModel.find({}).sort({ score: -1, createdAt: 1 }).limit(20).lean();
  res.json(teams);
});

app.post("/api/team-leagues", async (req, res) => {
  const team = await TeamLeagueModel.create({
    id: uuidv4(),
    name: String(req.body.name || "Untitled Team").trim(),
    members: Array.from(new Set([normalizeUsername(req.body.username), ...(req.body.members || [])].filter(Boolean))),
    score: 0,
    tournament: "Weekly JavaScript League",
    createdAt: new Date(),
  });
  res.json(team);
});

app.post("/api/voice-assistant", async (req, res) => {
  const command = String(req.body.command || "").trim();
  if (!command) return res.json({ response: "Ask me to explain a topic or suggest a practice problem." });

  if (!ai) {
    const lower = command.toLowerCase();
    if (lower.includes("recursion")) return res.json({ response: "Try writing a recursive factorial, then compare it with an iterative solution." });
    if (lower.includes("binary search")) return res.json({ response: "Binary search repeatedly halves a sorted search space, giving O(log n) time." });
    return res.json({ response: "Good prompt. Try turning that into one small JavaScript practice goal for today." });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Answer this coding assistant voice command in two concise sentences: ${command}`,
  });
  res.json({ response: response.text });
});

async function executeJavaScriptWithInput(code: string, input: string): Promise<{ output?: string; error?: string }> {
  const guid = uuidv4();
  const workDir = path.join(RUNTIME_DIR, `tmp_${guid}`);
  const sourceFile = "Solution.cjs";
  const inputFile = "input.txt";

  try {
    await fs.mkdir(workDir, { recursive: true });
    await fs.writeFile(path.join(workDir, sourceFile), code);
    await fs.writeFile(path.join(workDir, inputFile), input);

    return new Promise((resolve) => {
      exec(`node ${sourceFile} < ${inputFile}`, { timeout: 3000, cwd: workDir }, async (error, stdout, stderr) => {
        try {
          await fs.rm(workDir, { recursive: true, force: true });
        } catch (cleanupError) {
          console.error("Runtime cleanup failed:", cleanupError);
        }

        if (error) {
          if (error.killed) return resolve({ error: "Time Limit Exceeded (3s)" });
          return resolve({ error: stderr || stdout || error.message });
        }

        resolve({ output: stdout });
      });
    });
  } catch (err: any) {
    return { error: "Internal System Error: " + err.message };
  }
}

async function startServer() {
  await mongoose.connect(MONGODB_URI);
  console.log("MongoDB connected");
  await seedData();

  app.get("/api/user-stats/:username", async (req, res) => {
    const { username } = req.params;
    const submissions = await SubmissionModel.find({ username, status: "Accepted" }).lean();
    const uniqueSolved = new Set(submissions.map((s: any) => s.problemId));
    res.json({ solvedCount: uniqueSolved.size });
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Server failed to start:", err);
  process.exit(1);
});
