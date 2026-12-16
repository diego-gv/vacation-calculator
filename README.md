# 🏖️ Calculadora de Vacaciones

Compara tus festivos con los del calendario de referencia y calcula tu saldo. Usa la comparación para acordar cambios fuera del sistema habitual de vacaciones.

**Calendario laboral de España · Saldo por unidades · Datos guardados en el navegador**

> Esta calculadora utiliza reglas propias de saldo y pesos que pueden no ajustarse a todos los contextos laborales.

## Empezar

Abre [`index.html`](index.html) en tu navegador desde una copia local del repositorio. La aplicación funciona con HTML, CSS y JavaScript, sin instalación ni servidor.

1. **Configura el calendario de referencia.** Elige el año y la comunidad o ciudad autónoma del calendario de tu empresa. En **Festivos locales**, añade hasta dos festivos municipales.
2. **Configura tu calendario personal si es distinto.** Activa **Usar mis festivos** para abrir el formulario. Importa los festivos autonómicos de otra comunidad o añade fechas a mano, hasta un máximo de seis. Puedes completar la importación con fechas municipales. Cada importación reemplaza la lista personalizada.
3. **Compara y elige tus días.** La lista empareja los festivos por cercanía y señala cuáles faltan por cubrir o sobran. Con **Usar mis festivos** activo se aplican los personalizados junto a los nacionales. Marca los días que quieras y revisa el saldo y el desglose por peso en **Resumen**.

La lista personalizada y la opción **Usar mis festivos** se conservan al cambiar la comunidad de referencia del mismo año.

Con **Usar mis festivos** activo, **Avisos para la empresa** reúne las fechas en las que cambia si vas a trabajar. **A tener en cuenta** muestra las diferencias de fin de semana y las vacaciones escogidas en festivos de referencia.

Pulsa el icono de descarga junto a **Ver pesos** para guardar en PNG el calendario del año visible y los dos meses de vista previa. La imagen incluye los días escogidos, los festivos, su leyenda y los avisos del año siguiente.

## Cómo se calcula el saldo

Cada año parte de **24 unidades**. Usa **Arrastre** para ajustar el saldo inicial entre **−2 y +2 unidades**. El coste de cada fecha depende de su peso.

| Tipo de día | Coste |
| --- | ---: |
| Viernes laborables y todos los laborables de julio y agosto | 0,875 unidades |
| 24 y 31 de diciembre, si son laborables | 0,5 unidades |
| Festivos y fines de semana | 0 unidades |
| Laborables con jornada reducida antes de Reyes, en Semana Santa y en Navidad, y fechas puntuales indicadas abajo | 0,9 unidades |
| Resto de días laborables | 1 unidad |

El peso de **0,9** se aplica de lunes a jueves del **2 al 5 de enero** y del **22 al 30 de diciembre** (el día 24 conserva su peso de 0,5), así como el **lunes, martes y miércoles anteriores a Jueves Santo** y el **lunes de Pascua**, siempre que sean laborables.

También se aplica el **9 y 10 de diciembre de 2026** y el **7 de enero, 7 de diciembre y 9 de diciembre de 2027**. Puedes ajustar el coste de cualquier fecha laborable en **Pesos personalizados**.

### Días con cargo al año anterior

**Inicio del saldo** puede fijarse entre el 1 de enero y el 1 de marzo, que es la fecha predeterminada. Los días escogidos antes de esa fecha se cargan al año anterior. Hasta el 7 de enero se pueden escoger días sin un máximo. Desde el 8 de enero, la aplicación avisa si eliges más de dos días con cargo al saldo anterior. Con el inicio predeterminado, el aviso incluye el último día de febrero, también en años bisiestos.

El primer año del selector es 2026. El resumen informa de los días disfrutados con cargo a 2025 como referencia. Si adelantas el inicio del saldo, los días escogidos a partir de esa fecha se cargan al saldo de 2026.

El selector ofrece los años desde 2026 hasta el actual. A partir del 1 de octubre, también permite seleccionar el año siguiente. Cada calendario muestra enero y febrero del año posterior para planificar los días con cargo al saldo seleccionado. El resumen y la lista **Días escogidos** reúnen los días que se descuentan de ese saldo, aunque se disfruten en el siguiente año.

## Qué festivos incluye

| Nivel | Cómo se incorpora |
| --- | --- |
| **Nacional** | Festivos comunes a todos los territorios en el calendario publicado. |
| **Autonómico** | Festivos que se observan en algunos territorios, incluidos los nacionales sustituibles que solo se aplican en parte de España. |
| **Municipal** | Fechas que añades según el calendario oficial de tu localidad. |

El repositorio incluye los calendarios de 2026 y 2027 para las 17 comunidades y las dos ciudades autónomas. Si falta el calendario de un año, la aplicación lo marca como provisional y aplica las fechas nacionales fijas de referencia junto con los festivos que hayas añadido. [BOE 2026](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2025-21667) · [BOE 2027](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-21254)

Debajo de la descripción se indican los datos pendientes de incorporar para el año seleccionado: el calendario del BOE o las excepciones de peso del calendario de jornada.

Los calendarios precargados tienen alcance autonómico. Para los festivos insulares de Canarias y las sustituciones de Arán, consulta las notas de la resolución de tu año y ajusta tu calendario personalizado según corresponda.

## Mis datos

Tus ajustes y selecciones se guardan en el navegador mediante `localStorage`. Los datos del archivo local, de `localhost` y de GitHub Pages se guardan por separado.

Para llevarte tus datos a otro navegador, pulsa **Mis datos** en la cabecera y copia el código de exportación. La copia contiene los datos de todos los años guardados. Para restaurarla, pega el código en **Código para importar**, pulsa **Revisar e importar** y confirma el reemplazo del perfil completo.

Las copias nuevas usan el prefijo `VC3:`. La app puede importar copias con los prefijos `VC1:`, `VC2:` y `VC3:`. Copia el código completo, incluido el prefijo.

La copia conserva la última fecha de modificación del perfil. Al revisar una copia se muestran esa fecha y la versión con la que se exportó. Cuando faltan, se indica **Sin fecha registrada** o **Versión de origen desconocida**, respectivamente.

En **Mis datos**, pulsa **Limpiar datos** y confirma si quieres borrar las selecciones, los festivos añadidos, los pesos personalizados y los ajustes de todos los años de este navegador. El calendario oficial sigue disponible.

## Mantener el proyecto

La versión de la app sigue el orden mayor.menor.parche. Actualiza `APP_VERSION` en [`assets/js/app.js`](assets/js/app.js) al publicar una versión. El prefijo del código de copia indica el formato compatible y es independiente de la versión de la app.

| Archivo | Contenido |
| --- | --- |
| [`index.html`](index.html), [`assets/css/styles.css`](assets/css/styles.css) | Interfaz y estilos. |
| [`assets/js/app.js`](assets/js/app.js) | Calendario, cálculo de unidades y almacenamiento local. |
| [`assets/favicon.png`](assets/favicon.png) | Icono de la pestaña. |
| [`data/public_holidays.json`](data/public_holidays.json) | Fechas oficiales y enlace a cada resolución del BOE. |
| [`data/generate_calendars.py`](data/generate_calendars.py) | Generador de [`data/calendars.js`](data/calendars.js), el archivo de datos que carga la aplicación. |

Para incorporar un año, añade su resolución y sus fechas en `data/public_holidays.json`. Cada festivo contiene la fecha en formato `MM-DD`, el nombre, la categoría y la lista de territorios donde se aplica. Usa `null` en la lista de territorios si se aplica a todos. Después, regenera los datos con Python 3 y recarga la página.

```sh
python3 data/generate_calendars.py
```

Cuando revises el calendario de jornada de un año, añade su entrada en `EXTRA_REDUCED_DATES_BY_YEAR` de `assets/js/app.js` con las fechas excepcionales en formato `MM-DD`. Usa una lista vacía si la revisión confirma que solo se aplican las reglas generales.

### Pruebas

Desde la raíz del repositorio, inicia un servidor local.

```sh
python3 -m http.server 8000
```

Abre <http://localhost:8000/test/mis-datos.html> para comprobar el saldo, la importación y el borrado del perfil, incluida la recuperación si falla el guardado. La prueba usa un almacén aislado.

### GitHub Pages

En **Settings → Pages**, el repositorio usa **Deploy from a branch** con la rama `main` y la carpeta **/ (root)**. El archivo [`.nojekyll`](.nojekyll) permite publicar los archivos estáticos directamente.
