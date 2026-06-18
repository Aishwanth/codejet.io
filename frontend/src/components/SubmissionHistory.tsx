import { useState, useEffect } from "react";
import { Submission } from "../types";
import { Clock, CheckCircle2, XCircle, AlertTriangle, User } from "lucide-react";

export default function SubmissionHistory() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  useEffect(() => {
    fetch("/api/submissions")
      .then(res => res.json())
      .then(setSubmissions)
      .catch(console.error);
  }, []);

  return (
    <div className="space-y-12">
      <div className="flex flex-col gap-2">
        <h1 className="text-7xl font-black italic uppercase tracking-tighter leading-[0.8] mb-4">
          SYSTEM <br/>
          <span className="text-brand">LOGS</span>
        </h1>
        <p className="label-bold text-text-secondary">Chronological record of process executions</p>
      </div>

      <div className="border border-border bg-surface-elevated">
        <div className="grid grid-cols-12 gap-4 p-4 border-b border-border text-text-secondary font-bold uppercase tracking-widest text-[10px]">
          <div className="col-span-2">PROCESS_OWNER</div>
          <div className="col-span-4">TARGET_TASK</div>
          <div className="col-span-3">RESULT_STATE</div>
          <div className="col-span-3 text-right">TIMESTAMP</div>
        </div>

        <div className="divide-y divide-border">
          {submissions.map((s) => (
            <div key={s.id} className="grid grid-cols-12 gap-4 p-6 hover:bg-white/5 transition-colors items-center">
              <div className="col-span-2 label-bold text-[10px] flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-brand"></div> {s.username}
              </div>
              <div className="col-span-4 font-black uppercase tracking-tight italic text-lg">{s.problemId}</div>
              <div className="col-span-3 flex items-center gap-3">
                <SubmissionStatusIcon status={s.status} />
                <span className={`label-bold text-[10px] ${getStatusColor(s.status)}`}>
                  {s.status}
                </span>
              </div>
              <div className="col-span-3 text-right font-mono text-[10px] opacity-40">
                {new Date(s.createdAt).toLocaleString().toUpperCase()}
              </div>
            </div>
          ))}
        </div>

        {submissions.length === 0 && (
          <div className="p-20 text-center text-text-secondary label-bold italic">
            Trace buffer empty.
          </div>
        )}
      </div>
    </div>
  );
}

function SubmissionStatusIcon({ status }: { status: string }) {
  if (status === "Accepted") return <div className="w-2 h-2 rounded-full bg-brand"></div>;
  if (status === "Pending") return <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></div>;
  return <div className="w-2 h-2 rounded-full bg-red-500"></div>;
}

function getStatusColor(status: string) {
  if (status === "Accepted") return "text-brand";
  if (status === "Pending") return "text-amber-500";
  if (status === "Time Limit Exceeded") return "text-orange-500";
  return "text-red-500";
}
