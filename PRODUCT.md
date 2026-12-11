# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary user:** Instructor / docente impartiendo clases estructuradas de 40 minutos de arquitectura de computadoras (presenciales o en línea) a estudiantes principiantes (nivel 0 % de entrada).
- **Secondary user:** Estudiantes principiantes participando desde navegador (escritorio o móvil) o aplicación local de escritorio durante la clase, prácticas de diagnóstico y repaso.

## Product Purpose

**PA Workbench** permite que un estudiante partiendo de 0 % comprenda la arquitectura interna de computadoras de escritorio (Torre ATX) y portátiles (Laptop 14"), practique ensamble y mantenimiento seguro (ESD), y diagnostique fallas reales de hardware sin depender de equipos físicos costosos ni riesgo de dañar componentes.

El éxito del producto se mide por que el estudiante complete el recorrido de 10 sesiones (400 min), apruebe el diagnóstico práctico y la evaluación integradora final, y el docente pueda impartir cada bloque de 40 min con guion privado, pizarra y monitoreo grupal en vivo.

## Positioning

Combina un plan de clases cronometrado (10 × 40 min) con laboratorios 2D interactivos, dos visores 3D en tiempo real (Torre ATX armada/desarmada paso a paso y Laptop 14" con protocolo de mantenimiento eléctrico de 5 pasos y modo Rayos X), diagnóstico con LEDs EZ-Debug + Modo Examen cronometrado y **Aula en Vivo** multi-alumno respaldada por Cloudflare D1, todo accesible desde un enlace web sin registro ni hardware físico.

## Operating Context

- **Sesiones de aula (40 min):** El docente dirige la sesión desde **Consola Docente** y cabina privada (`S`), usa la pizarra en vivo (`P`) y proyecta o comparte el enlace web de grupo (`?clase=CODIGO`) para monitorear el avance de todos los estudiantes en tiempo real y exportar el listado a `.csv`.
- **Práctica y continuidad multi-dispositivo:** Estudiantes y docentes sincronizan progreso individual entre navegador, móvil y escritorio local mediante códigos de sala (`?sala=CODIGO`) en Cloudflare D1 o respaldo local `.json`.
- **Entornos con red inestable:** Funciona como PWA instalable con caché offline (Service Worker) para salones sin conexión permanente, sincronizando al recuperar red.

## Capabilities and Constraints

- **Capacidades confirmadas:**
  - Currículum de 3 módulos / 10 sesiones × 40 min (400 min totales), cada sesión con laboratorio interactivo 2D/3D, teoría y cuestionario.
  - Estudio 3D WebGL (Torre ATX con armado guiado 3D, flujos de energía/datos/térmico y Rayos X; Laptop 14" con mantenimiento guiado de 5 pasos, térmico y Rayos X) con cotas métricas reales (`mm`) y callouts indexados.
  - Diagnóstico Técnico de 9 casos (5 Torre ATX + 4 Laptop 14") con filtros por dispositivo y Modo Examen cronometrado (`04:00 min`, 5 casos aleatorios sin pistas).
  - Herramientas de apoyo: Flashcards (18 tarjetas), Glosario técnico, Certificado PNG descargable con Reto Final de 8 preguntas.
  - Nube Cloudflare Workers + D1 (`https://paworkbench-webapp.global-tech-gt.workers.dev`): sincronización por sala personal (`/api/sync/:code`) y Aula en Vivo multi-alumno (`/api/classroom/:code/*`).
- **Restricciones duraderas:**
  - Priorizar **Web PWA** en Cloudflare Workers (escritorio + móvil, soporte offline con Service Worker) manteniendo compatibilidad intacta con el envoltorio local de **Electron** (`base: './'`, rutas relativas y llamadas API hacia el Worker público).
  - Entrada inmediata en navegador sin pantalla de intro/splash bloqueante.
  - Idioma español y unidades del sistema métrico (`mm`, `°C`, `W`, `MB/s`).
  - Rendimiento fluido (60 FPS) en equipos escolares o portátiles sin GPU dedicada (sin cargas pesadas de `.glb`, carga diferida del motor 3D).
  - Mantener las claves de almacenamiento local y el esquema D1 existentes compatibles con progreso previo.
- **Decisiones deliberadamente abiertas:**
  - Dominio personalizado propio (actualmente opera en `paworkbench-webapp.global-tech-gt.workers.dev` con redirección `301` desde `pc-arch-lab.global-tech-gt.workers.dev`).
  - Requisitos específicos de certificación formal WCAG o soporte multi-idioma (no definidos todavía).

## Brand Commitments

- **Nombre oficial:** **PA Workbench**.
- **Marca gráfica vinculante:** Ligadura tipográfica suiza monocromática **PA** (en barra lateral y `favicon.svg`), sin colores neón ni estética de plantilla genérica.
- **Voz y tono:** Directo, técnico, conciso y sin textos de relleno; prioriza métricas, etiquetas cortas y acciones claras sobre párrafos descriptivos.

## Evidence on Hand

- Aplicación web desplegada y verificada en `https://paworkbench-webapp.global-tech-gt.workers.dev` con API Cloudflare D1 activa (`/api/health`, `/api/sync/:code`, `/api/classroom/:code/*`).
- Currículum completo de 10 sesiones en `src/data/curriculum.ts` y guiones docentes en `src/data/teacherContent.ts`.
- 10 laboratorios 2D únicos (`src/components/labs/*`), 2 visores 3D (`src/components/three/Pc3DViewer.tsx`, `src/components/three/Laptop3DViewer.tsx`) y 9 casos de diagnóstico (`src/components/labs/TroubleshootingLab.tsx`).
- **Ausencias a no fabricar:** No existen testimonios de clientes, logos de instituciones asociadas, cifras de alumnos graduados ni acuerdos comerciales publicados; ningún diseño futuro debe inventar prueba social o métricas de adopción.

## Product Principles

1. **Aprender manipulando antes que leyendo:** Cada concepto de arquitectura debe poder probarse en un simulador 2D o modelo 3D antes de depender de explicaciones extensas.
2. **Cero fricción en aula real:** Abrir un enlace (`?clase=` o `#studio3d`) debe llevar al estudiante directo a trabajar, sin registros, sin pantallas de espera y con soporte offline.
3. **Separación clara entre alumno y docente:** El estudiante ve un entorno limpio y enfocado; las herramientas de ritmo, guion, pizarra y monitoreo grupal viven únicamente en el modo Profesor.
4. **Rigor técnico con claridad:** Usar nomenclatura real de hardware (ATX, SO-DIMM, M.2 2280, eDP, EZ-Debug, POST) y medidas en sistema métrico sin sobrecargar la pantalla con texto redundante.
5. **Web primero, escritorio compatible:** Toda mejora debe funcionar de forma nativa en navegador móvil/escritorio y seguir ejecutándose localmente en Electron sin pasos extra.
