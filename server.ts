import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import cors from "cors";
import bodyParser from "body-parser";
import morgan from "morgan";
import { v4 as uuidv4 } from "uuid";
import Datastore from "nedb-promises";
import { exec } from "child_process";
import { existsSync, mkdirSync } from "fs";
import fs from "fs/promises";
import { GoogleGenAI } from "@google/genai";
import crypto from "crypto";

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = process.env.DATA_DIR || process.cwd();
if (!existsSync(DATA_DIR)) {
  mkdirSync(DATA_DIR, { recursive: true });
}
const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(morgan("dev"));

// Database initialization
const dbPath = (file: string) => path.join(DATA_DIR, file);
const problemsDb = Datastore.create({ filename: dbPath("problems.db"), autoload: true });
const submissionsDb = Datastore.create({ filename: dbPath("submissions.db"), autoload: true });
const quizzesDb = Datastore.create({ filename: dbPath("quizzes.db"), autoload: true });
const quizResultsDb = Datastore.create({ filename: dbPath("quiz_results.db"), autoload: true });
const usersDb = Datastore.create({ filename: dbPath("users.db"), autoload: true });

// Gemini initialization
const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    })
  : null;

// Seed problems if empty
async function seedData() {
    const defaultProblems = [
      {
        id: "p1",
        title: "Sum of Two Numbers",
        description: "Write a function that returns the sum of two numbers `a` and `b`.\n\n### Input\nA single line containing two space-separated integers `a` and `b`.\n\n### Output\nA single integer representing `a + b`.",
        difficulty: "Easy",
        testCases: [
          { input: "2 3", expected: "5" },
          { input: "10 20", expected: "30" },
          { input: "-5 5", expected: "0" }
        ],
        tags: ["math", "basics"],
        boilerplate: {
          javascript: "function solve(a, b) {\n  return a + b;\n}\n\nconst fs = require('fs');\nconst input = fs.readFileSync(0, 'utf8').trim().split(' ');\nconsole.log(solve(parseInt(input[0]), parseInt(input[1])));",
          python: "import sys\n\ndef solve(a, b):\n    return a + b\n\nif __name__ == '__main__':\n    line = sys.stdin.read().split()\n    if line:\n        print(solve(int(line[0]), int(line[1])))",
          bash: "read -r a b\necho $((a + b))",
          c: "#include <stdio.h>\n\nint main() {\n    int a, b;\n    if (scanf(\"%d %d\", &a, &b) == 2) {\n        printf(\"%d\\n\", a + b);\n    }\n    return 0;\n}",
          cpp: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b;\n    if (cin >> a >> b) {\n        cout << a + b << endl;\n    }\n    return 0;\n}",
          java: "import java.util.Scanner;\n\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (sc.hasNextInt()) {\n            int a = sc.nextInt();\n            int b = sc.nextInt();\n            System.out.println(a + b);\n        }\n    }\n}"
        }
      },
      {
        id: "p2",
        title: "Reverse a String",
        description: "Given a string `s`, reverse it and print the result.\n\n### Input\nA single line containing a string `s`.\n\n### Output\nThe reversed string.",
        difficulty: "Easy",
        testCases: [
          { input: "hello", expected: "olleh" },
          { input: "world", expected: "dlrow" },
          { input: "CodeJet", expected: "teJedoC" }
        ],
        tags: ["string", "basics"],
        boilerplate: {
          javascript: "function solve(s) {\n  return s.split('').reverse().join('');\n}\n\nconst fs = require('fs');\nconst input = fs.readFileSync(0, 'utf8').trim();\nconsole.log(solve(input));",
          python: "import sys\n\ndef solve(s):\n    return s[::-1]\n\nif __name__ == '__main__':\n    input_data = sys.stdin.read().strip()\n    print(solve(input_data))",
          bash: "read -r s\necho $s | rev",
          c: "#include <stdio.h>\n#include <string.h>\n\nint main() {\n    char s[100];\n    if (scanf(\"%s\", s) == 1) {\n        int len = strlen(s);\n        for(int i = len - 1; i >= 0; i--) printf(\"%c\", s[i]);\n        printf(\"\\n\");\n    }\n    return 0;\n}",
          cpp: "#include <iostream>\n#include <string>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    string s;\n    if (cin >> s) {\n        reverse(s.begin(), s.end());\n        cout << s << endl;\n    }\n    return 0;\n}",
          java: "import java.util.Scanner;\n\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (sc.hasNext()) {\n            String s = sc.next();\n            System.out.println(new StringBuilder(s).reverse().toString());\n        }\n    }\n}"
        }
      },
      {
        id: "p3",
        title: "Maximum Element",
        description: "Given `n` integers, print the largest number.\n\n### Input\nThe first value is `n`, followed by `n` integers.\n\n### Output\nThe maximum integer.",
        difficulty: "Easy",
        testCases: [
          { input: "5 1 9 3 7 2", expected: "9" },
          { input: "4 -10 -3 -7 -1", expected: "-1" },
          { input: "1 42", expected: "42" }
        ],
        tags: ["array", "basics"],
        boilerplate: {
          python: "import sys\n\nnums = list(map(int, sys.stdin.read().split()))\nn = nums[0]\narr = nums[1:1+n]\nprint(max(arr))",
          c: "#include <stdio.h>\n\nint main() {\n    int n, x, best;\n    scanf(\"%d\", &n);\n    scanf(\"%d\", &best);\n    for (int i = 1; i < n; i++) {\n        scanf(\"%d\", &x);\n        if (x > best) best = x;\n    }\n    printf(\"%d\\n\", best);\n    return 0;\n}",
          cpp: "#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    int best;\n    cin >> best;\n    for (int i = 1; i < n; i++) {\n        int x;\n        cin >> x;\n        best = max(best, x);\n    }\n    cout << best << '\\n';\n    return 0;\n}",
          java: "import java.util.Scanner;\n\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int best = sc.nextInt();\n        for (int i = 1; i < n; i++) {\n            int x = sc.nextInt();\n            if (x > best) best = x;\n        }\n        System.out.println(best);\n    }\n}"
        }
      },
      {
        id: "p4",
        title: "Count Vowels",
        description: "Given a string, count how many characters are vowels.\n\n### Input\nA single string.\n\n### Output\nThe number of vowels in the string.",
        difficulty: "Easy",
        testCases: [
          { input: "education", expected: "5" },
          { input: "rhythm", expected: "0" },
          { input: "CodeJet", expected: "3" }
        ],
        tags: ["string", "counting"],
        boilerplate: {
          python: "import sys\n\ns = sys.stdin.read().strip().lower()\nprint(sum(1 for ch in s if ch in 'aeiou'))",
          c: "#include <stdio.h>\n#include <ctype.h>\n\nint main() {\n    char ch;\n    int count = 0;\n    while (scanf(\"%c\", &ch) == 1) {\n        ch = tolower(ch);\n        if (ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u') count++;\n    }\n    printf(\"%d\\n\", count);\n    return 0;\n}",
          cpp: "#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    string s;\n    cin >> s;\n    int count = 0;\n    for (char ch : s) {\n        ch = tolower(ch);\n        if (string(\"aeiou\").find(ch) != string::npos) count++;\n    }\n    cout << count << '\\n';\n    return 0;\n}",
          java: "import java.util.Scanner;\n\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next().toLowerCase();\n        int count = 0;\n        for (char ch : s.toCharArray()) {\n            if (\"aeiou\".indexOf(ch) >= 0) count++;\n        }\n        System.out.println(count);\n    }\n}"
        }
      },
      {
        id: "p5",
        title: "Factorial",
        description: "Given a non-negative integer `n`, print `n!`.\n\n### Input\nA single integer `n`.\n\n### Output\nThe factorial of `n`.",
        difficulty: "Medium",
        testCases: [
          { input: "5", expected: "120" },
          { input: "0", expected: "1" },
          { input: "7", expected: "5040" }
        ],
        tags: ["math", "loops"],
        boilerplate: {
          python: "import sys\n\nn = int(sys.stdin.read())\nans = 1\nfor i in range(2, n + 1):\n    ans *= i\nprint(ans)",
          c: "#include <stdio.h>\n\nint main() {\n    int n;\n    long long ans = 1;\n    scanf(\"%d\", &n);\n    for (int i = 2; i <= n; i++) ans *= i;\n    printf(\"%lld\\n\", ans);\n    return 0;\n}",
          cpp: "#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    long long ans = 1;\n    for (int i = 2; i <= n; i++) ans *= i;\n    cout << ans << '\\n';\n    return 0;\n}",
          java: "import java.util.Scanner;\n\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        long ans = 1;\n        for (int i = 2; i <= n; i++) ans *= i;\n        System.out.println(ans);\n    }\n}"
        }
      },
      {
        id: "p6",
        title: "Balanced Parentheses",
        description: "Given a string containing only `(` and `)`, print `YES` if it is balanced, otherwise print `NO`.\n\n### Input\nA parentheses string.\n\n### Output\n`YES` or `NO`.",
        difficulty: "Medium",
        testCases: [
          { input: "(()())", expected: "YES" },
          { input: "())(", expected: "NO" },
          { input: "((()))", expected: "YES" }
        ],
        tags: ["stack", "string"],
        boilerplate: {
          python: "import sys\n\ns = sys.stdin.read().strip()\nbal = 0\nok = True\nfor ch in s:\n    bal += 1 if ch == '(' else -1\n    if bal < 0:\n        ok = False\n        break\nprint('YES' if ok and bal == 0 else 'NO')",
          c: "#include <stdio.h>\n\nint main() {\n    char ch;\n    int bal = 0, ok = 1;\n    while (scanf(\"%c\", &ch) == 1) {\n        if (ch == '(') bal++;\n        if (ch == ')') bal--;\n        if (bal < 0) ok = 0;\n    }\n    printf(\"%s\\n\", ok && bal == 0 ? \"YES\" : \"NO\");\n    return 0;\n}",
          cpp: "#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    string s;\n    cin >> s;\n    int bal = 0;\n    bool ok = true;\n    for (char ch : s) {\n        bal += ch == '(' ? 1 : -1;\n        if (bal < 0) ok = false;\n    }\n    cout << (ok && bal == 0 ? \"YES\" : \"NO\") << '\\n';\n    return 0;\n}",
          java: "import java.util.Scanner;\n\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next();\n        int bal = 0;\n        boolean ok = true;\n        for (char ch : s.toCharArray()) {\n            bal += ch == '(' ? 1 : -1;\n            if (bal < 0) ok = false;\n        }\n        System.out.println(ok && bal == 0 ? \"YES\" : \"NO\");\n    }\n}"
        }
      }
    ];
    for (const problem of defaultProblems) {
      await problemsDb.update({ id: problem.id }, { $set: problem }, { upsert: true });
    }

    const defaultQuizzes = [
      {
        id: "q_arrays",
        title: "Arrays and Loops",
        description: "Five questions on array traversal, indexes, and loop basics.",
        difficulty: "Easy",
        questions: [
          {
            id: "q_arr_1",
            question: "What is the first index of an array in most programming languages?",
            options: ["0", "1", "-1", "Depends on array length"],
            correctOption: 0
          },
          {
            id: "q_arr_2",
            question: "Which loop is commonly used when you know exactly how many times to iterate?",
            options: ["for loop", "try block", "switch", "import"],
            correctOption: 0
          },
          {
            id: "q_arr_3",
            question: "For an array of length `n`, what is the last valid zero-based index?",
            options: ["n", "n - 1", "n + 1", "1"],
            correctOption: 1
          },
          {
            id: "q_arr_4",
            question: "What does a linear scan do?",
            options: ["Checks elements one by one", "Sorts instantly", "Skips all elements", "Compiles code"],
            correctOption: 0
          },
          {
            id: "q_arr_5",
            question: "What is the time complexity of finding the maximum by checking every element?",
            options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
            correctOption: 2
          }
        ]
      },
      {
        id: "q_strings",
        title: "Strings",
        description: "Five questions based on string traversal, reversal, and character checks.",
        difficulty: "Easy",
        questions: [
          {
            id: "q_str_1",
            question: "Which operation creates `olleh` from `hello`?",
            options: ["Reverse", "Sort", "Count", "Split only"],
            correctOption: 0
          },
          {
            id: "q_str_2",
            question: "Which of these is a vowel?",
            options: ["b", "e", "z", "x"],
            correctOption: 1
          },
          {
            id: "q_str_3",
            question: "What should you usually do before comparing string output in judges?",
            options: ["Trim extra whitespace", "Add random spaces", "Ignore input", "Delete the code"],
            correctOption: 0
          },
          {
            id: "q_str_4",
            question: "What is the length of `CodeJet`?",
            options: ["5", "6", "7", "8"],
            correctOption: 2
          },
          {
            id: "q_str_5",
            question: "Which data structure is useful for checking balanced parentheses?",
            options: ["Stack", "Printer", "Image", "Database only"],
            correctOption: 0
          }
        ]
      },
      {
        id: "q_ds",
        title: "Data Structures Basics",
        description: "Five questions covering stacks, complexity, and common data structures.",
        difficulty: "Medium",
        questions: [
          {
            id: "q_ds1",
            question: "What is the time complexity of searching an element in a sorted array using binary search?",
            options: ["O(log n)", "O(n)", "O(1)", "O(n log n)"],
            correctOption: 0
          },
          {
            id: "q_ds2",
            question: "Which structure follows last-in, first-out behavior?",
            options: ["Stack", "Queue", "Graph", "Set"],
            correctOption: 0
          },
          {
            id: "q_ds3",
            question: "Which structure follows first-in, first-out behavior?",
            options: ["Queue", "Stack", "Tree", "Map"],
            correctOption: 0
          },
          {
            id: "q_ds4",
            question: "What does `O(n)` usually mean?",
            options: ["Work grows linearly with input size", "Always instant", "Never finishes", "Only works for strings"],
            correctOption: 0
          },
          {
            id: "q_ds5",
            question: "Which data structure stores key-value pairs?",
            options: ["Map", "Loop", "Compiler", "Comment"],
            correctOption: 0
          }
        ]
      }
    ];
    for (const quiz of defaultQuizzes) {
      await quizzesDb.update({ id: quiz.id }, { $set: quiz }, { upsert: true });
    }
    await quizzesDb.remove({ id: { $in: ["q1", "q2"] } }, { multi: true });
}

seedData();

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
    createdAt: user.createdAt
  };
}

// API Routes
app.post("/api/auth/signup", async (req, res) => {
  const username = normalizeUsername(req.body.username);
  const password = String(req.body.password || "");

  if (username.length < 3) {
    return res.status(400).json({ error: "Username must be at least 3 characters." });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters." });
  }

  const existing = await usersDb.findOne({ username });
  if (existing) {
    return res.status(409).json({ error: "Username already exists. Please sign in." });
  }

  const salt = crypto.randomBytes(16).toString("hex");
  const user = {
    id: uuidv4(),
    username,
    passwordHash: hashPassword(password, salt),
    salt,
    createdAt: new Date()
  };

  await usersDb.insert(user);
  res.json({ user: publicUser(user) });
});

app.post("/api/auth/signin", async (req, res) => {
  const username = normalizeUsername(req.body.username);
  const password = String(req.body.password || "");
  const user = await usersDb.findOne({ username }) as any;

  if (!user || hashPassword(password, user.salt) !== user.passwordHash) {
    return res.status(401).json({ error: "Invalid username or password." });
  }

  res.json({ user: publicUser(user) });
});

app.get("/api/problems", async (req, res) => {
  const problems = await problemsDb.find({});
  res.json(problems);
});

app.get("/api/problems/:id", async (req, res) => {
  const problem = await problemsDb.findOne({ id: req.params.id });
  if (!problem) return res.status(404).json({ error: "Problem not found" });
  res.json(problem);
});

app.get("/api/quizzes", async (req, res) => {
  const quizzes = await quizzesDb.find({});
  res.json(quizzes);
});

app.get("/api/quizzes/:id", async (req, res) => {
  const quiz = await quizzesDb.findOne({ id: req.params.id });
  if (!quiz) return res.status(404).json({ error: "Quiz not found" });
  res.json(quiz);
});

app.post("/api/quizzes/:id/submit", async (req, res) => {
  const { username, answers } = req.body;
  const quiz = await quizzesDb.findOne({ id: req.params.id }) as any;
  if (!quiz) return res.status(404).json({ error: "Quiz not found" });

  let score = 0;
  quiz.questions.forEach((q: any, i: number) => {
    if (answers[i] === q.correctOption) score++;
  });

  const result = {
    username,
    quizId: quiz.id,
    score,
    total: quiz.questions.length,
    createdAt: new Date()
  };
  await quizResultsDb.insert(result);
  res.json(result);
});

app.get("/api/leaderboard", async (req, res) => {
  const submissions = await submissionsDb.find({ status: "Accepted" });
  const quizResults = await quizResultsDb.find({});
  
  const leaderboard: Record<string, { solved: Set<string>, quizScore: number }> = {};
  
  submissions.forEach((s: any) => {
    if (!leaderboard[s.username]) leaderboard[s.username] = { solved: new Set(), quizScore: 0 };
    leaderboard[s.username].solved.add(s.problemId);
  });

  quizResults.forEach((r: any) => {
    if (!leaderboard[r.username]) leaderboard[r.username] = { solved: new Set(), quizScore: 0 };
    leaderboard[r.username].quizScore += r.score;
  });
  
  const result = Object.entries(leaderboard).map(([username, data]) => ({
    username,
    solvedCount: data.solved.size,
    quizScore: data.quizScore
  })).sort((a, b) => (b.solvedCount * 10 + b.quizScore) - (a.solvedCount * 10 + a.quizScore));
  
  res.json(result);
});

app.get("/api/user-solved/:username", async (req, res) => {
  const { username } = req.params;
  const submissions = await submissionsDb.find({ username, status: "Accepted" });
  const solvedProblemIds = Array.from(new Set(submissions.map((s: any) => s.problemId)));
  res.json({ solvedProblemIds });
});

// REDACTED: seedData call remains at bottom or before routes.
app.post("/api/submit", async (req, res) => {
  const { problemId, code, language, username } = req.body;
  const problem = await problemsDb.findOne({ id: problemId }) as any;
  
  if (!problem) return res.status(404).json({ error: "Problem not found" });

  const submissionId = uuidv4();
  const submission: any = {
    id: submissionId,
    problemId,
    username,
    code,
    language,
    status: "Pending",
    createdAt: new Date(),
    results: []
  };

  await submissionsDb.insert(submission);

  setImmediate(async () => {
    try {
      const results = [];
      let overallStatus = "Accepted";

      for (const testCase of problem.testCases) {
        const testResult = await executeCodeWithInput(code, language, testCase.input);
        
        const passed = testResult.output?.trim() === (testCase.expected || "").trim();
        results.push({
          input: testCase.input,
          expected: testCase.expected,
          actual: testResult.output || testResult.error,
          error: testResult.error,
          passed
        });

        if (!passed || testResult.error) {
          overallStatus = testResult.error ? (testResult.error.includes("Time Limit") ? "Time Limit Exceeded" : (testResult.error.includes("Compilation") ? "Compilation Error" : "Runtime Error")) : "Wrong Answer";
        }
      }

      await submissionsDb.update(
        { id: submissionId },
        { $set: { status: overallStatus, results } }
      );
    } catch (err) {
      console.error("Execution error:", err);
      await submissionsDb.update(
        { id: submissionId },
        { $set: { status: "Internal Error" } }
      );
    }
  });

  res.json({ submissionId });
});

app.get("/api/submissions/:id", async (req, res) => {
  const submission = await submissionsDb.findOne({ id: req.params.id });
  res.json(submission);
});

app.get("/api/submissions", async (req, res) => {
    const submissions = await submissionsDb.find({}).sort({ createdAt: -1 });
    res.json(submissions);
});

app.post("/api/ai/explain", async (req, res) => {
  if (!ai) return res.status(503).json({ error: "AI service not available" });
  
  const { code, error, problemDescription, status } = req.body;
  
  try {
    let prompt = "";
    if (status === "Accepted") {
      prompt = `As an elite software architect, review this ACCEPTED solution for the given problem.
      Analyze its time and space complexity and suggest one high-level optimization or a "cleaner" way to write it.
      Keep it high-level and encouraging.
      
      Problem: ${problemDescription}
      Code:
      \`\`\`
      ${code}
      \`\`\``;
    } else {
      prompt = `As a coding tutor, explain why this code is failing for the given problem.
      
      Problem: ${problemDescription}
      Code:
      \`\`\`
      ${code}
      \`\`\`
      Error/Actual Output: ${error}
      
      Provide a concise explanation and a small hint without giving the full solution.`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt
    });
    
    res.json({ explanation: response.text });
  } catch (err) {
    console.error("AI Error:", err);
    res.status(500).json({ error: "Failed to get AI explanation" });
  }
});

// Corrected Execution logic
async function executeCodeWithInput(code: string, language: string, input: string): Promise<{ output?: string; error?: string }> {
    const guid = uuidv4();
    const workDir = path.join(process.cwd(), `tmp_${guid}`);
    const exts: Record<string, string> = {
        javascript: "js", python: "py", bash: "sh", c: "c", cpp: "cpp", java: "java"
    };

    const ext = exts[language] || "txt";
    const sourceFile = `Solution.${ext}`; // Using Solution as standard name
    const inputFile = "input.txt";
    
    try {
        await fs.mkdir(workDir, { recursive: true });
        await fs.writeFile(path.join(workDir, sourceFile), code);
        await fs.writeFile(path.join(workDir, inputFile), input);

        return new Promise((resolve) => {
            let compileCmd = "";
            let runCmd = "";

            const exeName = process.platform === "win32" ? "solution.exe" : "./solution";

            if (language === "javascript") {
                runCmd = `node ${sourceFile} < ${inputFile}`;
            } else if (language === "python") {
                runCmd = `${process.platform === "win32" ? "python" : "python3"} ${sourceFile} < ${inputFile}`;
            } else if (language === "bash") {
                runCmd = `bash ${sourceFile} < ${inputFile}`;
            } else if (language === "c") {
                compileCmd = `gcc ${sourceFile} -o ${process.platform === "win32" ? "solution.exe" : "solution"}`;
                runCmd = `${exeName} < ${inputFile}`;
            } else if (language === "cpp") {
                compileCmd = `g++ ${sourceFile} -o ${process.platform === "win32" ? "solution.exe" : "solution"}`;
                runCmd = `${exeName} < ${inputFile}`;
            } else if (language === "java") {
                compileCmd = `javac ${sourceFile}`;
                runCmd = `java -cp . Solution < ${inputFile}`;
            }

            const execute = () => {
                exec(runCmd, { timeout: 3000, cwd: workDir }, async (error, stdout, stderr) => {
                    // Cleanup workDir
                    try { await fs.rm(workDir, { recursive: true, force: true }); } catch (e) {}

                    if (error) {
                        if (error.killed) return resolve({ error: "Time Limit Exceeded (3s)" });
                        return resolve({ error: stderr || stdout || error.message });
                    }
                    resolve({ output: stdout });
                });
            };

            if (compileCmd) {
                exec(compileCmd, { cwd: workDir }, (cError, cStdout, cStderr) => {
                    if (cError) {
                        try { fs.rm(workDir, { recursive: true, force: true }); } catch (e) {}
                        resolve({ error: "Compilation Error: " + (cStderr || cStdout || cError.message) });
                    } else {
                        execute();
                    }
                });
            } else {
                execute();
            }
        });
    } catch (err: any) {
        return { error: "Internal System Error: " + err.message };
    }
}
// REDACTED: logic cleaned

async function startServer() {
  app.get("/api/user-stats/:username", async (req, res) => {
    const { username } = req.params;
    const submissions = await submissionsDb.find({ username, status: "Accepted" });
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

startServer();
