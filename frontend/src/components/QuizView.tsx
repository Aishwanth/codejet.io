import { useState } from "react";
import { Quiz, QuizResult } from "../types";
import { CheckCircle2, ChevronLeft, ChevronRight, Send, Trophy } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface QuizViewProps {
  quiz: Quiz;
  username: string;
  onBack: () => void;
}

export default function QuizView({ quiz, username, onBack }: QuizViewProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<QuizResult | null>(null);

  const currentQuestion = quiz.questions[currentQuestionIndex];

  const handleSelectOption = (optionIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = optionIndex;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handleBack = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmit = async () => {
    if (answers.length < quiz.questions.length || answers.includes(undefined as any)) {
      alert("Please answer all questions before submitting.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/quizzes/${quiz.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username || "GUEST_USER",
          answers
        })
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (result) {
    return (
      <div className="max-w-2xl mx-auto py-12 space-y-12 text-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-24 h-24 bg-brand/10 border border-brand flex items-center justify-center rounded-full">
            <Trophy size={48} className="text-brand" />
          </div>
          <h2 className="text-5xl font-black italic uppercase tracking-tighter">QUIZ_COMPLETE</h2>
          <p className="label-bold text-text-secondary">Validation results processed</p>
        </div>

        <div className="bg-surface-elevated border border-border p-12">
          <div className="text-8xl font-black text-brand italic tracking-tighter">
            {result.score} / {result.total}
          </div>
          <div className="label-bold mt-4 text-text-secondary">FINAL SCORE REGISTERED</div>
          
          <div className="mt-8 pt-8 border-t border-border flex justify-between items-center text-left">
            <div>
               <div className="text-[10px] font-bold text-text-secondary uppercase">ENTITY</div>
               <div className="font-black uppercase">{result.username}</div>
            </div>
            <div className="text-right">
               <div className="text-[10px] font-bold text-text-secondary uppercase">TIMESTAMP</div>
               <div className="font-mono text-[10px]">{new Date(result.createdAt).toLocaleString().toUpperCase()}</div>
            </div>
          </div>
        </div>

        <button 
          onClick={onBack}
          className="bg-brand text-black px-8 py-3 text-[10px] font-black uppercase tracking-widest border border-brand hover:bg-black hover:text-brand transition-all inline-flex items-center gap-2"
        >
          RETURN_TO_LIST <ChevronLeft size={14} />
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-12">
      <div className="flex items-center justify-between">
        <button 
          onClick={onBack}
          className="text-[10px] font-black uppercase tracking-widest text-text-secondary hover:text-brand transition-colors flex items-center gap-2"
        >
          <ChevronLeft size={14} /> TERMINATE_SESSION
        </button>
        <div className="label-bold text-text-secondary">
          STEP_{String(currentQuestionIndex + 1).padStart(2, '0')} / {String(quiz.questions.length).padStart(2, '0')}
        </div>
      </div>

      <div className="space-y-8">
        <div className="space-y-2">
          <h2 className="text-2xl md:text-3xl font-bold leading-snug max-w-2xl text-text-primary">
            {currentQuestion.question}
          </h2>
          <div className="h-0.5 w-12 bg-brand"></div>
        </div>

        <div className="grid gap-4">
          <AnimatePresence mode="wait">
            <motion.div 
              key={currentQuestion.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              {currentQuestion.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full text-left p-6 border transition-all flex items-center justify-between group ${
                    answers[currentQuestionIndex] === idx 
                      ? 'border-brand bg-brand/5 text-brand shadow-[4px_4px_0px_brand]' 
                      : 'border-border bg-surface-elevated hover:border-text-secondary hover:bg-white/5'
                  }`}
                >
                  <span className="font-medium text-base md:text-lg leading-relaxed">{option}</span>
                  {answers[currentQuestionIndex] === idx && (
                    <CheckCircle2 size={18} />
                  )}
                </button>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="flex justify-between pt-8 border-t border-border">
        <button 
          onClick={handleBack}
          disabled={currentQuestionIndex === 0}
          className="px-6 py-2 text-[10px] font-black uppercase tracking-widest border border-border disabled:opacity-20 hover:bg-surface-elevated transition-colors"
        >
          PREV_STEP
        </button>
        
        {currentQuestionIndex === quiz.questions.length - 1 ? (
          <button 
            onClick={handleSubmit}
            disabled={isSubmitting || answers[currentQuestionIndex] === undefined}
            className="bg-brand text-black px-8 py-3 text-[10px] font-black uppercase tracking-widest border border-brand hover:bg-black hover:text-brand transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {isSubmitting ? "PROCESSING..." : "FINAL_SUBMISSION"} <Send size={14} />
          </button>
        ) : (
          <button 
            onClick={handleNext}
            disabled={answers[currentQuestionIndex] === undefined}
            className="px-6 py-2 text-[10px] font-black uppercase tracking-widest border border-brand text-brand hover:bg-brand hover:text-black transition-all flex items-center gap-2 disabled:opacity-20"
          >
            NEXT_STEP <ChevronRight size={14} />
          </button>
        )}
      </div>
    </div>
  );
}
