import { useState, useEffect } from "react";
import { Problem, Submission } from "../types";
import { Play, Zap, Info, Loader2, Sparkles, CheckCircle2, XCircle, AlertTriangle, Code, Activity, Gauge, RotateCcw, Clipboard, FlaskConical } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { motion, AnimatePresence } from "motion/react";

interface EditorProps {
  problem: Problem;
  username: string;
  onSolved?: () => void;
}

export default function Editor({ problem, username, onSolved }: EditorProps) {
  const [language, setLanguage] = useState<string>("javascript");
  const [code, setCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [currentSubmission, setCurrentSubmission] = useState<Submission | null>(null);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const codeLines = Math.max(code.split("\n").length, 1);
  const codeCharacters = code.length;
  const codePulse = Math.min(100, Math.round((codeCharacters / 900) * 100));
  const activeStatus = isSubmitting
    ? "EXECUTING"
    : currentSubmission?.status === "Accepted"
      ? "PASSED"
      : currentSubmission
        ? "NEEDS_ATTENTION"
        : code.trim()
          ? "READY"
          : "IDLE";

  useEffect(() => {
    setCode("");
    setSubmissionId(null);
    setCurrentSubmission(null);
    setAiExplanation(null);
  }, [problem.id, language]);

  useEffect(() => {
    let interval: any;
    if (submissionId && (!currentSubmission || currentSubmission.status === "Pending")) {
      interval = setInterval(() => {
        fetch(`/api/submissions/${submissionId}`)
          .then(res => res.json())
          .then(data => {
            setCurrentSubmission(data);
            if (data.status !== "Pending") {
              clearInterval(interval);
              setIsSubmitting(false);
              if (data.status === "Accepted") onSolved?.();
            }
          });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [submissionId, currentSubmission]);

  const handleSubmit = async () => {
    if (!code.trim()) return;
    setIsSubmitting(true);
    setAiExplanation(null);
    setCurrentSubmission(null);
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problemId: problem.id,
          code,
          language,
          username
        })
      });
      const data = await res.json();
      setSubmissionId(data.submissionId);
    } catch (err) {
      console.error(err);
      setIsSubmitting(false);
    }
  };

  const getAiHelp = async () => {
    if (!currentSubmission) return;
    setIsAiLoading(true);
    try {
      const res = await fetch("/api/ai/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          error: currentSubmission.status === "Wrong Answer" 
            ? "Sample test case failed: " + JSON.stringify(currentSubmission.results.find(r => !r.passed))
            : currentSubmission.results.find(r => r.error)?.error || "Wrong output",
          problemDescription: problem.description,
          status: currentSubmission.status
        })
      });
      const data = await res.json();
      setAiExplanation(data.explanation);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 min-h-[calc(100vh-200px)] lg:h-[calc(100vh-200px)]">
      {/* Left Column: Problem Description */}
      <motion.div
        className="lg:col-span-4 flex flex-col border border-border bg-surface overflow-hidden relative"
        initial={{ opacity: 0, x: -18 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.35 }}
      >
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/70 to-transparent" />
        <div className="bg-surface-elevated text-brand px-6 py-3 font-bold uppercase tracking-widest text-[10px] border-b border-border flex items-center gap-2">
          <Info size={14} /> Problem Specification
        </div>
        <div className="p-8 overflow-y-auto">
          <h1 className="text-4xl font-black italic uppercase tracking-tighter leading-tight mb-4 text-text-primary">
            {problem.title}
          </h1>
          <div className="flex gap-2 mb-8">
             <span className="text-[10px] font-black uppercase bg-white/5 px-2 py-0.5 border border-border text-text-secondary">UID: {problem.id}</span>
             <span className={`text-[10px] font-black uppercase px-2 py-0.5 border ${
               problem.difficulty === 'Easy' ? 'border-green-500/30 text-green-500 bg-green-500/5' :
               problem.difficulty === 'Medium' ? 'border-amber-500/30 text-amber-500 bg-amber-500/5' :
               'border-red-500/30 text-red-500 bg-red-500/5'
             }`}>Difficulty: {problem.difficulty}</span>
          </div>
          <div className="prose max-w-none">
            <ReactMarkdown>{problem.description}</ReactMarkdown>
          </div>

          <div className="mt-8 border border-border bg-surface-elevated">
            <div className="px-4 py-3 border-b border-border flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-brand">
              <FlaskConical size={14} /> Sample Test Cases
            </div>
            <div className="divide-y divide-border">
              {problem.testCases.map((test, index) => (
                <div key={`${test.input}-${index}`} className="p-4 font-mono text-xs">
                  <div className="text-text-secondary mb-2 font-bold uppercase tracking-widest text-[9px]">
                    Case {index + 1}
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    <div className="flex justify-between gap-4">
                      <span className="text-text-secondary">Input</span>
                      <span className="text-text-primary text-right break-all">{test.input}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-text-secondary">Expected</span>
                      <span className="text-brand text-right break-all">{test.expected}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Right Column: Code Editor & Results */}
      <div className="lg:col-span-8 flex flex-col gap-8 overflow-hidden h-full">
        <motion.div
          className="flex-1 flex flex-col border border-border bg-surface-elevated relative overflow-hidden min-h-[460px]"
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, delay: 0.05 }}
        >
          <div className="pointer-events-none absolute inset-0 editor-grid opacity-50" />
          <motion.div
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-brand"
            animate={{ opacity: isSubmitting ? [0.2, 1, 0.2] : 0.35 }}
            transition={{ duration: 1.2, repeat: isSubmitting ? Infinity : 0 }}
          />
          <div className="bg-surface text-text-secondary px-6 py-3 font-bold uppercase tracking-widest text-[10px] border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Code size={14} className="text-brand" /> 
                <select 
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="bg-transparent border-none focus:outline-none font-bold text-brand uppercase cursor-pointer"
                >
                  <option value="python" className="bg-surface text-text-primary">Python 3</option>
                  <option value="c" className="bg-surface text-text-primary">C (GCC)</option>
                  <option value="cpp" className="bg-surface text-text-primary">C++ (G++)</option>
                  <option value="java" className="bg-surface text-text-primary">Java</option>
                </select>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-3 text-[9px]">
                <span className="flex items-center gap-1 text-text-secondary">
                  <Activity size={12} className="text-brand" /> {activeStatus}
                </span>
                <span className="text-text-secondary">{codeLines} LINES</span>
              </div>
              <button 
                onClick={() => setCode(problem.boilerplate[language] || "")}
                className="px-3 py-1 border border-border text-[10px] font-bold uppercase tracking-widest hover:bg-surface transition-colors flex items-center gap-2"
              >
                <RotateCcw size={12} /> Starter
              </button>
              <button 
                onClick={() => navigator.clipboard?.writeText(code)}
                disabled={!code.trim()}
                className="px-3 py-1 border border-border text-[10px] font-bold uppercase tracking-widest hover:bg-surface transition-colors flex items-center gap-2 disabled:opacity-40"
              >
                <Clipboard size={12} /> Copy
              </button>
              <button 
                onClick={handleSubmit}
                disabled={isSubmitting || !code.trim()}
                className="bg-brand text-black px-6 py-1 font-black text-[10px] uppercase tracking-widest hover:opacity-90 disabled:opacity-50 flex items-center gap-2 transition-all"
              >
                {isSubmitting ? <Loader2 size={12} className="animate-spin" /> : <Play size={12} fill="currentColor" />}
                EXECUTE_CODE
              </button>
            </div>
          </div>
          <div className="relative flex-1">
            <div className="absolute left-0 top-0 bottom-0 w-14 px-3 py-8 overflow-hidden border-r border-border/60 bg-surface/60 text-right font-mono text-xs leading-relaxed text-text-secondary/40 select-none">
              {Array.from({ length: codeLines }, (_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="absolute inset-0 w-full h-full pl-20 pr-8 py-8 font-mono text-sm bg-transparent text-text-dim focus:outline-none resize-none leading-relaxed caret-brand"
              spellCheck={false}
              placeholder={`Write your ${language.toUpperCase()} solution here...`}
            />
          </div>
          <div className="border-t border-border bg-surface/80 px-6 py-3 flex flex-col gap-3 md:flex-row md:items-center md:justify-between font-bold uppercase tracking-widest text-[10px]">
            <div className="flex flex-wrap items-center gap-4 text-text-secondary">
              <span className="flex items-center gap-2"><Gauge size={13} className="text-brand" /> Signal {codePulse}%</span>
              <span>{codeCharacters} chars</span>
              <span>{language}</span>
            </div>
            <div className="h-1 w-full md:w-48 bg-border overflow-hidden">
              <motion.div
                className="h-full bg-brand"
                animate={{ width: `${codePulse}%` }}
                transition={{ type: "spring", stiffness: 120, damping: 18 }}
              />
            </div>
          </div>
        </motion.div>

        {/* Results Panel */}
        <motion.div
          className="border border-border bg-surface-elevated flex flex-col transition-all overflow-hidden h-[340px]"
          layout
        >
          <div 
            className="bg-surface text-text-secondary px-6 py-3 font-bold uppercase tracking-widest text-[10px] border-b border-border flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <Zap size={14} className="text-brand" /> EXECUTION_AREA
            </div>
            <AnimatePresence mode="wait">
            {currentSubmission && (
              <motion.div
                key={currentSubmission.status}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                className="flex items-center gap-4"
              >
                 <span className={`font-black uppercase tracking-tighter ${
                   currentSubmission.status === 'Accepted' ? 'text-brand' : 'text-red-500'
                 }`}>
                   {currentSubmission.status}
                 </span>
                 <button 
                  onClick={getAiHelp}
                  disabled={isAiLoading}
                  className={`flex items-center gap-1 ${
                    currentSubmission.status === 'Accepted' ? 'text-brand' : 'text-brand'
                  } border-b border-brand border-opacity-0 hover:border-opacity-100 transition-all font-black text-[10px] uppercase`}
                 >
                   {isAiLoading ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                   {currentSubmission.status === 'Accepted' ? 'AI_REVIEW' : 'AI_DEBUG'}
                 </button>
              </motion.div>
            )}
            </AnimatePresence>
          </div>
          
          <div className="flex-1 p-6 overflow-y-auto overflow-x-hidden font-mono text-xs">
            {!currentSubmission && !isSubmitting && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4 font-sans">
                  <div>
                    <div className="text-brand font-black uppercase tracking-widest text-xs">Sample Test Cases</div>
                    <div className="text-text-secondary text-xs mt-1">Visible before execution so you can compare input and expected output while coding.</div>
                  </div>
                  <span className="label-bold text-text-secondary">{problem.testCases.length} Cases</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {problem.testCases.map((test, i) => (
                    <motion.div
                      key={`${test.input}-${i}`}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className="p-4 border border-border bg-surface"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-black uppercase tracking-widest text-[9px] text-text-secondary">Case {i + 1}</span>
                        <FlaskConical size={14} className="text-brand" />
                      </div>
                      <TestCaseLine label="Input" value={test.input} />
                      <TestCaseLine label="Expected" value={test.expected} accent />
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
            
            {isSubmitting && !currentSubmission && (
              <div className="flex items-center gap-4 p-6 border border-border bg-surface relative overflow-hidden">
                <motion.div
                  className="absolute inset-y-0 left-0 w-1/3 bg-brand/10"
                  animate={{ x: ["-100%", "320%"] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
                />
                <Loader2 size={16} className="animate-spin text-brand" />
                <span className="label-bold text-brand">VIRTUAL_MACHINE_STARTING... ALLOCATING_RESOURCES...</span>
              </div>
            )}

            {aiExplanation && (
              <div className="mb-6 p-6 bg-brand text-black border border-border">
                <div className="flex items-center gap-2 font-black mb-4 uppercase tracking-[0.2em] text-[10px]">
                  <Sparkles size={14} /> Gemini Logic Analyzer
                </div>
                <div className="prose prose-sm prose-invert text-black font-sans">
                  <ReactMarkdown>{aiExplanation}</ReactMarkdown>
                </div>
              </div>
            )}

            {currentSubmission?.status === "Accepted" && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 p-5 border border-brand bg-brand/10 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <CheckCircle2 size={22} className="text-brand" />
                  <div>
                    <div className="text-brand font-black uppercase tracking-widest text-xs">Problem Solved</div>
                    <div className="text-text-secondary font-sans text-xs mt-1">
                      All sample test cases passed and your solve count has been updated.
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentSubmission?.results.map((res, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className={`p-4 border ${res.passed ? 'border-brand/30 bg-brand/5' : 'border-red-500/30 bg-red-500/5'}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-black uppercase tracking-widest text-[9px]">Node {i + 1}</span>
                    {res.passed ? <CheckCircle2 size={14} className="text-brand" /> : <XCircle size={14} className="text-red-500" />}
                  </div>
                  <div className="space-y-1 opacity-70 mb-2">
                    <TestCaseLine label="Input" value={res.input} />
                    <TestCaseLine label="Expected" value={res.expected} accent />
                  </div>
                  {!res.passed && (
                    <div className="mt-3 pt-3 border-t border-border/50 text-red-500">
                      <span className="label-bold text-[9px] opacity-70 mr-2">Actual:</span>
                      <span className="font-bold break-words whitespace-pre-wrap">{res.actual || "No output"}</span>
                    </div>
                  )}
                  {res.error && (
                    <div className="mt-2 text-red-500 font-bold flex items-center gap-2 bg-red-500/10 p-2 border border-red-500/20">
                      <AlertTriangle size={12} /> {res.error}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function TestCaseLine({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="grid grid-cols-[5rem_1fr] gap-3 py-1">
      <span className="text-text-secondary">{label}:</span>
      <span className={`${accent ? "text-brand" : "text-text-primary"} text-right break-words whitespace-pre-wrap`}>
        {value || "Empty"}
      </span>
    </div>
  );
}
