# PA Workbench

Plataforma web (PWA) y de escritorio (Electron) para enseñanza práctica de **Arquitectura de Computadoras** de 0 % a 100 %.

**Producción:** https://paworkbench-webapp.global-tech-gt.workers.dev

## Capacidades principales

- **Currículum de 10 sesiones × 40 min (400 min):** 3 módulos progresivos con simuladores 2D interactivos, teoría y evaluación por sesión.
- **Estudio 3D WebGL (Three.js):**
  - **Torre PC ATX (`450 × 210 × 460 mm`):** armado guiado 3D, despiece, Rayos X y flujos de energía, datos y térmico.
  - **Laptop 14" (`314 × 220 × 17 mm`):** protocolo seguro de mantenimiento eléctrico en 5 pasos (batería, SO-DIMM DDR5, SSD NVMe), vista térmica y Rayos X.
- **Diagnóstico Técnico:** 9 fallas reales (5 Torre ATX + 4 Laptop 14") con LEDs EZ-Debug, telemetría y Modo Examen cronometrado (`04:00 min`).
- **Consola Docente y Aula en Vivo (Cloudflare Workers + D1):** cabina privada (`S`), pizarra (`P`), cronómetro de bloque (`40:00`), emisión de vista (`Seguir al docente`), monitoreo multi-alumno por `?clase=CODIGO` y exportación `.csv`.
- **Herramientas de estudio:** Flashcards (18 tarjetas), Glosario técnico (`G`), Paleta rápida (`Ctrl+K`), respaldo `.json`, sincronización por sala (`?sala=CODIGO`), modo offline (Service Worker) y Certificado PNG al 100 %.

## Stack técnico

- **Frontend:** React 19, TypeScript, Vite 8, Three.js, Lucide Icons, CSS modular con `@layer`.
- **Backend / Nube:** Cloudflare Workers (`worker/index.js`) + Cloudflare D1 (`sync_rooms`, `classroom_members`, `classroom_broadcast`).
- **Escritorio:** Electron (`electron/main.cjs`).

## Desarrollo local

```bash
npm install
npm run dev
```

Compilación de producción:

```bash
npm run build
```

Ejecución local en Electron:

```bash
npm run electron:dev
```
