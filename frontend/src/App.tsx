import { useState, useEffect, type ReactNode } from "react";
import { Problem } from "./types";
import Navbar from "./components/Navbar";
import Login from "./components/Login";
import ProblemList from "./components/ProblemList";
import Editor from "./components/Editor";
import SubmissionHistory from "./components/SubmissionHistory";
import Leaderboard from "./components/Leaderboard";
import QuizList from "./components/QuizList";
import QuizView from "./components/QuizView";
import Labs from "./components/Labs";
import { motion, AnimatePresence } from "motion/react";
import { Activity, Braces, Cpu, Crosshair, Eye, EyeOff, Flame, Gauge, RadioTower, Shuffle, Sparkles, Target, Zap } from "lucide-react";

type View = "problems" | "editor" | "submissions" | "leaderboard" | "quiz" | "quiz-view" | "labs" | "profile";

const VIEW_LABELS: Record<View, string> = {
  problems: "Archive",
  editor: "Compiler",
  submissions: "Logs",
  leaderboard: "Rankings",
  quiz: "Quiz",
  "quiz-view": "Live Quiz",
  labs: "Labs",
  profile: "Profile"
};

const DIFFICULTY_WEIGHT: Record<Problem["difficulty"], number> = {
  Easy: 1,
  Medium: 2,
  Hard: 3
};

export default function App() {
  const [view, setView] = useState<View>("problems");
  const [selectedProblemId, setSelectedProblemId] = useState<string | null>(null);
  const [selectedQuiz, setSelectedQuiz] = useState<any>(null);
  const [activeLabFeature, setActiveLabFeature] = useState("overview");
  const [problems, setProblems] = useState<Problem[]>([]);
  const [solvedProblemIds, setSolvedProblemIds] = useState<string[]>([]);
  const [heartbeat, setHeartbeat] = useState(new Date());
  const [launchCount, setLaunchCount] = useState(1);
  const [focusMode, setFocusMode] = useState(() => localStorage.getItem("codejet_focus_mode") === "true");
  const [username, setUsername] = useState<string>(() => {
    return localStorage.getItem("codejet_username") || "";
  });

  useEffect(() => {
    fetch("/api/problems")
      .then(res => res.json())
      .then(setProblems)
      .catch(console.error);
    
  }, [username]);

  useEffect(() => {
    const interval = window.setInterval(() => setHeartbeat(new Date()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!username.trim()) return;
    const today = new Date().toISOString().slice(0, 10);
    const launchKey = `codejet_launch_${username}`;
    const stored = JSON.parse(localStorage.getItem(launchKey) || "{}");
    const nextCount = stored.lastSeen === today ? stored.count || 1 : (stored.count || 0) + 1;
    localStorage.setItem(launchKey, JSON.stringify({ count: nextCount, lastSeen: today }));
    setLaunchCount(nextCount);
  }, [username]);

  useEffect(() => {
    localStorage.setItem("codejet_focus_mode", String(focusMode));
  }, [focusMode]);

  useEffect(() => {
    if (!username.trim()) return;
    localStorage.setItem("codejet_username", username);
    fetch(`/api/user-solved/${username}`)
      .then(res => res.json())
      .then(data => setSolvedProblemIds(data.solvedProblemIds || []))
      .catch(console.error);
  }, [username, view]);

  const handleSelectProblem = (id: string) => {
    setSelectedProblemId(id);
    setView("editor");
  };

  const selectedProblem = problems.find(p => p.id === selectedProblemId);
  const solvedCount = solvedProblemIds.length;
  const completion = problems.length ? Math.round((solvedCount / problems.length) * 100) : 0;
  const liveSignal = heartbeat.getSeconds() % 4;
  const unsolvedProblems = problems.filter(problem => !solvedProblemIds.includes(problem.id));
  const dailyProblem = pickDailyProblem(problems, username);
  const hardestUnsolved = [...unsolvedProblems].sort((a, b) => DIFFICULTY_WEIGHT[b.difficulty] - DIFFICULTY_WEIGHT[a.difficulty])[0];
  const dominantTag = getDominantTag(problems.filter(problem => solvedProblemIds.includes(problem.id))) || "uncharted";
  const liveFeed = [
    `${problems.length || "??"} tasks indexed`,
    `${solvedCount} solves synced`,
    `${completion}% mission clear`,
    VIEW_LABELS[view]
  ];

  const openProblem = (problem?: Problem) => {
    if (!problem) return;
    handleSelectProblem(problem.id);
  };

  const warpToUnsolved = () => {
    const pool = unsolvedProblems.length ? unsolvedProblems : problems;
    if (!pool.length) return;
    const index = Math.floor(Math.random() * pool.length);
    openProblem(pool[index]);
  };

  const openLabFeature = (feature: string) => {
    setActiveLabFeature(feature);
    setView("labs");
  };

  if (!username.trim()) {
    return <Login onLogin={setUsername} />;
  }

  return (
    <div className={`min-h-screen bg-surface text-text-primary font-sans relative overflow-hidden ${focusMode ? "codejet-focus" : ""}`}>
      <div className={`pointer-events-none fixed inset-0 editor-grid ${focusMode ? "opacity-15" : "opacity-35"}`} />
      <div className={`pointer-events-none fixed inset-0 codejet-scanline ${focusMode ? "opacity-30" : ""}`} />
      <div className={`pointer-events-none fixed inset-0 codejet-particles ${focusMode ? "opacity-5" : ""}`} />
      <motion.div
        className="pointer-events-none fixed -right-28 top-24 h-72 w-72 rounded-full bg-brand/10 blur-3xl"
        animate={{ scale: [1, 1.18, 1], opacity: [0.35, 0.6, 0.35] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="pointer-events-none fixed -left-20 bottom-10 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl"
        animate={{ y: [0, -24, 0], opacity: [0.25, 0.5, 0.25] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <Navbar 
        view={view} 
        setView={setView} 
        username={username} 
        onFeatureSelect={openLabFeature}
        onLogout={() => {
          localStorage.removeItem("codejet_username");
          setUsername("");
          setView("problems");
        }}
      />

      <main className="container mx-auto px-4 py-8 md:py-12 max-w-7xl relative z-10">
        {view === "profile" && (
          <>
            <motion.aside
              className="mb-8 border border-border bg-surface-elevated/70 px-4 py-3 backdrop-blur md:px-5"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-brand">
                  <RadioTower size={15} className="animate-pulse" />
                  Live Feed
                </div>
                <div className="grid gap-2 text-[10px] font-bold uppercase tracking-widest text-text-secondary sm:grid-cols-2 lg:grid-cols-4">
                  {liveFeed.map((item, index) => (
                    <motion.span
                      key={item}
                      className="flex items-center gap-2"
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <span className="h-1.5 w-1.5 bg-brand shadow-[0_0_12px_rgba(207,247,94,0.9)]" />
                      {item}
                    </motion.span>
                  ))}
                </div>
              </div>
            </motion.aside>

            <MissionDeck
              completion={completion}
              dailyProblem={dailyProblem}
              dominantTag={dominantTag}
              focusMode={focusMode}
              hardestUnsolved={hardestUnsolved}
              launchCount={launchCount}
              unsolvedCount={unsolvedProblems.length}
              onDaily={() => openProblem(dailyProblem)}
              onFocus={() => setFocusMode(current => !current)}
              onHardest={() => openProblem(hardestUnsolved)}
              onWarp={warpToUnsolved}
            />

            <motion.section
              className="mb-10 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45 }}
            >
              <div className="border border-border bg-surface/80 backdrop-blur p-5 md:p-6 overflow-hidden relative">
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand to-transparent" />
                <div className="flex flex-wrap items-center gap-3 text-[10px] font-black uppercase tracking-widest text-text-secondary">
                  <span className="inline-flex items-center gap-2 text-brand">
                    <Activity size={14} />
                    Live Runtime
                  </span>
                  <span>{heartbeat.toLocaleTimeString()}</span>
                  <span className="inline-flex items-center gap-1">
                    {[0, 1, 2, 3].map((bar) => (
                      <span
                        key={bar}
                        className={`h-3 w-1 ${bar <= liveSignal ? "bg-brand" : "bg-border"}`}
                      />
                    ))}
                  </span>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <LiveStat icon={<Braces size={18} />} label="Problems" value={problems.length || "--"} />
                  <LiveStat icon={<Zap size={18} />} label="Solved" value={solvedCount} accent />
                  <LiveStat icon={<Cpu size={18} />} label="View" value={VIEW_LABELS[view]} />
                </div>
              </div>

              <div className="border border-border bg-surface-elevated/80 backdrop-blur p-5 md:p-6">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="label-bold text-text-secondary">Mission Progress</div>
                    <div className="mt-2 text-4xl font-black italic tracking-normal text-brand">{completion}%</div>
                  </div>
                  <motion.div
                    className="h-14 w-14 border border-brand/50 bg-brand/10 flex items-center justify-center text-brand"
                    animate={{ rotate: [0, 4, -4, 0], scale: [1, 1.05, 1] }}
                    transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <Sparkles size={24} />
                  </motion.div>
                </div>
                <div className="mt-5 h-2 bg-surface border border-border overflow-hidden">
                  <motion.div
                    className="h-full bg-brand"
                    initial={false}
                    animate={{ width: `${completion}%` }}
                    transition={{ type: "spring", stiffness: 90, damping: 18 }}
                  />
                </div>
                <div className="mt-3 flex justify-between text-[10px] font-bold uppercase tracking-widest text-text-secondary">
                  <span>{solvedCount} cleared</span>
                  <span>{Math.max(problems.length - solvedCount, 0)} waiting</span>
                </div>
              </div>
            </motion.section>
          </>
        )}

        <AnimatePresence mode="wait">
          {view === "problems" && (
            <motion.div
              key="problems"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <ProblemList problems={problems} solvedProblemIds={solvedProblemIds} onSelect={handleSelectProblem} />
            </motion.div>
          )}

          {view === "editor" && selectedProblem && (
            <motion.div
              key="editor"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
            >
              <Editor problem={selectedProblem} username={username} onSolved={() => {
                setSolvedProblemIds(prev => prev.includes(selectedProblem.id) ? prev : [...prev, selectedProblem.id]);
              }} />
            </motion.div>
          )}

          {view === "submissions" && (
            <motion.div
              key="submissions"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <SubmissionHistory />
            </motion.div>
          )}

          {view === "leaderboard" && (
            <motion.div
              key="leaderboard"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <Leaderboard />
            </motion.div>
          )}

          {view === "quiz" && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
            >
              <QuizList onSelectQuiz={(quiz) => {
                setSelectedQuiz(quiz);
                setView("quiz-view");
              }} />
            </motion.div>
          )}

          {view === "quiz-view" && selectedQuiz && (
            <motion.div
              key="quiz-view"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
            >
              <QuizView 
                quiz={selectedQuiz} 
                username={username} 
                onBack={() => setView("quiz")} 
              />
            </motion.div>
          )}

          {view === "labs" && (
            <motion.div
              key="labs"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
            >
              <Labs
                username={username}
                problems={problems}
                activeFeature={activeLabFeature}
                onOpenProblem={(id) => handleSelectProblem(id)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="border-t border-border mt-12 py-8 text-center text-[10px] font-bold uppercase tracking-[0.2em] text-text-secondary bg-surface-elevated relative z-10">
        CodeJet v1.0.0 // STATUS: <span className="text-brand">ALIVE</span> // SYSTEM_READY
      </footer>
    </div>
  );
}

function MissionDeck({
  completion,
  dailyProblem,
  dominantTag,
  focusMode,
  hardestUnsolved,
  launchCount,
  unsolvedCount,
  onDaily,
  onFocus,
  onHardest,
  onWarp
}: {
  completion: number;
  dailyProblem?: Problem;
  dominantTag: string;
  focusMode: boolean;
  hardestUnsolved?: Problem;
  launchCount: number;
  unsolvedCount: number;
  onDaily: () => void;
  onFocus: () => void;
  onHardest: () => void;
  onWarp: () => void;
}) {
  return (
    <motion.section
      className="mb-8 grid gap-3 lg:grid-cols-[1fr_1fr_1fr_1fr]"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.06 }}
    >
      <DeckButton
        icon={<Shuffle size={17} />}
        label="Warp"
        value={unsolvedCount ? `${unsolvedCount} open` : "clear"}
        onClick={onWarp}
      />
      <DeckButton
        icon={<Target size={17} />}
        label="Daily Seed"
        value={dailyProblem?.title || "syncing"}
        onClick={onDaily}
        disabled={!dailyProblem}
      />
      <DeckButton
        icon={<Crosshair size={17} />}
        label="Lock-On"
        value={hardestUnsolved?.title || "complete"}
        onClick={onHardest}
        disabled={!hardestUnsolved}
      />
      <DeckButton
        icon={focusMode ? <EyeOff size={17} /> : <Eye size={17} />}
        label="Focus Field"
        value={focusMode ? "sealed" : "open"}
        onClick={onFocus}
      />

      <div className="border border-border bg-surface-elevated/80 p-4 backdrop-blur lg:col-span-4">
        <div className="grid gap-3 md:grid-cols-3">
          <PulseMetric icon={<Flame size={16} />} label="Launches" value={launchCount} />
          <PulseMetric icon={<Gauge size={16} />} label="Affinity" value={dominantTag} />
          <PulseMetric icon={<Sparkles size={16} />} label="Drift" value={`${100 - completion}%`} />
        </div>
      </div>
    </motion.section>
  );
}

function DeckButton({
  disabled = false,
  icon,
  label,
  onClick,
  value
}: {
  disabled?: boolean;
  icon: ReactNode;
  label: string;
  onClick: () => void;
  value: string | number;
}) {
  return (
    <motion.button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="group min-h-28 border border-border bg-surface-elevated/80 p-4 text-left backdrop-blur transition-colors hover:border-brand disabled:cursor-not-allowed disabled:opacity-45"
      whileHover={disabled ? undefined : { y: -3 }}
      whileTap={disabled ? undefined : { scale: 0.98 }}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-brand">{icon}</span>
        <span className="h-1.5 w-1.5 bg-brand opacity-50 group-hover:opacity-100" />
      </div>
      <div className="mt-6 label-bold text-text-secondary">{label}</div>
      <div className="mt-2 truncate text-lg font-black uppercase italic tracking-normal text-text-primary group-hover:text-brand">
        {value}
      </div>
    </motion.button>
  );
}

function PulseMetric({
  icon,
  label,
  value
}: {
  icon: ReactNode;
  label: string;
  value: string | number;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border border-border bg-surface px-4 py-3">
      <div className="flex items-center gap-2 text-brand">
        {icon}
        <span className="label-bold text-text-secondary">{label}</span>
      </div>
      <span className="max-w-36 truncate text-right text-sm font-black uppercase italic text-text-primary">{value}</span>
    </div>
  );
}

function LiveStat({
  icon,
  label,
  value,
  accent = false
}: {
  icon: ReactNode;
  label: string;
  value: string | number;
  accent?: boolean;
}) {
  return (
    <div className="border border-border bg-surface-elevated/80 p-4 min-h-24 flex flex-col justify-between">
      <div className={`flex items-center gap-2 ${accent ? "text-brand" : "text-text-secondary"}`}>
        {icon}
        <span className="label-bold">{label}</span>
      </div>
      <div className={`mt-5 text-2xl font-black uppercase italic tracking-normal ${accent ? "text-brand" : "text-text-primary"}`}>
        {value}
      </div>
    </div>
  );
}

function pickDailyProblem(problems: Problem[], username: string) {
  if (!problems.length) return undefined;
  const day = new Date().toISOString().slice(0, 10);
  const seed = `${username}-${day}`;
  const index = Array.from(seed).reduce((sum, char) => sum + char.charCodeAt(0), 0) % problems.length;
  return problems[index];
}

function getDominantTag(problems: Problem[]) {
  const counts = problems.flatMap(problem => problem.tags).reduce<Record<string, number>>((acc, tag) => {
    acc[tag] = (acc[tag] || 0) + 1;
    return acc;
  }, {});

  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
}
