# 🏖️ Vacaciones

Calculadora personal de vacaciones por unidades con el calendario laboral de España.

## Cómo funciona el sistema

- El saldo inicial es de **24 unidades vacacionales** al año y se puede ajustar.
- Cada día laborable tiene un **coste en unidades**:
  - Lunes a jueves: **1,0**
  - Viernes laborables: **0,875**.
  - **24 y 31 de diciembre laborables: 0,5**.
  - Festivos y fines de semana: **0**.
- La calculadora permite usar el saldo anterior hasta el **7 de enero** y avisa si se superan
  dos días con cargo a ese saldo entre el 8 de enero y el 28 de febrero.

## Funcionalidades

- **Selector de año**. Ofrece desde 2026 hasta el año actual. Puedes escoger días de enero y
  febrero del siguiente año desde el calendario actual. Su calendario y su saldo completos
  estarán disponibles a partir del 1 de enero.
- **Saldo y arrastre**: cada año parte de 24 (editable). El campo **"Adicionales"**
  recoge los días que arrastras del año anterior (puede ser negativo si te pasaste). El campo
  **"Inicio del saldo"** (por defecto 1/3) marca desde qué día solo cuenta el saldo del año:
  los días anteriores (enero/febrero, coloreados) se cargan al año anterior
  (hasta el 7/1 sin límite · máx. 2 días hasta el 28/2).
- **Comunidad o ciudad autónoma**. Aplica los festivos publicados para ese territorio y año.
  La app muestra como nacionales los festivos comunes a todo el país y como regionales los
  que se observan solo en algunos territorios. Cada año sin resolución se muestra como
  provisional y solo incluye los festivos nacionales de fecha fija y los locales añadidos.
- **Calendario interactivo**: haz clic en los días para escogerlos y ve el coste en directo.
- **Festivos locales**. **Usar mis festivos** está apagado por defecto y se guarda para el año
  y territorio seleccionados. Al activarlo, las fechas que añadas sustituyen a las regionales
  y cuentan como 0. Los festivos nacionales se aplican en ambos modos. La lista empareja
  las fechas locales y regionales una a una e indica cuáles quedan por cubrir o sobran.
  Puedes reemplazar la lista del año seleccionado por los festivos regionales de otra
  comunidad y añadir después las fechas municipales.
- Contador de unidades usadas y restantes, con aviso si te pasas del saldo.
- Todo se guarda en tu navegador (localStorage), por año. Nada sale de tu máquina.

## Estructura

```
index.html                 Página principal
styles.css                 Estilos
app.js                     Lógica de cálculo, calendario y persistencia
data/calendars.js          Reglas de peso y festivos oficiales por año y territorio (generado)
data/public_holidays.json  Fechas y fuentes anuales del BOE
data/generate_calendars.py Script que genera el fichero anterior
```

### Regenerar / añadir un año

1. Añade la resolución y las fechas oficiales a `data/public_holidays.json`. Cada entrada
   indica fecha, nombre, categoría y territorios, con `null` para todo el país.
2. Ejecuta `python3 data/generate_calendars.py` y recarga la página.

Fuentes oficiales de los calendarios incluidos: [BOE 2026](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2025-21667) y [BOE 2027](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-21254).

## Uso local

Abre `index.html` directamente en el navegador.
