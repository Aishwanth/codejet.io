import { useState, useEffect } from "react";
import { Quiz } from "../types";
import { BookOpen, ChevronRight, Clock, HelpCircle } from "lucide-react";

interface QuizListProps {
  onSelectQuiz: (quiz: Quiz) => void;
}

export default function QuizList({ onSelectQuiz }: QuizListProps) {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/quizzes")
      .then(res => res.json())
      .then(data => {
        setQuizzes(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand"></div>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <div className="flex flex-col gap-2">
        <h1 className="text-7xl font-black italic uppercase tracking-tighter leading-[0.8] mb-4">
          SYSTEM <br/>
          <span className="text-brand">QUIZ</span>
        </h1>
        <p className="label-bold text-text-secondary">Validate your architectural knowledge</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {quizzes.map((quiz) => (
          <div 
            key={quiz.id}
            className="group border border-border bg-surface-elevated p-8 hover:border-brand transition-all cursor-pointer relative overflow-hidden"
            onClick={() => onSelectQuiz(quiz)}
          >
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity">
              <BookOpen size={80} />
            </div>
            
            <div className="relative z-10 space-y-6">
              <div className="flex justify-between items-start">
                <span className={`px-3 py-1 border text-[10px] font-black uppercase tracking-widest ${
                  quiz.difficulty === 'Easy' ? 'border-brand text-brand' : 
                  quiz.difficulty === 'Medium' ? 'border-amber-500 text-amber-500' : 
                  'border-red-500 text-red-500'
                }`}>
                  {quiz.difficulty}
                </span>
                <div className="flex gap-4">
                   <div className="flex items-center gap-1 text-[10px] font-bold text-text-secondary">
                     <HelpCircle size={12} /> {quiz.questions.length} QUESTIONS
                   </div>
                </div>
              </div>

              <div>
                <h3 className="text-3xl font-black uppercase italic tracking-tighter group-hover:text-brand transition-colors">
                  {quiz.title}
                </h3>
                <p className="text-sm text-text-secondary mt-2 leading-relaxed max-w-[90%]">
                  {quiz.description}
                </p>
              </div>

              <button 
                className="bg-brand text-black px-6 py-2 text-[10px] font-black uppercase tracking-widest border border-brand hover:bg-black hover:text-brand transition-all flex items-center gap-2"
              >
                START_PROTOCOL <ChevronRight size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
