import { useState } from 'react';
import { Award, CheckCircle2, RotateCcw } from 'lucide-react';
import type { QuizQuestion } from '../types';
import { playError, playSuccess } from '../utils/soundFx';

interface QuizPanelProps {
  stageTitle: string;
  questions: QuizQuestion[];
  isCompleted: boolean;
  onCompleteStage: () => void;
}

export function QuizPanel({ stageTitle, questions, isCompleted, onCompleteStage }: QuizPanelProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.filter((q) => answers[q.id] === q.correctIndex).length;
  const allCorrect = correctCount === questions.length && questions.length > 0;

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
        <div>
          <h3 className="card-title" style={{ marginBottom: 4 }}>
            <Award size={18} color="var(--accent-mem)" /> Actividad de Comprobación — {stageTitle}
          </h3>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Responde correctamente las {questions.length} preguntas para desbloquear el progreso de esta etapa.
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="badge">
            Aciertos: {correctCount} / {questions.length}
          </span>
          {answeredCount > 0 && (
            <button type="button" className="btn-secondary" onClick={() => setAnswers({})}>
              <RotateCcw size={14} /> Reintentar
            </button>
          )}
        </div>
      </div>

      <div className="activity-stack">
        {questions.map((q, qIdx) => {
          const picked = answers[q.id];
          const hasPicked = picked !== undefined;
          const isRight = picked === q.correctIndex;

          return (
            <div key={q.id} className="quiz-question">
              <p className="quiz-q-title">
                {qIdx + 1}. {q.prompt}
              </p>
              <div className="quiz-options">
                {q.options.map((opt, optIdx) => {
                  let cls = 'quiz-opt';
                  if (hasPicked) {
                    if (optIdx === q.correctIndex) cls += ' correct';
                    else if (optIdx === picked) cls += ' wrong';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      className={cls}
                      onClick={() => {
                        if (optIdx === q.correctIndex) playSuccess();
                        else playError();
                        setAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                      }}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {hasPicked && (
                <div
                  className="quiz-feedback"
                  style={{ color: isRight ? 'var(--accent-mem)' : 'var(--accent-danger)' }}
                >
                  <strong>{isRight ? 'Correcto: ' : 'Revisa esto: '}</strong>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ fontSize: '0.85rem', color: allCorrect ? 'var(--accent-mem)' : 'var(--text-secondary)' }}>
          {isCompleted
            ? 'Esta etapa ya está marcada como completada en el progreso global.'
            : allCorrect
            ? '¡Todas las respuestas son correctas! Puedes registrar la etapa como completada.'
            : 'Completa las preguntas para validar el aprendizaje de esta etapa.'}
        </div>
        <button
          type="button"
          className="btn-success"
          onClick={onCompleteStage}
          disabled={!allCorrect && !isCompleted}
          style={!allCorrect && !isCompleted ? { opacity: 0.5, cursor: 'not-allowed' } : undefined}
        >
          <CheckCircle2 size={16} />
          {isCompleted ? 'Etapa Completada' : 'Completar Etapa y Sumar %'}
        </button>
      </div>
    </div>
  );
}
