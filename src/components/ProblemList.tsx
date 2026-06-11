import { Problem } from "../types";
import { CheckCircle2, ChevronRight } from "lucide-react";
import { motion } from "motion/react";

interface ProblemListProps {
  problems: Problem[];
  solvedProblemIds: string[];
  onSelect: (id: string) => void;
}

export default function ProblemList({ problems, solvedProblemIds, onSelect }: ProblemListProps) {
  return (
    <div className="space-y-12">
      <div className="flex flex-col gap-2">
        <h1 className="text-7xl font-black italic uppercase tracking-tighter leading-[0.8] mb-4">
          CHALLENGE <br/>
          <span className="text-brand">ARCHIVE</span>
        </h1>
        <p className="label-bold text-text-secondary">Select a algorithmic task from the secure cluster</p>
      </div>

      <div className="border border-border bg-surface-elevated">
        {/* Table Header */}
        <div className="grid grid-cols-12 gap-4 p-4 border-b border-border text-text-secondary font-bold uppercase tracking-widest text-[10px]">
          <div className="col-span-1">REF</div>
          <div className="col-span-6">Problem Task</div>
          <div className="col-span-2">Complexity</div>
          <div className="col-span-3 text-right">Status</div>
        </div>

        {/* Rows */}
        <div className="divide-y divide-border">
          {problems.map((p) => {
            const solved = solvedProblemIds.includes(p.id);
            return (
            <motion.div
              key={p.id} 
              className={`grid grid-cols-12 gap-4 p-6 hover:bg-brand hover:text-black transition-all cursor-pointer group ${solved ? "bg-brand/5" : ""}`}
              onClick={() => onSelect(p.id)}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.04 * problems.indexOf(p), duration: 0.28 }}
              whileHover={{ x: 6 }}
            >
              <div className="col-span-1 font-bold text-xs opacity-50">{p.id}</div>
              <div className="col-span-6">
                <div className="flex flex-col gap-2">
                  <span className="text-xl font-black uppercase italic tracking-tight">{p.title}</span>
                  <div className="flex gap-2">
                    {p.tags.map(t => (
                      <span key={t} className="text-[9px] font-bold uppercase border border-current px-1.5 py-0.5">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="col-span-2 flex items-center">
                <span className={`
                  text-[10px] font-black uppercase px-2 py-1 border
                  ${p.difficulty === 'Easy' ? 'border-green-500/50 bg-green-500/10 text-green-400 group-hover:bg-black/10 group-hover:text-black group-hover:border-black/30' : ''}
                  ${p.difficulty === 'Medium' ? 'border-amber-500/50 bg-amber-500/10 text-amber-500 group-hover:bg-black/10 group-hover:text-black group-hover:border-black/30' : ''}
                  ${p.difficulty === 'Hard' ? 'border-red-500/50 bg-red-500/10 text-red-500 group-hover:bg-black/10 group-hover:text-black group-hover:border-black/30' : ''}
                `}>
                  {p.difficulty}
                </span>
              </div>
              <div className="col-span-3 flex justify-end items-center">
                {solved && (
                  <span className="mr-4 text-brand group-hover:text-black label-bold text-[10px] flex items-center gap-2">
                    <CheckCircle2 size={14} /> Solved
                  </span>
                )}
                <button 
                  className="bg-brand text-black px-6 py-2 text-[10px] font-black uppercase tracking-widest border border-brand hover:bg-black hover:text-brand transition-all flex items-center gap-2"
                >
                  {solved ? "REOPEN" : "INITIALIZE"} <ChevronRight size={14} />
                </button>
              </div>
            </motion.div>
          )})}
        </div>

        {problems.length === 0 && (
          <div className="p-20 text-center text-text-secondary label-bold italic">
            <div className="live-skeleton mx-auto mb-5 h-2 max-w-xs border border-border bg-surface" />
            <div className="flex justify-center gap-2">
              {[0, 1, 2].map((dot) => (
                <span key={dot} className="h-2 w-2 animate-pulse bg-brand" style={{ animationDelay: `${dot * 160}ms` }} />
              ))}
            </div>
            <div className="mt-5">Scanning for available nodes...</div>
          </div>
        )}
      </div>
    </div>
  );
}
