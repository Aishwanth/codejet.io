import { useState, useEffect } from "react";
import { LogOut } from "lucide-react";

interface NavbarProps {
  view: string;
  setView: (view: any) => void;
  username: string;
  onLogout: () => void;
  onFeatureSelect: (feature: string) => void;
}

const featureLinks = [
  ["mentor", "AI Mentor"],
  ["battle", "Battle"],
  ["streak", "Streak Garden"],
  ["bug", "Bug Hunt"],
  ["interview", "Interview"],
  ["meme", "Memes"],
  ["escape", "Escape Room"],
  ["peer", "Peer Challenge"],
  ["replay", "Replay"],
  ["badges", "Badges"],
  ["learning", "Learning Path"],
  ["mystery", "Mystery Box"],
  ["team", "Team League"],
  ["resume", "Resume Skills"],
  ["voice", "Voice Assistant"],
];

export default function Navbar({ view, setView, username, onLogout, onFeatureSelect }: NavbarProps) {
  const [solvedCount, setSolvedCount] = useState(0);

  useEffect(() => {
    const fetchStats = () => {
      if (!username || username.trim() === "") return;
      fetch(`/api/user-stats/${username}`)
        .then(res => res.json())
        .then(data => setSolvedCount(data.solvedCount || 0))
        .catch(console.error);
    };

    fetchStats();
    const interval = setInterval(fetchStats, 10000); // Update every 10s
    return () => clearInterval(interval);
  }, [username]);

  return (
    <nav className="border-b border-border bg-surface sticky top-0 z-50">
      <div className="container mx-auto px-8 h-20 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <button
            className="text-2xl font-black tracking-tighter text-brand"
            onClick={() => setView("problems")}
          >
            CODEJET.IO
          </button>
          
          <div className="hidden md:flex items-center gap-8 text-[10px] font-bold uppercase tracking-widest text-text-secondary">
            <button 
              onClick={() => setView("problems")} 
              className={`${view === "problems" || view === "editor" ? "text-text-primary border-b-2 border-brand" : "hover:text-text-primary"} py-2 transition-all`}
            >
              Problems
            </button>
            <button 
              onClick={() => setView("submissions")} 
              className={`${view === "submissions" ? "text-text-primary border-b-2 border-brand" : "hover:text-text-primary"} py-2 transition-all`}
            >
              Logs
            </button>
            <button 
              onClick={() => setView("quiz")} 
              className={`${view === "quiz" || view === "quiz-view" ? "text-text-primary border-b-2 border-brand" : "hover:text-text-primary"} py-2 transition-all`}
            >
              Quizzes
            </button>
            <button 
              onClick={() => setView("leaderboard")} 
              className={`${view === "leaderboard" ? "text-text-primary border-b-2 border-brand" : "hover:text-text-primary"} py-2 transition-all`}
            >
              Leaderboard
            </button>
            <button
              onClick={() => onFeatureSelect("overview")}
              className={`${view === "labs" ? "text-text-primary border-b-2 border-brand" : "hover:text-text-primary"} py-2 transition-all`}
            >
              Labs
            </button>
            <button
              onClick={() => setView("profile")}
              className={`${view === "profile" ? "text-text-primary border-b-2 border-brand" : "hover:text-text-primary"} py-2 transition-all`}
            >
              Profile
            </button>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-[10px] font-black text-brand uppercase tracking-widest">RANK_CERTIFIED</span>
            <span className="text-xs font-bold text-text-secondary">{solvedCount} SOLVED</span>
          </div>
          
          <div className="bg-surface-elevated px-4 py-2 border border-border flex items-center gap-3">
             <div className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse"></div>
            <span className="font-bold uppercase tracking-widest text-[10px] max-w-32 truncate text-text-primary">
              {username}
            </span>
          </div>
          <button
            onClick={onLogout}
            className="h-10 w-10 border border-border bg-surface-elevated hover:border-brand hover:text-brand transition-colors flex items-center justify-center"
            title="Logout"
          >
            <LogOut size={15} />
          </button>
          <div className="w-10 h-10 bg-gradient-to-br from-brand to-[#7C9D2D] border border-border shadow-[4px_4px_0px_#262626]"></div>
        </div>
      </div>
      <div className="border-t border-border bg-surface-elevated/80">
        <div className="container mx-auto px-4 md:px-8 py-2">
          <div className="flex gap-2 overflow-x-auto pb-1 text-[10px] font-black uppercase tracking-widest text-text-secondary">
            {featureLinks.map(([feature, label]) => (
              <button
                key={feature}
                onClick={() => onFeatureSelect(feature)}
                className="shrink-0 border border-border bg-surface px-3 py-2 transition-colors hover:border-brand hover:text-brand"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
