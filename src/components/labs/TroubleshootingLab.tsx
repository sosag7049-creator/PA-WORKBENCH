import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Cpu,
  Laptop,
  Monitor,
  RotateCcw,
  Search,
  ShieldCheck,
  Thermometer,
  Timer,
  Wrench,
  Zap,
} from 'lucide-react';
import { playClick, playError, playSuccess } from '../../utils/soundFx';

type DeviceKind = 'desktop' | 'laptop';

interface FaultCase {
  id: string;
  device: DeviceKind;
  title: string;
  symptom: string;
  leds: { cpu: boolean; dram: boolean; vga: boolean; boot: boolean };
  telemetry: { cpuTempC: number; powerW: number; ramDetectedGB: number; bootSec: number };
  solvedTelemetry?: { cpuTempC?: number; powerW?: number; ramDetectedGB?: number; bootSec?: number };
  clue: string;
  actions: {
    id: string;
    label: string;
    isCorrect: boolean;
    result: string;
  }[];
}

const FAULT_CASES: FaultCase[] = [
  {
    id: 'no-video',
    device: 'desktop',
    title: 'Torre enciende, pero monitor marca "Sin señal"',
    symptom: 'Ventiladores y LEDs activos, pantalla completamente negra.',
    leds: { cpu: false, dram: false, vga: true, boot: false },
    telemetry: { cpuTempC: 36, powerW: 95, ramDetectedGB: 16, bootSec: 0 },
    clue: 'LED VGA encendido. El cable HDMI está conectado en la placa madre en lugar de la GPU dedicada.',
    actions: [
      {
        id: 'change-psu',
        label: 'Cambiar la fuente de poder por una de 1000W',
        isCorrect: false,
        result: 'El equipo ya recibe 95 W estables. La falla no es potencia.',
      },
      {
        id: 'move-hdmi',
        label: 'Conectar el cable HDMI directamente a la salida de la GPU dedicada',
        isCorrect: true,
        result: 'Correcto. Al pasar HDMI a la GPU dedicada, el LED VGA se apaga y hay señal de video.',
      },
      {
        id: 'format-ssd',
        label: 'Formatear el SSD M.2',
        isCorrect: false,
        result: 'El almacenamiento no bloquea la señal de video antes del POST.',
      },
    ],
  },
  {
    id: 'no-power',
    device: 'desktop',
    title: 'Torre no responde al botón de encendido',
    symptom: 'Cero giro de ventiladores y ningún LED encendido.',
    leds: { cpu: false, dram: false, vga: false, boot: false },
    telemetry: { cpuTempC: 24, powerW: 0, ramDetectedGB: 0, bootSec: 0 },
    solvedTelemetry: { powerW: 85, ramDetectedGB: 16, bootSec: 12 },
    clue: 'Consumo 0 W con cable conectado a pared: interruptor trasero de PSU en "O" (apagado).',
    actions: [
      {
        id: 'flip-psu',
        label: 'Cambiar el interruptor trasero de la PSU de "O" a "I"',
        isCorrect: true,
        result: 'Correcto. La PSU habilita las líneas 12V/5V/3.3V y completa el arranque.',
      },
      {
        id: 'swap-ram',
        label: 'Reemplazar RAM DDR4 por DDR5',
        isCorrect: false,
        result: 'El sistema ni siquiera recibe 1 W de corriente.',
      },
      {
        id: 'clean-monitor',
        label: 'Cambiar el cable DisplayPort del monitor',
        isCorrect: false,
        result: 'El monitor es independiente del suministro eléctrico del gabinete.',
      },
    ],
  },
  {
    id: 'overheat',
    device: 'desktop',
    title: 'Apagado súbito a los 3 min bajo carga',
    symptom: 'Ventiladores al 100 % y apagado térmico de emergencia al abrir apps pesadas.',
    leds: { cpu: true, dram: false, vga: false, boot: false },
    telemetry: { cpuTempC: 102, powerW: 240, ramDetectedGB: 16, bootSec: 14 },
    solvedTelemetry: { cpuTempC: 58 },
    clue: 'Sensor CPU en 102 °C: quedó puesto el sello plástico protector en la base del disipador.',
    actions: [
      {
        id: 'add-ram',
        label: 'Agregar 16 GB adicionales de RAM',
        isCorrect: false,
        result: 'Más memoria RAM no mejora la transferencia térmica del CPU.',
      },
      {
        id: 'fix-cooler',
        label: 'Retirar el plástico protector del disipador, aplicar pasta térmica y remontar',
        isCorrect: true,
        result: 'Correcto. La transferencia térmica se normaliza y baja de 102 °C a 58 °C.',
      },
      {
        id: 'update-bios',
        label: 'Reiniciar la BIOS a valores de fábrica',
        isCorrect: false,
        result: 'Es una obstrucción física en el contacto cobre-IHS; reiniciar BIOS no lo corrige.',
      },
    ],
  },
  {
    id: 'half-ram',
    device: 'desktop',
    title: '2×8 GB instalados, pero solo detecta 8 GB',
    symptom: 'Arranca a Windows en Single Channel con la mitad de la RAM instalada.',
    leds: { cpu: false, dram: true, vga: false, boot: false },
    telemetry: { cpuTempC: 39, powerW: 110, ramDetectedGB: 8, bootSec: 15 },
    solvedTelemetry: { ramDetectedGB: 16 },
    clue: 'El segundo módulo DIMM no hizo clic completo en el seguro inferior de la ranura B2.',
    actions: [
      {
        id: 'reseat-ram',
        label: 'Apagar el equipo y reasentar ambos módulos hasta el clic en A2 y B2',
        isCorrect: true,
        result: 'Correcto. El sistema detecta 16 GB completos en Dual Channel.',
      },
      {
        id: 'change-gpu',
        label: 'Cambiar la tarjeta gráfica',
        isCorrect: false,
        result: 'La VRAM de la GPU es independiente de la RAM del sistema.',
      },
      {
        id: 'change-ssd',
        label: 'Mover el SSD NVMe a otra ranura M.2',
        isCorrect: false,
        result: 'El LED DRAM y la lectura de 8 GB señalan directamente a las ranuras DIMM.',
      },
    ],
  },
  {
    id: 'slow-boot',
    device: 'desktop',
    title: 'PC nueva tarda 95 s en iniciar el SO',
    symptom: 'Sin errores de POST, pero apertura de sistema y programas muy lenta.',
    leds: { cpu: false, dram: false, vga: false, boot: true },
    telemetry: { cpuTempC: 35, powerW: 88, ramDetectedGB: 16, bootSec: 95 },
    solvedTelemetry: { bootSec: 11 },
    clue: 'El sistema operativo se instaló en el HDD mecánico (120 MB/s) y el SSD NVMe está vacío.',
    actions: [
      {
        id: 'move-os-nvme',
        label: 'Clonar/instalar el SO en el SSD M.2 NVMe y dejar el HDD como secundario',
        isCorrect: true,
        result: 'Correcto. El arranque baja de 95 s a 11 s usando lectura secuencial NVMe.',
      },
      {
        id: 'buy-monitor',
        label: 'Cambiar el monitor por uno de 240 Hz',
        isCorrect: false,
        result: 'La tasa de refresco del monitor no altera la velocidad de E/S del disco.',
      },
      {
        id: 'add-fans',
        label: 'Instalar 3 ventiladores adicionales',
        isCorrect: false,
        result: 'Con 35 °C no hay cuello de botella térmico; la causa es almacenamiento mecánico.',
      },
    ],
  },
  {
    id: 'laptop-ec-lock',
    device: 'laptop',
    title: 'Laptop no enciende tras abrirla sin desconectar batería',
    symptom: 'Consumo 0 W, sin LED de carga ni respuesta al botón tras tocar la placa.',
    leds: { cpu: false, dram: false, vga: false, boot: false },
    telemetry: { cpuTempC: 25, powerW: 0, ramDetectedGB: 0, bootSec: 0 },
    solvedTelemetry: { powerW: 28, ramDetectedGB: 16, bootSec: 9 },
    clue: 'Protección de sobrecorriente activada en el EC (Embedded Controller) al manipular con batería conectada.',
    actions: [
      {
        id: 'ec-reset',
        label: 'Desconectar cargador y batería 75 Wh, drenar residual (30 s botón encendido) y reconectar',
        isCorrect: true,
        result: 'Correcto. El reset del EC libera el bloqueo de protección eléctrica y la laptop enciende.',
      },
      {
        id: 'replace-screen',
        label: 'Cambiar el panel IPS de 14"',
        isCorrect: false,
        result: 'El equipo tiene 0 W de consumo; la falla está en el circuito de encendido/EC.',
      },
      {
        id: 'format-nvme',
        label: 'Retirar y formatear el SSD M.2 en otra PC',
        isCorrect: false,
        result: 'Un SSD formateado no impide que encienda el LED de carga ni el EC.',
      },
    ],
  },
  {
    id: 'laptop-edp',
    device: 'laptop',
    title: 'Laptop da video por HDMI externo, pero pantalla interna negra',
    symptom: 'Sistema inicia en 10 s y funciona en monitor externo, panel interno apagado.',
    leds: { cpu: false, dram: false, vga: true, boot: false },
    telemetry: { cpuTempC: 41, powerW: 26, ramDetectedGB: 16, bootSec: 10 },
    clue: 'GPU móvil operativa por HDMI. El cable plano eDP quedó parcialmente desconectado junto a la bisagra.',
    actions: [
      {
        id: 'reseat-edp',
        label: 'Desconectar batería y reasentar el conector plano eDP del panel en la placa madre',
        isCorrect: true,
        result: 'Correcto. El enlace eDP restablece señal y retroiluminación en el panel interno.',
      },
      {
        id: 'reball-gpu',
        label: 'Reemplazar el chip GPU BGA',
        isCorrect: false,
        result: 'La GPU produce señal válida por HDMI externo; el chip gráfico está sano.',
      },
      {
        id: 'swap-wifi',
        label: 'Cambiar la tarjeta Wi-Fi M.2 2230',
        isCorrect: false,
        result: 'Las antenas Wi-Fi pasan por la bisagra, pero no transportan señal de video.',
      },
    ],
  },
  {
    id: 'laptop-throttle',
    device: 'laptop',
    title: 'Laptop a 98 °C, turbinas al máximo y caídas bruscas de FPS',
    symptom: 'El CPU baja su frecuencia a 1.1 GHz (thermal throttling) tras 2 min de trabajo.',
    leds: { cpu: true, dram: false, vga: false, boot: false },
    telemetry: { cpuTempC: 98, powerW: 48, ramDetectedGB: 16, bootSec: 11 },
    solvedTelemetry: { cpuTempC: 67 },
    clue: 'Rejillas de cobre tras las turbinas obstruidas con pelusa densa y pasta térmica cristalizada.',
    actions: [
      {
        id: 'clean-paste',
        label: 'Desconectar batería, limpiar turbinas/aletas de cobre y renovar pasta térmica en CPU y GPU',
        isCorrect: true,
        result: 'Correcto. El flujo de aire se restablece y la temperatura baja de 98 °C a 67 °C sin throttling.',
      },
      {
        id: 'disable-fans',
        label: 'Reducir la velocidad máxima de las turbinas en software',
        isCorrect: false,
        result: 'Bajar RPM empeoraría el sobrecalentamiento y forzaría apagado térmico.',
      },
      {
        id: 'upgrade-battery',
        label: 'Cambiar la batería Li-Po de 75 Wh',
        isCorrect: false,
        result: 'La batería no interviene en la disipación de calor de los heatpipes.',
      },
    ],
  },
  {
    id: 'laptop-sodimm',
    device: 'laptop',
    title: 'Laptop no pasa del POST tras ampliar RAM SO-DIMM',
    symptom: 'Encienden turbinas y LED CapsLock parpadea 3 veces; pantalla sin imagen.',
    leds: { cpu: false, dram: true, vga: false, boot: false },
    telemetry: { cpuTempC: 34, powerW: 18, ramDetectedGB: 0, bootSec: 0 },
    solvedTelemetry: { ramDetectedGB: 32, bootSec: 10 },
    clue: 'El módulo SO-DIMM DDR5 entró recto sin ángulo de 30° y los pines dorados no hacen contacto uniforme.',
    actions: [
      {
        id: 'reseat-sodimm',
        label: 'Desconectar batería, insertar el SO-DIMM a 30° y presionar hasta fijar los clips metálicos',
        isCorrect: true,
        result: 'Correcto. Los 262 contactos alinean, el LED DRAM se apaga y detecta 32 GB DDR5.',
      },
      {
        id: 'replace-charger',
        label: 'Cambiar el cargador USB-C por uno de mayor voltaje',
        isCorrect: false,
        result: 'El equipo ya enciende (18 W) y reporta específicamente código de error DRAM.',
      },
      {
        id: 'remove-speakers',
        label: 'Desconectar los altavoces estéreo',
        isCorrect: false,
        result: 'Los módulos de audio no interfieren en el entrenamiento de memoria del POST.',
      },
    ],
  },
];

const EXAM_DURATION_SEC = 240;
const EXAM_CASE_COUNT = 5;

function shuffleCases(items: FaultCase[]): FaultCase[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const DIAGNOSTIC_CASES_META = [
  { id: 'no-ram-post', title: 'PC enciende ventiladores pero no da imagen', device: 'desktop' as const },
  { id: 'thermal-throttle', title: 'El equipo se apaga al abrir juegos o render 3D', device: 'desktop' as const },
  { id: 'single-channel-ram', title: 'RAM de 3200 MHz rinde lento en juegos', device: 'desktop' as const },
  { id: 'nvme-not-detected', title: 'Sistema entra directo a BIOS sin arrancar SO', device: 'desktop' as const },
  { id: 'psu-24pin-loose', title: 'PC no hace nada al presionar botón de encendido', device: 'desktop' as const },
  { id: 'laptop-no-charge', title: 'Laptop funciona conectada pero muere al desenchufar', device: 'laptop' as const },
  { id: 'laptop-thermal-fan', title: 'Laptop calienta a 96 °C y el ventilador zumba al máximo', device: 'laptop' as const },
  { id: 'laptop-edp-flex', title: 'Pantalla de laptop negra pero da señal por HDMI externo', device: 'laptop' as const },
  { id: 'laptop-sodimm-loose', title: 'Laptop parpadea LED de encendido tras ampliar RAM', device: 'laptop' as const },
];

export interface TroubleshootingLabProps {
  persistedSolvedIds?: string[];
  onSolveCase?: (caseId: string) => void;
  initialCaseId?: string | null;
}

export function TroubleshootingLab({
  persistedSolvedIds,
  onSolveCase,
  initialCaseId = null,
}: TroubleshootingLabProps = {}) {
  const [mode, setMode] = useState<'practice' | 'exam'>('practice');
  const [deviceFilter, setDeviceFilter] = useState<'all' | DeviceKind>('all');
  const [caseIdx, setCaseIdx] = useState(() => {
    if (!initialCaseId) return 0;
    const found = FAULT_CASES.findIndex((c) => c.id === initialCaseId);
    return found >= 0 ? found : 0;
  });
  const [showClue, setShowClue] = useState(false);
  const [localSolvedIds, setLocalSolvedIds] = useState<string[]>(persistedSolvedIds ?? []);
  const solvedIds = persistedSolvedIds ?? localSolvedIds;
  const [lastAttempt, setLastAttempt] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (!initialCaseId) return;
    const found = FAULT_CASES.findIndex((c) => c.id === initialCaseId);
    if (found >= 0) {
      setMode('practice');
      setDeviceFilter('all');
      setCaseIdx(found);
      setShowClue(false);
      setLastAttempt(null);
    }
  }, [initialCaseId]);

  // Timed Exam Mode state
  const [examDeck, setExamDeck] = useState<FaultCase[]>([]);
  const [examIdx, setExamIdx] = useState(0);
  const [examAnswers, setExamAnswers] = useState<Record<string, boolean>>({});
  const [examSecondsLeft, setExamSecondsLeft] = useState(EXAM_DURATION_SEC);
  const [examFinished, setExamFinished] = useState(false);

  const filteredPractice = useMemo(
    () => (deviceFilter === 'all' ? FAULT_CASES : FAULT_CASES.filter((c) => c.device === deviceFilter)),
    [deviceFilter]
  );

  const activeList = mode === 'exam' ? examDeck : filteredPractice;
  const activeIdx = mode === 'exam' ? examIdx : Math.min(caseIdx, Math.max(0, filteredPractice.length - 1));
  const current = activeList[activeIdx] ?? FAULT_CASES[0];

  const isSolved = mode === 'exam' ? examAnswers[current.id] === true : solvedIds.includes(current.id);
  const isExamCaseAnswered = mode === 'exam' && current.id in examAnswers;

  useEffect(() => {
    if (mode !== 'exam' || examFinished) return;
    const id = window.setInterval(() => {
      setExamSecondsLeft((sec) => {
        if (sec <= 1) {
          setExamFinished(true);
          return 0;
        }
        return sec - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode, examFinished]);

  const startExam = () => {
    playClick();
    // Guarantee mix of Desktop & Laptop cases
    const desktops = shuffleCases(FAULT_CASES.filter((c) => c.device === 'desktop')).slice(0, 3);
    const laptops = shuffleCases(FAULT_CASES.filter((c) => c.device === 'laptop')).slice(0, 2);
    setExamDeck(shuffleCases([...desktops, ...laptops]).slice(0, EXAM_CASE_COUNT));
    setExamIdx(0);
    setExamAnswers({});
    setExamSecondsLeft(EXAM_DURATION_SEC);
    setExamFinished(false);
    setShowClue(false);
    setLastAttempt(null);
    setMode('exam');
  };

  const exitExam = () => {
    playClick();
    setMode('practice');
    setExamFinished(false);
    setLastAttempt(null);
  };

  const selectPracticeCase = (idx: number) => {
    playClick();
    setCaseIdx(idx);
    setShowClue(false);
    setLastAttempt(null);
  };

  const tryAction = (action: FaultCase['actions'][number]) => {
    if (mode === 'exam') {
      if (isExamCaseAnswered || examFinished) return;
      if (action.isCorrect) {
        playSuccess();
        if (!solvedIds.includes(current.id)) {
          setLocalSolvedIds((prev) => (prev.includes(current.id) ? prev : [...prev, current.id]));
          onSolveCase?.(current.id);
        }
      } else {
        playError();
      }

      const nextAnswers = { ...examAnswers, [current.id]: action.isCorrect };
      setExamAnswers(nextAnswers);
      setLastAttempt({ ok: action.isCorrect, text: action.result });

      if (Object.keys(nextAnswers).length >= examDeck.length) {
        window.setTimeout(() => setExamFinished(true), 650);
      }
      return;
    }

    if (action.isCorrect) playSuccess();
    else playError();

    setLastAttempt({ ok: action.isCorrect, text: action.result });
    if (action.isCorrect && !solvedIds.includes(current.id)) {
      setLocalSolvedIds((prev) => (prev.includes(current.id) ? prev : [...prev, current.id]));
      onSolveCase?.(current.id);
    }
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const examScore = Object.values(examAnswers).filter(Boolean).length;
  const examPassed = examScore >= 4;
  const examElapsed = EXAM_DURATION_SEC - examSecondsLeft;

  const displayTemp =
    isSolved && current.solvedTelemetry?.cpuTempC !== undefined
      ? current.solvedTelemetry.cpuTempC
      : current.telemetry.cpuTempC;
  const displayPower =
    isSolved && current.solvedTelemetry?.powerW !== undefined
      ? current.solvedTelemetry.powerW
      : current.telemetry.powerW;
  const displayRam =
    isSolved && current.solvedTelemetry?.ramDetectedGB !== undefined
      ? current.solvedTelemetry.ramDetectedGB
      : current.telemetry.ramDetectedGB;
  const displayBoot =
    isSolved && current.solvedTelemetry?.bootSec !== undefined
      ? current.solvedTelemetry.bootSec
      : current.telemetry.bootSec;

  return (
    <div className="lab-panel">
      <div className="lab-toolbar">
        <strong style={{ fontSize: '0.94rem', display: 'flex', alignItems: 'center', gap: 7 }}>
          <Wrench size={15} color="var(--accent-power)" /> Diagnóstico Técnico
        </strong>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {mode === 'exam' ? (
            <>
              <span
                className="badge mono"
                style={{
                  borderColor: examSecondsLeft < 45 ? 'var(--accent-danger)' : 'var(--accent-power)',
                  color: examSecondsLeft < 45 ? 'var(--accent-danger)' : 'var(--accent-power)',
                }}
              >
                <Timer size={12} /> {formatTimer(examSecondsLeft)}
              </span>
              <button type="button" className="btn-secondary" style={{ minBlockSize: 30, fontSize: '0.78rem' }} onClick={exitExam}>
                Salir de examen
              </button>
            </>
          ) : (
            <>
              <span className={`badge ${solvedIds.length === FAULT_CASES.length ? 'done' : ''}`}>
                Resueltos: {solvedIds.length}/{FAULT_CASES.length}
              </span>
              <button type="button" className="btn-primary" style={{ minBlockSize: 30, fontSize: '0.78rem' }} onClick={startExam}>
                <Timer size={13} /> Modo Examen (5 casos)
              </button>
            </>
          )}
        </div>
      </div>

      {/* Practice Filter & Case Selector Strip OR Exam Progress Strip */}
      {mode === 'practice' ? (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
            padding: '10px 18px',
            borderBottom: '1px solid var(--border-subtle)',
            flexWrap: 'wrap',
            background: 'var(--bg-inset)',
          }}
        >
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {filteredPractice.map((c, idx) => {
              const done = solvedIds.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  className={idx === activeIdx ? 'btn-primary' : 'btn-secondary'}
                  onClick={() => selectPracticeCase(idx)}
                  style={{
                    minBlockSize: 30,
                    padding: '4px 10px',
                    fontSize: '0.76rem',
                    borderColor: done && idx !== activeIdx ? 'color-mix(in oklab, var(--accent-mem) 55%, transparent)' : undefined,
                  }}
                >
                  {done ? (
                    <CheckCircle2 size={12} color={idx === activeIdx ? '#fff' : 'var(--accent-mem)'} />
                  ) : c.device === 'laptop' ? (
                    <Laptop size={12} />
                  ) : (
                    <Monitor size={12} />
                  )}
                  #{String(idx + 1).padStart(2, '0')}
                </button>
              );
            })}
          </div>

          <div className="mode-switch" role="group" aria-label="Filtrar por dispositivo">
            <button
              type="button"
              className={`mode-btn ${deviceFilter === 'all' ? 'active-student' : ''}`}
              onClick={() => {
                playClick();
                setDeviceFilter('all');
                setCaseIdx(0);
                setLastAttempt(null);
              }}
            >
              Todos (9)
            </button>
            <button
              type="button"
              className={`mode-btn ${deviceFilter === 'desktop' ? 'active-student' : ''}`}
              onClick={() => {
                playClick();
                setDeviceFilter('desktop');
                setCaseIdx(0);
                setLastAttempt(null);
              }}
            >
              <Monitor size={12} /> Torre (5)
            </button>
            <button
              type="button"
              className={`mode-btn ${deviceFilter === 'laptop' ? 'active-student' : ''}`}
              onClick={() => {
                playClick();
                setDeviceFilter('laptop');
                setCaseIdx(0);
                setLastAttempt(null);
              }}
            >
              <Laptop size={12} /> Laptop (4)
            </button>
          </div>
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            padding: '10px 18px',
            borderBottom: '1px solid var(--border-subtle)',
            background: 'var(--bg-inset)',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {examDeck.map((c, idx) => {
              const ans = examAnswers[c.id];
              return (
                <button
                  key={c.id}
                  type="button"
                  className={idx === examIdx && !examFinished ? 'btn-primary' : 'btn-secondary'}
                  style={{
                    minBlockSize: 28,
                    padding: '3px 10px',
                    fontSize: '0.75rem',
                    borderColor:
                      ans === true
                        ? 'var(--accent-mem)'
                        : ans === false
                        ? 'var(--accent-danger)'
                        : undefined,
                  }}
                  onClick={() => {
                    if (!examFinished) {
                      setExamIdx(idx);
                      setLastAttempt(null);
                    }
                  }}
                >
                  Caso {idx + 1}/5
                </button>
              );
            })}
          </div>
          <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
            Respondidos: {Object.keys(examAnswers).length}/{examDeck.length} · Pistas bloqueadas
          </span>
        </div>
      )}

      {/* Exam Final Summary Screen */}
      {mode === 'exam' && examFinished ? (
        <div className="lab-canvas">
          <div
            className="concept-card"
            style={{
              maxWidth: 640,
              margin: '0 auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              borderColor: examPassed ? 'color-mix(in oklab, var(--accent-mem) 50%, transparent)' : 'color-mix(in oklab, var(--accent-power) 50%, transparent)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
              <span className="mono" style={{ fontSize: '0.74rem', fontWeight: 700, color: examPassed ? 'var(--accent-mem)' : 'var(--accent-power)' }}>
                {examPassed ? 'EVALUACIÓN APROBADA' : 'EVALUACIÓN COMPLETADA · REFORZAR'}
              </span>
              <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                Tiempo: {formatTimer(examElapsed)}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              {examPassed ? (
                <Award size={36} color="var(--accent-mem)" />
              ) : (
                <ShieldCheck size={36} color="var(--accent-power)" />
              )}
              <div>
                <div className="mono" style={{ fontSize: '1.8rem', fontWeight: 700, lineHeight: 1.1 }}>
                  {examScore} / {examDeck.length} ({Math.round((examScore / Math.max(1, examDeck.length)) * 100)}%)
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Criterio técnico mínimo de aprobación: 4/5 diagnósticos acertados al primer intento.
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {examDeck.map((c, idx) => {
                const ok = examAnswers[c.id] === true;
                return (
                  <div
                    key={c.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      padding: '7px 10px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-inset)',
                      fontSize: '0.8rem',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      {c.device === 'laptop' ? <Laptop size={13} /> : <Monitor size={13} />}
                      <span className="mono" style={{ color: 'var(--text-muted)' }}>0{idx + 1}</span>
                      <span>{c.title}</span>
                    </span>
                    <span className="mono" style={{ fontWeight: 700, color: ok ? 'var(--accent-mem)' : 'var(--accent-danger)' }}>
                      {ok ? 'OK' : 'FALLO'}
                    </span>
                  </div>
                );
              })}
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn-primary" onClick={startExam}>
                <RotateCcw size={14} /> Nuevo examen aleatorio
              </button>
              <button type="button" className="btn-secondary" onClick={exitExam}>
                Volver a práctica
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="lab-canvas">
          <div className="theory-grid" style={{ alignItems: 'start' }}>
            {/* Left: Hardware Diagnostic Console */}
            <div className="concept-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span className="badge">
                    {current.device === 'laptop' ? <Laptop size={11} /> : <Monitor size={11} />}
                    {current.device === 'laptop' ? 'Laptop 14"' : 'Torre ATX'}
                  </span>
                </div>
                <h4 style={{ marginBottom: 6 }}>{current.title}</h4>
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{current.symptom}</p>
              </div>

              {/* EZ-Debug LEDs */}
              <div style={{ padding: 12, borderRadius: 8, background: 'var(--bg-inset)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, fontFamily: 'var(--font-mono)' }}>
                  {current.device === 'laptop' ? 'CÓDIGO DE DIAGNÓSTICO (EC / LEDs)' : 'PANEL EZ-DEBUG LEDS (PLACA MADRE)'}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                  {(['cpu', 'dram', 'vga', 'boot'] as const).map((led) => {
                    const active = !isSolved && current.leds[led];
                    return (
                      <div
                        key={led}
                        style={{
                          padding: '8px 6px',
                          borderRadius: 6,
                          textAlign: 'center',
                          background: active ? 'rgba(226, 85, 99, 0.16)' : 'var(--bg-elevated)',
                          border: `1px solid ${active ? 'var(--accent-danger)' : 'var(--border-subtle)'}`,
                        }}
                      >
                        <div
                          style={{
                            width: 9,
                            height: 9,
                            borderRadius: '999px',
                            margin: '0 auto 5px',
                            background: active ? 'var(--accent-danger)' : isSolved ? 'var(--accent-mem)' : 'var(--border-strong)',
                          }}
                        />
                        <span className="mono" style={{ fontSize: '0.7rem', fontWeight: 700, color: active ? 'var(--accent-danger)' : 'var(--text-muted)' }}>
                          {led.toUpperCase()}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Live Sensors */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                <div style={{ padding: 10, borderRadius: 6, background: 'var(--bg-inset)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: '0.71rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Thermometer size={12} /> Temp CPU
                  </div>
                  <div
                    className="mono"
                    style={{
                      fontSize: '1.12rem',
                      fontWeight: 700,
                      color: !isSolved && displayTemp > 90 ? 'var(--accent-danger)' : 'var(--accent-mem)',
                    }}
                  >
                    {displayTemp} °C
                  </div>
                </div>

                <div style={{ padding: 10, borderRadius: 6, background: 'var(--bg-inset)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: '0.71rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Zap size={12} /> {current.device === 'laptop' ? 'Consumo DC' : 'Consumo PSU'}
                  </div>
                  <div
                    className="mono"
                    style={{
                      fontSize: '1.12rem',
                      fontWeight: 700,
                      color: !isSolved && displayPower === 0 ? 'var(--accent-danger)' : 'var(--accent-data)',
                    }}
                  >
                    {displayPower} W
                  </div>
                </div>

                <div style={{ padding: 10, borderRadius: 6, background: 'var(--bg-inset)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: '0.71rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Cpu size={12} /> RAM Detectada
                  </div>
                  <div className="mono" style={{ fontSize: '1.12rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {displayRam} GB
                  </div>
                </div>

                <div style={{ padding: 10, borderRadius: 6, background: 'var(--bg-inset)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: '0.71rem', color: 'var(--text-muted)' }}>Arranque SO</div>
                  <div
                    className="mono"
                    style={{
                      fontSize: '1.12rem',
                      fontWeight: 700,
                      color: !isSolved && displayBoot > 60 ? 'var(--accent-power)' : 'var(--text-primary)',
                    }}
                  >
                    {displayBoot === 0 ? '—' : `${displayBoot} s`}
                  </div>
                </div>
              </div>

              {/* Inspect Clue button (hidden in Exam mode) */}
              {mode === 'practice' && (
                <>
                  <button type="button" className="btn-secondary" onClick={() => setShowClue((s) => !s)}>
                    <Search size={14} /> {showClue ? 'Ocultar inspección física' : 'Inspeccionar equipo físicamente (Pista)'}
                  </button>

                  {showClue && (
                    <div className="analogy-box">
                      <strong>Inspección física:</strong> {current.clue}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Right: Repair Actions */}
            <div className="concept-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h4 style={{ margin: 0 }}>Acción correctiva</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                {current.actions.map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    className="quiz-opt"
                    disabled={isExamCaseAnswered}
                    onClick={() => tryAction(act)}
                    style={{ padding: '11px 13px', fontSize: '0.84rem' }}
                  >
                    {act.label}
                  </button>
                ))}
              </div>

              {lastAttempt && (
                <div
                  style={{
                    padding: '11px 13px',
                    borderRadius: 8,
                    background: lastAttempt.ok
                      ? 'color-mix(in oklab, var(--accent-mem) 12%, transparent)'
                      : 'color-mix(in oklab, var(--accent-danger) 12%, transparent)',
                    border: `1px solid ${
                      lastAttempt.ok
                        ? 'color-mix(in oklab, var(--accent-mem) 45%, transparent)'
                        : 'color-mix(in oklab, var(--accent-danger) 45%, transparent)'
                    }`,
                    color: 'var(--text-primary)',
                    fontSize: '0.82rem',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 8,
                  }}
                >
                  {lastAttempt.ok ? (
                    <CheckCircle2 size={16} color="var(--accent-mem)" style={{ flexShrink: 0, marginTop: 2 }} />
                  ) : (
                    <AlertTriangle size={16} color="var(--accent-danger)" style={{ flexShrink: 0, marginTop: 2 }} />
                  )}
                  <span>{lastAttempt.text}</span>
                </div>
              )}

              {mode === 'exam' && isExamCaseAnswered && examIdx < examDeck.length - 1 && (
                <button
                  type="button"
                  className="btn-primary"
                  style={{ alignSelf: 'flex-end' }}
                  onClick={() => {
                    playClick();
                    setExamIdx((i) => i + 1);
                    setLastAttempt(null);
                  }}
                >
                  Siguiente caso ({examIdx + 2}/{examDeck.length})
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
