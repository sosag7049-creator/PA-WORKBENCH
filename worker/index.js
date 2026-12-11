const ROOM_CODE_REGEX = /^[A-Z0-9-]{4,24}$/;
const STUDENT_ID_REGEX = /^[a-zA-Z0-9_-]{6,48}$/;
const MAX_PAYLOAD_BYTES = 65536;

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, PUT, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'no-store',
};

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_HEADERS,
    },
  });
}

function normalizeRoomCode(raw) {
  return decodeURIComponent(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '');
}

function normalizeStudentId(raw) {
  return decodeURIComponent(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '');
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: CORS_HEADERS });
      }

      if (url.pathname === '/api/health' && request.method === 'GET') {
        return jsonResponse({
          ok: true,
          service: 'pa-workbench',
          storage: 'd1',
          features: ['sync-room', 'classroom-live'],
          timestamp: Date.now(),
        });
      }

      // --- 1. Personal / Shared Single-Room Sync (/api/sync/:code) ---
      const syncMatch = url.pathname.match(/^\/api\/sync\/([^/]+)$/);
      if (syncMatch) {
        const roomCode = normalizeRoomCode(syncMatch[1]);
        if (!ROOM_CODE_REGEX.test(roomCode)) {
          return jsonResponse(
            { ok: false, error: 'Código de sala inválido (usa 4 a 24 letras/números).' },
            400
          );
        }

        try {
          if (request.method === 'GET') {
            const row = await env.SYNC_DB.prepare(
              'SELECT payload_json, updated_at, revision FROM sync_rooms WHERE room_code = ?'
            )
              .bind(roomCode)
              .first();

            if (!row) {
              return jsonResponse({ exists: false, roomCode }, 404);
            }

            let parsedData = null;
            try {
              parsedData = JSON.parse(row.payload_json);
            } catch {
              parsedData = null;
            }

            console.log(JSON.stringify({ event: 'sync_get', roomCode, revision: row.revision }));

            return jsonResponse({
              exists: true,
              roomCode,
              data: parsedData,
              updatedAt: row.updated_at,
              revision: row.revision,
            });
          }

          if (request.method === 'PUT') {
            const contentLength = Number(request.headers.get('content-length') || '0');
            if (contentLength > MAX_PAYLOAD_BYTES) {
              return jsonResponse({ ok: false, error: 'Payload demasiado grande.' }, 413);
            }

            const rawBody = await request.text();
            if (rawBody.length > MAX_PAYLOAD_BYTES) {
              return jsonResponse({ ok: false, error: 'Payload demasiado grande.' }, 413);
            }

            let body;
            try {
              body = JSON.parse(rawBody);
            } catch {
              return jsonResponse({ ok: false, error: 'JSON inválido.' }, 400);
            }

            const incoming = body && typeof body === 'object' ? body.data ?? body : null;
            if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
              return jsonResponse({ ok: false, error: 'Estructura de progreso inválida.' }, 400);
            }

            const sanitized = {
              studentName: typeof incoming.studentName === 'string' ? incoming.studentName.slice(0, 80) : '',
              theme: 'light',
              muted: Boolean(incoming.muted),
              completedStages: Array.isArray(incoming.completedStages)
                ? incoming.completedStages.filter((s) => typeof s === 'string').slice(0, 20)
                : [],
              finalExamScore:
                typeof incoming.finalExamScore === 'number' && Number.isFinite(incoming.finalExamScore)
                  ? Math.max(0, Math.min(20, Math.round(incoming.finalExamScore)))
                  : null,
              solvedDiagnostics: Array.isArray(incoming.solvedDiagnostics)
                ? incoming.solvedDiagnostics.filter((s) => typeof s === 'string').slice(0, 20)
                : [],
              completed3DTasks: Array.isArray(incoming.completed3DTasks)
                ? incoming.completed3DTasks.filter((s) => typeof s === 'string').slice(0, 10)
                : [],
              teacherNotes:
                incoming.teacherNotes && typeof incoming.teacherNotes === 'object' && !Array.isArray(incoming.teacherNotes)
                  ? incoming.teacherNotes
                  : {},
              checkedObjectives:
                incoming.checkedObjectives &&
                typeof incoming.checkedObjectives === 'object' &&
                !Array.isArray(incoming.checkedObjectives)
                  ? incoming.checkedObjectives
                  : {},
            };

            const now = Date.now();
            const serialized = JSON.stringify(sanitized);

            await env.SYNC_DB.prepare(
              `INSERT INTO sync_rooms (room_code, payload_json, updated_at, revision)
               VALUES (?, ?, ?, 1)
               ON CONFLICT(room_code) DO UPDATE SET
                 payload_json = excluded.payload_json,
                 updated_at = excluded.updated_at,
                 revision = sync_rooms.revision + 1`
            )
              .bind(roomCode, serialized, now)
              .run();

            const saved = await env.SYNC_DB.prepare(
              'SELECT updated_at, revision FROM sync_rooms WHERE room_code = ?'
            )
              .bind(roomCode)
              .first();

            console.log(
              JSON.stringify({
                event: 'sync_put',
                roomCode,
                revision: saved?.revision ?? 1,
                completedCount: sanitized.completedStages.length,
              })
            );

            return jsonResponse({
              ok: true,
              roomCode,
              updatedAt: saved?.updated_at ?? now,
              revision: saved?.revision ?? 1,
            });
          }

          return jsonResponse({ ok: false, error: 'Método no permitido.' }, 405);
        } catch (err) {
          console.error(
            JSON.stringify({
              event: 'sync_error',
              roomCode,
              method: request.method,
              error: err instanceof Error ? err.message : String(err),
            })
          );
          return jsonResponse({ ok: false, error: 'Error interno al sincronizar.' }, 500);
        }
      }

      // --- 2. Live Multi-Student Classroom (/api/classroom/:code/...) ---
      const reportMatch = url.pathname.match(/^\/api\/classroom\/([^/]+)\/report$/);
      if (reportMatch) {
        if (request.method !== 'POST') {
          return jsonResponse({ ok: false, error: 'Método no permitido.' }, 405);
        }
        const classCode = normalizeRoomCode(reportMatch[1]);
        if (!ROOM_CODE_REGEX.test(classCode)) {
          return jsonResponse({ ok: false, error: 'Código de clase inválido.' }, 400);
        }

        try {
          const rawBody = await request.text();
          if (rawBody.length > 8192) {
            return jsonResponse({ ok: false, error: 'Reporte demasiado grande.' }, 413);
          }

          let body;
          try {
            body = JSON.parse(rawBody);
          } catch {
            return jsonResponse({ ok: false, error: 'JSON inválido.' }, 400);
          }

          const studentId = normalizeStudentId(body?.studentId || '');
          if (!STUDENT_ID_REGEX.test(studentId)) {
            return jsonResponse({ ok: false, error: 'Identificador de estudiante inválido.' }, 400);
          }

          const studentName =
            typeof body?.studentName === 'string' && body.studentName.trim()
              ? body.studentName.trim().slice(0, 60)
              : `Estudiante ${studentId.slice(-4).toUpperCase()}`;
          const completedCount =
            typeof body?.completedCount === 'number' && Number.isFinite(body.completedCount)
              ? Math.max(0, Math.min(20, Math.round(body.completedCount)))
              : 0;
          const totalPercent =
            typeof body?.totalPercent === 'number' && Number.isFinite(body.totalPercent)
              ? Math.max(0, Math.min(100, Math.round(body.totalPercent)))
              : 0;
          const currentStage =
            typeof body?.currentStage === 'string' ? body.currentStage.trim().slice(0, 64) : 'Resumen';
          const finalExamScore =
            typeof body?.finalExamScore === 'number' && Number.isFinite(body.finalExamScore)
              ? Math.max(0, Math.min(20, Math.round(body.finalExamScore)))
              : null;
          const diagnosticsSolved =
            typeof body?.diagnosticsSolved === 'number' && Number.isFinite(body.diagnosticsSolved)
              ? Math.max(0, Math.min(20, Math.round(body.diagnosticsSolved)))
              : 0;
          const now = Date.now();

          await env.SYNC_DB.prepare(
            `INSERT INTO classroom_members (
               class_code, student_id, student_name, completed_count, total_percent,
               current_stage, final_exam_score, diagnostics_solved, updated_at
             )
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT(class_code, student_id) DO UPDATE SET
               student_name = excluded.student_name,
               completed_count = excluded.completed_count,
               total_percent = excluded.total_percent,
               current_stage = excluded.current_stage,
               final_exam_score = excluded.final_exam_score,
               diagnostics_solved = excluded.diagnostics_solved,
               updated_at = excluded.updated_at`
          )
            .bind(
              classCode,
              studentId,
              studentName,
              completedCount,
              totalPercent,
              currentStage,
              finalExamScore,
              diagnosticsSolved,
              now
            )
            .run();

          const bRow = await env.SYNC_DB.prepare(
            'SELECT route, stage_id, tab, label, updated_at FROM classroom_broadcast WHERE class_code = ?'
          )
            .bind(classCode)
            .first();

          const broadcast = bRow
            ? {
                route: bRow.route,
                stageId: bRow.stage_id,
                tab: bRow.tab,
                label: bRow.label,
                updatedAt: bRow.updated_at,
              }
            : null;

          console.log(
            JSON.stringify({
              event: 'classroom_report',
              classCode,
              studentId,
              totalPercent,
              diagnosticsSolved,
            })
          );

          return jsonResponse({ ok: true, classCode, studentId, updatedAt: now, broadcast });
        } catch (err) {
          console.error(
            JSON.stringify({
              event: 'classroom_report_error',
              classCode,
              error: err instanceof Error ? err.message : String(err),
            })
          );
          return jsonResponse({ ok: false, error: 'Error guardando reporte de clase.' }, 500);
        }
      }

      // Live Teacher Broadcast ("Seguir al docente" /api/classroom/:code/broadcast)
      const broadcastMatch = url.pathname.match(/^\/api\/classroom\/([^/]+)\/broadcast$/);
      if (broadcastMatch) {
        const classCode = normalizeRoomCode(broadcastMatch[1]);
        if (!ROOM_CODE_REGEX.test(classCode)) {
          return jsonResponse({ ok: false, error: 'Código de clase inválido.' }, 400);
        }
        try {
          if (request.method === 'GET') {
            const bRow = await env.SYNC_DB.prepare(
              'SELECT route, stage_id, tab, label, updated_at FROM classroom_broadcast WHERE class_code = ?'
            )
              .bind(classCode)
              .first();
            return jsonResponse({
              ok: true,
              broadcast: bRow
                ? {
                    route: bRow.route,
                    stageId: bRow.stage_id,
                    tab: bRow.tab,
                    label: bRow.label,
                    updatedAt: bRow.updated_at,
                  }
                : null,
            });
          }
          if (request.method === 'POST') {
            const rawBody = await request.text();
            if (rawBody.length > 2048) {
              return jsonResponse({ ok: false, error: 'Payload demasiado grande.' }, 413);
            }
            let body;
            try {
              body = JSON.parse(rawBody);
            } catch {
              return jsonResponse({ ok: false, error: 'JSON inválido.' }, 400);
            }
            const allowedRoutes = new Set([
              'home',
              'classes',
              'stage',
              'studio3d',
              'flashcards',
              'tech',
              'glossary',
              'certificate',
            ]);
            const route = typeof body?.route === 'string' && allowedRoutes.has(body.route) ? body.route : 'home';
            const stageId = typeof body?.stageId === 'string' ? body.stageId.slice(0, 40) : null;
            const tab =
              body?.tab === 'lab' || body?.tab === 'theory' || body?.tab === 'quiz' ? body.tab : null;
            const label = typeof body?.label === 'string' ? body.label.slice(0, 80) : null;
            const now = Date.now();

            await env.SYNC_DB.prepare(
              `INSERT INTO classroom_broadcast (class_code, route, stage_id, tab, label, updated_at)
               VALUES (?, ?, ?, ?, ?, ?)
               ON CONFLICT(class_code) DO UPDATE SET
                 route = excluded.route,
                 stage_id = excluded.stage_id,
                 tab = excluded.tab,
                 label = excluded.label,
                 updated_at = excluded.updated_at`
            )
              .bind(classCode, route, stageId, tab, label, now)
              .run();

            return jsonResponse({
              ok: true,
              broadcast: { route, stageId, tab, label, updatedAt: now },
            });
          }
          return jsonResponse({ ok: false, error: 'Método no permitido.' }, 405);
        } catch (err) {
          console.error(
            JSON.stringify({
              event: 'classroom_broadcast_error',
              classCode,
              error: err instanceof Error ? err.message : String(err),
            })
          );
          return jsonResponse({ ok: false, error: 'Error en emisión de aula.' }, 500);
        }
      }

      const rosterMatch = url.pathname.match(/^\/api\/classroom\/([^/]+)\/roster$/);
      if (rosterMatch) {
        if (request.method !== 'GET') {
          return jsonResponse({ ok: false, error: 'Método no permitido.' }, 405);
        }
        const classCode = normalizeRoomCode(rosterMatch[1]);
        if (!ROOM_CODE_REGEX.test(classCode)) {
          return jsonResponse({ ok: false, error: 'Código de clase inválido.' }, 400);
        }

        try {
          const { results } = await env.SYNC_DB.prepare(
            `SELECT student_id, student_name, completed_count, total_percent,
                    current_stage, final_exam_score, diagnostics_solved, updated_at
             FROM classroom_members
             WHERE class_code = ?
             ORDER BY updated_at DESC
             LIMIT 120`
          )
            .bind(classCode)
            .all();

          const bRow = await env.SYNC_DB.prepare(
            'SELECT route, stage_id, tab, label, updated_at FROM classroom_broadcast WHERE class_code = ?'
          )
            .bind(classCode)
            .first();

          const members = (results || []).map((r) => ({
            studentId: r.student_id,
            studentName: r.student_name,
            completedCount: r.completed_count,
            totalPercent: r.total_percent,
            currentStage: r.current_stage,
            finalExamScore: r.final_exam_score,
            diagnosticsSolved: typeof r.diagnostics_solved === 'number' ? r.diagnostics_solved : 0,
            updatedAt: r.updated_at,
          }));

          return jsonResponse({
            ok: true,
            classCode,
            members,
            broadcast: bRow
              ? {
                  route: bRow.route,
                  stageId: bRow.stage_id,
                  tab: bRow.tab,
                  label: bRow.label,
                  updatedAt: bRow.updated_at,
                }
              : null,
            serverTime: Date.now(),
          });
        } catch (err) {
          console.error(
            JSON.stringify({
              event: 'classroom_roster_error',
              classCode,
              error: err instanceof Error ? err.message : String(err),
            })
          );
          return jsonResponse({ ok: false, error: 'Error consultando aula.' }, 500);
        }
      }

      const deleteMemberMatch = url.pathname.match(/^\/api\/classroom\/([^/]+)\/member\/([^/]+)$/);
      if (deleteMemberMatch) {
        if (request.method !== 'DELETE') {
          return jsonResponse({ ok: false, error: 'Método no permitido.' }, 405);
        }
        const classCode = normalizeRoomCode(deleteMemberMatch[1]);
        const studentId = normalizeStudentId(deleteMemberMatch[2]);
        if (!ROOM_CODE_REGEX.test(classCode) || !STUDENT_ID_REGEX.test(studentId)) {
          return jsonResponse({ ok: false, error: 'Parámetros inválidos.' }, 400);
        }
        try {
          await env.SYNC_DB.prepare(
            'DELETE FROM classroom_members WHERE class_code = ? AND student_id = ?'
          )
            .bind(classCode, studentId)
            .run();
          return jsonResponse({ ok: true, classCode, studentId });
        } catch (err) {
          console.error(
            JSON.stringify({
              event: 'classroom_delete_error',
              classCode,
              error: err instanceof Error ? err.message : String(err),
            })
          );
          return jsonResponse({ ok: false, error: 'Error eliminando registro.' }, 500);
        }
      }

      return jsonResponse({ ok: false, error: 'Ruta API no encontrada.' }, 404);
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response('Not Found', { status: 404 });
  },
};
