import type { StageData } from '../types';

export const CURRICULUM_STAGES: StageData[] = [
  {
    id: 'anatomy',
    order: 1,
    percentStart: 0,
    percentEnd: 10,
    accentColor: '#38bdf8',
    humanTitle: 'El Cuerpo de la PC',
    shortTitle: 'Anatomía y Flujo General',
    title: 'Clase 1: El Cuerpo de la PC y cómo colaboran sus piezas',
    subtitle: 'Qué hay dentro de un gabinete, puertos traseros y el viaje de tus datos',
    summary:
      'Tu punto de partida desde cero: conoce las 6 piezas esenciales que dan vida a cualquier computadora y descubre qué pasa en los primeros 10 segundos cuando presionas el botón de encendido.',
    concepts: [
      {
        title: 'El modelo Entrada → Proceso → Memoria → Salida',
        explanation:
          'Toda computadora —sea laptop, celular o PC de escritorio— hace solo cuatro operaciones: recibe una orden (teclado/mouse), la procesa (CPU/GPU), guarda datos temporales o permanentes (RAM/SSD) y te muestra el resultado (monitor/audio).',
        analogy:
          'Como una cocina profesional: tú pides un plato (Entrada), el Chef cocina (CPU), usa la mesa para ingredientes del momento (RAM), saca reservas de la despensa (SSD) y te sirve el plato (Salida).',
        keyPoints: [
          'CPU: ejecuta decisiones y cálculos.',
          'RAM: mesa temporal ultrarrápida; se vacía al apagar la PC.',
          'SSD: almacenamiento permanente donde viven Windows, fotos y apps.',
          'GPU: especialista en dibujar gráficos 3D y video en pantalla.',
        ],
      },
      {
        title: 'Qué pasa en los 10 segundos al presionar Encendido',
        explanation:
          'Al pulsar el botón, la fuente despierta la placa madre, la UEFI/BIOS ejecuta un chequeo rápido de salud llamado POST (revisa CPU, RAM y video) y luego carga Windows desde el SSD hacia la RAM.',
        analogy:
          'Como despegar un avión: primero enciende la energía, revisa el tablero de instrumentos (POST) y recién después despega.',
        keyPoints: [
          'Si algo falla en el POST, la PC prende ventiladores pero no muestra imagen.',
          'Con un SSD NVMe este arranque toma entre 8 y 15 segundos.',
        ],
      },
      {
        title: 'Puertos traseros: dónde conectar cada cable sin equivocarte',
        explanation:
          'Detrás del gabinete existen dos zonas claras: arriba están los puertos de la Placa Madre (USB, audio, red Ethernet) y abajo, en horizontal, las salidas de video de la Tarjeta Gráfica dedicada (HDMI / DisplayPort).',
        analogy:
          'Arriba es la recepción del edificio (accesorios); abajo es el proyector de cine (siempre el monitor si tienes GPU dedicada).',
        keyPoints: [
          'Monitor: conéctalo siempre a la GPU dedicada (abajo), no a la placa madre.',
          'USB azul (3.0) y USB-C transfieren archivos mucho más rápido que USB negro (2.0).',
        ],
      },
    ],
    quiz: [
      {
        id: 'q1-1',
        prompt: 'Si estás editando un archivo sin guardar y se corta la luz, ¿en qué memoria estaba ese avance?',
        options: [
          'En el SSD permanente',
          'En la memoria RAM (volátil)',
          'En la Fuente de Poder',
          'En el monitor',
        ],
        correctIndex: 1,
        explanation: 'La RAM guarda lo que está abierto en este instante y pierde su contenido al quedarse sin electricidad.',
      },
      {
        id: 'q1-2',
        prompt: 'Si tu PC tiene una tarjeta gráfica dedicada (GPU), ¿dónde debes conectar el cable del monitor?',
        options: [
          'En los puertos superiores de la Placa Madre',
          'En las salidas horizontales de la GPU dedicada (zona inferior)',
          'En cualquier puerto USB',
          'En la Fuente de Poder',
        ],
        correctIndex: 1,
        explanation: 'Conectar el monitor directo a la GPU asegura que las imágenes 3D se muestren usando su potencia.',
      },
      {
        id: 'q1-3',
        prompt: 'Al abrir un programa, ¿cuál es el flujo correcto dentro de la PC?',
        options: [
          'SSD → RAM → CPU/GPU → Monitor',
          'Monitor → CPU → SSD → Fuente',
          'Fuente → Monitor → RAM',
          'GPU → Teclado → SSD',
        ],
        correctIndex: 0,
        explanation: 'El programa se copia del almacenamiento permanente (SSD) a la RAM rápida para que CPU y GPU lo procesen.',
      },
    ],
    teacher: {
      estimatedMinutes: 40,
      objectives: [
        'Diferenciar RAM (temporal) de SSD (permanente)',
        'Identificar físicamente las 6 piezas principales en 3D',
        'Explicar el encendido POST y dónde va el cable del monitor',
      ],
    },
  },
  {
    id: 'power-safety',
    order: 2,
    percentStart: 10,
    percentEnd: 20,
    accentColor: '#f59e0b',
    humanTitle: 'Energía, Cables y Seguridad',
    shortTitle: 'Fuente PSU, Voltajes y Conectores',
    title: 'Clase 2: Electricidad Segura, Fuente de Poder y Cables Internos',
    subtitle: 'Cómo viajan 12V, 5V y 3.3V sin quemar nada y qué hace cada cable',
    summary:
      'Ningún chip funciona con la corriente directa del enchufe de pared. Aprende cómo la Fuente de Poder transforma y protege la energía, cómo calcular Watts y cómo distinguir los 3 cables clave.',
    concepts: [
      {
        title: 'Corriente AC de pared vs DC regulada (12V, 5V, 3.3V)',
        explanation:
          'El enchufe de casa entrega corriente alterna de alto voltaje (110–220V AC). La Fuente de Poder (PSU) la convierte en tres líneas precisas de corriente continua: 12V para motores/CPU/GPU, 5V para USB/discos y 3.3V para circuitos lógicos.',
        analogy:
          'Es como una presa hidroeléctrica con reguladores: recibe un río con fuerza bruta y entrega agua con la presión exacta para cada llave de la casa.',
        keyPoints: [
          'El riel de +12V suministra más del 85% de la potencia en una PC moderna.',
          'Los VRM de la placa madre bajan esos 12V hasta ~1.1V exactos para el procesador.',
        ],
      },
      {
        title: 'Potencia en Watts (W) y Certificación 80 Plus',
        explanation:
          'Una PC suma el consumo de CPU + GPU + ~100W del resto. Siempre conviene elegir una fuente con al menos 25–30% de margen libre. La etiqueta 80 Plus (Bronze, Gold, Platinum) mide eficiencia energética, no solo calidad.',
        analogy:
          'No manejas un auto siempre en la zona roja de revoluciones; la fuente trabaja más fría y silenciosa entre 50% y 75% de carga.',
        keyPoints: [
          'Certificación 80+ Gold aprovecha ~90% de la energía con menos desperdicio en calor.',
          'Nunca ahorres comprando una fuente genérica sin protecciones (OVP, OCP, SCP).',
        ],
      },
      {
        title: 'Los 3 cables internos que nunca debes confundir',
        explanation:
          'Cada cable tiene muescas físicas diferentes para evitar cortocircuitos: ATX 24 pines (placa madre), CPU 8 pines (divisible 4+4, esquina superior izquierda) y PCIe 8 pines (divisible 6+2, solo para GPU).',
        analogy:
          'Llaves con dientes únicos: si tienes que empujar con demasiada fuerza, ese cable no va ahí.',
        keyPoints: [
          'ATX 24 pines: alimentación principal de la Placa Madre.',
          'CPU (4+4 pines): alimenta exclusivamente al procesador.',
          'PCIe (6+2 pines) o 12VHPWR: alimenta exclusivamente a la GPU.',
        ],
      },
    ],
    quiz: [
      {
        id: 'q2-p1',
        prompt: '¿Qué voltaje principal de la PSU alimenta a la GPU y a los reguladores VRM del CPU?',
        options: ['110V AC directo', '12V DC', '1.5V de pila AA', '240V AC'],
        correctIndex: 1,
        explanation: 'El riel de +12V DC entrega casi toda la potencia para CPU, GPU y ventiladores.',
      },
      {
        id: 'q2-p2',
        prompt: '¿Qué diferencia físicamente al cable de CPU (8 pines) del cable PCIe de GPU (8 pines)?',
        options: [
          'Son idénticos e intercambiables',
          'El de CPU se divide en 4+4 y el de GPU en 6+2, con pines distintos',
          'El de GPU tiene 24 pines',
          'El de CPU solo lleva datos',
        ],
        correctIndex: 1,
        explanation: 'CPU usa 4+4 y GPU usa 6+2 con polaridad y muescas distintas; nunca deben forzarse entre sí.',
      },
      {
        id: 'q2-p3',
        prompt: 'Si una PC consume 450W a máxima carga, ¿qué fuente es recomendable?',
        options: ['400W', '450W exactos', '650W o 750W 80+ Gold (margen seguro del ~30%)', '250W'],
        correctIndex: 2,
        explanation: 'Un margen del 25–30% absorbe picos transitorios de la GPU y mantiene la fuente eficiente y silenciosa.',
      },
    ],
    teacher: {
      estimatedMinutes: 40,
      objectives: [
        'Explicar conversión AC→DC y voltajes 12V/5V/3.3V',
        'Distinguir los cables ATX 24p, CPU 4+4 y PCIe 6+2 en 3D',
        'Calcular una fuente segura en Watts con margen',
      ],
    },
  },
  {
    id: 'binary-data',
    order: 3,
    percentStart: 20,
    percentEnd: 30,
    accentColor: '#818cf8',
    humanTitle: 'El Idioma de los 0 y 1',
    shortTitle: 'Bits, Bytes, Texto y Colores RGB',
    title: 'Clase 3: Cómo la electricidad se vuelve números, letras y fotos',
    subtitle: 'Sistema binario (base 2), ASCII, píxeles RGB y unidades de información',
    summary:
      'Descubre por qué las computadoras hablan solo con 0 y 1, cómo 8 interruptores forman 1 Byte y cómo millones de bits se transforman en tus mensajes, música y fotografías.',
    concepts: [
      {
        title: 'Por qué 0 y 1: Voltaje bajo vs Voltaje alto',
        explanation:
          'Para un circuito microscópico es muchísimo más rápido y confiable distinguir solo dos estados: sin voltaje (0) o con voltaje (1). Cada estado es 1 bit, y 8 bits agrupados forman 1 Byte (256 valores: del 0 al 255).',
        analogy:
          '8 focos en fila donde cada foco vale el doble que el de la derecha: 128, 64, 32, 16, 8, 4, 2, 1.',
        keyPoints: [
          '1 Byte = 8 bits (2⁸ = 256 combinaciones).',
          'En la tabla ASCII, la letra "A" es el número 65 (01000001).',
        ],
      },
      {
        title: 'De bits a fotos (RGB) y sonido digital',
        explanation:
          'Cada puntito de tu pantalla (píxel) usa 3 Bytes (24 bits): cuánto Rojo (0–255), Verde (0–255) y Azul (0–255) encender. Mezclándolos se crean 16.7 millones de colores. El audio se guarda igual: miles de números de volumen por segundo.',
        analogy:
          'Un mosaico donde cada cuadrito guarda una receta numérica de 3 gotas de luz: R, G y B.',
        keyPoints: [
          'Una pantalla Full HD (1920×1080) tiene más de 2 millones de píxeles.',
          'Una canción en alta calidad toma 44,100 muestras numéricas cada segundo.',
        ],
      },
      {
        title: 'Escala real: KB, MB, GB y TB (y Mbps vs MB/s)',
        explanation:
          'Cada salto multiplica aproximadamente por 1,000: 1 KB ≈ un párrafo, 1 MB ≈ una foto ligera, 1 GB ≈ cientos de fotos o una película corta, 1 TB = 1,000 GB. Ojo: "b" minúscula es bit y "B" mayúscula es Byte (8 veces mayor).',
        analogy:
          'Si tu internet promete "100 Mbps" (megabits), al descargar archivos verás ~12.5 MB/s (megabytes), porque 100 ÷ 8 = 12.5.',
        keyPoints: [
          '8 bits (b) = 1 Byte (B).',
          'Almacenamiento se mide en Bytes (GB/TB); velocidad de internet en bits/s (Mbps).',
        ],
      },
    ],
    quiz: [
      {
        id: 'q3-b1',
        prompt: '¿Qué número decimal representa el byte binario 00001101?',
        options: ['11', '13 (8 + 4 + 1)', '15', '9'],
        correctIndex: 1,
        explanation: 'Los bits encendidos valen 8, 4 y 1: 8 + 4 + 1 = 13.',
      },
      {
        id: 'q3-b2',
        prompt: '¿Cuántos bits usa normalmente un píxel de color verdadero (RGB: 1 Byte por canal)?',
        options: ['3 bits', '8 bits', '24 bits (3 Bytes)', '100 bits'],
        correctIndex: 2,
        explanation: 'Cada canal (Rojo, Verde, Azul) usa 1 Byte (8 bits), sumando 24 bits por píxel.',
      },
      {
        id: 'q3-b3',
        prompt: 'Si tu internet es de 80 Mbps (megabits/s), ¿a cuántos MB/s (megabytes/s) descarga como máximo?',
        options: ['80 MB/s', '10 MB/s (80 ÷ 8)', '640 MB/s', '40 MB/s'],
        correctIndex: 1,
        explanation: 'Como 1 Byte son 8 bits, divides 80 Mbps entre 8 para obtener 10 MB/s.',
      },
    ],
    teacher: {
      estimatedMinutes: 40,
      objectives: [
        'Convertir números de 8 bits entre binario y decimal',
        'Explicar cómo el binario codifica texto (ASCII) e imágenes (RGB)',
        'Distinguir bits (Mbps) de Bytes (MB/s y GB)',
      ],
    },
  },
  {
    id: 'logic-gates',
    order: 4,
    percentStart: 30,
    percentEnd: 40,
    accentColor: '#a78bfa',
    humanTitle: 'Transistores y Puertas Lógicas',
    shortTitle: 'Cómo Deciden los Circuitos',
    title: 'Clase 4: De interruptores microscópicos a decisiones lógicas',
    subtitle: 'Transistores en nanómetros, puertas AND, OR, XOR, NOT y sumadores',
    summary:
      '¿Cómo puede un pedazo de silicio sumar, comparar y ejecutar programas? Todo nace al conectar miles de millones de transistores formando puertas lógicas simples.',
    concepts: [
      {
        title: 'El Transistor y los nanómetros (nm)',
        explanation:
          'Un transistor es un interruptor eléctrico sin partes móviles que cambia entre 0 y 1 miles de millones de veces por segundo. Cuando un chip se fabrica en "4 nm" o "3 nm", significa que caben miles de millones en el tamaño de una uña.',
        analogy:
          'Como un apagador de luz microscópico controlado por electricidad en lugar de tu dedo.',
        keyPoints: [
          'Un CPU moderno contiene más de 10,000 millones de transistores.',
          'Transistores más pequeños consumen menos energía y generan menos calor.',
        ],
      },
      {
        title: 'Las 4 Puertas Lógicas Esenciales (AND, OR, XOR, NOT)',
        explanation:
          'Uniendo pocos transistores creamos reglas lógicas: AND exige que ambas entradas sean 1; OR exige al menos un 1; XOR da 1 solo si son diferentes; NOT invierte la entrada.',
        analogy:
          'AND es una caja fuerte que requiere 2 llaves al mismo tiempo; OR es una luz con 2 apagadores que cualquiera puede prender.',
        keyPoints: [
          'AND: 1 solo si A=1 y B=1.',
          'OR: 1 si A=1 o B=1 (o ambos).',
          'XOR: 1 solo si A ≠ B.',
          'NOT: invierte 0 ↔ 1.',
        ],
      },
      {
        title: 'Cómo las puertas lógicas suman números (Medio Sumador)',
        explanation:
          'Para sumar dos bits A + B en binario solo necesitas dos puertas: XOR entrega el dígito del resultado y AND detecta si "llevas 1" (acarreo) a la siguiente columna. Encadenando 64 de estos circuitos nace el sumador de un CPU de 64 bits.',
        analogy:
          'Exactamente como aprendiste a sumar a mano en primaria ("escribo el 0 y llevo 1"), pero hecho por electricidad en menos de una milmillonésima de segundo.',
        keyPoints: [
          '1 + 1 en binario = 10 (XOR da 0, AND da acarreo 1).',
          'Todo videojuego o IA se reduce finalmente a millones de operaciones lógicas simples.',
        ],
      },
    ],
    quiz: [
      {
        id: 'q4-l1',
        prompt: 'Si A = 1 y B = 1, ¿qué puerta lógica entrega salida 0?',
        options: ['AND', 'OR', 'XOR', 'Ninguna'],
        correctIndex: 2,
        explanation: 'XOR ("O exclusivo") solo entrega 1 cuando las dos entradas son diferentes.',
      },
      {
        id: 'q4-l2',
        prompt: '¿Qué componente microscópico actúa como interruptor eléctrico para formar todas las puertas lógicas?',
        options: ['El ventilador', 'El transistor', 'El cable HDMI', 'La pila CMOS'],
        correctIndex: 1,
        explanation: 'Los transistores son los interruptores base del silicio moderno.',
      },
      {
        id: 'q4-l3',
        prompt: 'En una puerta AND, si A = 1 y B = 0, ¿cuál es la salida?',
        options: ['1', '0', '2', 'Invierte A'],
        correctIndex: 1,
        explanation: 'AND requiere que TODAS sus entradas sean 1 para entregar un 1.',
      },
    ],
    teacher: {
      estimatedMinutes: 40,
      objectives: [
        'Explicar qué es un transistor y qué significan los nanómetros',
        'Predecir tablas de verdad de AND, OR, XOR y NOT',
        'Conectar XOR + AND con la suma binaria real',
      ],
    },
  },
  {
    id: 'cpu-cycle',
    order: 5,
    percentStart: 40,
    percentEnd: 50,
    accentColor: '#ec4899',
    humanTitle: 'Cómo Piensa el Cerebro (CPU)',
    shortTitle: 'Arquitectura CPU y Ciclo F-D-E',
    title: 'Clase 5: El Procesador por Dentro y el Ciclo Fetch-Decode-Execute',
    subtitle: 'Unidad de Control, ALU, Registros, Reloj (GHz), Núcleos e Hilos',
    summary:
      'Abre el procesador por dentro. Observa cómo la Unidad de Control, la ALU y los Registros ejecutan código al ritmo del reloj, y aprende a leer nombres reales de procesadores.',
    concepts: [
      {
        title: 'Anatomía interna del CPU (CU, ALU, Registros y Reloj)',
        explanation:
          'El CPU tiene 3 bloques clave: la Unidad de Control (dirige), la ALU (calcula y compara) y los Registros internos (PC, IR, R1 — casillas ultrarrápidas). Todo late al compás del Reloj medido en GHz.',
        analogy:
          'CU = director de orquesta, Reloj = metrónomo (5 GHz = 5,000 millones de golpes/s), ALU = calculadora, Registros = las manos del músico.',
        keyPoints: [
          'PC (Program Counter): apunta a la siguiente instrucción en RAM.',
          'IR (Instruction Register): sostiene la orden que se decodifica ahora.',
        ],
      },
      {
        title: 'El Ciclo Fetch → Decode → Execute → Writeback',
        explanation:
          'Cada programa se ejecuta repitiendo 4 pasos: 1) Fetch (traer orden de RAM), 2) Decode (traducirla), 3) Execute (operar en la ALU) y 4) Writeback (guardar el resultado en registro o RAM).',
        analogy:
          'Leer una línea de receta → entender la acción → mezclar → dejar el resultado listo.',
        keyPoints: [
          'Un programa complejo son millones de instrucciones diminutas como LOAD, ADD y STORE.',
          'Los CPUs modernos usan Pipeline (ensamblaje en cadena) para solapar fases.',
        ],
      },
      {
        title: 'Núcleos, Hilos y cómo leer nombres reales (Ryzen / Core)',
        explanation:
          'En "AMD Ryzen 5 7600" o "Intel Core i5-14600K": 5/i5 indica gama, 7/14 indica generación (más nuevo = arquitectura superior), y las letras indican extras (K = overclock, F = sin video integrado).',
        analogy:
          'Núcleos (Cores) son chefs físicos; Hilos (Threads) permiten que cada chef atienda 2 tareas alternadas.',
        keyPoints: [
          '6 a 8 núcleos modernos son el punto ideal para juegos y trabajo creativo.',
          'No compares GHz entre generaciones distintas: la arquitectura (IPC) importa tanto como la frecuencia.',
        ],
      },
    ],
    quiz: [
      {
        id: 'q5-c1',
        prompt: '¿Qué parte interna del CPU realiza operaciones matemáticas y comparaciones?',
        options: ['La ALU (Unidad Aritmético-Lógica)', 'El SSD', 'El conector ATX', 'La pila CMOS'],
        correctIndex: 0,
        explanation: 'La ALU ejecuta todas las operaciones aritméticas y lógicas del procesador.',
      },
      {
        id: 'q5-c2',
        prompt: '¿Cuál es la secuencia correcta del ciclo de instrucción?',
        options: [
          'Execute → Fetch → Decode',
          'Fetch → Decode → Execute → Writeback',
          'Writeback → Decode → Fetch',
          'Decode → Execute → Fetch',
        ],
        correctIndex: 1,
        explanation: 'Primero trae la instrucción (Fetch), la interpreta (Decode), la ejecuta (Execute) y guarda (Writeback).',
      },
      {
        id: 'q5-c3',
        prompt: '¿Qué almacena el registro PC (Program Counter)?',
        options: [
          'La temperatura del chip',
          'La dirección de memoria de la siguiente instrucción a ejecutar',
          'El tamaño del monitor',
          'La contraseña de Windows',
        ],
        correctIndex: 1,
        explanation: 'El PC indica al CPU qué línea de código en la RAM toca leer a continuación.',
      },
    ],
    teacher: {
      estimatedMinutes: 40,
      objectives: [
        'Identificar CU, ALU, Registros y Reloj (GHz)',
        'Trazar paso a paso LOAD → ADD → STORE en el simulador',
        'Interpretar nombres comerciales de CPUs (Ryzen / Core)',
      ],
    },
  },
  {
    id: 'cooling-thermal',
    order: 6,
    percentStart: 50,
    percentEnd: 60,
    accentColor: '#06b6d4',
    humanTitle: 'Calor, Refrigeración y Flujo de Aire',
    shortTitle: 'TDP, Pasta Térmica y Ventilación',
    title: 'Clase 6: Por qué se calienta una PC y cómo mantenerla fría',
    subtitle: 'TDP en Watts, pasta térmica, disipadores de aire vs líquida y flujo de aire',
    summary:
      'Toda la electricidad que entra a un chip acaba convirtiéndose en calor. Aprende cómo se evacúa ese calor desde el silicio hasta afuera del gabinete para evitar pérdida de rendimiento.',
    concepts: [
      {
        title: 'Por qué se calientan los chips y qué es Thermal Throttling',
        explanation:
          'Miles de millones de transistores conmutando generan calor intenso en pocos centímetros cuadrados (medido en TDP en Watts). Si el CPU supera ~95 °C, baja automáticamente su velocidad (thermal throttling) o apaga la PC para no dañarse.',
        analogy:
          'Igual que un atleta corriendo en el desierto: si no puede sudar y enfriarse, el cuerpo lo obliga a bajar el ritmo para no desmayarse.',
        keyPoints: [
          'Temperaturas saludables: 35–45 °C en reposo y 60–80 °C jugando.',
          'Más de 95 °C sostenidos indica problema de pasta térmica, ventilador o flujo de aire.',
        ],
      },
      {
        title: 'Pasta Térmica, Heatpipes y Aire vs Líquida (AIO)',
        explanation:
          'Aunque dos metales parezcan lisos, a nivel microscópico tienen huecos de aire (mal conductor). La pasta térmica rellena esos huecos para pasar el calor a los tubos de cobre (heatpipes) y aletas de aluminio o al líquido de un radiador AIO.',
        analogy:
          'La pasta térmica es el puente; los heatpipes son autopistas de calor y el ventilador empuja ese calor fuera.',
        keyPoints: [
          'Torre de aire: económica, muy durable y cero riesgo de fugas.',
          'Líquida (AIO): estética limpia y excelente para CPUs de muy alto consumo (>150W).',
          'Jamás olvides retirar el plástico transparente protector de la base del disipador.',
        ],
      },
      {
        title: 'Flujo de Aire en el Gabinete y Presión Positiva',
        explanation:
          'El aire fresco entra por el frente y abajo; atraviesa RAM, CPU y GPU absorbiendo calor, y sale expulsado por atrás y arriba. Tener ligeramente más aire entrando (con filtros) que saliendo evita que entre polvo por rendijas.',
        analogy:
          'Como abrir dos ventanas opuestas en casa para que corra corriente limpia y constante.',
        keyPoints: [
          'Frente/Abajo = Entrada (aire frío) · Atrás/Arriba = Salida (aire caliente).',
          'Limpiar filtros cada 3–6 meses mantiene la PC fría y silenciosa.',
        ],
      },
    ],
    quiz: [
      {
        id: 'q6-t1',
        prompt: '¿Qué es el "Thermal Throttling"?',
        options: [
          'Un modo turbo para videojuegos',
          'Cuando el CPU/GPU reduce su velocidad automáticamente al llegar a temperaturas críticas para protegerse',
          'Un tipo de memoria RAM',
          'Un cable de la fuente',
        ],
        correctIndex: 1,
        explanation: 'Es el mecanismo de autoprotección térmica cuando la refrigeración no da abasto.',
      },
      {
        id: 'q6-t2',
        prompt: '¿Cuál es el propósito real de la pasta térmica?',
        options: [
          'Pegar el disipador permanentemente',
          'Conducir electricidad al procesador',
          'Rellenar imperfecciones microscópicas entre CPU y disipador para transferir calor',
          'Silenciar el disco duro',
        ],
        correctIndex: 2,
        explanation: 'Reemplaza bolsas diminutas de aire aislante por un compuesto termoconductor.',
      },
      {
        id: 'q6-t3',
        prompt: '¿Cuál es la dirección correcta del flujo de aire en un gabinete ATX estándar?',
        options: [
          'Entra por atrás y sale por el frente',
          'Entra aire fresco por el frente/abajo y sale aire caliente por atrás/arriba',
          'Todos los ventiladores deben soplar hacia adentro',
          'El flujo no afecta la temperatura',
        ],
        correctIndex: 1,
        explanation: 'Aprovecha la convección natural (el aire caliente sube) y cruza directamente sobre CPU y GPU.',
      },
    ],
    teacher: {
      estimatedMinutes: 40,
      objectives: [
        'Explicar TDP, temperaturas sanas y thermal throttling',
        'Mostrar tubos de cobre y flujo térmico en el modelo 3D',
        'Comparar refrigeración por aire vs líquida y mantenimiento de polvo',
      ],
    },
  },
  {
    id: 'memory-ram',
    order: 7,
    percentStart: 60,
    percentEnd: 70,
    accentColor: '#10b981',
    humanTitle: 'Jerarquía de Memoria y RAM',
    shortTitle: 'Caché L1/L2/L3, RAM y Dual Channel',
    title: 'Clase 7: Por qué existe la Caché y cómo elegir Memoria RAM',
    subtitle: 'Pirámide de latencias (ns), Cache Hit vs Miss, DDR4/DDR5 y Dual Channel',
    summary:
      'El CPU es tan veloz que esperar a la RAM sería una eternidad. Entiende cómo la Caché L1/L2/L3 elimina cuellos de botella y domina las reglas reales para comprar e instalar RAM.',
    concepts: [
      {
        title: 'La Pirámide: Latencia (ns) vs Capacidad vs Costo',
        explanation:
          'Cuanto más cerca del núcleo del CPU está una memoria, más rápida y cara es: Registros (~0.3 ns) → Caché L1/L2/L3 (~1–15 ns) → RAM (~65 ns) → SSD (~50,000 ns).',
        analogy:
          'En escala humana: Registros = 1 seg (tu mano) · Caché = 13 seg (escritorio) · RAM = 3.5 min (librero) · SSD = 2 días (bodega).',
        keyPoints: [
          'Registros, Caché y RAM son volátiles (requieren energía).',
          'La caché usa memoria SRAM (6 transistores/bit): rapidísima pero cara y grande.',
        ],
      },
      {
        title: 'Cache Hit vs Cache Miss',
        explanation:
          'Al necesitar un dato, el CPU pregunta primero a su Caché L1. Si está ahí es un "Cache Hit" (éxito instantáneo). Si no está es un "Cache Miss" y debe bajar a L2, L3 o RAM perdiendo cientos de ciclos.',
        analogy:
          'Principio de localidad: si estás leyendo la página 10 de un libro, lo más probable es que enseguida pidas la página 11.',
        keyPoints: [
          'Más caché L3 (como en chips X3D) acelera drásticamente videojuegos complejos.',
        ],
      },
      {
        title: 'Cómo elegir e instalar RAM hoy (DDR4/DDR5, Dual Channel, XMP)',
        explanation:
          'Al comprar RAM revisa: generación compatible con tu placa (DDR4 o DDR5), capacidad (16 GB mínimo, 32 GB ideal), siempre en pares (2 módulos) en ranuras A2 y B2 (Dual Channel) y activar XMP/EXPO en BIOS.',
        analogy:
          'Dual Channel abre dos carriles paralelos de comunicación entre la RAM y el procesador.',
        keyPoints: [
          'DDR4 y DDR5 tienen la muesca física en distinta posición; no son intercambiables.',
          'Sin activar XMP/EXPO en BIOS, la RAM suele correr por debajo de la velocidad comprada.',
        ],
      },
    ],
    quiz: [
      {
        id: 'q7-m1',
        prompt: 'Ordena de la memoria MÁS RÁPIDA a la MÁS LENTA:',
        options: [
          'SSD → RAM → Caché L1 → Registros',
          'Registros → Caché L1 → RAM → SSD',
          'RAM → Caché L1 → Registros → SSD',
          'Caché L1 → SSD → RAM → Registros',
        ],
        correctIndex: 1,
        explanation: 'La velocidad disminuye a medida que bajamos en la pirámide y nos alejamos del núcleo.',
      },
      {
        id: 'q7-m2',
        prompt: '¿Qué significa un "Cache Hit"?',
        options: [
          'Que el dato buscado ya estaba en la caché y se entrega casi al instante',
          'Que la RAM falló',
          'Que el SSD se llenó',
          'Que el CPU bajó su frecuencia',
        ],
        correctIndex: 0,
        explanation: 'Evita tener que viajar a la RAM, manteniendo el procesador trabajando sin pausas.',
      },
      {
        id: 'q7-m3',
        prompt: 'Para activar Dual Channel en una placa de 4 ranuras, ¿cómo debes instalar 2 módulos de RAM?',
        options: [
          'Juntos en las ranuras 1 y 2',
          'Alternados en las ranuras 2 y 4 (A2 y B2)',
          'Solo instalar 1 módulo',
          'En la ranura PCIe',
        ],
        correctIndex: 1,
        explanation: 'Las ranuras A2 y B2 conectan cada módulo a un canal independiente del controlador de memoria.',
      },
    ],
    teacher: {
      estimatedMinutes: 40,
      objectives: [
        'Explicar la pirámide de latencias en escala humana',
        'Demostrar Cache Hit vs Miss en el simulador',
        'Enseñar Dual Channel (A2/B2), DDR4 vs DDR5 y perfil XMP/EXPO',
      ],
    },
  },
  {
    id: 'storage-nvme',
    order: 8,
    percentStart: 70,
    percentEnd: 80,
    accentColor: '#14b8a6',
    humanTitle: 'Almacenamiento y Arranque (SSD)',
    shortTitle: 'HDD vs SATA vs M.2 NVMe y Boot',
    title: 'Clase 8: Almacenamiento Moderno y cómo arranca Windows',
    subtitle: 'Discos mecánicos vs Flash NAND, PCIe NVMe y proceso UEFI → SO',
    summary:
      'Entiende cómo conservan tus archivos sin electricidad las memorias Flash NAND, por qué un SSD M.2 NVMe transforma cualquier PC lenta y cómo despierta el sistema operativo.',
    concepts: [
      {
        title: 'HDD Mecánico vs SSD SATA vs SSD M.2 NVMe',
        explanation:
          'Los HDD usan discos magnéticos giratorios y agujas mecánicas (~150 MB/s). Los SSD SATA (~550 MB/s) usan chips Flash sin partes móviles. Los SSD M.2 NVMe van directo al bus PCIe alcanzando 3,500 a 7,000+ MB/s.',
        analogy:
          'HDD es buscar una canción moviendo la aguja en un vinilo; NVMe es saltar instantáneamente a cualquier punto por electrónica pura.',
        keyPoints: [
          'Instala siempre el Sistema Operativo y apps principales en un SSD NVMe.',
          'Los SSD no sufren daños por vibraciones leves al no tener partes mecánicas.',
        ],
      },
      {
        title: 'Cómo funciona la Memoria Flash NAND (No Volátil)',
        explanation:
          'A diferencia de la RAM, los SSD atrapan electrones dentro de celdas microscópicas aisladas que conservan su estado (0 o 1) durante años incluso sin electricidad.',
        analogy:
          'Como escribir con tinta permanente en lugar de gis en una pizarra.',
        keyPoints: [
          'Dejar siempre ~15% libre en un SSD ayuda a que mantenga su velocidad máxima y vida útil.',
        ],
      },
      {
        title: 'De UEFI/BIOS al Escritorio de Windows (Proceso Boot)',
        explanation:
          'Una vez que el POST verifica el hardware, la UEFI busca el disco configurado en el "Boot Order", ejecuta el cargador de arranque (Bootloader) y copia el núcleo de Windows desde el SSD hacia la RAM.',
        analogy:
          'La UEFI es el portero que sabe exactamente en qué cajón está el manual de encendido del edificio.',
        keyPoints: [
          'Si ves el mensaje "No bootable device", la PC no encuentra un SSD con sistema operativo válido.',
        ],
      },
    ],
    quiz: [
      {
        id: 'q8-s1',
        prompt: '¿Por qué un SSD M.2 NVMe es mucho más rápido que un SSD SATA 2.5"?',
        options: [
          'Porque gira a más revoluciones',
          'Porque se conecta directo a carriles PCIe de alta velocidad en vez del cuello de botella del cable SATA',
          'Porque es volátil como la RAM',
          'Porque usa ventiladores propios',
        ],
        correctIndex: 1,
        explanation: 'El protocolo NVMe sobre PCIe elimina el límite de ~550 MB/s del antiguo estándar SATA.',
      },
      {
        id: 'q8-s2',
        prompt: '¿Qué propiedad define a un SSD o HDD como memoria "No Volátil"?',
        options: [
          'Que conserva los datos guardados incluso al apagar la PC',
          'Que se borra cada noche',
          'Que solo sirve para videojuegos',
          'Que es más rápida que la caché L1',
        ],
        correctIndex: 0,
        explanation: 'No volátil significa persistencia de datos sin necesidad de alimentación eléctrica continua.',
      },
      {
        id: 'q8-s3',
        prompt: 'Si una PC nueva tarda 90 segundos en abrir Windows, ¿cuál es la causa más probable?',
        options: [
          'Falta pasta térmica en el monitor',
          'Windows se instaló en un disco duro mecánico (HDD) en lugar de un SSD NVMe',
          'El cable HDMI es muy largo',
          'La fuente es de 750W',
        ],
        correctIndex: 1,
        explanation: 'La velocidad aleatoria de un HDD mecánico frena enormemente el arranque del sistema operativo.',
      },
    ],
    teacher: {
      estimatedMinutes: 40,
      objectives: [
        'Comparar velocidades HDD vs SATA vs NVMe en la simulación 10 GB',
        'Inspeccionar el SSD M.2 y su ranura directa en el modelo 3D',
        'Explicar el proceso Boot (UEFI → Bootloader → Windows en RAM)',
      ],
    },
  },
  {
    id: 'buses-gpu',
    order: 9,
    percentStart: 80,
    percentEnd: 90,
    accentColor: '#f472b6',
    humanTitle: 'Autopistas (Buses) y Gráficos (GPU)',
    shortTitle: 'Buses del Sistema, PCIe y CPU vs GPU',
    title: 'Clase 9: Buses de Comunicación y el Poder Paralelo de la GPU',
    subtitle: 'Bus de Direcciones/Control/Datos, PCIe x16, VRAM y nombres RTX/RX',
    summary:
      'Entiende cómo conversan las piezas sin chocarse a través de los 3 buses y carriles PCIe, y visualiza por qué una GPU con miles de núcleos transforma los gráficos y la IA.',
    concepts: [
      {
        title: 'Los 3 Buses Fundamentales del Sistema',
        explanation:
          'Para mover un dato entre CPU y RAM trabajan tres autopistas: Bus de Direcciones (ubicación exacta, solo sale del CPU), Bus de Control (orden de leer/escribir e interrupciones) y Bus de Datos (el contenido real, bidireccional).',
        analogy:
          'Enviar un paquete: domicilio = Bus de Direcciones · sello "Entregar/Recoger" = Bus de Control · caja = Bus de Datos.',
        keyPoints: [
          'PCIe (PCI Express) ofrece carriles dedicados de alta velocidad: x16 para GPU, x4 para NVMe.',
          'El Chipset de la placa coordina puertos USB, audio, red y discos secundarios.',
        ],
      },
      {
        title: 'CPU (Secuencial) vs GPU (Paralelo Masivo)',
        explanation:
          'La CPU tiene pocos núcleos súper inteligentes ideales para tareas paso a paso con muchas decisiones. La GPU tiene miles de núcleos simples ideales para aplicar el mismo cálculo sobre millones de píxeles o matrices de IA a la vez.',
        analogy:
          'CPU = coche de Fórmula 1 (rapidísimo en curvas complejas) · GPU = flota de 100 autobuses (mueve a miles al mismo tiempo).',
        keyPoints: [
          'La GPU incluye su propia memoria ultra rápida dedicada llamada VRAM.',
          'Sin CPU, la GPU no puede correr Windows; se complementan.',
        ],
      },
      {
        title: 'Cómo leer nombres reales de GPUs (RTX / RX) y VRAM',
        explanation:
          'En "NVIDIA RTX 4060 / 4070 / 4080" o "AMD RX 7600 / 7800 XT": los primeros dígitos indican generación y los últimos dos indican gama de potencia. Revisa la VRAM: 8 GB para 1080p, 12–16 GB para 1440p/4K o edición.',
        analogy:
          'El primer número es el año del modelo; el segundo número es el tamaño del motor.',
        keyPoints: [
          'Gráficos integrados (iGPU) sirven para estudio/oficina; GPU dedicada para juegos 3D, diseño e IA.',
        ],
      },
    ],
    quiz: [
      {
        id: 'q9-g1',
        prompt: '¿Qué bus del sistema es bidireccional (lleva y trae la información real)?',
        options: ['Bus de Direcciones', 'Bus de Datos', 'Botón Power', 'Ventilador frontal'],
        correctIndex: 1,
        explanation: 'El Bus de Datos viaja del CPU a la RAM al escribir y de la RAM al CPU al leer.',
      },
      {
        id: 'q9-g2',
        prompt: '¿Por qué la GPU es muy superior al CPU al renderizar videojuegos 3D o entrenar IA?',
        options: [
          'Porque tiene miles de núcleos ejecutando cálculos simples en paralelo',
          'Porque reemplaza a la RAM y al SSD',
          'Porque no usa electricidad',
          'Porque tiene 1 solo núcleo gigante',
        ],
        correctIndex: 0,
        explanation: 'El paralelismo masivo permite procesar millones de píxeles y matrices simultáneamente.',
      },
      {
        id: 'q9-g3',
        prompt: '¿Qué ranura de la placa madre ofrece 16 carriles directos de alta velocidad para la tarjeta gráfica?',
        options: ['Ranura DIMM', 'PCIe x16', 'Conector SATA', 'USB 2.0'],
        correctIndex: 1,
        explanation: 'La ranura PCIe x16 superior conecta la GPU directamente con el procesador.',
      },
    ],
    teacher: {
      estimatedMinutes: 40,
      objectives: [
        'Diferenciar los 3 buses en lectura vs escritura',
        'Visualizar el paralelismo en la carrera CPU vs GPU y en 3D',
        'Interpretar gamas de GPU (RTX/RX) y cuánta VRAM elegir',
      ],
    },
  },
  {
    id: 'pc-builder',
    order: 10,
    percentStart: 90,
    percentEnd: 100,
    accentColor: '#6366f1',
    humanTitle: 'Arma y Repara tu Primera PC',
    shortTitle: 'Armado 3D, Compatibilidad y Diagnóstico',
    title: 'Clase 10: Ensamble Real, Compatibilidad y Diagnóstico Técnico (100%)',
    subtitle: 'Integra todo lo aprendido: arma una PC 100% compatible y repara fallas reales',
    summary:
      'Clase de graduación: aplica las 3 reglas de compatibilidad, ensambla una PC completa paso a paso en 3D, interpreta los LEDs de diagnóstico EZ-Debug y alcanza tu 100%.',
    concepts: [
      {
        title: 'Las 3 Reglas de Oro de Compatibilidad',
        explanation:
          'Antes de comprar o ensamblar valida 3 candados: 1) Socket idéntico entre CPU y Placa (AM5↔AM5, LGA1700↔LGA1700), 2) Generación de RAM soportada por la placa (DDR4 o DDR5), 3) Fuente con +25–30% de margen en Watts.',
        analogy:
          'Si las 3 llaves coinciden, tu PC encenderá limpia a la primera.',
        keyPoints: [
          'Revisa también el largo físico de la GPU (mm) respecto a tu gabinete.',
          'Comprueba que tu disipador incluya soporte para tu socket.',
        ],
      },
      {
        title: 'Orden Profesional de Armado (Afuera primero, adentro después)',
        explanation:
          'Nunca atornilles la placa vacía al gabinete primero. Sobre su caja de cartón instalas: 1) CPU (alineando el triángulo dorado), 2) SSD M.2, 3) RAM (A2/B2) y 4) Disipador. Luego montas la placa en el gabinete, conectas la fuente y al final instalas la GPU.',
        analogy:
          'Es mucho más cómodo armar las piezas pequeñas sobre una mesa amplia que dentro de una caja estrecha.',
        keyPoints: [
          'Deja la GPU para el final porque su tamaño tapa conectores y cables.',
          'Prueba que encienda y muestre BIOS antes de cerrar las tapas.',
        ],
      },
      {
        title: 'Diagnóstico Técnico sin Pánico (LEDs EZ-Debug)',
        explanation:
          'Si enciende pero no da imagen, mira los 4 LEDs de la placa: CPU (cable 8p o socket), DRAM (módulo RAM mal asentado), VGA (HDMI en placa en vez de GPU o cable PCIe) y BOOT (disco sin sistema operativo).',
        analogy:
          'Son exactamente como los testigos del tablero de un auto: te dicen dónde revisar primero.',
        keyPoints: [
          'Error #1: interruptor trasero de la PSU en "O".',
          'Error #2: cable HDMI conectado a la placa madre en lugar de la GPU.',
          'Error #3: RAM sin escuchar el "clic" firme en ambos extremos.',
        ],
      },
    ],
    quiz: [
      {
        id: 'q10-1',
        prompt: 'Quieres instalar un AMD Ryzen 5 7600 (Socket AM5). ¿Qué combinación es 100% compatible?',
        options: [
          'Placa Intel LGA1700 + RAM DDR4',
          'Placa AMD AM5 + RAM DDR5',
          'Placa AMD AM4 + RAM DDR5',
          'Cualquier placa con fuente de 750W',
        ],
        correctIndex: 1,
        explanation: 'AM5 requiere placa madre AM5 y memoria RAM DDR5.',
      },
      {
        id: 'q10-2',
        prompt: '¿Qué pieza conviene instalar al FINAL dentro del gabinete para no tapar otros cables?',
        options: ['El Procesador (CPU)', 'El SSD M.2', 'La Tarjeta Gráfica (GPU)', 'La Placa Madre'],
        correctIndex: 2,
        explanation: 'La GPU es grande y pesada; colocarla al final facilita el acceso a conectores y tornillos.',
      },
      {
        id: 'q10-3',
        prompt: 'Enciendes la PC recién armada, giran los ventiladores pero el LED "DRAM" se queda encendido en rojo. ¿Qué revisas primero?',
        options: [
          'Que los módulos de RAM estén bien presionados hasta hacer clic en las ranuras A2 y B2',
          'Cambiar el mouse',
          'Formatear el monitor',
          'Cambiar los ventiladores frontales',
        ],
        correctIndex: 0,
        explanation: 'El LED DRAM indica que la placa no pudo inicializar la memoria RAM correctamente.',
      },
    ],
    teacher: {
      estimatedMinutes: 40,
      objectives: [
        'Completar el ensamble paso a paso en el Modo Arma 3D',
        'Resolver incompatibilidades de Socket, DDR y Watts',
        'Diagnosticar los 4 LEDs EZ-Debug y aprobar el Reto Final',
      ],
    },
  },
];
