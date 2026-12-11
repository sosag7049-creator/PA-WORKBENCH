export const CLOUD_APP_ORIGIN = 'https://paworkbench-webapp.global-tech-gt.workers.dev';
export const CLOUD_ROOM_STORAGE_KEY = 'pc-arch-lab-cloud-room-v1';
export const CLASSROOM_CODE_STORAGE_KEY = 'pc-arch-lab-classroom-code-v1';
export const STUDENT_UID_STORAGE_KEY = 'pc-arch-lab-student-uid-v1';

export type CloudSyncStatus = 'offline' | 'syncing' | 'synced' | 'error';

export interface CloudSyncPayload {
  studentName: string;
  theme: 'dark' | 'light';
  muted: boolean;
  completedStages: string[];
  finalExamScore: number | null;
  solvedDiagnostics?: string[];
  completed3DTasks?: string[];
  teacherNotes: Record<string, string>;
  checkedObjectives: Record<string, string[]>;
}

export interface CloudRoomResponse {
  exists: boolean;
  roomCode: string;
  data?: Partial<CloudSyncPayload> | null;
  updatedAt?: number;
  revision?: number;
}

export interface ClassroomBroadcast {
  route: string;
  stageId?: string | null;
  tab?: 'lab' | 'theory' | 'quiz' | null;
  label?: string | null;
  updatedAt: number;
}

export interface ClassroomMember {
  studentId: string;
  studentName: string;
  completedCount: number;
  totalPercent: number;
  currentStage: string;
  finalExamScore: number | null;
  diagnosticsSolved?: number;
  updatedAt: number;
}

export interface ClassroomReportPayload {
  studentId: string;
  studentName: string;
  completedCount: number;
  totalPercent: number;
  currentStage: string;
  finalExamScore: number | null;
  diagnosticsSolved?: number;
}

export function normalizeRoomCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 24);
}

export function isValidRoomCode(code: string): boolean {
  return /^[A-Z0-9-]{4,24}$/.test(code);
}

function randomCodeSegment(length: number): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(length);
  window.crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}

export function generateRoomCode(): string {
  return `ARCH-${randomCodeSegment(6)}`;
}

export function generateClassCode(): string {
  return `CLS-${randomCodeSegment(4)}`;
}

export function getOrCreateStudentUid(): string {
  try {
    const existing = window.localStorage.getItem(STUDENT_UID_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{6,48}$/.test(existing)) {
      return existing;
    }
    const created = `stu_${randomCodeSegment(10).toLowerCase()}`;
    window.localStorage.setItem(STUDENT_UID_STORAGE_KEY, created);
    return created;
  } catch {
    return `stu_${randomCodeSegment(10).toLowerCase()}`;
  }
}

export function getSyncApiBase(): string {
  if (typeof window === 'undefined') return CLOUD_APP_ORIGIN;
  const host = window.location.hostname;
  if (host.endsWith('.workers.dev')) {
    return '';
  }
  return CLOUD_APP_ORIGIN;
}

function getPublicOrigin(): string {
  return typeof window !== 'undefined' && window.location.hostname.endsWith('.workers.dev')
    ? window.location.origin
    : CLOUD_APP_ORIGIN;
}

export function buildShareUrl(roomCode: string): string {
  const clean = normalizeRoomCode(roomCode);
  return `${getPublicOrigin()}/?sala=${encodeURIComponent(clean)}`;
}

export function buildClassShareUrl(classCode: string): string {
  const clean = normalizeRoomCode(classCode);
  return `${getPublicOrigin()}/?clase=${encodeURIComponent(clean)}`;
}

export async function pullCloudRoom(roomCode: string): Promise<CloudRoomResponse> {
  const clean = normalizeRoomCode(roomCode);
  const res = await fetch(`${getSyncApiBase()}/api/sync/${encodeURIComponent(clean)}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });
  if (res.status === 404) {
    return { exists: false, roomCode: clean };
  }
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return (await res.json()) as CloudRoomResponse;
}

export async function pushCloudRoom(
  roomCode: string,
  data: CloudSyncPayload
): Promise<{ ok: boolean; updatedAt: number; revision: number }> {
  const clean = normalizeRoomCode(roomCode);
  const res = await fetch(`${getSyncApiBase()}/api/sync/${encodeURIComponent(clean)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ data }),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return (await res.json()) as { ok: boolean; updatedAt: number; revision: number };
}

export async function reportClassroomProgress(
  classCode: string,
  payload: ClassroomReportPayload
): Promise<{ ok: boolean; updatedAt: number; broadcast?: ClassroomBroadcast | null }> {
  const clean = normalizeRoomCode(classCode);
  const res = await fetch(`${getSyncApiBase()}/api/classroom/${encodeURIComponent(clean)}/report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return (await res.json()) as { ok: boolean; updatedAt: number; broadcast?: ClassroomBroadcast | null };
}

export async function broadcastClassroomView(
  classCode: string,
  payload: { route: string; stageId?: string | null; tab?: 'lab' | 'theory' | 'quiz' | null; label?: string }
): Promise<{ ok: boolean; broadcast: ClassroomBroadcast }> {
  const clean = normalizeRoomCode(classCode);
  const res = await fetch(`${getSyncApiBase()}/api/classroom/${encodeURIComponent(clean)}/broadcast`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return (await res.json()) as { ok: boolean; broadcast: ClassroomBroadcast };
}

export async function fetchClassroomBroadcast(
  classCode: string
): Promise<{ ok: boolean; broadcast: ClassroomBroadcast | null }> {
  const clean = normalizeRoomCode(classCode);
  const res = await fetch(`${getSyncApiBase()}/api/classroom/${encodeURIComponent(clean)}/broadcast`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return (await res.json()) as { ok: boolean; broadcast: ClassroomBroadcast | null };
}

export async function fetchClassroomRoster(
  classCode: string
): Promise<{
  ok: boolean;
  classCode: string;
  members: ClassroomMember[];
  broadcast?: ClassroomBroadcast | null;
  serverTime: number;
}> {
  const clean = normalizeRoomCode(classCode);
  const res = await fetch(`${getSyncApiBase()}/api/classroom/${encodeURIComponent(clean)}/roster`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return (await res.json()) as {
    ok: boolean;
    classCode: string;
    members: ClassroomMember[];
    broadcast?: ClassroomBroadcast | null;
    serverTime: number;
  };
}

export async function removeClassroomMember(classCode: string, studentId: string): Promise<void> {
  const clean = normalizeRoomCode(classCode);
  const res = await fetch(
    `${getSyncApiBase()}/api/classroom/${encodeURIComponent(clean)}/member/${encodeURIComponent(studentId)}`,
    { method: 'DELETE' }
  );
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
}

export function exportClassroomRosterCsv(classCode: string, members: ClassroomMember[]): void {
  const header = ['Estudiante', 'Clases Completadas', 'Avance (%)', 'Sesión Actual', 'Examen Final (/8)', 'Última Actividad'];
  const escapeCsv = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
  const rows = members.map((m) => [
    escapeCsv(m.studentName),
    m.completedCount,
    m.totalPercent,
    escapeCsv(m.currentStage),
    m.finalExamScore !== null ? m.finalExamScore : 'Sin presentar',
    escapeCsv(new Date(m.updatedAt).toLocaleString()),
  ]);
  const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pa-workbench-aula-${normalizeRoomCode(classCode)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
