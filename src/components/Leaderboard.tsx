import { useState, useEffect } from "react";
import { LeaderboardEntry } from "../types";
import { Trophy, Medal, Award } from "lucide-react";

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    fetch("/api/leaderboard")
      .then(res => res.json())
      .then(setEntries)
      .catch(console.error);
  }, []);

  return (
    <div className="space-y-12">
      <div className="flex flex-col gap-2">
        <h1 className="text-7xl font-black italic uppercase tracking-tighter leading-[0.8] mb-4">
          HONOR <br/>
          <span className="text-brand">ROLL</span>
        </h1>
        <p className="label-bold text-text-secondary">Global entity ranking by verified solutions</p>
      </div>

      <div className="max-w-4xl mx-auto w-full">
        <div className="border border-border bg-surface-elevated">
          <div className="grid grid-cols-12 gap-4 p-4 border-b border-border text-text-secondary font-bold uppercase tracking-widest text-[10px]">
            <div className="col-span-2">RANK</div>
            <div className="col-span-1"></div>
            <div className="col-span-6">ALGORITHMIC_ENTITY</div>
            <div className="col-span-3 text-right">SCORE</div>
          </div>

          <div className="divide-y divide-border">
            {entries.map((entry, i) => (
              <div key={entry.username} className={`grid grid-cols-12 gap-4 p-6 items-center hover:bg-white/5 transition-all ${i < 3 ? 'bg-brand/5' : ''}`}>
                <div className="col-span-2 font-black text-3xl italic tracking-tighter opacity-20">
                  {String(i + 1).padStart(2, '0')}
                </div>
                <div className="col-span-1">
                  {i === 0 && <Trophy size={20} className="text-brand" />}
                  {i === 1 && <Medal size={20} className="text-slate-400" />}
                  {i === 2 && <Award size={20} className="text-amber-700" />}
                </div>
                <div className="col-span-6 font-black uppercase text-xl tracking-tight">
                  {entry.username}
                </div>
                <div className="col-span-3 text-right flex items-center justify-end gap-6">
                   <div className="text-right">
                      <div className="font-bold text-2xl tracking-tighter text-brand">{entry.solvedCount}</div>
                      <div className="text-[9px] uppercase font-bold opacity-40">Tasks</div>
                   </div>
                   <div className="text-right">
                      <div className="font-bold text-2xl tracking-tighter text-amber-500">{entry.quizScore}</div>
                      <div className="text-[9px] uppercase font-bold opacity-40">Quiz</div>
                   </div>
                </div>
              </div>
            ))}
          </div>

          {entries.length === 0 && (
            <div className="p-20 text-center text-text-secondary label-bold italic">
              Awaiting data propagation...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
