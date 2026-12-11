import type { StageId, TeacherRichContent } from '../types';

export const TEACHER_RICH_CONTENT: Record<StageId, TeacherRichContent> = {
  anatomy: {
    readingSections: [
      {
        heading: 'Guión de apertura: quitar el miedo al hardware',
        readAloud:
          'Hoy no vas a memorizar nada técnico. Solo quiero que mires una PC por dentro como una cocina bien organizada: electricidad abajo, archivero permanente (SSD), escritorio temporal (RAM), el Chef (CPU) y el estudio de dibujo (GPU).',
        deepTechNote:
          'Nivel Instructor: Toda PC moderna sigue el modelo de arquitectura Von Neumann modificada (Harvard en caché L1 separando instrucciones y datos). Enfatiza separación física entre memoria volátil DRAM y no volátil NAND antes de hablar de frecuencias.',
      },
      {
        heading: 'Explicando el encendido en 10 segundos',
        readAloud:
          'Cuando aprietas el botón no aparece Windows por arte de magia: primero la PSU estabiliza voltajes (señal Power Good), luego la placa despierta la UEFI para revisar salud (POST) y por último lee el SSD hacia la RAM.',
        deepTechNote:
          'Nivel Instructor: La señal PWR_OK (Power Good) en el pin 8 del conector ATX 24p tarda ~100–500 ms en estabilizarse antes de liberar el pin RESET del CPU.',
      },
    ],
    commonMistake:
      'Confundir GB de RAM con GB de SSD. Repite en dos momentos distintos de la clase: "RAM = tamaño de tu mesa hoy; SSD = tamaño de tu clóset permanente".',
    hardFaqs: [
      {
        question: '¿Si cierro un programa, se borra del SSD?',
        answer: 'No. Solo se libera el espacio temporal que ocupaba en la RAM; el archivo original sigue intacto en el SSD.',
      },
      {
        question: '¿Una laptop tiene estas mismas piezas?',
        answer: 'Sí, exactamente las mismas 6 funciones, solo miniaturizadas y muchas veces soldadas a la placa madre para ahorrar espacio.',
      },
    ],
    classTimeline: [
      { minuteRange: '00–06 min', phase: 'Gancho y Diagnóstico', activity: 'Pregúntale qué cree que hace cada pieza de una PC antes de mostrar nombres.' },
      { minuteRange: '06–18 min', phase: 'Exploración 3D', activity: 'Abre Vista 3D, activa "Desarmar", oculta etiquetas y recorran las 6 piezas girando la cámara.' },
      { minuteRange: '18–30 min', phase: 'Flujo de Datos + Pizarra', activity: 'Cambia a Esquema 2D o Flujos 3D y dibuja con la Pizarra (P) el recorrido SSD → RAM ↔ CPU → GPU.' },
      { minuteRange: '30–40 min', phase: 'Taller y Cierre', activity: 'Que haga el ensamble Drag & Drop en placa madre, resuelva el quiz y resuma con sus palabras.' },
    ],
    liveChallenges: [
      {
        title: 'Reto 3D sin Etiquetas',
        task: 'Apaga "Etiquetas" en el 3D y pídele: "Haz clic primero en la pieza que se borra al irse la luz y luego en la que guarda tus fotos".',
        expectedAnswer: 'Primero RAM (2 módulos verticales cian), luego SSD M.2 NVMe (placa horizontal verde).',
      },
      {
        title: 'Reto del Cable HDMI',
        task: 'Gira el gabinete 3D hacia atrás y pregúntale dónde va el monitor si la PC tiene tarjeta gráfica dedicada.',
        expectedAnswer: 'En las salidas de la GPU dedicada (abajo), nunca en los puertos superiores de la placa madre.',
      },
    ],
  },
  'power-safety': {
    readingSections: [
      {
        heading: 'Cómo explicar AC → DC sin fórmula física',
        readAloud:
          'El enchufe de la pared tiene fuerza bruta (110–220V alterna) que freiría un chip en milisegundos. La Fuente de Poder funciona como un traductor eléctrico que entrega exactamente 12V, 5V y 3.3V limpios y constantes.',
        deepTechNote:
          'Nivel Instructor: Las fuentes modernas son conmutadas (SMPS) con rectificador, PFC activo y convertidores DC-DC para 5V y 3.3V derivados del riel principal de +12V. Los VRM de la placa madre reducen +12V a ~0.9V–1.35V (Vcore) mediante MOSFETs e inductores.',
      },
      {
        heading: 'Por qué los cables no se pueden intercambiar',
        readAloud:
          'Mira los cables 3D saliendo de la fuente: aunque el de CPU y el de GPU tienen 8 pines, por dentro tienen la polaridad invertida. Por eso las muescas plásticas son diferentes: CPU es 4+4 y GPU es 6+2.',
        deepTechNote:
          'Nivel Instructor: En EPS12V (CPU 8p), los 4 pines del lado del clip son +12V; en PCIe 8p (GPU), los +12V están del lado contrario. Nunca mezclar cables modulares entre distintas marcas de fuentes.',
      },
    ],
    commonMistake:
      'Creer que "80 Plus Gold" significa automáticamente mejor calidad interna, o que una fuente de 850W consume 850W todo el tiempo (solo entrega lo que la PC pide).',
    hardFaqs: [
      {
        question: '¿Una fuente de 1000W gasta más recibo de luz que una de 650W?',
        answer: 'No. Si la PC consume 300W, ambas entregan 300W; incluso la de 1000W suele ser ligeramente más eficiente al trabajar cerca del 30–50% de carga.',
      },
      {
        question: '¿Me puede dar toques tocar una pieza por dentro?',
        answer: 'Con la PC apagada y desenchufada es segura, salvo abrir la caja metálica sellada de la PSU (sus capacitores retienen alto voltaje — jamás se abre una fuente).',
      },
    ],
    classTimeline: [
      { minuteRange: '00–06 min', phase: 'Repaso Clase 1', activity: 'Haz 3 Flashcards de la Etapa 1 para calentar.' },
      { minuteRange: '06–18 min', phase: 'Inspección 3D PSU y Cables', activity: 'Enfoca la PSU en 3D, activa Flujo "Energía" y señala los 3 cables (24p, CPU, PCIe).' },
      { minuteRange: '18–30 min', phase: 'Cálculo Real de Watts', activity: 'Explica el margen del 25–30% y simula una fuente insuficiente en el simulador de compatibilidad.' },
      { minuteRange: '30–40 min', phase: 'Caso Técnico y Quiz', activity: 'Abran Modo Técnico → Caso 2 (PSU apagada) y completen el quiz de la Clase 2.' },
    ],
    liveChallenges: [
      {
        title: 'Reto de Cálculo Rápido',
        task: 'Dile: "CPU de 105W + GPU de 250W + 100W del resto = 455W. ¿Comprarías una fuente de 500W o de 650W–750W?"',
        expectedAnswer: '650W o 750W (455W × 1.3 ≈ 592W recomendados con margen seguro).',
      },
    ],
  },
  'binary-data': {
    readingSections: [
      {
        heading: 'Hacer tangible el sistema binario (8 focos)',
        readAloud:
          'No pienses en matemáticas difíciles. Piensa en 8 focos con etiquetas 128, 64, 32, 16, 8, 4, 2 y 1. Si quieres el número 10, solo prendes el foco 8 y el foco 2. ¡Eso es todo el binario!',
        deepTechNote:
          'Nivel Instructor: El sistema posicional base 2 usa márgenes de ruido altos en lógica CMOS (0V–0.4V = 0 lógico; ~1.0V–3.3V = 1 lógico). 1 Byte (octeto) se estandarizó con el IBM System/360 en 1964.',
      },
      {
        heading: 'Conectar bits con su vida diaria (Fotos e Internet)',
        readAloud:
          'Cada foto en Instagram son millones de píxeles, y cada píxel son 3 Bytes (Rojo, Verde, Azul). Y ojo con las compañías de internet: venden en megabits (Mbps), así que divide entre 8 para saber tus megabytes reales por segundo.',
        deepTechNote:
          'Nivel Instructor: Aclara la diferencia entre SI decimal (1 KB = 1,000 B, usado por fabricantes de SSD) y binario IEC (1 KiB = 1,024 B, usado por Windows; por eso un SSD de 1 TB muestra ~931 GB en Windows).',
      },
    ],
    commonMistake:
      'Querer multiplicar potencias en la cabeza en vez de sumar las casillas encendidas. En el laboratorio de 8 bits déjala experimentar primero jugando.',
    hardFaqs: [
      {
        question: '¿Por qué mi disco de 1 TB dice solo 931 GB en Windows?',
        answer: 'El fabricante calcula 1 TB = 1,000³ × 1,000 Bytes, mientras Windows divide entre 1,024³ (GiB). No te faltan datos, son dos formas de medir.',
      },
    ],
    classTimeline: [
      { minuteRange: '00–06 min', phase: 'Repaso Clase 2', activity: '3 Flashcards de energía y cables.' },
      { minuteRange: '06–20 min', phase: 'Laboratorio de 8 Bits', activity: 'Enciendan juntos bits para formar su día de cumpleaños, el 65 ("A") y el 255.' },
      { minuteRange: '20–30 min', phase: 'RGB, Audio y Mbps vs MB/s', activity: 'Recorran los 3 slides de teoría y calculen juntos la velocidad real de su Wi-Fi en MB/s.' },
      { minuteRange: '30–40 min', phase: 'Retos Binarios y Quiz', activity: 'Que resuelva 3 retos del Laboratorio Binario sola y haga el quiz.' },
    ],
    liveChallenges: [
      {
        title: 'Reto de su Fecha',
        task: 'Pídele que forme el número de su día de nacimiento usando los 8 interruptores binarios.',
        expectedAnswer: 'Suma de las potencias de 2 que correspondan exactamente a su día (1 a 31).',
      },
      {
        title: 'Reto de Internet Real',
        task: 'Pregúntale: "Si contratamos 200 Mbps de fibra óptica, ¿a cuántos MB/s reales bajará un juego en Steam?"',
        expectedAnswer: '200 ÷ 8 = 25 MB/s máximos teóricos.',
      },
    ],
  },
  'logic-gates': {
    readingSections: [
      {
        heading: 'El puente entre electricidad y pensamiento',
        readAloud:
          'Ya sabemos representar datos con 0 y 1. Ahora viene la magia: ¿cómo toma decisiones la PC? Con puertas lógicas hechas de transistores. Son reglas diminutas tipo "si pasa esto Y aquello, enciende la salida".',
        deepTechNote:
          'Nivel Instructor: Las puertas CMOS usan pares complementarios NMOS/PMOS (un inversor NOT usa 2 transistores; NAND/NOR usan 4; AND/OR usan 6). NAND es funcionalmente completa: cualquier CPU podría fabricarse solo con puertas NAND.',
      },
      {
        heading: 'Cómo 2 puertas (XOR + AND) suman números',
        readAloud:
          'Si sumas 1 + 1 en binario da 10 ("cero y llevo uno"). La puerta XOR calcula el cero y la puerta AND calcula el "llevo uno". Repitiendo eso 64 veces construyes la calculadora del procesador.',
        deepTechNote:
          'Nivel Instructor: Un Half-Adder (XOR + AND) suma 2 bits; un Full-Adder agrega Carry-In usando dos Half-Adders + OR. Los CPUs modernos aceleran el acarreo con Carry-Lookahead Adders.',
      },
    ],
    commonMistake:
      'Confundir OR con XOR cuando A=1 y B=1. Usa la analogía de restaurante: "OR: ¿quieres té o café? puedes pedir ambos; XOR: ¿pagas en efectivo o tarjeta? solo uno, no ambos".',
    hardFaqs: [
      {
        question: '¿De verdad un videojuego entero está hecho solo de puertas AND, OR y XOR?',
        answer: 'Sí. Miles de millones de ellas conmutando miles de millones de veces por segundo calculan física, luz, sonido y controles.',
      },
    ],
    classTimeline: [
      { minuteRange: '00–06 min', phase: 'Repaso Binario', activity: 'Repasar cómo se representa el 13 y el 65 en binario.' },
      { minuteRange: '06–20 min', phase: 'Simulador Puertas IEEE', activity: 'Probar AND, OR, XOR y NOT observando el electrón y la tabla de verdad en vivo.' },
      { minuteRange: '20–30 min', phase: 'Transistores y Medio Sumador', activity: 'Explicar en la Pizarra (P) cómo 1+1=10 con XOR (resultado) y AND (acarreo).' },
      { minuteRange: '30–40 min', phase: 'Reto Predicción y Quiz', activity: 'Tapar el LED con tu mano/mente antes de pulsar A/B para que prediga la salida y hacer el quiz.' },
    ],
    liveChallenges: [
      {
        title: 'Reto Adivina el LED',
        task: 'Selecciona XOR, deja A=1 y B=0, y antes de pulsar B=1 pregúntale qué pasará con el LED.',
        expectedAnswer: 'Se apagará (pasará de 1 a 0) porque ambas entradas serán iguales.',
      },
    ],
  },
  'cpu-cycle': {
    readingSections: [
      {
        heading: 'Abriendo el procesador en 3D y 2D',
        readAloud:
          'Primero en 3D hacemos clic en el CPU: mira cómo se levanta el disipador y aparece el metal grabado "ARCH-X8" con el triángulo dorado. Adentro de ese cuadrito viven el Director (CU), la Calculadora (ALU) y sus manos (Registros).',
        deepTechNote:
          'Nivel Instructor: Los CPUs x86-64/ARM modernos son superescalares con ejecución fuera de orden (Out-of-Order), predicción de saltos (Branch Prediction) y pipelines de 14–19 etapas, pero el modelo lógico F-D-E-W sigue siendo la base exacta.',
      },
      {
        heading: 'Narrando el mini programa paso a paso',
        readAloud:
          'Vamos a ejecutar 3 líneas reales: cargar 5 en R1, sumarle 3 y guardarlo en la RAM. Fíjate cómo el reloj marca cada paso y el contador PC siempre avanza una casilla para saber qué sigue.',
        deepTechNote:
          'Nivel Instructor: Explica que GHz mide ciclos/segundo, pero IPC (Instrucciones Por Ciclo) determina cuánto trabajo real hace cada ciclo; por eso un CPU nuevo a 4.5 GHz aplasta a uno antiguo a 5.0 GHz.',
      },
    ],
    commonMistake:
      'Pensar que "más GHz = mejor procesador" sin mirar generación ni núcleos.',
    hardFaqs: [
      {
        question: '¿Qué diferencia práctica hay entre 6 núcleos y 16 núcleos?',
        answer: 'Para navegar y juegos, 6–8 núcleos rápidos rinden casi igual que 16; los 16 núcleos brillan al renderizar video 3D, compilar código o correr máquinas virtuales.',
      },
    ],
    classTimeline: [
      { minuteRange: '00–06 min', phase: 'Repaso Puertas Lógicas', activity: 'Conectar puertas lógicas con la ALU del procesador.' },
      { minuteRange: '06–14 min', phase: 'Inspección 3D del CPU', activity: 'Enfocar el CPU en 3D para ver el IHS y el triángulo dorado de alineación.' },
      { minuteRange: '14–30 min', phase: 'Simulador Ciclo F-D-E', activity: 'Recorrer manualmente los 8 pasos de LOAD → ADD → STORE y luego poner "Auto Reloj".' },
      { minuteRange: '30–40 min', phase: 'Nombres Comerciales y Quiz', activity: 'Decodificar 2 nombres reales (Ryzen 5 7600, Core i5-14600K) y completar el quiz.' },
    ],
    liveChallenges: [
      {
        title: 'Reto del Programa en Vivo',
        task: 'Detén el simulador en el Paso 6 (ALU: 5 + 3 = 8) y pregúntale: "¿En qué registro se guardará ese 8 en el siguiente paso?"',
        expectedAnswer: 'En el registro R1 (fase Writeback) y después pasará a la dirección 0x04 de la RAM.',
      },
    ],
  },
  'cooling-thermal': {
    readingSections: [
      {
        heading: 'De dónde sale tanto calor en algo tan pequeño',
        readAloud:
          'Un CPU de 125W genera el calor de dos focos antiguos concentrado en el tamaño de una uña. Si no sacamos ese calor rápido, el chip alcanza 100 °C en segundos y se frena solo para no derretirse.',
        deepTechNote:
          'Nivel Instructor: Los heatpipes contienen un fluido en vacío parcial que se evapora en la base caliente del CPU, sube como vapor a las aletas de aluminio frías, se condensa y regresa por capilaridad (cambio de fase).',
      },
      {
        heading: 'Visualizando el flujo de aire en el gabinete 3D',
        readAloud:
          'Activa el Flujo "Térmico" en el Estudio 3D: las bolitas azules son aire fresco entrando por los 3 ventiladores frontales; al pasar por CPU y GPU se calientan (naranja/rojo) y salen por atrás.',
        deepTechNote:
          'Nivel Instructor: Presión positiva (más CFM entrando filtrados que saliendo) evita que el aire entre por rendijas sin filtro, reduciendo drásticamente el polvo interno.',
      },
    ],
    commonMistake:
      'Poner demasiada pasta térmica (o ninguna) y olvidar quitar la película plástica protectora "REMOVE BEFORE USE" de un disipador nuevo.',
    hardFaqs: [
      {
        question: '¿La refrigeración líquida es siempre mejor que la de aire?',
        answer: 'No siempre. Un buen disipador de aire doble torre iguala a muchas líquidas de 240 mm, cuesta menos y nunca tiene fallos de bomba ni fugas.',
      },
    ],
    classTimeline: [
      { minuteRange: '00–06 min', phase: 'Repaso CPU', activity: 'Conectar GHz y potencia con generación de calor.' },
      { minuteRange: '06–18 min', phase: 'Estudio 3D Térmico', activity: 'Enfocar Disipador y Ventiladores en 3D y activar el flujo "Térmico".' },
      { minuteRange: '18–30 min', phase: 'Pasta Térmica y Aire vs Líquida', activity: 'Revisar temperaturas sanas (35–80 °C), throttling y mantenimiento de polvo.' },
      { minuteRange: '30–40 min', phase: 'Caso Técnico 3 y Quiz', activity: 'Resolver en Modo Técnico el Caso 3 (apagado a 102 °C) y completar el quiz.' },
    ],
    liveChallenges: [
      {
        title: 'Reto del Técnico Térmico',
        task: 'Pregúntale: "Si una PC marca 42 °C en YouTube y 74 °C en un juego pesado, ¿debemos preocuparnos?"',
        expectedAnswer: 'No, son temperaturas completamente normales y saludables.',
      },
    ],
  },
  'memory-ram': {
    readingSections: [
      {
        heading: 'Por qué existe la Caché L1/L2/L3',
        readAloud:
          'Si cada pulso del CPU fuera 1 segundo, ir a la RAM serían 3 minutos y medio, e ir al SSD serían 2 días. La Caché es como tener las notas más usadas pegadas en tu escritorio para no levantarte nunca.',
        deepTechNote:
          'Nivel Instructor: SRAM (caché) usa 6 transistores por bit (no requiere refresco, ~1–4 ns); DRAM (RAM) usa 1 transistor + 1 capacitor (requiere refresco cada 64 ms, mucho más densa y barata, ~60–70 ns).',
      },
      {
        heading: 'Trucos reales al comprar RAM',
        readAloud:
          'Tres reglas que valen oro: compra siempre 2 módulos iguales (Dual Channel en ranuras A2 y B2), verifica si tu placa es DDR4 o DDR5, y recuerda activar XMP/EXPO en la BIOS el primer día.',
        deepTechNote:
          'Nivel Instructor: DDR (Double Data Rate) transfiere datos en flanco de subida y bajada del reloj; por eso 6000 MT/s opera a un reloj real de 3000 MHz.',
      },
    ],
    commonMistake:
      'Colocar los 2 módulos de RAM pegados uno al lado del otro (ranuras 1 y 2), dejándolos en Single Channel.',
    hardFaqs: [
      {
        question: '¿Puedo mezclar una RAM DDR4 con una DDR5?',
        answer: 'No, ni siquiera caben físicamente porque la muesca inferior está en otra posición y usan voltajes distintos.',
      },
    ],
    classTimeline: [
      { minuteRange: '00–06 min', phase: 'Repaso Térmico', activity: '3 Flashcards de la Clase 6.' },
      { minuteRange: '06–18 min', phase: 'Pirámide Interactiva', activity: 'Simular Cache Hit (4 ns) vs RAM (65 ns) vs SSD (50,000 ns) usando la escala humana.' },
      { minuteRange: '18–30 min', phase: 'RAM en 3D y Dual Channel', activity: 'Cambiar a Vista 3D enfocada en RAM para ver las 4 ranuras con A2 y B2 ocupadas.' },
      { minuteRange: '30–40 min', phase: 'Caso Técnico 4 y Quiz', activity: 'Resolver Modo Técnico Caso 4 (solo detecta 8 GB de 16 GB) y hacer el quiz.' },
    ],
    liveChallenges: [
      {
        title: 'Reto Dual Channel',
        task: 'En la Vista 3D enfocada en RAM, pídele que cuente cuántas ranuras hay y diga por qué hay un espacio vacío entre los dos módulos.',
        expectedAnswer: 'Hay 4 ranuras; se dejan alternadas (A2 y B2) para activar Dual Channel y duplicar el ancho de banda.',
      },
    ],
  },
  'storage-nvme': {
    readingSections: [
      {
        heading: 'La mayor mejora de velocidad visible',
        readAloud:
          'Si alguna vez ves una laptop vieja que tarda 3 minutos en prender, casi siempre tiene un disco mecánico (HDD). Cambiarlo por un SSD hace que parezca computadora nueva porque desaparecen los discos giratorios.',
        deepTechNote:
          'Nivel Instructor: Aunque las lecturas secuenciales de NVMe Gen4 llegan a 7,000 MB/s, lo que realmente acelera Windows son las IOPS aleatorias 4K (decenas de miles en SSD vs ~100 IOPS en HDD).',
      },
      {
        heading: 'Explicando cómo despierta Windows (Boot)',
        readAloud:
          'Al terminar el chequeo POST, la placa madre consulta su orden de arranque (Boot Order), encuentra el SSD NVMe con Windows y copia el sistema operativo a la RAM.',
        deepTechNote:
          'Nivel Instructor: En sistemas UEFI modernos, la partición EFI (FAT32) en discos GPT contiene el cargador `bootmgfw.efi` que inicializa el kernel de Windows.',
      },
    ],
    commonMistake:
      'Instalar el sistema operativo en un HDD secundario por accidente dejando el SSD vacío.',
    hardFaqs: [
      {
        question: '¿Los SSD se desgastan con el uso?',
        answer: 'Sí, cada celda Flash tiene miles de ciclos de escritura (medidos en TBW), pero en uso normal duran fácilmente 7 a 10+ años.',
      },
    ],
    classTimeline: [
      { minuteRange: '00–06 min', phase: 'Repaso RAM y Caché', activity: 'Diferenciar volatilidad de RAM vs persistencia de SSD.' },
      { minuteRange: '06–18 min', phase: 'Carrera de 10 GB + 3D SSD', activity: 'Lanzar el simulador NVMe vs SATA vs HDD y luego inspeccionar el SSD M.2 en 3D.' },
      { minuteRange: '18–30 min', phase: 'Flash NAND y Proceso Boot', activity: 'Explicar en slides cómo guarda electrones la Flash NAND y el arranque UEFI → SO.' },
      { minuteRange: '30–40 min', phase: 'Caso Técnico 5 y Quiz', activity: 'Resolver Caso 5 (arranque de 95 s) y realizar el quiz.' },
    ],
    liveChallenges: [
      {
        title: 'Reto de Diagnóstico Lento',
        task: 'Pregúntale: "Un amigo dice que su PC tiene 32 GB de RAM y un buen CPU, pero tarda 80 segundos en prender. ¿Qué pieza cambiarías?"',
        expectedAnswer: 'Cambiar el disco mecánico HDD por un SSD M.2 NVMe y mover Windows ahí.',
      },
    ],
  },
  'buses-gpu': {
    readingSections: [
      {
        heading: 'Cómo se coordinan los 3 buses',
        readAloud:
          'Sin reglas, los bits chocarían en la placa madre. Por eso existen 3 autopistas separadas: Direcciones (a qué celda voy), Control (voy a leer o escribir) y Datos (el paquete de 0 y 1).',
        deepTechNote:
          'Nivel Instructor: PCIe reemplazó los buses paralelos compartidos antiguos por enlaces serie punto-a-punto full-duplex llamados "lanes". PCIe 4.0 x16 alcanza ~31.5 GB/s por dirección.',
      },
      {
        heading: 'Por qué CPU y GPU tienen diseños opuestos',
        readAloud:
          'Un CPU dedica casi todo su silicio a cachés enormes y predicción inteligente para tomar decisiones rápidas en fila. Una GPU llena su silicio con miles de calculadoras pequeñas para pintar toda la pantalla a la vez.',
        deepTechNote:
          'Nivel Instructor: Las GPUs usan arquitectura SIMT (Single Instruction, Multiple Threads) con ancho de banda masivo hacia VRAM GDDR6/GDDR6X (300–1,000 GB/s frente a ~80 GB/s de DDR5 en CPU).',
      },
    ],
    commonMistake:
      'Pensar que una GPU potente puede reemplazar a un buen CPU (si el CPU es muy lento crea cuello de botella alimentando cuadros a la GPU).',
    hardFaqs: [
      {
        question: '¿Para qué sirve la GPU si no juego videojuegos?',
        answer: 'Acelera edición de video, diseño 3D, filtros en Photoshop, decodificación 4K y modelos locales de Inteligencia Artificial.',
      },
    ],
    classTimeline: [
      { minuteRange: '00–06 min', phase: 'Repaso Almacenamiento', activity: 'Conectar PCIe x4 del NVMe con PCIe x16 de la GPU.' },
      { minuteRange: '06–18 min', phase: '3 Buses + Carrera CPU vs GPU', activity: 'Alternar LEER/ESCRIBIR RAM en el diagrama de buses y lanzar la carrera de 32 bloques.' },
      { minuteRange: '18–30 min', phase: 'GPU en 3D y Nombres RTX/RX', activity: 'Enfocar GPU en 3D (mostrar conector dorado PCIe al desarmar) y explicar VRAM.' },
      { minuteRange: '30–40 min', phase: 'Reto y Quiz', activity: 'Clasificar cargas CPU vs GPU y completar el quiz.' },
    ],
    liveChallenges: [
      {
        title: 'Reto del Bus Bidireccional',
        task: 'Pon el diagrama de los 3 buses y pregúntale: "¿Cuál de los 3 buses cambia de dirección al pasar de LEER a ESCRIBIR?"',
        expectedAnswer: 'Solo el Bus de Datos; el Bus de Direcciones siempre sale del CPU.',
      },
    ],
  },
  'pc-builder': {
    readingSections: [
      {
        heading: 'Clase de Graduación: unir las 9 clases previas',
        readAloud:
          'Hoy juntas todo lo que aprendiste de 0 a 100%. Primero vamos a armar una PC vacía en 3D respetando el orden real de taller, luego validaremos compatibilidad y finalmente diagnosticaremos fallas reales.',
        deepTechNote:
          'Nivel Instructor: En un ensamble físico real recuerda siempre: descargar estática tocando metal del chasis, instalar los separadores (standoffs) correctos para ATX/mATX para evitar cortos en la parte trasera del PCB, y probar POST antes de ordenar cables.',
      },
      {
        heading: 'Cierre motivador y entrega de Certificado',
        readAloud:
          'Cuando terminemos el Modo Arma 3D y el Reto Final de 8 preguntas, podrás descargar tu certificado personalizado de 100% dominio en Arquitectura de PC.',
        deepTechNote:
          'Nivel Instructor: Si falló alguna pregunta en el Reto Final, repasen esa Flashcard específica antes de repetirlo para consolidar el 100%.',
      },
    ],
    commonMistake:
      'Instalar la GPU antes de terminar el cableado o instalar la placa madre vacía dentro del gabinete antes de poner CPU, RAM y SSD.',
    hardFaqs: [
      {
        question: '¿Realmente podríamos armar una PC física real con lo que aprendí?',
        answer: 'Sí: ya sabes elegir piezas compatibles, el orden exacto de instalación, dónde va cada cable y cómo diagnosticar si no da imagen.',
      },
    ],
    classTimeline: [
      { minuteRange: '00–12 min', phase: 'Ensamble Real en 3D', activity: 'Abre Vista 3D → "Arma 3D" y deja que ella instale las 7 piezas en orden hasta pulsar "Encender PC".' },
      { minuteRange: '12–22 min', phase: 'Simulador de Compatibilidad', activity: 'Corregir juntos Socket AM5/LGA1700, DDR4/DDR5 y Watts hasta lograr POST OK.' },
      { minuteRange: '22–32 min', phase: 'Modo Técnico (Fallas)', activity: 'Que resuelva al menos 2 casos de diagnóstico usando los LEDs EZ-Debug.' },
      { minuteRange: '32–40 min', phase: 'Quiz + Reto Final + Diploma', activity: 'Completar Etapa 10, hacer el Reto Final (8 preguntas) y descargar el Certificado PNG.' },
    ],
    liveChallenges: [
      {
        title: 'Reto Final de Armado 3D sin Pistas',
        task: 'Activa "Arma 3D" y rétala a instalar las 7 piezas y encender la PC con cero errores de orden.',
        expectedAnswer: 'Placa Madre → CPU → SSD M.2 → RAM DDR5 → Disipador → GPU → Fuente PSU → Encender PC.',
      },
    ],
  },
};
