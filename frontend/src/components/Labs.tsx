import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Bot, Bug, Flame, Gift, Medal, Mic, Puzzle, Swords, Target, Trophy, Users, Video } from "lucide-react";
import { Problem } from "../types";

interface LabsProps {
  username: string;
  problems: Problem[];
  activeFeature: string;
  onOpenProblem: (id: string) => void;
}

export default function Labs({ username, problems, activeFeature, onOpenProblem }: LabsProps) {
  const [overview, setOverview] = useState<any>(null);
  const [path, setPath] = useState<any>(null);
  const [bugHunts, setBugHunts] = useState<any[]>([]);
  const [selectedBug, setSelectedBug] = useState<any>(null);
  const [bugCode, setBugCode] = useState("");
  const [bugResult, setBugResult] = useState<any>(null);
  const [battles, setBattles] = useState<any[]>([]);
  const [battleResult, setBattleResult] = useState<any>(null);
  const [escapeRoom, setEscapeRoom] = useState<any>(null);
  const [mystery, setMystery] = useState<any>(null);
  const [meme, setMeme] = useState<any>(null);
  const [interviewTopic, setInterviewTopic] = useState("DSA");
  const [interviewAnswer, setInterviewAnswer] = useState("");
  const [interview, setInterview] = useState<any>(null);
  const [friend, setFriend] = useState("");
  const [peerChallenge, setPeerChallenge] = useState<any>(null);
  const [teamName, setTeamName] = useState("");
  const [teams, setTeams] = useState<any[]>([]);
  const [voiceCommand, setVoiceCommand] = useState("");
  const [voiceAnswer, setVoiceAnswer] = useState("");
  const firstProblem = problems[0];
  const battleProblem = useMemo(() => problems.find((problem) => problem.difficulty === "Easy") || firstProblem, [problems, firstProblem]);

  useEffect(() => {
    fetch(`/api/labs/overview/${username}`).then((res) => res.json()).then(setOverview).catch(console.error);
    fetch(`/api/learning-path/${username}`).then((res) => res.json()).then(setPath).catch(console.error);
    fetch("/api/bug-hunts").then((res) => res.json()).then((data) => {
      setBugHunts(data);
      setSelectedBug(data[0]);
      setBugCode(data[0]?.brokenCode || "");
    }).catch(console.error);
    fetch("/api/battles").then((res) => res.json()).then(setBattles).catch(console.error);
    fetch(`/api/escape-room/${username}`).then((res) => res.json()).then(setEscapeRoom).catch(console.error);
    fetch(`/api/mystery-problem/${username}`).then((res) => res.json()).then(setMystery).catch(console.error);
    fetch("/api/memes/random").then((res) => res.json()).then(setMeme).catch(console.error);
    fetch("/api/team-leagues").then((res) => res.json()).then(setTeams).catch(console.error);
    fetch("/api/interview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic: "DSA" }),
    }).then((res) => res.json()).then(setInterview).catch(console.error);
  }, [username]);

  useEffect(() => {
    const target = document.getElementById(`lab-${activeFeature}`);
    if (!target) return;
    window.setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  }, [activeFeature]);

  const submitBugFix = async () => {
    if (!selectedBug) return;
    const res = await fetch(`/api/bug-hunts/${selectedBug.id}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: bugCode }),
    });
    setBugResult(await res.json());
  };

  const createBattle = async () => {
    if (!battleProblem) return;
    const res = await fetch("/api/battles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, problemId: battleProblem.id }),
    });
    const battle = await res.json();
    setBattles([battle, ...battles]);
  };

  const submitBattle = async (battle: any) => {
    const problem = problems.find((item) => item.id === battle.problemId);
    const code = problem?.boilerplate.javascript || "";
    const res = await fetch(`/api/battles/${battle.id}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, code }),
    });
    setBattleResult(await res.json());
  };

  const runInterview = async () => {
    const res = await fetch("/api/interview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic: interviewTopic, answer: interviewAnswer }),
    });
    setInterview(await res.json());
  };

  const sendPeerChallenge = async () => {
    if (!friend.trim() || !firstProblem) return;
    const res = await fetch("/api/peer-challenges", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ creator: username, friend, problemId: firstProblem.id, message: "Beat my JavaScript solve." }),
    });
    setPeerChallenge(await res.json());
  };

  const createTeam = async () => {
    if (!teamName.trim()) return;
    const res = await fetch("/api/team-leagues", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, name: teamName }),
    });
    const team = await res.json();
    setTeams([team, ...teams]);
    setTeamName("");
  };

  const askVoiceAssistant = async () => {
    const res = await fetch("/api/voice-assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ command: voiceCommand }),
    });
    const data = await res.json();
    setVoiceAnswer(data.response);
  };

  const captureVoice = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceAnswer("Voice capture is not supported in this browser. Type your command instead.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.onresult = (event: any) => setVoiceCommand(event.results[0][0].transcript);
    recognition.start();
  };

  return (
    <div className="space-y-8">
      <section id="lab-overview" className="scroll-mt-36 border border-border bg-surface-elevated p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="label-bold text-brand">Innovation Console</p>
            <h1 className="mt-2 text-5xl font-black uppercase italic tracking-normal text-text-primary">CodeJet Labs</h1>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            <Metric icon={<Flame size={16} />} label="Garden" value={overview?.streak?.stage || "Loading"} />
            <Metric icon={<Medal size={16} />} label="Badges" value={overview?.badges?.length ?? "--"} />
            <Metric icon={<Target size={16} />} label="Focus" value={path?.focus || "Syncing"} />
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <Panel id="lab-mentor" icon={<Bot size={18} />} title="AI Code Mentor">
          <p className="text-sm text-text-secondary">Open a problem, submit JavaScript code, then use AI_REVIEW or AI_DEBUG in the execution area.</p>
          {firstProblem && <button onClick={() => onOpenProblem(firstProblem.id)} className="mt-4 bg-brand px-4 py-2 text-xs font-black uppercase text-black">Open Mentor Workspace</button>}
        </Panel>

        <Panel id="lab-learning" icon={<Target size={18} />} title="AI Personalized Path">
          <p className="text-sm text-text-secondary">{path?.roadmap?.[0] || "Analyzing your weak topics."}</p>
          <div className="mt-4 space-y-2">
            {path?.suggestedProblems?.map((problem: any) => (
              <button key={problem.id} onClick={() => onOpenProblem(problem.id)} className="w-full border border-border bg-surface px-3 py-2 text-left text-xs font-bold uppercase hover:border-brand">
                {problem.title} <span className="text-text-secondary">- {problem.reason}</span>
              </button>
            ))}
          </div>
        </Panel>

        <Panel id="lab-badges" icon={<Trophy size={18} />} title="Achievement Badges">
          <div className="flex flex-wrap gap-2">
            {(overview?.badges?.length ? overview.badges : ["Solve one problem to unlock"]).map((badge: string) => (
              <span key={badge} className="border border-brand/40 bg-brand/10 px-3 py-2 text-xs font-black uppercase text-brand">{badge}</span>
            ))}
          </div>
        </Panel>

        <Panel id="lab-streak" icon={<Flame size={18} />} title="Daily Streak Garden">
          <div className="text-4xl font-black uppercase italic text-brand">{overview?.streak?.stage || "Loading"}</div>
          <p className="mt-3 text-sm text-text-secondary">Current streak: {overview?.streak?.streak ?? "--"} day(s). Health: {overview?.streak?.health || "Syncing"}.</p>
        </Panel>

        <Panel id="lab-escape" icon={<Puzzle size={18} />} title="Escape Room">
          <div className="space-y-2">
            {escapeRoom?.clues?.map((clue: any) => (
              <div key={clue.id} className="border border-border bg-surface p-3">
                <div className={clue.unlocked ? "text-brand font-black uppercase text-xs" : "text-text-secondary font-black uppercase text-xs"}>
                  {clue.unlocked ? "Unlocked" : "Locked"} - {clue.label}
                </div>
                <p className="mt-1 text-xs text-text-secondary">{clue.unlocked ? clue.clue : "Solve more problems to reveal this clue."}</p>
              </div>
            ))}
          </div>
        </Panel>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Panel id="lab-bug" icon={<Bug size={18} />} title="Bug Hunt Mode">
          <select
            value={selectedBug?.id || ""}
            onChange={(event) => {
              const hunt = bugHunts.find((item) => item.id === event.target.value);
              setSelectedBug(hunt);
              setBugCode(hunt?.brokenCode || "");
              setBugResult(null);
            }}
            className="mb-3 w-full border border-border bg-surface p-3 text-sm font-bold text-text-primary"
          >
            {bugHunts.map((hunt) => <option key={hunt.id} value={hunt.id}>{hunt.title}</option>)}
          </select>
          <p className="mb-3 text-sm text-text-secondary">{selectedBug?.prompt}</p>
          <textarea value={bugCode} onChange={(event) => setBugCode(event.target.value)} className="h-56 w-full border border-border bg-surface p-4 font-mono text-xs text-text-primary outline-none" />
          <button onClick={submitBugFix} className="mt-3 bg-brand px-4 py-2 text-xs font-black uppercase text-black">Run Fix</button>
          {bugResult && <p className="mt-3 text-sm font-black uppercase text-brand">{bugResult.status}</p>}
        </Panel>

        <Panel id="lab-battle" icon={<Swords size={18} />} title="Code Battle Arena">
          <button onClick={createBattle} className="mb-4 bg-brand px-4 py-2 text-xs font-black uppercase text-black">Create Battle</button>
          <div className="space-y-2">
            {battles.slice(0, 4).map((battle) => (
              <div key={battle.id} className="border border-border bg-surface p-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-black uppercase text-text-primary">{battle.problemId}</div>
                    <div className="text-[10px] font-bold uppercase text-text-secondary">{battle.status} - {(battle.players || []).join(", ")}</div>
                  </div>
                  <button onClick={() => submitBattle(battle)} className="border border-brand px-3 py-1 text-[10px] font-black uppercase text-brand">Auto Submit</button>
                </div>
              </div>
            ))}
          </div>
          {battleResult && <p className="mt-3 text-xs text-text-secondary">Latest score: <span className="text-brand">{battleResult.entry.score}</span></p>}
        </Panel>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <Panel id="lab-interview" icon={<Mic size={18} />} title="AI Interview Simulator">
          <input value={interviewTopic} onChange={(event) => setInterviewTopic(event.target.value)} className="mb-3 w-full border border-border bg-surface p-3 text-sm text-text-primary" />
          <textarea value={interviewAnswer} onChange={(event) => setInterviewAnswer(event.target.value)} placeholder={interview?.question || "Answer the interview prompt"} className="h-28 w-full border border-border bg-surface p-3 text-sm text-text-primary outline-none" />
          <button onClick={runInterview} className="mt-3 bg-brand px-4 py-2 text-xs font-black uppercase text-black">Get Feedback</button>
          <p className="mt-3 text-xs text-text-secondary">{interview?.feedback}</p>
        </Panel>

        <Panel id="lab-mystery" icon={<Gift size={18} />} title="Mystery Problem Box">
          <p className="text-sm text-text-secondary">Today's hidden challenge: <span className="text-brand">{mystery?.difficulty || "..."}</span></p>
          {mystery && <button onClick={() => onOpenProblem(mystery.id)} className="mt-3 border border-brand px-4 py-2 text-xs font-black uppercase text-brand">Open Mystery</button>}
          <div id="lab-meme" className="scroll-mt-36 mt-5 border border-border bg-surface p-4 text-sm text-text-primary">{meme?.meme || "Unlocking meme..."}</div>
        </Panel>

        <Panel id="lab-peer" icon={<Users size={18} />} title="Peer Challenge">
          <input value={friend} onChange={(event) => setFriend(event.target.value)} placeholder="Friend username" className="mb-3 w-full border border-border bg-surface p-3 text-sm text-text-primary" />
          <button onClick={sendPeerChallenge} className="bg-brand px-4 py-2 text-xs font-black uppercase text-black">Challenge Friend</button>
          {peerChallenge && <p className="mt-3 text-xs text-brand">Challenge sent to {peerChallenge.friend}</p>}
        </Panel>

        <Panel id="lab-replay" icon={<Video size={18} />} title="Code Replay System">
          <p className="text-sm text-text-secondary">Every stored submission can be replayed step by step from the backend replay endpoint.</p>
        </Panel>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Panel id="lab-team" icon={<Users size={18} />} title="Team Coding League">
          <div className="flex gap-2">
            <input value={teamName} onChange={(event) => setTeamName(event.target.value)} placeholder="Team name" className="min-w-0 flex-1 border border-border bg-surface p-3 text-sm text-text-primary" />
            <button onClick={createTeam} className="bg-brand px-4 py-2 text-xs font-black uppercase text-black">Create</button>
          </div>
          <div className="mt-4 space-y-2">
            {teams.slice(0, 5).map((team) => (
              <div key={team.id} className="flex items-center justify-between border border-border bg-surface p-3 text-xs">
                <span className="font-black uppercase text-text-primary">{team.name}</span>
                <span className="text-brand">{team.score} pts</span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel id="lab-resume" icon={<Medal size={18} />} title="Resume Skill Tracker">
          <p className="text-sm text-text-secondary">Solved: {overview?.resumeReport?.solvedCount ?? "--"} | Quizzes: {overview?.resumeReport?.quizAttempts ?? "--"}</p>
          <p className="mt-2 text-sm text-text-secondary">Strongest topic: <span className="text-brand">{overview?.resumeReport?.strongestTopic || "Syncing"}</span></p>
          <p className="mt-2 text-sm text-text-secondary">{overview?.resumeReport?.readyFor}</p>
        </Panel>

        <Panel id="lab-voice" icon={<Mic size={18} />} title="Voice Coding Assistant">
          <div className="flex gap-2">
            <input value={voiceCommand} onChange={(event) => setVoiceCommand(event.target.value)} placeholder="Explain Binary Search" className="min-w-0 flex-1 border border-border bg-surface p-3 text-sm text-text-primary" />
            <button onClick={captureVoice} className="border border-brand px-3 py-2 text-xs font-black uppercase text-brand">Speak</button>
            <button onClick={askVoiceAssistant} className="bg-brand px-3 py-2 text-xs font-black uppercase text-black">Ask</button>
          </div>
          <p className="mt-4 text-sm text-text-secondary">{voiceAnswer || "Ask for explanations, topic drills, or a fresh JavaScript practice idea."}</p>
        </Panel>
      </section>
    </div>
  );
}

function Panel({ children, icon, id, title }: { children: ReactNode; icon: ReactNode; id?: string; title: string }) {
  return (
    <section id={id} className="scroll-mt-36 border border-border bg-surface-elevated p-5">
      <div className="mb-4 flex items-center gap-2 text-brand">
        {icon}
        <h2 className="text-sm font-black uppercase tracking-widest">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function Metric({ icon, label, value }: { icon: ReactNode; label: string; value: string | number }) {
  return (
    <div className="min-w-40 border border-border bg-surface px-4 py-3">
      <div className="flex items-center gap-2 text-brand">{icon}<span className="label-bold text-text-secondary">{label}</span></div>
      <div className="mt-2 truncate text-sm font-black uppercase text-text-primary">{value}</div>
    </div>
  );
}
