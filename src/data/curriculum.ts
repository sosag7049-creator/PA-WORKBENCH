import type { StageData } from '../types';

export const CURRICULUM_STAGES: StageData[] = [
  {
    id: 'anatomy',
    order: 1,
    percentStart: 0,
    percentEnd: 10,
    accentColor: '#b94818',
    humanTitle: 'Arquitectura de Von Neumann y Flujo del Sistema',
    shortTitle: 'Modelo Computacional y Arranque',
    title: 'Etapa 01 · Arquitectura de Von Neumann y Flujo del Sistema',
    subtitle: 'Programa almacenado, flujo de datos entre subsistemas y secuencia de arranque desde el silicio.',
    summary:
      'Toda computadora moderna ejecuta una misma abstracción matemática: instrucciones y datos comparten memoria mientras la unidad de procesamiento transforma estados discretos en tiempo real.',
    concepts: [
      {
        title: 'Modelo de Programa Almacenado (Von Neumann)',
        beginner:
          'Una computadora no tiene circuitos distintos para cada aplicación: es una máquina universal que ejecuta cualquier tarea leyendo instrucciones guardadas en memoria junto con los datos que procesa. Toda operación se reduce a cuatro fases: entrada, procesamiento, memoria y salida.',
        technical:
          'En la arquitectura de Von Neumann, tanto el código ejecutable como las variables residen en el mismo espacio lineal de direcciones de memoria (RAM). La CPU solicita instrucciones y operandos a través del mismo subsistema de memoria, mientras el almacenamiento no volátil (SSD) actúa como periférico de bloques y la GPU como coprocesador especializado.',
        professional:
          'Compartir el mismo canal para instrucciones y datos introduce el cuello de botella de Von Neumann: la velocidad del procesador supera en varios órdenes de magnitud el ancho de banda y la latencia de la memoria principal. Los diseños modernos mitigan esto aplicando una arquitectura Harvard modificada en nivel L1 (cachés L1i para instrucciones y L1d para datos separadas físicamente).',
        keyPoints: [
          'Programa almacenado: cambiar de software solo cambia los bytes en memoria, no el hardware.',
          'Volatilidad funcional: la RAM sostiene el estado activo del proceso; el SSD persiste bloques sin energía.',
          'Separación L1i/L1d: los CPUs actuales combinan Von Neumann en RAM con Harvard en caché L1.',
        ],
        pitfall:
          'Confundir capacidad de almacenamiento (SSD en TB) con memoria de ejecución activa (RAM en GB): el CPU no ejecuta programas directamente desde el disco.',
      },
      {
        title: 'Cadena de Arranque Determinista (Reset → UEFI → Kernel)',
        beginner:
          'Al presionar encendido el sistema operativo no existe todavía en memoria. Primero el hardware estabiliza la energía, luego un firmware mínimo comprueba que CPU, RAM y video respondan (POST) y finalmente carga el sistema operativo desde el SSD hacia la RAM.',
        technical:
          'Cuando la fuente de poder valida sus voltajes y eleva la señal PWR_OK, el procesador sale de reset apuntando a una dirección fija (Reset Vector) mapeada al chip SPI Flash de la placa madre. Allí ejecuta el firmware UEFI en fases (SEC → PEI → DXE), inicializa el controlador de memoria DRAM y ejecuta el POST antes de transferir el control al cargador EFI.',
        professional:
          'El POST funciona como una máquina de estados finitos estrictamente secuencial: inicialización de registros internos del CPU, entrenamiento eléctrico de temporizaciones DRAM (memory training), enumeración de dispositivos PCIe y montaje de tabla GPT. Un fallo en una fase bloquea la transición a la siguiente y queda expuesto en códigos POST o LEDs de diagnóstico.',
        keyPoints: [
          'PWR_OK (Power Good): la placa madre impide arrancar el CPU si el voltaje aún no es estable.',
          'Memory Training: en DDR5 el firmware calibra impedancias y tiempos en el primer arranque.',
          'UEFI transfiere el control al Bootloader, que carga el kernel del sistema operativo en RAM.',
        ],
        pitfall:
          'Suponer que «ventiladores girando» significa que el CPU arrancó: los ventiladores reciben 12 V directos incluso si el procesador no superó el Reset Vector.',
      },
      {
        title: 'Topología Física de I/O y Rutas de Video',
        beginner:
          'Los conectores externos no van todos al mismo lugar. Los puertos superiores pertenecen a la placa madre (USB, red, audio y video integrado), mientras las salidas inferiores horizontales pertenecen directamente a la tarjeta gráfica dedicada.',
        technical:
          'El procesador integra carriles PCIe directos hacia la ranura gráfica principal (PCIe x16) y hacia el primer almacenamiento M.2 NVMe (x4), minimizando latencia. El resto de periféricos (USB, SATA, Ethernet, audio) se concentran en el Chipset (PCH/FCH), conectado al CPU mediante un enlace de alta velocidad compartido (DMI o enlace PCIe dedicado).',
        professional:
          'Conectar el monitor a la placa madre cuando existe una GPU dedicada fuerza el uso de la iGPU o provoca ausencia total de señal si el procesador carece de gráficos integrados. Además, saturar periféricos sobre el Chipset puede generar contención en el enlace CPU–Chipset, por lo que cargas críticas de latencia siempre deben conectarse a carriles directos del procesador.',
        keyPoints: [
          'Carriles directos al CPU: máxima prioridad para GPU (x16) y SSD principal (x4).',
          'Chipset (PCH): multiplexa puertos USB, Ethernet, audio y ranuras secundarias.',
          'Salida de video: con GPU dedicada, el cable DisplayPort/HDMI debe ir directo a la GPU.',
        ],
      },
    ],
    quiz: [
      {
        id: 'q1-1',
        prompt: '¿Qué principio define a la arquitectura de Von Neumann en las computadoras modernas?',
        options: [
          'Cada programa requiere cambiar físicamente los cables de la placa',
          'Las instrucciones ejecutables y los datos comparten el mismo espacio de memoria direccionable',
          'El procesador ejecuta instrucciones directamente desde el SSD sin usar RAM',
          'La GPU controla la inicialización del firmware UEFI',
        ],
        correctIndex: 1,
        explanation:
          'El concepto de programa almacenado permite que un mismo hardware ejecute cualquier algoritmo manteniendo código y datos en memoria.',
      },
      {
        id: 'q1-2',
        prompt: '¿Qué condición eléctrica exige la placa madre antes de liberar el Reset del procesador?',
        options: [
          'Que el monitor esté conectado por HDMI',
          'Que el sistema operativo termine de cargar',
          'Que la fuente estabilice los rieles y active la señal PWR_OK (Power Good)',
          'Que los ventiladores giren al 100 %',
        ],
        correctIndex: 2,
        explanation:
          'Sin PWR_OK estable, el circuito de reset mantiene detenido al CPU para evitar corrupción lógica o daño eléctrico.',
      },
      {
        id: 'q1-3',
        prompt: '¿Por qué la GPU principal y el primer SSD NVMe se conectan a carriles directos del CPU en lugar del Chipset?',
        options: [
          'Para reducir latencia y evitar compartir el ancho de banda del enlace CPU–Chipset',
          'Porque el Chipset solo entrega energía de 5 V',
          'Porque los puertos USB consumen todos los carriles PCIe x16',
          'Para evitar usar memoria RAM',
        ],
        correctIndex: 0,
        explanation:
          'Los carriles directos eliminan saltos intermedios y evitan contención con periféricos USB, red o discos secundarios.',
      },
    ],
  },
  {
    id: 'power-safety',
    order: 2,
    percentStart: 10,
    percentEnd: 20,
    accentColor: '#b94818',
    humanTitle: 'Conversión Eléctrica, Regulación y Física ESD',
    shortTitle: 'SMPS, VRM y Protección de Silicio',
    title: 'Etapa 02 · Conversión Eléctrica, Regulación y Física ESD',
    subtitle: 'De corriente alterna a corriente continua de precisión, fases VRM y descarga electrostática.',
    summary:
      'La computación digital es física de electrones controlada con tolerancias de milivoltios. Entender cómo se convierte, regula y protege la potencia eléctrica evita fallos silenciosos y hardware destruido.',
    concepts: [
      {
        title: 'Conversión AC → DC Conmutada y Rieles de Tensión',
        beginner:
          'La red eléctrica entrega corriente alterna de alto voltaje (110–230 V AC), incompatible con la electrónica digital. La fuente de poder (PSU) la convierte en tres líneas estables de corriente continua: +12 V (potencia principal), +5 V (USB y lógica auxiliar) y +3,3 V (circuitos de bajo voltaje).',
        technical:
          'Una PSU moderna es una fuente conmutada (SMPS): rectifica la onda AC, corrige el factor de potencia (APFC), conmuta a decenas de kHz sobre un transformador compacto para aislar y reducir el voltaje, y finalmente filtra el rizado (ripple) mediante inductores y capacitores. Más del 85 % de la potencia real se entrega hoy por el riel de +12 V.',
        professional:
          'Un procesador moderno no opera a 12 V: los módulos reguladores de voltaje (VRM) en la placa madre usan convertidores Buck multifase (MOSFETs de alta/baja + choques + capacitores) para bajar +12 V hasta ~0,9–1,35 V entregando más de 150 A con rizado mínimo. La calidad del rizado (<50 mV en +12 V según especificación ATX) determina estabilidad bajo carga y vida útil de los capacitores.',
        keyPoints: [
          'Riel +12 V DC: suministra potencia a CPU (vía VRM), GPU y motores de ventilación.',
          'VRM multifase: reparte corriente elevada entre varias fases para reducir calor y rizado.',
          'Protecciones reales: OVP (sobrevoltaje), OCP (sobrecorriente), SCP (cortocircuito) y OTP (temperatura).',
        ],
        pitfall:
          'Evaluar una fuente solo por los Watts en la etiqueta: una fuente económica puede anunciar «700 W» entregando solo 420 W reales en el riel de +12 V y con rizado fuera de norma.',
      },
      {
        title: 'Eficiencia Energética, Margen y Picos Transitorios',
        beginner:
          'Ninguna fuente convierte el 100 % de la energía: la diferencia se disipa como calor. Elegir una PSU con 25–30 % de margen sobre el consumo máximo mantiene temperaturas bajas, menor ruido y estabilidad ante demandas súbitas.',
        technical:
          'La eficiencia de una SMPS sigue una curva cuyo máximo se sitúa cerca del 50 % de carga. Una fuente 80 Plus Gold (~90 % de eficiencia a media carga) extrae ~444 W de la pared para entregar 400 W DC, disipando 44 W en calor; una unidad sin certificación al 75 % desperdiciaría 133 W adicionales en calor.',
        professional:
          'Las GPUs modernas generan excursiones transitorias (transient spikes) que multiplican su consumo nominal por 1,5× a 2× durante 100 µs a 1 ms. El estándar ATX 3.0/3.1 exige que las fuentes soporten excursiones de hasta 200 % de potencia nominal durante 100 µs sin disparar falsamente OCP ni desplomar el riel de +12 V.',
        keyPoints: [
          'Eficiencia ≠ calidad interna: 80 Plus mide pérdidas térmicas, no topología ni capacitores.',
          'Zona óptima de operación: entre 45 % y 75 % de la capacidad nominal.',
          'Excursiones transitorias: picos de microsegundos que apagan fuentes subdimensionadas.',
        ],
      },
      {
        title: 'Polaridad de Conectores y Física de Descarga Electrostática (ESD)',
        beginner:
          'Cada conector de potencia tiene forma física única para impedir errores: ATX 24 pines (placa madre), EPS 8 pines 4+4 (CPU) y PCIe 8 pines 6+2 (GPU). Además, antes de tocar electrónica desnuda debes igualar tu carga estática tocando metal conectado a tierra.',
        technical:
          'Aunque los conectores EPS 8p (CPU) y PCIe 8p (GPU) tienen el mismo número de contactos, sus polaridades de +12 V y GND están invertidas en varias posiciones. Sus muescas mecánicas (keying) impiden insertarlos sin fuerza excesiva; forzarlos provoca un cortocircuito directo entre +12 V y tierra.',
        professional:
          'Una descarga electrostática perceptible por el cuerpo humano supera ~3 000 V, pero el óxido de compuerta de un MOSFET moderno tiene apenas 1 a 2 nm de espesor y puede sufrir ruptura dieléctrica con <100 V (modelo HBM). Muchas fallas por ESD son latentes: no destruyen el chip al instante, sino que degradan el óxido generando fugas y fallos aleatorios meses después.',
        keyPoints: [
          'EPS 4+4 (CPU) y PCIe 6+2 (GPU) tienen polaridad distinta y nunca son intercambiables.',
          'Nunca reutilices cables modulares entre fuentes de distinta marca o serie: el pinout del lado PSU no está estandarizado.',
          'En laptops, desconectar físicamente la batería antes de tocar RAM/SSD evita cortos sobre rieles siempre activos (always-on).',
        ],
        pitfall:
          'Reutilizar cables de una fuente modular anterior en una fuente nueva porque «encajan»: puede invertir +12 V y GND y destruir SSDs o placa al instante.',
      },
    ],
    quiz: [
      {
        id: 'q2-p1',
        prompt: '¿Qué función cumple el VRM de la placa madre respecto al riel de +12 V de la fuente?',
        options: [
          'Eleva +12 V hasta 110 V AC para el procesador',
          'Reduce +12 V DC a ~0,9–1,35 V DC de alta corriente con mínimo rizado mediante fases Buck',
          'Almacena archivos cuando se apaga el equipo',
          'Reemplaza la memoria caché L1',
        ],
        correctIndex: 1,
        explanation:
          'El procesador requiere voltajes muy bajos (~1 V) pero corrientes muy altas (>100 A), regulados por las fases VRM junto al socket.',
      },
      {
        id: 'q2-p2',
        prompt: '¿Por qué es crítico no mezclar cables modulares de dos fuentes de poder distintas?',
        options: [
          'Porque los cables tienen diferente color',
          'Porque el pinout del extremo que conecta a la fuente no sigue un estándar universal y puede invertir polaridades',
          'Porque reducen la frecuencia de la RAM',
          'Porque desactivan el protocolo PCIe',
        ],
        correctIndex: 1,
        explanation:
          'El estándar ATX define el conector hacia la placa/GPU, pero cada fabricante distribuye los pines libremente en el lado de la PSU.',
      },
      {
        id: 'q2-p3',
        prompt: '¿Por qué una descarga ESD invisible (<500 V) sigue siendo peligrosa para chips actuales?',
        options: [
          'Porque funde el gabinete de acero',
          'Porque el óxido de compuerta en transistores nanométricos puede perforarse o degradarse con menos de 100 V',
          'Porque borra permanentemente el BIOS',
          'Porque solo afecta a discos mecánicos',
        ],
        correctIndex: 1,
        explanation:
          'Las capas aislantes de ~1–2 nm dentro del silicio sufren ruptura dieléctrica muy por debajo del umbral que el tacto humano percibe.',
      },
    ],
  },
  {
    id: 'binary-data',
    order: 3,
    percentStart: 20,
    percentEnd: 30,
    accentColor: '#b94818',
    humanTitle: 'Teoría de la Información y Representación Binaria',
    shortTitle: 'Bits, Codificación y Escalas',
    title: 'Etapa 03 · Teoría de la Información y Representación Binaria',
    subtitle: 'Márgenes de ruido eléctrico, aritmética posicional en base 2, codificación de texto, imagen y audio.',
    summary:
      'Los sistemas digitales no usan binario por capricho matemático, sino por robustez física frente al ruido eléctrico. Toda abstracción —números negativos, decimales, texto o video— es interpretación sobre secuencias de bits.',
    concepts: [
      {
        title: 'Por qué Base 2: Inmunidad al Ruido y Sistema Posicional',
        beginner:
          'Un bit representa la unidad mínima de información: dos estados distinguibles (0 o 1). Al agrupar 8 bits en 1 Byte se obtienen 2⁸ = 256 valores distintos (0 a 255), donde cada posición vale el doble que la anterior (128, 64, 32, 16, 8, 4, 2, 1).',
        technical:
          'Representar 10 niveles de voltaje distintos (base 10) dentro de 1 V dejaría apenas 0,1 V entre dígitos: cualquier ruido térmico o electromagnético corrompería el valor. Con solo dos bandas separadas por una zona prohibida (ej. <0,3 V = 0 y >0,7 V = 1), el circuito logra un margen de ruido amplio y conmutación ultrarrápida.',
        professional:
          'Los mismos bits cambian de significado según el tipo de interpretación: enteros sin signo, enteros con signo en Complemento a Dos (que permite restar usando el mismo sumador binario), punto flotante IEEE 754 (signo + exponente + mantisa) o punteros de memoria. El hardware solo manipula patrones de bits; la semántica vive en las instrucciones que los operan.',
        keyPoints: [
          '1 bit = log₂(2) de información; n bits representan 2ⁿ estados posibles.',
          'Complemento a Dos: elimina el «cero negativo» y unifica suma y resta en un solo circuito.',
          'Margen de ruido: la ventaja física decisiva de lo digital sobre lo analógico.',
        ],
        pitfall:
          'Creer que el hardware «sabe» si un byte es la letra "A" o el número 65: ambos son exactamente 01000001; solo el programa decide cómo interpretarlo.',
      },
      {
        title: 'Digitalización de Texto (UTF-8), Color (RGB) y Audio (PCM)',
        beginner:
          'Todo contenido multimedia se convierte en números mediante convenciones estándar: tablas de caracteres para texto, tríos de intensidad Rojo-Verde-Azul por cada píxel de imagen y mediciones periódicas de amplitud para el sonido.',
        technical:
          'ASCII codifica 128 símbolos en 7 bits; UTF-8 extiende compatibilidad cubriendo más de 1,1 millones de caracteres Unicode con longitud variable (1 a 4 Bytes). En video sRGB de 8 bits por canal, cada píxel ocupa 24 bits (3 Bytes = 16,7 millones de colores). En audio PCM de CD, se muestrea a 44 100 Hz con profundidad de 16 bits por canal.',
        professional:
          'El Teorema de Muestreo de Nyquist–Shannon demuestra que para reconstruir sin distorsión (aliasing) una señal con frecuencia máxima f, debes muestrear al menos a 2f. Como el oído humano alcanza ~20 kHz, el estándar de audio usa 44,1 kHz o 48 kHz. Además, la cuantización introduce error de redondeo que define el rango dinámico (~6 dB por bit de profundidad).',
        keyPoints: [
          'UTF-8 es retrocompatible con ASCII y es el estándar dominante en sistemas modernos.',
          'Un fotograma 1920×1080 sin comprimir a 24 bits ocupa ~6,22 MB (más de 373 MB/s a 60 FPS).',
          'Nyquist–Shannon fija el límite teórico de muestreo sin pérdida de frecuencias.',
        ],
      },
      {
        title: 'Prefijos SI (Base 10) vs IEC (Base 2) y Bits vs Bytes',
        beginner:
          'En informática «b» minúscula indica bits y «B» mayúscula indica Bytes (1 B = 8 b). Las redes suelen medirse en megabits por segundo (Mbps), mientras los archivos y discos se miden en Megabytes o Gigabytes (MB/s, GB).',
        technical:
          'Para pasar de velocidad de red contratada a tasa máxima de descarga divides entre 8: una línea de 100 Mbps transfiere un máximo teórico de 12,5 MB/s (menos sobrecarga de protocolos TCP/IP). Por otro lado, los fabricantes de discos usan base 10 (1 TB = 10¹² Bytes), mientras muchos sistemas operativos reportan en base 2 (1 TiB = 2⁴⁰ = 1 099 511 627 776 Bytes).',
        professional:
          'Esa discrepancia entre prefijos SI (decimal, 1000ⁿ) e IEC (binario, 1024ⁿ) explica por qué un SSD etiquetado como «1 TB» aparece como ~931 GiB en Windows: no falta espacio ni hay sectores dañados, simplemente 10¹² ÷ 2³⁰ ≈ 931,32 GiB. Dominar ambas notaciones evita errores de cálculo en ancho de banda, memoria y dimensionamiento de almacenamiento.',
        keyPoints: [
          '1 Byte (B) = 8 bits (b) → 800 Mbps equivalen a 100 MB/s brutos.',
          '1 TB (10¹² B) ≈ 931,3 GiB (base 2): diferencia de unidad, no de capacidad defectuosa.',
          'En ingeniería usa KiB/MiB/GiB para potencias de 2 y KB/MB/GB para potencias de 10.',
        ],
      },
    ],
    quiz: [
      {
        id: 'q3-b1',
        prompt: '¿Qué ventaja física fundamental justifica usar señales binarias (2 niveles) en circuitos digitales?',
        options: [
          'Permiten eliminar completamente el uso de transistores',
          'Maximiza el margen de inmunidad frente al ruido eléctrico y simplifica la conmutación fiable',
          'Hace que los cables sean más cortos',
          'Evita la necesidad de corriente continua',
        ],
        correctIndex: 1,
        explanation:
          'Con dos bandas de voltaje bien separadas, pequeñas fluctuaciones térmicas o electromagnéticas no alteran el valor lógico.',
      },
      {
        id: 'q3-b2',
        prompt: '¿Por qué un SSD comercial de «1 TB» suele mostrarse como ~931 GB (GiB) en el sistema operativo?',
        options: [
          'Porque el 7 % viene dañado de fábrica',
          'Porque el fabricante usa base decimal (10¹² B) y el sistema calcula en base binaria (2³⁰ B por GiB)',
          'Porque Windows reserva 69 GB para la GPU',
          'Porque 1 Byte equivale a 10 bits en SSDs',
        ],
        correctIndex: 1,
        explanation:
          '1 000 000 000 000 Bytes divididos entre 1 073 741 824 Bytes/GiB resultan exactamente en ~931,32 GiB.',
      },
      {
        id: 'q3-b3',
        prompt: '¿Cuál es el valor decimal del byte sin signo 00001101 y a cuántos MB/s teóricos equivale una red de 80 Mbps?',
        options: ['11 y 80 MB/s', '13 y 10 MB/s', '15 y 20 MB/s', '13 y 640 MB/s'],
        correctIndex: 1,
        explanation: '8 + 4 + 1 = 13 en base 10; y 80 Mbps ÷ 8 bits/Byte = 10 MB/s.',
      },
    ],
  },
  {
    id: 'logic-gates',
    order: 4,
    percentStart: 30,
    percentEnd: 40,
    accentColor: '#b94818',
    humanTitle: 'Álgebra de Boole, CMOS y Circuitos Lógicos',
    shortTitle: 'Transistores, Compuertas y Sumadores',
    title: 'Etapa 04 · Álgebra de Boole, CMOS y Circuitos Lógicos',
    subtitle: 'Conmutación MOSFET, completitud funcional, lógica combinacional y memoria secuencial.',
    summary:
      'Aquí ocurre el salto de la física a la computación: interruptores de silicio sin partes móviles implementan proposiciones booleanas capaces de sumar, comparar y recordar estado.',
    concepts: [
      {
        title: 'Transistores CMOS y Escala de Fabricación',
        beginner:
          'Un transistor es un interruptor controlado por voltaje, sin piezas mecánicas. Agrupando miles de millones sobre una oblea de silicio se construyen circuitos que conmutan miles de millones de veces por segundo.',
        technical:
          'La tecnología CMOS empareja transistores complementarios (PMOS hacia VDD y NMOS hacia GND). En estado estacionario uno conduce y el otro corta, reduciendo casi a cero la corriente continua; la mayor parte de la energía se consume solo en el instante de transición 0 ↔ 1 al cargar y descargar capacitancias parásitas.',
        professional:
          'Los nombres comerciales de nodos («3 nm», «2 nm») ya no miden la longitud física literal de la compuerta sino generaciones de densidad y arquitectura (FinFET → GAAFET/Nanosheet). A estas escalas el efecto túnel cuántico provoca corriente de fuga estática incluso con el transistor apagado, convirtiendo la gestión de fugas en un reto central del diseño de silicio.',
        keyPoints: [
          'CMOS: consumo estático mínimo; el consumo principal ocurre al conmutar estado.',
          'GAAFET (Gate-All-Around): rodea el canal por sus 4 caras para controlar mejor las fugas.',
          'Cada procesador moderno integra decenas de miles de millones de transistores.',
        ],
        pitfall:
          'Interpretar «4 nm» como la medida exacta de cada transistor: es una designación de nodo de proceso, no la dimensión geométrica real de la compuerta.',
      },
      {
        title: 'Álgebra de Boole y Completitud Funcional (NAND / NOR)',
        beginner:
          'Las compuertas lógicas aplican reglas fijas sobre bits de entrada: AND entrega 1 solo si ambas entradas son 1; OR si al menos una es 1; XOR solo si son distintas; NOT invierte el valor.',
        technical:
          'Mediante las leyes de De Morgan y simplificación booleana (mapas de Karnaugh o síntesis lógica automatizada), cualquier función matemática sobre bits puede expresarse como una red de compuertas elementales con profundidad lógica mínima.',
        professional:
          'En teoría de la computación, NAND y NOR son funcionalmente completas (compuertas universales): combinando únicamente compuertas NAND puedes construir NOT, AND, OR, XOR y, por inducción, una CPU completa. En silicio CMOS, una NAND requiere solo 4 transistores (frente a 6 de una AND), por lo que la síntesis física real prioriza NAND/NOR.',
        keyPoints: [
          'AND = conjunción; OR = disyunción; XOR = suma módulo 2; NOT = negación.',
          'NAND es universal: toda lógica digital puede reducirse exclusivamente a compuertas NAND.',
          'Reducir la profundidad de compuertas acorta el retardo de propagación y permite mayores GHz.',
        ],
      },
      {
        title: 'De Combinacional (Sumadores) a Secuencial (Flip-Flops)',
        beginner:
          'Un circuito combinacional entrega una salida inmediata según sus entradas actuales: con una puerta XOR (dígito suma) y una AND (acarreo) construyes un Medio Sumador capaz de sumar dos bits.',
        technical:
          'Encadenando Sumadores Completos (Full Adders) se forma un sumador de 64 bits. Sin embargo, si el acarreo viaja en cascada bit por bit (Ripple-Carry), el retardo crece linealmente con el ancho de palabra. Los CPUs reales usan sumadores con anticipación de acarreo (Carry-Lookahead / árboles prefijo Kogge-Stone) para calcular en tiempo logarítmico O(log n).',
        professional:
          'La lógica combinacional pura carece de memoria. Al introducir realimentación controlada por reloj nacen los biestables (Flip-Flops D), que retienen 1 bit entre flancos de reloj. Combinar lógica combinacional + registros secuenciales crea Máquinas de Estados Finitos (FSM), base formal de todo procesador sincronizado.',
        keyPoints: [
          'Medio Sumador: Suma = A XOR B · Acarreo = A AND B.',
          'Carry-Lookahead reduce la latencia de suma de O(n) a O(log n).',
          'Sin lógica secuencial (Flip-Flops) no existen registros, contadores ni programas paso a paso.',
        ],
      },
    ],
    quiz: [
      {
        id: 'q4-l1',
        prompt: '¿Qué propiedad convierte a la compuerta NAND en una «compuerta universal»?',
        options: [
          'Es la única compuerta que no utiliza electricidad',
          'Permite construir cualquier otra función booleana (NOT, AND, OR, XOR) combinando únicamente compuertas NAND',
          'Solo funciona con números decimales',
          'Reemplaza la memoria NVMe',
        ],
        correctIndex: 1,
        explanation:
          'Por completitud funcional, una red compuesta solo de NAND puede implementar cualquier circuito combinacional o procesador.',
      },
      {
        id: 'q4-l2',
        prompt: 'En un Medio Sumador binario con entradas A = 1 y B = 1, ¿qué entregan XOR (Suma) y AND (Acarreo)?',
        options: ['Suma = 1, Acarreo = 0', 'Suma = 0, Acarreo = 1', 'Suma = 1, Acarreo = 1', 'Suma = 0, Acarreo = 0'],
        correctIndex: 1,
        explanation: '1 + 1 en binario es 10₂: el bit de resultado (XOR) es 0 y el acarreo hacia la siguiente columna (AND) es 1.',
      },
      {
        id: 'q4-l3',
        prompt: '¿Qué elemento introduce la capacidad de almacenar estado entre ciclos de reloj en un circuito digital?',
        options: [
          'Una puerta XOR aislada',
          'Elementos secuenciales con realimentación como biestables (Flip-Flops)',
          'Un disipador de cobre',
          'El cable ATX de 24 pines',
        ],
        correctIndex: 1,
        explanation:
          'Los Flip-Flops capturan y sostienen bits sincronizados con el flanco de reloj, haciendo posibles registros y máquinas de estados.',
      },
    ],
  },
  {
    id: 'cpu-cycle',
    order: 5,
    percentStart: 40,
    percentEnd: 50,
    accentColor: '#b94818',
    humanTitle: 'Microarquitectura del CPU y Ciclo de Instrucción',
    shortTitle: 'ISA, Pipeline, IPC y Paralelismo',
    title: 'Etapa 05 · Microarquitectura del CPU y Ciclo de Instrucción',
    subtitle: 'Registros, Unidad de Control, ALU, ejecución segmentada (Pipeline), predicción de saltos y Ley de Amdahl.',
    summary:
      'Más allá de los GHz: cómo un procesador traduce código máquina en microoperaciones paralelas, por qué el IPC pesa tanto como la frecuencia y dónde terminan las ganancias de añadir núcleos.',
    concepts: [
      {
        title: 'ISA vs Microarquitectura y Bloques Internos',
        beginner:
          'Dentro del procesador trabajan tres bloques principales: la Unidad de Control (interpreta cada instrucción), la ALU (realiza aritmética y lógica) y el Banco de Registros (celdas de memoria interna instantánea como PC e IR).',
        technical:
          'La ISA (Instruction Set Architecture, como x86-64 o ARM64) define el contrato visible para el software: qué instrucciones y registros existen. La microarquitectura (ej. Zen 5 o Lion Cove) define cómo se implementa ese contrato físicamente en silicio. Dos chips con la misma ISA pueden rendir de forma muy distinta al mismo reloj.',
        professional:
          'Los procesadores x86 modernos son internamente híbridos RISC: sus decodificadores traducen instrucciones complejas de longitud variable a microoperaciones fijas (µops) que se almacenan en una µop-cache y se despachan a múltiples puertos de ejecución (ALUs enteras, unidades vectoriales SIMD y unidades load/store) en el mismo ciclo.',
        keyPoints: [
          'PC (Program Counter): dirección de la próxima instrucción a leer.',
          'ISA = contrato de software; microarquitectura = implementación física en silicio.',
          'Rendimiento real = Frecuencia (Hz) × IPC (Instrucciones por Ciclo).',
        ],
        pitfall:
          'Comparar procesadores de generaciones distintas mirando únicamente los GHz: un núcleo moderno a 4,2 GHz puede duplicar el trabajo por segundo de uno antiguo a 5,0 GHz gracias a su mayor IPC.',
      },
      {
        title: 'Ciclo Fetch–Decode–Execute, Pipeline y Riesgos',
        beginner:
          'Cada instrucción recorre cuatro etapas lógicas: Fetch (leer desde memoria), Decode (decodificar operación y operandos), Execute (operar en la ALU) y Writeback (guardar el resultado en un registro o memoria).',
        technical:
          'Ejecutar una instrucción completa antes de empezar la siguiente desperdiciaría gran parte del silicio. El Pipeline divide el trabajo en 14 a 20 etapas encadenadas para solapar múltiples instrucciones simultáneamente, logrando completar una o más instrucciones por ciclo una vez lleno el conducto.',
        professional:
          'El pipelining enfrenta tres riesgos (hazards): estructurales (recurso ocupado), de datos (una instrucción necesita un resultado aún en cálculo, mitigado con forwarding y renombrado de registros) y de control (saltos condicionales if/else). Para no vaciar el pipeline, los CPUs ejecutan especulativamente usando predictores de saltos con >95 % de acierto y ejecución fuera de orden (Out-of-Order).',
        keyPoints: [
          'Pipeline aumenta el rendimiento global (throughput), no la latencia de una instrucción aislada.',
          'Un fallo en predicción de salto obliga a descartar instrucciones especulativas (pipeline flush).',
          'Out-of-Order Execution reordena instrucciones independientes mientras espera datos de memoria.',
        ],
      },
      {
        title: 'Núcleos, SMT (Hilos) y Ley de Amdahl',
        beginner:
          'Cada núcleo físico es un procesador completo capaz de ejecutar su propio flujo de instrucciones. El multihilo simultáneo (SMT / Hyper-Threading) permite que un núcleo presente dos hilos lógicos aprovechando sus recursos ociosos.',
        technical:
          'Cuando un hilo se detiene esperando un dato de RAM (cache miss), el núcleo puede despachar µops del segundo hilo sobre las unidades de ejecución libres. Por eso SMT aporta entre 15 % y 35 % de rendimiento extra en cargas paralelas, nunca el 100 % de un núcleo físico adicional.',
        professional:
          'La Ley de Amdahl establece el techo matemático del paralelismo: si una fracción S de un algoritmo es estrictamente secuencial, ni siquiera con infinitos núcleos la aceleración superará 1 / S. Si el 20 % de un programa es secuencial, el máximo speedup teórico absoluto es 5×, sin importar si tienes 16 o 128 núcleos.',
        keyPoints: [
          'Núcleos físicos duplican hardware de ejecución; hilos SMT comparten recursos de un mismo núcleo.',
          'Ley de Amdahl: el tramo secuencial de un programa limita cuánto aprovecha más núcleos.',
          'Cargas interactivas dependen de latencia mononúcleo; renderizado y compilación escalan con núcleos.',
        ],
      },
    ],
    quiz: [
      {
        id: 'q5-c1',
        prompt: '¿Por qué dos procesadores a la misma frecuencia (4,5 GHz) pueden tener rendimientos muy distintos?',
        options: [
          'Por el color del disipador',
          'Porque su microarquitectura logra distinto IPC (Instrucciones por Ciclo) y eficiencia de pipeline/caché',
          'Porque uno usa corriente alterna directa',
          'Porque los GHz miden la capacidad del SSD',
        ],
        correctIndex: 1,
        explanation:
          'El trabajo efectivo por segundo depende del producto Frecuencia × IPC, no solo de los ciclos de reloj.',
      },
      {
        id: 'q5-c2',
        prompt: '¿Qué ocurre en un CPU segmentado (pipelined) cuando el predictor de saltos falla en una bifurcación?',
        options: [
          'El SSD se formatea',
          'Se descartan las instrucciones especulativas cargadas y se rellena el pipeline desde la rama correcta (flush)',
          'La frecuencia sube al doble',
          'Se desactiva la ALU permanentemente',
        ],
        correctIndex: 1,
        explanation:
          'Un misprediction cuesta entre 12 y 20 ciclos de penalización al vaciar las etapas en vuelo.',
      },
      {
        id: 'q5-c3',
        prompt: 'Según la Ley de Amdahl, si el 25 % de un programa es estrictamente secuencial, ¿cuál es la aceleración máxima teórica incluso con infinitos núcleos?',
        options: ['16×', '8×', '4× (1 ÷ 0,25)', 'Infinita'],
        correctIndex: 2,
        explanation:
          'El tiempo de la porción secuencial (25 %) nunca desaparece, fijando un límite duro de 1 / 0,25 = 4×.',
      },
    ],
  },
  {
    id: 'cooling-thermal',
    order: 6,
    percentStart: 50,
    percentEnd: 60,
    accentColor: '#b94818',
    humanTitle: 'Termodinámica del Silicio y Disipación Térmica',
    shortTitle: 'Muro de Potencia, Resistencia Térmica y Flujo',
    title: 'Etapa 06 · Termodinámica del Silicio y Disipación Térmica',
    subtitle: 'Ecuación de potencia dinámica, cadena de resistencia térmica (°C/W), cambio de fase y control PID.',
    summary:
      'Toda la energía eléctrica que entra a un chip se disipa finalmente como calor. El techo de frecuencia de los procesadores modernos no es lógico, sino termodinámico.',
    concepts: [
      {
        title: 'El Muro de Potencia (P = α · C · V² · f) y Thermal Throttling',
        beginner:
          'Al conmutar miles de millones de transistores en un área de pocos centímetros cuadrados, el silicio genera calor intenso. Si el procesador alcanza su límite térmico (TjMax, ~95–100 °C), reduce automáticamente voltaje y frecuencia para evitar daño físico.',
        technical:
          'La potencia dinámica disipada responde a P = α · C · V² · f (actividad, capacitancia, voltaje al cuadrado y frecuencia). El término cuadrático V² explica por qué subir ligeramente la frecuencia exige elevar voltaje y dispara el calor de forma no lineal, rompiendo el antiguo escalado de Dennard.',
        professional:
          'El firmware del procesador ejecuta un lazo cerrado de control (algoritmos de boost térmico) muestreando decenas de sensores internos cada milisegundo. En CPUs recientes el comportamiento es oportunista: escalan reloj mientras exista margen de corriente (EDC/TDC), potencia (PPT) y temperatura (TjMax). Por eso una mejor refrigeración aumenta el rendimiento sostenido incluso sin tocar ajustes manuales.',
        keyPoints: [
          'El calor crece linealmente con frecuencia (f), pero cuadráticamente con voltaje (V²).',
          'TDP es una referencia de diseño térmico, no siempre el consumo pico real (PPT/PL2).',
          'Thermal Throttling es autoprotección activa, no un defecto del chip.',
        ],
        pitfall:
          'Asumir que «80 °C bajo carga plena» daña un procesador moderno: los chips actuales están diseñados para operar de forma segura hasta su TjMax (~95 °C); el problema real es estrangular frecuencias por mala disipación.',
      },
      {
        title: 'Cadena de Resistencia Térmica, Pasta Térmica y Cambio de Fase',
        beginner:
          'El calor recorre varias capas desde el silicio hasta el aire: núcleo → cápsula metálica (IHS) → pasta térmica → base del disipador → aletas → aire. Cualquier hueco microscópico de aire bloquea esa transferencia.',
        technical:
          'El aire estancado tiene conductividad térmica pésima (~0,026 W/m·K) frente a la pasta térmica (~5–12 W/m·K) o el cobre (~398 W/m·K). La pasta solo debe llenar irregularidades microscópicas; una capa excesivamente gruesa aumenta la resistencia térmica en vez de reducirla.',
        professional:
          'Los heatpipes de cobre no conducen calor solo por metal sólido: contienen un fluido de trabajo a baja presión en una mecha porosa. El calor del CPU evapora el fluido (absorbiendo calor latente), el vapor viaja rápido al extremo frío de las aletas, se condensa liberando energía y retorna por capilaridad. Un radiador AIO sustituye ese transporte por bombeo líquido hacia una mayor superficie de intercambio.',
        keyPoints: [
          'Cada unión añade resistencia térmica en °C/W; menos uniones y mejor presión de montaje bajan la ΔT.',
          'Heatpipes usan evaporación-condensación con conductividad efectiva superior al cobre sólido.',
          'Dejar la lámina plástica protectora en la base dispara la temperatura a >95 °C en segundos.',
        ],
      },
      {
        title: 'Dinámica de Flujo de Aire, Presión Estática y Convección',
        beginner:
          'Un disipador excelente falla si el gabinete atrapa aire caliente reciclado. El patrón estándar introduce aire fresco por el frente/base y extrae aire caliente por la parte trasera y superior.',
        technical:
          'El rendimiento de un ventilador se caracteriza por dos métricas en tensión: caudal volumétrico libre (m³/h o CFM) y presión estática (mmH₂O). Ventiladores de alto caudal sirven para espacios abiertos de gabinete; ventiladores de alta presión estática son indispensables para atravesar radiadores densos, torres de aletas juntas y filtros antipolvo.',
        professional:
          'Mantener ligera presión positiva (mayor caudal filtrado de entrada que de extracción) obliga al aire excedente a salir por rendijas sin filtro, reduciendo drásticamente la acumulación de polvo sobre disipadores y PCB. El polvo actúa como manta aislante que degrada progresivamente la eficiencia de las aletas.',
        keyPoints: [
          'Frente y base = entrada filtrada · Trasera y techo = extracción caliente.',
          'Radiadores y disipadores densos requieren alta presión estática (mmH₂O).',
          'Mantenimiento periódico de filtros preserva la curva térmica original del sistema.',
        ],
      },
    ],
    quiz: [
      {
        id: 'q6-t1',
        prompt: 'Según la ecuación de potencia dinámica P = α · C · V² · f, ¿qué parámetro tiene mayor impacto sobre el calor al aumentarlo?',
        options: ['El voltaje (V), por su relación cuadrática', 'El tamaño del gabinete', 'El número de puertos USB', 'La capacidad del SSD'],
        correctIndex: 0,
        explanation:
          'Al depender de V², incluso incrementos moderados de voltaje multiplican significativamente la potencia disipada.',
      },
      {
        id: 'q6-t2',
        prompt: '¿Qué fenómeno físico permite que un heatpipe transporte calor mucho más rápido que una barra sólida de cobre?',
        options: [
          'Circulación de corriente de 12 V por su interior',
          'Ciclo cerrado de evaporación y condensación (calor latente de cambio de fase) con retorno capilar',
          'Aislamiento por aire estancado',
          'Rotación magnética del líquido',
        ],
        correctIndex: 1,
        explanation:
          'El cambio de fase absorbe gran cantidad de energía térmica en el evaporador y la libera eficientemente en las aletas.',
      },
      {
        id: 'q6-t3',
        prompt: '¿Qué parámetro de un ventilador es más relevante al montarlo sobre un radiador denso o disipador de aletas juntas?',
        options: [
          'Presión estática (mmH₂O) para vencer la restricción del flujo',
          'Iluminación LED',
          'Voltaje de 3,3 V',
          'Caudal sin resistencia únicamente',
        ],
        correctIndex: 0,
        explanation:
          'Sin presión estática suficiente, el aire rebota en la restricción del radiador en lugar de atravesar las aletas.',
      },
    ],
  },
  {
    id: 'memory-ram',
    order: 7,
    percentStart: 60,
    percentEnd: 70,
    accentColor: '#1f693f',
    humanTitle: 'Jerarquía de Memoria, Caché y Localidad',
    shortTitle: 'Memory Wall, SRAM vs DRAM y Dual Channel',
    title: 'Etapa 07 · Jerarquía de Memoria, Caché y Localidad',
    subtitle: 'Localidad temporal y espacial, líneas de caché de 64 B, física SRAM/DRAM y canales de memoria.',
    summary:
      'Un procesador moderno puede esperar más de 200 ciclos si un dato viene de la RAM. La jerarquía de memoria resuelve el abismo físico entre velocidad y capacidad explotando patrones estadísticos del software.',
    concepts: [
      {
        title: 'El Muro de la Memoria y la Localidad de Referencia',
        beginner:
          'No existe una memoria que sea simultáneamente diminuta, instantánea, enorme y barata. Por eso el sistema apila niveles: Registros (~0,3 ns) → Caché L1/L2/L3 (~1–15 ns) → RAM (~65 ns) → SSD (~50 000 ns).',
        technical:
          'Esta pirámide funciona gracias al Principio de Localidad de los programas reales: localidad temporal (un dato accedido hoy volverá a usarse pronto, como variables de un bucle) y localidad espacial (si lees la dirección X, probablemente leerás X+1 enseguida, como elementos de un arreglo).',
        professional:
          'La CPU nunca trae bytes aislados desde RAM: transfiere bloques contiguos llamados líneas de caché (típicamente 64 Bytes). Un algoritmo que recorre datos contiguos en memoria (array secuencial) logra tasas de acierto >98 % aprovechando el prefetcher de hardware; recorrer listas enlazadas dispersas provoca fallos continuos (cache misses) que dejan al CPU inactivo esperando la RAM.',
        keyPoints: [
          'Brecha de latencia: acceder a RAM cuesta ~150–250 ciclos de CPU; L1 cuesta ~4 ciclos.',
          'Línea de caché = 64 Bytes: la organización de datos en memoria define el rendimiento real.',
          'Cache Hit entrega en nanosegundos; Cache Miss detiene la ejecución dependiente.',
        ],
        pitfall:
          'Pensar que el rendimiento de un algoritmo depende solo de su complejidad asintótica O(n): en hardware real, el patrón de acceso a caché puede hacer que un algoritmo sea 10× más rápido que otro con la misma complejidad teórica.',
      },
      {
        title: 'Física SRAM (Caché) vs DRAM (RAM) y Coherencia Multinúcleo',
        beginner:
          'La caché integrada en el procesador es rapidísima pero pequeña (decenas de MB); la RAM instalada en la placa madre ofrece decenas de GB a menor costo, pero con mayor latencia.',
        technical:
          'La caché usa SRAM (6 transistores por bit formando un biestable): mantiene el dato sin refresco y conmuta a velocidad del silicio lógico, pero ocupa enorme área de oblea. La RAM usa DRAM (1 transistor + 1 capacitor diminuto por bit): es altísimamente densa y económica, pero el capacitor pierde carga y requiere ciclos constantes de refresco eléctrico (~cada 64 ms).',
        professional:
          'Cuando varios núcleos tienen copias locales de una misma dirección en sus cachés L1/L2 privadas, el hardware debe garantizar que todos vean una vista consistente de la memoria mediante protocolos de coherencia de caché (como MESI / MOESI). Si dos hilos en núcleos distintos escriben variables independientes ubicadas en la misma línea de 64 B ocurre False Sharing, degradando el rendimiento por invalidaciones constantes.',
        keyPoints: [
          'SRAM = 6T por bit (rápida, costosa, sin refresco) · DRAM = 1T1C (densa, requiere refresh).',
          'Protocolos MESI mantienen coherencia automática entre las cachés de todos los núcleos.',
          'False Sharing: contención oculta cuando dos hilos modifican datos vecinos dentro de 64 B.',
        ],
      },
      {
        title: 'Controlador de Memoria, Dual Channel y Latencia Real (ns)',
        beginner:
          'Instalar la RAM en pares (ranuras A2 y B2) habilita Dual Channel, duplicando el ancho de banda hacia el CPU. En la BIOS, activar XMP o EXPO aplica la velocidad real certificada por el fabricante.',
        technical:
          'Cada canal DDR4 ofrece un bus de 64 bits; con dos canales (Dual Channel) el controlador integrado (IMC) del CPU opera a 128 bits efectivos en paralelo. DDR5 divide cada módulo físico en dos subcanales independientes de 32 bits (+8 bits ECC interno en chip) para mejorar concurrencia de accesos.',
        professional:
          'La frecuencia comercial (ej. DDR5-6000 MT/s) indica transferencias por segundo, no latencia absoluta. La latencia real de primer palabra en nanosegundos se calcula como: Latencia (ns) = (CL × 2000) / MT/s. Así, DDR4-3200 CL16 (10,0 ns) y DDR5-6000 CL30 (10,0 ns) tienen la misma latencia inicial, pero DDR5 entrega casi el doble de ancho de banda sostenido.',
        keyPoints: [
          'Ranuras A2 y B2 aseguran integridad de señal (topología daisy-chain) y Dual Channel activo.',
          'Latencia real (ns) = (CAS Latency × 2000) ÷ Velocidad en MT/s.',
          'Sin XMP/EXPO, el sistema arranca en perfil base JEDEC más lento por seguridad.',
        ],
      },
    ],
    quiz: [
      {
        id: 'q7-m1',
        prompt: '¿Por qué la RAM principal se fabrica con DRAM (1T1C) y la caché del CPU con SRAM (6T)?',
        options: [
          'Porque la DRAM es no volátil y guarda archivos sin electricidad',
          'Porque SRAM maximiza velocidad a costa de área/precio, mientras DRAM maximiza densidad por bit aunque exige refresco y mayor latencia',
          'Porque SRAM solo funciona fuera del procesador',
          'Porque DRAM no necesita controlador de memoria',
        ],
        correctIndex: 1,
        explanation:
          'El compromiso físico entre transistores por bit (6T vs 1T1C) explica la existencia misma de la jerarquía caché + RAM.',
      },
      {
        id: 'q7-m2',
        prompt: '¿Qué propiedad de los programas aprovecha el CPU al traer bloques contiguos de 64 Bytes (líneas de caché)?',
        options: [
          'Localidad espacial: los datos cercanos a una dirección recién leída suelen solicitarse enseguida',
          'Compresión de video',
          'Efecto túnel cuántico',
          'Overclocking térmico',
        ],
        correctIndex: 0,
        explanation:
          'La localidad espacial convierte recorridos secuenciales en memoria en una cadena casi continua de Cache Hits.',
      },
      {
        id: 'q7-m3',
        prompt: 'Calcula la latencia real inicial de una memoria DDR5-6000 CL30 usando (CL × 2000) ÷ MT/s:',
        options: ['30 ns', '10 ns', '60 ns', '3 ns'],
        correctIndex: 1,
        explanation: '(30 × 2000) ÷ 6000 = 10,0 ns de latencia de columna.',
      },
    ],
  },
  {
    id: 'storage-nvme',
    order: 8,
    percentStart: 70,
    percentEnd: 80,
    accentColor: '#1f693f',
    humanTitle: 'Persistencia Flash NAND, NVMe y Arranque',
    shortTitle: 'Física NAND, FTL, Colas NVMe y Boot',
    title: 'Etapa 08 · Persistencia Flash NAND, NVMe y Arranque',
    subtitle: 'Celdas de carga atrapada, capa de traducción Flash (FTL), paralelismo NVMe y cadena UEFI–GPT.',
    summary:
      'Un SSD moderno no es un simple chip de memoria: es una computadora embebida con su propio procesador multinúcleo, caché DRAM y algoritmos que ocultan las limitaciones físicas de la memoria Flash.',
    concepts: [
      {
        title: 'Física de Celdas Flash NAND (SLC, TLC, QLC) y Persistencia',
        beginner:
          'A diferencia de la RAM, un SSD conserva tus datos sin electricidad atrapando electrones dentro de celdas microscópicas aisladas. Al no tener discos giratorios ni cabezales mecánicos, accede a cualquier archivo en microsegundos.',
        technical:
          'En memorias NAND 3D (Charge-Trap), un voltaje elevado inyecta electrones a través de una capa aislante mediante efecto túnel cuántico (Fowler–Nordheim). Según cuántos niveles de voltaje distingue cada celda se clasifica en SLC (1 bit, 2 estados), MLC (2 bits), TLC (3 bits, 8 niveles) o QLC (4 bits, 16 niveles).',
        professional:
          'Más bits por celda abaratan el costo por GB pero reducen el margen entre niveles de voltaje, disminuyendo la velocidad de escritura sostenida y la resistencia a ciclos de borrado (medida en TBW). Por eso los SSDs TLC/QLC operan una parte libre como caché SLC dinámica; cuando el disco supera ~85 % de ocupación esa caché se encoge y el rendimiento sostenido cae drásticamente.',
        keyPoints: [
          'No volatilidad: carga atrapada en celdas aisladas sin alimentación continua.',
          'TLC ofrece el mejor equilibrio actual entre costo, rendimiento y durabilidad (TBW).',
          'Mantener ~15 % libre preserva la caché SLC dinámica y reduce desgaste.',
        ],
        pitfall:
          'Llenar un SSD al 98 % y asumir que está defectuoso cuando se vuelve lento: sin espacio libre se agota la caché SLC y sube la amplificación de escritura.',
      },
      {
        title: 'Limitación de Borrado, FTL, TRIM y Amplificación de Escritura',
        beginner:
          'La memoria Flash no puede sobrescribir un byte suelto como la RAM: para reutilizar espacio debe borrar primero bloques grandes completos. El controlador interno del SSD gestiona esto de forma invisible.',
        technical:
          'La unidad mínima de lectura/escritura es la página (~4–16 KB), pero la unidad mínima de borrado es el bloque (~varios MB). El controlador ejecuta una Capa de Traducción Flash (FTL) que mapea direcciones lógicas del sistema operativo hacia páginas físicas libres y redistribuye escrituras equitativamente (Wear Leveling).',
        professional:
          'Cuando el sistema operativo elimina un archivo, sin el comando TRIM el SSD no sabe que esas páginas son inválidas y las sigue copiando durante la recolección de basura (Garbage Collection). Este trabajo extra multiplica las escrituras físicas respecto a las lógicas —fenómeno llamado Write Amplification (WAF)— que acorta directamente la vida útil de las celdas.',
        keyPoints: [
          'En NAND se escribe por páginas (KB), pero solo se borra por bloques (MB).',
          'FTL + Wear Leveling evitan que una misma zona se desgaste prematuramente.',
          'TRIM informa al SSD qué bloques quedaron libres para optimizar Garbage Collection.',
        ],
      },
      {
        title: 'Protocolo NVMe sobre PCIe vs AHCI y Secuencia UEFI → SO',
        beginner:
          'Los discos HDD (~150 MB/s) y SSD SATA (~550 MB/s) comparten el antiguo protocolo AHCI diseñado para platos mecánicos. Los SSD M.2 NVMe conectan directo al bus PCIe alcanzando 3 500 a 14 000 MB/s.',
        technical:
          'El verdadero salto de NVMe no es solo la velocidad secuencial sino la concurrencia: AHCI maneja 1 sola cola de hasta 32 comandos, mientras NVMe soporta hasta 65 535 colas en paralelo con 65 535 comandos cada una, alineándose directamente con CPUs multinúcleo.',
        professional:
          'Al completar el POST, el firmware UEFI lee la tabla de particiones GPT, localiza la partición EFI System (FAT32) y ejecuta el cargador de arranque (Bootloader). El cargador inicializa el kernel en memoria protegida, activa la unidad de gestión de memoria (MMU) con paginación virtual y monta el sistema de archivos raíz.',
        keyPoints: [
          'M.2 es solo el factor de forma físico (22×80 mm); el protocolo rápido es NVMe sobre PCIe.',
          'NVMe elimina el cuello de botella de colas (64k colas vs 1 cola AHCI), reduciendo latencia aleatoria.',
          'Cadena de arranque: UEFI → Tabla GPT → Partición ESP → Bootloader → Kernel en RAM.',
        ],
      },
    ],
    quiz: [
      {
        id: 'q8-s1',
        prompt: 'Además del mayor ancho de banda PCIe, ¿qué ventaja arquitectónica ofrece NVMe frente al antiguo protocolo AHCI (SATA)?',
        options: [
          'Gira a 15 000 RPM',
          'Soporta decenas de miles de colas de comandos paralelas frente a 1 sola cola de 32 comandos en AHCI',
          'Elimina la necesidad de memoria RAM',
          'No utiliza celdas NAND',
        ],
        correctIndex: 1,
        explanation:
          'El paralelismo masivo de colas NVMe permite que múltiples núcleos del CPU envíen operaciones I/O sin esperarse mutuamente.',
      },
      {
        id: 'q8-s2',
        prompt: '¿Qué problema físico resuelve la Capa de Traducción Flash (FTL) junto con el comando TRIM en un SSD?',
        options: [
          'Que la memoria Flash solo borra por bloques grandes, evitando amplificación de escritura y desgaste desigual',
          'Que el monitor muestre 60 Hz',
          'Que los ventiladores giren en sentido horario',
          'Que la fuente convierta AC a DC',
        ],
        correctIndex: 0,
        explanation:
          'FTL distribuye escrituras (Wear Leveling) y TRIM permite liberar bloques sin copiar datos obsoletos durante Garbage Collection.',
      },
      {
        id: 'q8-s3',
        prompt: '¿Cuál es el compromiso principal al pasar de celdas NAND TLC (3 bits/celda) a QLC (4 bits/celda)?',
        options: [
          'Mayor densidad y menor costo por GB, pero menos margen eléctrico, menor escritura sostenida y menos ciclos TBW',
          'Se vuelve memoria volátil',
          'Requiere conector SATA obligatoriamente',
          'Duplica la velocidad de caché L1',
        ],
        correctIndex: 0,
        explanation:
          'Distinguir 16 niveles de voltaje en lugar de 8 exige mayor precisión de programación y tolera menos desgaste del óxido.',
      },
    ],
  },
  {
    id: 'buses-gpu',
    order: 9,
    percentStart: 80,
    percentEnd: 90,
    accentColor: '#1f693f',
    humanTitle: 'Interconexiones (Buses/PCIe) y Cómputo Paralelo GPU',
    shortTitle: 'Buses, Señalización PCIe y Arquitectura SIMT',
    title: 'Etapa 09 · Interconexiones (Buses/PCIe) y Cómputo Paralelo GPU',
    subtitle: 'Buses lógicos, enlaces seriales diferenciales PCIe y diseño throughput-oriented de las GPUs.',
    summary:
      'El cómputo moderno no depende solo de un núcleo veloz, sino de mover gigabytes por segundo sin distorsión de señal y ejecutar millones de operaciones homogéneas en paralelo.',
    concepts: [
      {
        title: 'Buses Lógicos vs Enlaces Seriales Diferenciales (PCIe)',
        beginner:
          'Para transferir un dato entre CPU y memoria intervienen tres funciones: dirección (dónde está), control (leer o escribir) y datos (el contenido real). Para periféricos de alta velocidad se usan carriles dedicados PCIe.',
        technical:
          'Los antiguos buses paralelos compartidos (como PCI clásico) sufrían desfase de llegada entre cables a altas frecuencias (clock skew) y contención entre dispositivos. PCI Express (PCIe) reemplazó ese modelo por enlaces seriales punto a punto con pares diferenciales (TX+/TX−, RX+/RX−) y reloj embebido en la señal.',
        professional:
          'Cada carril (lane) PCIe opera dúplex completo y escala agregando carriles (x1, x4, x8, x16). PCIe 3.0 entrega ~1 GB/s por carril, PCIe 4.0 ~2 GB/s y PCIe 5.0 ~4 GB/s (64 GB/s unidireccionales en x16 usando codificación 128b/130b; PCIe 6.0 adopta modulación PAM4 + FEC para superar límites físicos del cobre en PCB).',
        keyPoints: [
          'Bus de Direcciones (unidireccional), Control (señalización) y Datos (bidireccional).',
          'Señalización diferencial cancela interferencia electromagnética y permite frecuencias de GHz.',
          'PCIe 4.0 x16 ≈ 32 GB/s por sentido; PCIe 5.0 x16 ≈ 64 GB/s por sentido.',
        ],
        pitfall:
          'Creer que un enlace paralelo con más cables siempre es más rápido que uno serial: a altas frecuencias el desfase temporal (skew) hace inviable el paralelismo crudo en largas trazas de PCB.',
      },
      {
        title: 'Arquitectura CPU (Baja Latencia) vs GPU (Alto Throughput)',
        beginner:
          'Una CPU concentra su área de silicio en pocos núcleos muy complejos diseñados para terminar una tarea secuencial lo antes posible. Una GPU dedica su silicio a miles de unidades aritméticas simples trabajando simultáneamente.',
        technical:
          'La CPU invierte gran parte de sus transistores en cachés gigantes, predictores de salto y lógica Out-of-Order para ocultar latencia de un solo hilo. La GPU minimiza esa lógica de control por núcleo y replica miles de ALUs agrupadas en bloques (SM / Compute Units) bajo el modelo SIMT (Single Instruction, Multiple Threads).',
        professional:
          'Las GPUs ocultan la latencia de memoria de manera opuesta a la CPU: mantienen decenas de miles de hilos residentes en enormes archivos de registros y conmutan instantáneamente (en cero ciclos) de un grupo de hilos (warp/wavefront de 32 o 64 hilos) a otro mientras el primero espera VRAM. Su debilidad estructural es la divergencia de ramas: si hilos de un mismo warp toman caminos distintos en un if/else, se serializan perdiendo eficiencia.',
        keyPoints: [
          'CPU optimiza latencia de instrucciones dependientes y decisiones complejas.',
          'GPU optimiza throughput masivo sobre matrices, vectores, píxeles y redes neuronales.',
          'Divergencia de ramas (warp divergence) penaliza el paralelismo SIMT.',
        ],
      },
      {
        title: 'Subsistema VRAM, Ancho de Banda y Criterio de Selección',
        beginner:
          'La GPU incluye su propia memoria dedicada (VRAM) soldada junto al chip gráfico para no competir con la CPU por la RAM principal ni atravesar el cuello de botella del bus PCIe.',
        technical:
          'Mientras la RAM DDR5 de escritorio entrega ~70–95 GB/s en Dual Channel, la VRAM GDDR6/GDDR6X/GDDR7 con buses de 128 a 384 bits alcanza entre 288 GB/s y >1 000 GB/s. Cuando un modelo 3D o red neuronal excede la capacidad de VRAM, el sistema desborda hacia RAM a través de PCIe y el rendimiento colapsa.',
        professional:
          'Evaluar una GPU exige analizar tres ejes juntos: potencia de cómputo (TFLOPS FP32/FP16 + núcleos matriciales Tensor/Matrix), ancho de banda efectivo de VRAM (GB/s + caché L2 ampliada) y capacidad total de VRAM (8 GB límite básico 1080p; 12–16 GB estándar técnico 1440p/4K; >=24 GB para cargas locales de IA y render pesado).',
        keyPoints: [
          'Ancho de banda VRAM = (Velocidad efectiva × Ancho de bus en bits) ÷ 8.',
          'Desbordar la VRAM hacia RAM vía PCIe introduce caídas severas de rendimiento (stuttering).',
          'Las arquitecturas actuales combinan rasterización, Ray Tracing dedicado y aceleración matricial.',
        ],
      },
    ],
    quiz: [
      {
        id: 'q9-g1',
        prompt: '¿Por qué PCI Express abandonó los buses paralelos compartidos por enlaces seriales diferenciales punto a punto?',
        options: [
          'Para reducir la velocidad por debajo de SATA',
          'Para eliminar desfase entre pistas (clock skew), contención compartida e interferencia electromagnética a altas frecuencias',
          'Porque los cables seriales no usan voltaje',
          'Para impedir conectar GPUs dedicadas',
        ],
        correctIndex: 1,
        explanation:
          'Los pares diferenciales punto a punto escalan a decenas de gigatransferencias por segundo con integridad de señal superior.',
      },
      {
        id: 'q9-g2',
        prompt: '¿Cómo oculta una GPU la latencia de acceso a memoria VRAM sin depender de enormes cachés por núcleo como la CPU?',
        options: [
          'Guardando texturas en el SSD',
          'Manteniendo miles de hilos residentes y alternando instantáneamente a otro grupo (warp/wavefront) listo para ejecutar',
          'Ejecutando un solo hilo secuencial',
          'Bajando la resolución a 8 bits',
        ],
        correctIndex: 1,
        explanation:
          'El cambio de contexto en cero ciclos entre warps mantiene ocupadas las unidades aritméticas mientras llegan datos de VRAM.',
      },
      {
        id: 'q9-g3',
        prompt: '¿Qué ocurre cuando una escena 3D o modelo de IA supera la capacidad física de la VRAM de la GPU?',
        options: [
          'El sistema usa automáticamente la caché L1 del SSD',
          'Los datos se desbordan hacia la RAM del sistema a través de PCIe, reduciendo drásticamente el ancho de banda y provocando caídas bruscas de rendimiento',
          'La GPU duplica su frecuencia',
          'El CPU desactiva el Dual Channel',
        ],
        correctIndex: 1,
        explanation:
          'El enlace PCIe (~32 GB/s) es mucho más lento que el bus interno de VRAM (300–1 000+ GB/s).',
      },
    ],
  },
  {
    id: 'pc-builder',
    order: 10,
    percentStart: 90,
    percentEnd: 100,
    accentColor: '#1f693f',
    humanTitle: 'Integración de Sistemas y Diagnóstico Determinista',
    shortTitle: 'Contratos de Hardware y Aislamiento de Fallas',
    title: 'Etapa 10 · Integración de Sistemas y Diagnóstico Determinista',
    subtitle: 'Contratos eléctricos y mecánicos de compatibilidad, método de prueba fuera de gabinete y aislamiento de fallas.',
    summary:
      'Integrar y diagnosticar un sistema real cierra el ciclo de la teoría a la práctica: cada fallo tiene una causa física o lógica rastreable mediante eliminación sistemática, nunca por ensayo y error al azar.',
    concepts: [
      {
        title: 'Contratos de Compatibilidad (Eléctrico, Lógico y Mecánico)',
        beginner:
          'Antes de ensamblar debes validar tres candados obligatorios: mismo Socket entre CPU y placa madre (ej. AM5↔AM5, LGA1700↔LGA1700), generación exacta de RAM (DDR4 o DDR5) y fuente con margen suficiente en Watts.',
        technical:
          'Más allá del socket físico, verifica soporte de versión de firmware UEFI para la generación del procesador, capacidad de las fases VRM respecto al consumo sostenido (PPT/PL2) y distribución de carriles PCIe compartidos entre ranuras M.2 y puertos SATA.',
        professional:
          'La validación profesional siempre cierra con tolerancias mecánicas en milímetros: longitud máxima de GPU vs gabinete y radiador frontal (ej. 320 mm), altura máxima del disipador de torre (ej. 160 mm), espacio libre entre disipador y altura de módulos RAM (clearance), y factor de forma del chasis (ATX 305×244 mm, Micro-ATX, Mini-ITX).',
        keyPoints: [
          'Compatibilidad = Socket + Firmware UEFI + DDR + VRM/PSU + Cotas físicas (mm).',
          'Una placa madre con socket correcto puede requerir actualización UEFI (BIOS Flashback) para CPUs más recientes.',
          'Revisar holguras en milímetros evita interferencias físicas en el montaje final.',
        ],
        pitfall:
          'Asumir que todos los gabinetes ATX admiten cualquier GPU o radiador superior: 5 mm de interferencia con los módulos RAM o el panel frontal arruinan el ensamble.',
      },
      {
        title: 'Metodología de Ensamble y Prueba Mínima (Bench Test)',
        beginner:
          'Nunca atornilles la placa vacía primero al gabinete. Sobre una superficie no conductora instala CPU, SSD M.2, RAM (A2/B2) y disipador; luego monta el conjunto en el gabinete, conecta la potencia y coloca la GPU al final.',
        technical:
          'Antes de atornillar dentro del chasis, los técnicos realizan una prueba mínima fuera del gabinete (Breadboarding / Bench Test): placa + CPU + disipador + 1 o 2 módulos RAM + GPU (si no hay iGPU) + PSU. Confirmar señal UEFI fuera del chasis descarta cortocircuitos con separadores metálicos (standoffs).',
        professional:
          'Cada separador (standoff) sobrante debajo de la placa madre que no coincida con un orificio de montaje toca soldaduras traseras y provoca cortocircuitos que disparan SCP de la fuente o destruyen trazas. Además, aplicar presión diagonal cruzada al montar el disipador garantiza contacto coplanar uniforme sobre el IHS.',
        keyPoints: [
          'Instala CPU, M.2, RAM y disipador fuera del gabinete para mayor precisión y visibilidad.',
          'Verifica que existan separadores (standoffs) únicamente donde la placa tiene orificios de tornillo.',
          'Monta la GPU al final para no bloquear conectores inferiores y asegurar su peso con soporte si excede 300 mm.',
        ],
      },
      {
        title: 'Diagnóstico Determinista por Aislamiento y EZ-Debug',
        beginner:
          'Ante un equipo que no muestra imagen, nunca cambies piezas al azar. Observa los 4 LEDs de secuencia POST en la placa madre (CPU → DRAM → VGA → BOOT) para identificar exactamente en qué etapa se detuvo el arranque.',
        technical:
          'El método de diagnóstico profesional aplica búsqueda binaria por aislamiento: desconecta todo lo no esencial (discos secundarios, USB frontales, ventiladores extra) y reduce el sistema al mínimo POST (CPU + disipador + 1 módulo RAM en A2 + PSU). Si arranca, reincorpora componentes uno por uno hasta reproducir la falla.',
        professional:
          'Correlaciona síntomas eléctricos y telemetría: apagado instantáneo en <1 s sugiere cortocircuito (SCP) o cable EPS/PCIe mal conectado; ventiladores girando sin video con LED DRAM fijo apunta a módulo mal asentado, pines doblados en socket o perfil XMP inestable (solucionable con Clear CMOS); apagados bajo carga tras minutos apuntan a OCP por transitorios de GPU o protección OTP térmica.',
        keyPoints: [
          'Secuencia POST estricta: CPU → DRAM → VGA → BOOT.',
          'Clear CMOS restablece parámetros de UEFI corruptos o frecuencias de RAM inestables.',
          'Validación final: prueba térmica + estabilidad de memoria + verificación de frecuencias reales (XMP/PCIe Link Speed).',
        ],
      },
    ],
    quiz: [
      {
        id: 'q10-1',
        prompt: 'En un ensamble nuevo la PC se apaga en menos de 1 segundo al pulsar encendido. ¿Cuál es la causa más probable desde el diagnóstico eléctrico?',
        options: [
          'Falta instalar Windows en el SSD',
          'Protección contra cortocircuito (SCP) disparada por un separador mal colocado o un cable de potencia incorrecto',
          'El monitor está apagado',
          'La tasa de refresco es de 60 Hz',
        ],
        correctIndex: 1,
        explanation:
          'Un corte inmediato en <1 s es característico de la protección SCP de la PSU protegiendo la placa ante un corto directo.',
      },
      {
        id: 'q10-2',
        prompt: '¿Qué busca el método de «configuración mínima POST» durante una reparación técnica?',
        options: [
          'Ahorrar energía eléctrica en la oficina',
          'Reducir el sistema a CPU + disipador + 1 RAM + PSU para aislar de forma determinista el componente defectuoso',
          'Probar únicamente el teclado y mouse',
          'Desactivar la caché L1 del procesador',
        ],
        correctIndex: 1,
        explanation:
          'Eliminar variables no esenciales permite confirmar la salud del núcleo del sistema y detectar la falla por reincorporación controlada.',
      },
      {
        id: 'q10-3',
        prompt: 'Los ventiladores giran pero el LED DRAM permanece fijo tras activar un perfil XMP agresivo. ¿Qué acción técnica procede primero?',
        options: [
          'Cambiar la fuente de poder por una de 1200 W',
          'Ejecutar Clear CMOS para restablecer parámetros estables de memoria y verificar el asentamiento en A2/B2',
          'Formatear el SSD NVMe',
          'Retirar el disipador del procesador',
        ],
        correctIndex: 1,
        explanation:
          'Clear CMOS borra la configuración inestable de temporizaciones DRAM en UEFI para permitir volver a entrenar la memoria.',
      },
    ],
  },
];
