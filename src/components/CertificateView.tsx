import { useState } from 'react';
import { Award, CheckCircle2, ClipboardCheck, Download, RotateCcw } from 'lucide-react';
import { CURRICULUM_STAGES } from '../data/curriculum';
import type { StageId } from '../types';
import { BrandLogo } from './BrandLogo';

interface FinalQuestion {
  id: string;
  stageTag: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const FINAL_EXAM_QUESTIONS: FinalQuestion[] = [
  {
    id: 'fe-1',
    stageTag: 'Clase 01 · Anatomía',
    prompt: 'Si instalas una tarjeta gráfica dedicada (GPU), ¿dónde debes conectar el cable HDMI o DisplayPort del monitor?',
    options: [
      'En los puertos superiores de la Placa Madre',
      'Directamente en las salidas horizontales de la GPU dedicada',
      'En la Fuente de Poder',
      'Da exactamente igual en cualquiera',
    ],
    correctIndex: 1,
    explanation: 'Si conectas el monitor a la placa madre teniendo GPU dedicada, no aprovecharás la tarjeta o no tendrás señal de video.',
  },
  {
    id: 'fe-2',
    stageTag: 'Clase 03 · Binario',
    prompt: '¿Qué número decimal equivale al byte binario 00010101?',
    options: ['15', '21 (16 + 4 + 1)', '19', '25'],
    correctIndex: 1,
    explanation: 'Los bits encendidos valen 16, 4 y 1: 16 + 4 + 1 = 21.',
  },
  {
    id: 'fe-3',
    stageTag: 'Clase 05 · CPU',
    prompt: '¿En qué orden ejecuta el procesador cada instrucción de un programa?',
    options: [
      'Execute → Decode → Fetch → Writeback',
      'Fetch → Decode → Execute → Writeback',
      'Writeback → Fetch → Execute → Decode',
      'Decode → Fetch → Writeback → Execute',
    ],
    correctIndex: 1,
    explanation: 'Busca la instrucción en RAM (Fetch), la interpreta (Decode), la calcula en la ALU (Execute) y guarda el resultado (Writeback).',
  },
  {
    id: 'fe-4',
    stageTag: 'Clase 06 · Refrigeración',
    prompt: '¿Para qué sirve la pasta térmica entre el procesador y el disipador?',
    options: [
      'Para pegar el procesador permanentemente a la placa',
      'Para rellenar huecos microscópicos de aire y transferir el calor al disipador',
      'Para aumentar la memoria caché L3',
      'Para conducir electricidad hacia la RAM',
    ],
    correctIndex: 1,
    explanation: 'El aire es mal conductor térmico; la pasta térmica elimina bolsas microscópicas entre las dos superficies metálicas.',
  },
  {
    id: 'fe-5',
    stageTag: 'Clase 07 · Memoria RAM',
    prompt: '¿Por qué conviene instalar 2 módulos de 8 GB (2×8 GB) en lugar de 1 solo módulo de 16 GB?',
    options: [
      'Porque ocupan más espacio y se ven mejor',
      'Para activar Dual Channel y duplicar el ancho de banda hacia el CPU',
      'Porque un módulo de 16 GB no funciona en Windows',
      'Porque hace que la RAM sea no volátil',
    ],
    correctIndex: 1,
    explanation: 'Dual Channel permite al controlador de memoria leer y escribir en dos canales en paralelo.',
  },
  {
    id: 'fe-6',
    stageTag: 'Clase 08 · Almacenamiento',
    prompt: 'Si quieres que Windows y tus juegos abran en segundos, ¿dónde debes instalar el sistema operativo?',
    options: [
      'En un HDD mecánico (150 MB/s)',
      'En una memoria USB 2.0',
      'En un SSD M.2 NVMe (3,500–7,000 MB/s)',
      'En la memoria RAM',
    ],
    correctIndex: 2,
    explanation: 'El SSD M.2 NVMe es no volátil y decenas de veces más rápido que un disco duro mecánico.',
  },
  {
    id: 'fe-7',
    stageTag: 'Clase 09 · Buses y GPU',
    prompt: '¿Qué bus del sistema es bidireccional (lleva y trae la información entre CPU y RAM)?',
    options: ['Bus de Direcciones', 'Bus de Datos', 'Cable SATA', 'Botón de encendido'],
    correctIndex: 1,
    explanation: 'El Bus de Direcciones solo sale del CPU, mientras que el Bus de Datos transporta bits en ambos sentidos.',
  },
  {
    id: 'fe-8',
    stageTag: 'Clase 10 · Armado y Diagnóstico',
    prompt: 'Armas una PC con CPU AMD AM5 y consumo pico de 460 W. ¿Qué combinación es correcta y segura?',
    options: [
      'Placa Intel LGA1700 + RAM DDR4 + Fuente 450 W',
      'Placa AMD AM5 + RAM DDR5 + Fuente 650 W / 750 W 80+ Gold',
      'Placa AMD AM4 + RAM DDR5 + Fuente 400 W',
      'Placa AMD AM5 + RAM DDR4 + Fuente 500 W',
    ],
    correctIndex: 1,
    explanation: 'AM5 requiere placa AM5 y RAM DDR5, y una fuente de 650 W–750 W ofrece el margen seguro (~30%) sobre 460 W.',
  },
];

interface CertificateViewProps {
  studentName: string;
  completedStages: StageId[];
  totalPercent: number;
  finalExamScore: number | null;
  onSaveFinalExamScore: (score: number) => void;
  onGoToMap: () => void;
}

function downloadCertificatePng(studentName: string, totalPercent: number, examScore: number | null) {
  const canvas = document.createElement('canvas');
  canvas.width = 1400;
  canvas.height = 900;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Warm matte graphite drafting surface (P1)
  ctx.fillStyle = '#111110';
  ctx.fillRect(0, 0, 1400, 900);

  // Fine engineering drafting grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1400; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 900);
    ctx.stroke();
  }
  for (let y = 0; y <= 900; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1400, y);
    ctx.stroke();
  }

  // Outer precision double frame (industrial copper + subtle brass inset)
  ctx.strokeStyle = '#d9612b';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(48, 48, 1304, 804);
  ctx.strokeStyle = 'rgba(242, 238, 228, 0.28)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(62, 62, 1276, 776);

  // Top badge
  ctx.fillStyle = '#d9612b';
  ctx.font = '600 20px "IBM Plex Mono", Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('PA WORKBENCH  ·  CERTIFICADO TÉCNICO DE DOMINIO', 700, 142);

  // Main title
  ctx.fillStyle = '#f2f3f5';
  ctx.font = '700 50px "IBM Plex Sans", "Segoe UI", sans-serif';
  ctx.fillText('Arquitectura de Computadoras (0% – 100%)', 700, 218);

  // Subtitle
  ctx.fillStyle = '#a1a7b3';
  ctx.font = '400 22px "IBM Plex Sans", "Segoe UI", sans-serif';
  ctx.fillText('Otorgado a', 700, 290);

  // Student Name
  const displayName = studentName.trim() || 'Estudiante · PA Workbench';
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 58px "IBM Plex Sans", "Segoe UI", sans-serif';
  ctx.fillText(displayName, 700, 372);

  // Hairline rule
  ctx.strokeStyle = 'rgba(217, 97, 43, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(390, 400);
  ctx.lineTo(1010, 400);
  ctx.stroke();

  // Mastery metrics
  ctx.fillStyle = '#d1d5de';
  ctx.font = '500 22px "IBM Plex Mono", Consolas, monospace';
  const examLabel = examScore !== null ? `  ·  EVALUACIÓN FINAL: ${examScore}/8` : '';
  ctx.fillText(`DOMINIO: ${totalPercent}% (10 SESIONES × 40 MIN)${examLabel}`, 700, 456);

  // 3 Curriculum Modules summary
  const pillars = [
    'Módulo I · Anatomía Física, PSU y Sistema Binario',
    'Módulo II · Puertas Lógicas, Ciclo de CPU y Refrigeración',
    'Módulo III · Caché, RAM Dual Channel, NVMe, GPU y Diagnóstico',
  ];

  ctx.font = '500 21px "IBM Plex Sans", "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  pillars.forEach((p, idx) => {
    const row = 545 + idx * 52;
    ctx.fillStyle = '#2da96c';
    ctx.fillText('✓', 260, row);
    ctx.fillStyle = '#c5cad3';
    ctx.fillText(p, 292, row);
  });

  // Date footer
  const today = new Date().toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#767d8a';
  ctx.font = '500 18px "IBM Plex Mono", Consolas, monospace';
  ctx.fillText(`PA WORKBENCH  ·  ${today}`, 700, 786);

  const link = document.createElement('a');
  link.download = `Certificado-PA-Workbench-${displayName.replace(/\s+/g, '-')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function CertificateView({
  studentName,
  completedStages,
  totalPercent,
  finalExamScore,
  onSaveFinalExamScore,
  onGoToMap,
}: CertificateViewProps) {
  const [showExam, setShowExam] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const answeredCount = Object.keys(answers).length;
  const currentScore = FINAL_EXAM_QUESTIONS.filter((q) => answers[q.id] === q.correctIndex).length;
  const examCompletedNow = answeredCount === FINAL_EXAM_QUESTIONS.length;
  const examPassed = (finalExamScore ?? 0) >= 6;
  const isGraduated = totalPercent >= 100 && examPassed;

  const today = new Date().toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handleSelectOption = (qId: string, optIdx: number) => {
    const next = { ...answers, [qId]: optIdx };
    setAnswers(next);
    if (Object.keys(next).length === FINAL_EXAM_QUESTIONS.length) {
      const score = FINAL_EXAM_QUESTIONS.filter((q) => next[q.id] === q.correctIndex).length;
      onSaveFinalExamScore(score);
    }
  };

  return (
    <div className="activity-stack">
      {/* Certificate Card */}
      <div className="certificate-frame">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <BrandLogo size={58} progressPercent={totalPercent} showText={false} />
          {isGraduated && <Award size={30} color="var(--accent-mem)" />}
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          <span className={`badge ${totalPercent >= 100 ? 'done' : ''}`}>
            CLASES: {totalPercent}% ({completedStages.length}/{CURRICULUM_STAGES.length})
          </span>
          <span className={`badge ${examPassed ? 'done' : ''}`}>
            EVALUACIÓN FINAL: {finalExamScore !== null ? `${finalExamScore}/8 ${examPassed ? 'APROBADA' : '(mínimo 6/8)'}` : 'PENDIENTE'}
          </span>
        </div>

        <h2 style={{ margin: 0, fontSize: '1.8rem', letterSpacing: '-0.02em' }}>
          Certificado de Dominio en Arquitectura de PC
        </h2>

        <p style={{ margin: 0, fontSize: '0.96rem', color: 'var(--text-secondary)', maxWidth: '52ch' }}>
          Otorgado a <strong style={{ color: 'var(--text-primary)', fontSize: '1.12rem' }}>{studentName || 'Estudiante'}</strong> · Arquitectura de PC (0%–100%).
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 10,
            width: '100%',
            maxWidth: 740,
            textAlign: 'left',
            marginTop: 8,
          }}
        >
          {CURRICULUM_STAGES.map((stage) => {
            const done = completedStages.includes(stage.id);
            return (
              <div
                key={stage.id}
                style={{
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'var(--bg-soft)',
                  border: `1px solid ${done ? 'rgba(16,185,129,0.45)' : 'var(--border-subtle)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: '0.84rem',
                  opacity: done ? 1 : 0.65,
                }}
              >
                <CheckCircle2 size={15} color={done ? 'var(--accent-mem)' : 'var(--text-muted)'} />
                <span>{stage.humanTitle}</span>
              </div>
            );
          })}
        </div>

        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>
          PA Workbench · {today}
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 6 }}>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setShowExam((v) => !v)}
          >
            <ClipboardCheck size={16} />
            {showExam ? 'Ocultar Reto Final' : examPassed ? 'Repetir Reto Final (8 preguntas)' : 'Hacer Reto Final (8 preguntas)'}
          </button>

          <button
            type="button"
            className="btn-success"
            onClick={() => downloadCertificatePng(studentName, totalPercent, finalExamScore)}
          >
            <Download size={16} /> Descargar Certificado (PNG)
          </button>

          <button type="button" className="btn-secondary" onClick={onGoToMap}>
            Volver a la Ruta
          </button>
        </div>
      </div>

      {/* Final Integrative Exam (8 questions) */}
      {showExam && (
        <div className="card view-enter">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
            <div>
              <h3 className="card-title" style={{ marginBottom: 4 }}>
                <ClipboardCheck size={18} color="var(--accent-data)" /> Evaluación Final Integradora (10 Clases)
              </h3>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Responde las 8 preguntas prácticas de todo el curso. Se aprueba con 6 o más aciertos.
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className={`badge ${examCompletedNow && currentScore >= 6 ? 'done' : ''}`}>
                Puntaje: {currentScore} / {FINAL_EXAM_QUESTIONS.length}
              </span>
              {answeredCount > 0 && (
                <button type="button" className="btn-secondary" onClick={() => setAnswers({})}>
                  <RotateCcw size={14} /> Reiniciar
                </button>
              )}
            </div>
          </div>

          <div className="activity-stack">
            {FINAL_EXAM_QUESTIONS.map((q, idx) => {
              const picked = answers[q.id];
              const hasPicked = picked !== undefined;
              const isRight = picked === q.correctIndex;
              return (
                <div key={q.id} className="quiz-question">
                  <div style={{ marginBottom: 6 }}>
                    <span className="stage-pill">{q.stageTag}</span>
                  </div>
                  <p className="quiz-q-title">
                    {idx + 1}. {q.prompt}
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
                          onClick={() => handleSelectOption(q.id, optIdx)}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {hasPicked && (
                    <div className="quiz-feedback" style={{ color: isRight ? 'var(--accent-mem)' : 'var(--accent-danger)' }}>
                      <strong>{isRight ? 'Correcto: ' : 'Revisa esto: '}</strong>
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
