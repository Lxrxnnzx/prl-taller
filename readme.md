# PRL taller

App formativa de prevención de riesgos laborales para aula-taller de informática y redes.
Nueve módulos, resultados, informe y bitácora de equipo. Funciona sin instalación.

## Módulos
Inspección del taller · checklist de apertura · trivial de normativa ·
simulacro de evacuación · guía por puesto · RCP con metrónomo · informe · bitácora.

## Uso
Abrir `index.html` con doble clic, o servir la carpeta:

    python3 -m http.server 8080

PIN de modo profesor: `1234`, definido en `js/datos.js`. Cambiarlo antes de entregar.

## Equipo
- Nombre — diseño e interfaz
- Nombre — lógica y persistencia
- Nombre — contenido de riesgos y coordinación con FOL
- Nombre — pruebas e informe de fallos

## Estructura
- `index.html` — marcado y escena SVG
- `css/estilos.css` — estilos
- `js/datos.js` — contenido editable
- `js/app.js` — lógica
- `docs/` — pruebas, fallos y bitácoras

## Fuentes normativas
Ley 31/1995 · RD 485/1997 · RD 486/1997 · RD 488/1997 · RD 614/2001 · RD 773/1997 · RD 2177/2004

## Licencia
MIT. Ver `LICENSE`.