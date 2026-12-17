/* Contenido de la app. Editar aquí: riesgos, preguntas, guía, puestos, RCP. */
var PIN = '1234';

var MODS = [
  ['panel','Panel','M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z'],
  ['detecta','Inspección','M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm10 17l-5-5'],
  ['check','Checklist','M4 6h11M4 12h11M4 18h7M18 4l3 3-3 3'],
  ['trivial','Trivial','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 13h.01M9.5 9a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.7'],
  ['sim','Simulacro','M5 3v18M5 4h11l-2 4 2 4H5'],
  ['guia','Guía','M4 5h7v15H4zM13 5h7v15h-7'],
  ['rcp','RCP','M3 12h4l2-5 3 10 2-5h5'],
  ['informe','Informe','M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5'],
  ['bitacora','Bitácora','M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM8 4v16']
];

var TITLES = {
  panel:['Panel del turno','Formación práctica en prevención antes de entrar al taller.'],
  detecta:['Inspección del taller','Reconoce peligros y su medida correctora.'],
  check:['Checklist de apertura','Doce comprobaciones antes de empezar.'],
  trivial:['Trivial de normativa','Diez preguntas al azar con explicación.'],
  sim:['Simulacro de evacuación','Seis decisiones, un recorrido.'],
  guia:['Guía por puesto','Riesgos, medidas y fichas de herramienta.'],
  rcp:['RCP básica','Ritmo de compresiones y secuencia.'],
  informe:['Informe del turno','Resultados listos para entregar.'],
  bitacora:['Bitácora del equipo','Qué pedimos a la IA y qué cambiamos.']
};

var TILES = [
  ['detecta','Inspección del taller','Marca los 10 riesgos'],
  ['check','Checklist','Antes de encender nada'],
  ['trivial','Trivial','Normativa y señales'],
  ['sim','Simulacro','Evacúa sin errores'],
  ['guia','Guía por puesto','Consulta y busca'],
  ['rcp','RCP básica','Ritmo y secuencia'],
  ['informe','Informe','Resumen para entregar'],
  ['bitacora','Bitácora','Registro del equipo']
];

var HZ = [
  {id:'salida',x:86,y:300,t:'Salida obstruida',d:'Cajas delante de la puerta. En una evacuación se pierden segundos y se tropieza: la zona de paso debe quedar libre (RD 486/1997).'},
  {id:'extintor',x:188,y:292,t:'Extintor tapado',d:'El extintor debe estar señalizado y accesible a menos de 15 m. Si hay que mover trastos, ya no sirve.'},
  {id:'charco',x:250,y:402,t:'Charco sin señalizar',d:'Líquido derramado: resbalón. Se limpia, se seca y mientras tanto se baliza con cono o señal.'},
  {id:'casco',x:340,y:196,t:'Operario sin casco',d:'Con riesgo de golpes en la cabeza el casco es EPI obligatorio y debe ir puesto, no colgado (RD 773/1997).'},
  {id:'amoladora',x:440,y:284,t:'Amoladora sin resguardo',d:'Sin carcasa de protección, la proyección de fragmentos alcanza la cara. Resguardo puesto y pantalla facial.'},
  {id:'regleta',x:530,y:288,t:'Regleta sobrecargada',d:'Varios equipos en una regleta sin comprobar la potencia: calentamiento e incendio. Una base por equipo pesado.'},
  {id:'cables',x:490,y:400,t:'Cables cruzando el paso',d:'Tropiezo y caída al mismo nivel. Se agrupan, se recogen o se cubren con pasacables.'},
  {id:'escalera',x:596,y:186,t:'Escalera sin bloquear',d:'Escalera de tijera abierta sin frenos: hay que bloquearla, revisarla y no pasar del penúltimo peldaño.'},
  {id:'cajas',x:668,y:262,t:'Cajas mal apiladas',d:'Apilado inclinado y fuera de escuadra: se derrumba. Base estable, peso abajo y altura limitada.'},
  {id:'luz',x:250,y:66,t:'Luminaria suelta',d:'Luminaria colgando del techo: riesgo de caída y de contacto. Revisión y sujeción antes de usar la zona.'}
];

var DEC = [
  {id:'senal',x:81,y:132,t:'Señal de salida correcta',d:'Verde, visible y sobre la puerta. Bien colocada (RD 485/1997).'},
  {id:'cascoP',x:400,y:120,t:'Casco en su panel',d:'Aquí está en su sitio, pero quien trabaja no lo lleva. Trampa.'},
  {id:'banco',x:470,y:316,t:'Banco de trabajo estable',d:'Patas firmes y altura correcta. Sin problema.'}
];

var GRUPOS = [
  ['Acceso y orden', ['Zona de paso y salida despejadas','Cables recogidos o con pasacables','Suelo seco y sin residuos']],
  ['EPI', ['EPI revisado y puesto','EPI del puesto disponible para quien entre','Calzado de seguridad con suela íntegra']],
  ['Energía y herramienta', ['Herramienta sin cables pelados ni enchufes flojos','Regletas sin sobrecarga','Resguardos de máquina en su sitio']],
  ['Ergonomía y emergencia', ['Pantalla a la altura de los ojos y silla regulada','Extintor, botiquín y salida localizados','Ruta de evacuación y punto de reunión recordados']]
];

var BANK = [
  ['La ley base de prevención en España es…', ['Ley 31/1995 de PRL','Estatuto de los Trabajadores','Ley 39/2015'], 0, 'La Ley 31/1995 fija el derecho a protección eficaz y las obligaciones del empresario.'],
  ['Señal triangular, borde negro, fondo amarillo:', ['Obligación','Advertencia de peligro','Salvamento'], 1, 'Amarillo triangular advierte. Azul circular obliga. Verde cuadrado salva (RD 485/1997).'],
  ['Orden del protocolo PAS:', ['Avisar, proteger, socorrer','Proteger, avisar, socorrer','Socorrer, proteger, avisar'], 1, 'Primero proteger la zona, luego avisar al 112 y por último socorrer.'],
  ['En incendio, el ascensor:', ['Se usa si hay humo','No se usa, se baja por escalera','Se usa solo con carga'], 1, 'Puede pararse o llenarse de humo: escalera y punto de reunión.'],
  ['Extintor de polvo ABC sirve para:', ['Sólidos, líquidos y gases','Solo madera y papel','Solo cuadros eléctricos'], 0, 'En electricidad se usa CO2 para no dañar equipos.'],
  ['El EPI es la última barrera porque:', ['Es caro','No elimina el riesgo, solo lo reduce','Lo exige el fabricante'], 1, 'Eliminar, proteger en colectivo y, si no basta, EPI.'],
  ['En escalera de tijera se debe:', ['Subir de dos en dos','Trabajar a horcajadas','Bloquearla y no pasar del penúltimo peldaño'], 2, 'Revisada, abierta y bloqueada; sin subir al último peldaño.'],
  ['Ocho horas de pantalla obligan a:', ['Pausas y revisión ergonómica','Nada, es sedentario','Gafas de sol'], 0, 'RD 488/1997: pausas, silla regulable, pantalla a la altura de los ojos.'],
  ['Antes de perforar una pared hay que:', ['Comprobar instalaciones ocultas','Poner el taladro al máximo','Quitar la broca'], 0, 'Detector de metales o planos: evitar cables y tuberías.'],
  ['Trabajo en altura empieza a partir de:', ['1 m','2 m','5 m'], 1, 'Desde 2 m se requiere protección contra caídas (RD 2177/2004).'],
  ['Un accidente «in itinere» ocurre:', ['En el puesto','En el trayecto habitual al trabajo','En el comedor'], 1, 'Se considera accidente de trabajo el del trayecto habitual.'],
  ['La primera medida contra el ruido es:', ['Tapones','Eliminar o aislar la fuente','Aumentar la jornada'], 1, 'Actuación en origen antes que protección individual.'],
  ['Un cuadro eléctrico debe estar:', ['Abierto para maniobrar','Cerrado y señalizado','Sin señalizar'], 1, 'Cerrado, señalizado y con acceso libre (RD 614/2001).'],
  ['Ante un golpe de calor se debe:', ['Dar café','Llevar a lugar fresco, aflojar ropa y avisar','Tapar con manta'], 1, 'Enfriar, hidratar si está consciente y avisar al 112.'],
  ['Los extintores se revisan:', ['Cada 10 años','Periódicamente según normativa','Solo tras usarlos'], 1, 'Revisión trimestral por personal autorizado y recarga tras uso.'],
  ['La ergonomía busca:', ['Adaptar el puesto a la persona','Que la persona aguante el puesto','Reducir plantilla'], 0, 'Adaptación del trabajo a quien lo hace.'],
  ['Cable pelado en una herramienta:', ['Se forra con cinta y sigue','Se retira hasta repararla','Se usa con guantes'], 1, 'Riesgo eléctrico: fuera de servicio y etiquetada.'],
  ['Punto de reunión es:', ['Donde está la máquina','Lugar seguro para el recuento','La puerta del jefe'], 1, 'Permite verificar que no queda nadie dentro.'],
  ['Ante un atrapamiento de mano:', ['Tirar de la persona','Parar la máquina y avisar','Echar agua'], 1, 'Parar la fuente de energía antes de liberar.'],
  ['El orden y limpieza (5S) es:', ['Estética','Medida preventiva básica','Tarea del becario'], 1, 'Reduce golpes, caídas y búsquedas: prevención pura.']
];

var SIM = [
  {q:'Suena la alarma. Lo primero:', o:['Coger móvil y mochila','Dejar el trabajo en seguro y salir','Terminar la tarea'], a:1, e:'Se apaga lo peligroso y se sale sin recoger pertenencias.'},
  {q:'Hay humo en el pasillo. Te mueves:', o:['De pie y rápido','Agachado, tapando boca y nariz','Por la ventana'], a:1, e:'El humo sube: agachado se respira mejor y se cierran puertas al pasar.'},
  {q:'Llegas a la escalera, llena de gente:', o:['Bajas pegado a la derecha sin correr','Empujas para bajar antes','Buscas el ascensor'], a:0, e:'Fila, lado indicado, sin correr ni empujar: se evitan caídas en cadena.'},
  {q:'El ascensor baja lleno y se para entre plantas:', o:['Forzar las puertas','Pulsar alarma y esperar','Subir por el hueco'], a:1, e:'Se pulsa la alarma, se avisa y se espera sentado sin forzar puertas.'},
  {q:'Ya fuera, en el punto de reunión:', o:['Vuelves a por tu chaqueta','Te vas a casa','Se pasa lista y nadie entra sin autorización'], a:2, e:'El recuento confirma que no queda nadie dentro.'},
  {q:'Un compañero se marea por el humo:', o:['Lo sientas al sol','Lo llevas a zona limpia, aflojas ropa y avisas','Le das agua tumbado'], a:1, e:'Aire limpio, ropa floja, control de consciencia y aviso sanitario.'}
];

var GUIA = [
  {tipo:'puesto', n:'Técnico de sistemas', r:['Sedestación prolongada y fatiga visual','Cableado y regletas en el paso','Ruido y frío en CPD','Carga de equipos'], m:['Silla y pantalla regulables, pausas de 5 min por hora','Canaletas y peines','Protección auditiva y guantes en CPD','Carro o mochila, carga simétrica']},
  {tipo:'puesto', n:'Montador de redes', r:['Trabajo en altura','Cortes con herramienta','Riesgo eléctrico en armarios','Posturas forzadas'], m:['Arnés y línea de vida desde 2 m, escalera bloqueada','Guantes y gafas, herramienta revisada','Verificar ausencia de tensión y bloquear','Planificar y hacer pausas']},
  {tipo:'puesto', n:'Cableado estructurado', r:['Caídas por cables y escaleras','Cortes con cuchilla y fibra en los ojos','Contacto eléctrico en falso techo','Sobreesfuerzo al tirar de mazos'], m:['Orden, pasacables y huecos señalizados','Guantes anticorte y gafas; no soplar la fibra','Cortar tensión y comprobar con polímetro','Tirar por tramos y con ayuda']},
  {tipo:'ficha', n:'Amoladora angular', r:['Proyección de fragmentos','Corte','Ruido','Vibración'], m:['Gafas y pantalla facial','Guantes','Protección auditiva','Disco adecuado sin grietas y resguardo puesto']},
  {tipo:'ficha', n:'Taladro percutor', r:['Proyección de polvo','Contacto eléctrico','Perforar instalación oculta'], m:['Gafas y mascarilla','Cable y enchufe revisados','Detector de metales antes de perforar']},
  {tipo:'ficha', n:'Limpiador desengrasante', r:['Salpicaduras en ojos y piel','Vapores','Mezclas incompatibles'], m:['Guantes de nitrilo y gafas','Ventilación','No mezclar con lejía y leer la ficha de datos de seguridad']},
  {tipo:'ficha', n:'Escalera de tijera', r:['Caída en altura','Vuelco','Pellizcos al plegar'], m:['Bloqueo de frenos y revisión previa','No pasar del penúltimo peldaño ni trabajar a horcajadas','Guantes al manipular']},
  {tipo:'glos', n:'Peligro', d:'Fuente con potencial de causar daño.'},
  {tipo:'glos', n:'Riesgo', d:'Probabilidad de que el peligro se materialice por su gravedad.'},
  {tipo:'glos', n:'EPI', d:'Equipo de protección individual: casco, guantes, gafas, arnés.'},
  {tipo:'glos', n:'Evaluación de riesgos', d:'Identificar peligros y decidir medidas antes de empezar.'},
  {tipo:'glos', n:'Accidente in itinere', d:'El ocurrido en el trayecto habitual de casa al trabajo.'},
  {tipo:'glos', n:'Punto de reunión', d:'Lugar seguro donde se pasa lista tras evacuar.'},
  {tipo:'glos', n:'Ficha de datos de seguridad', d:'Documento obligatorio con peligros y primeros auxilios de un producto químico.'}
];

var RCP = [
  'Comprueba consciencia: habla y sacude los hombros.',
  'Pide ayuda y que alguien llame al 112 con un desfibrilador.',
  'Abre la vía aérea y observa si respira 10 segundos.',
  'Si no respira: 30 compresiones en el centro del pecho, 5-6 cm, 110 por minuto.',
  'Dos ventilaciones y repetir ciclos 30:2.',
  'No parar hasta que llegue la ambulancia o el DESA indique.'
];
