<div align="center">

# HR Intellect

### Analizador de CVs con IA: convierte un currículum en PDF en un informe de contratación basado en evidencia

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google_Gemini-@google/genai-4285F4?logo=googlegemini&logoColor=white)
![Estado](https://img.shields.io/badge/estado-MVP-orange)

</div>

> Este README sirve tanto a quien va a **usar** la herramienta como a quien va a
> **modificarla**.
> Si solo quieres ponerla en marcha, ve a [Puesta en marcha](#-puesta-en-marcha).
> Si vas a tocar el código, ve a [Para desarrolladores](#-para-desarrolladores).

---

## 📑 Contenido

- [¿Qué es esto?](#-qué-es-esto)
- [Para quién es](#-para-quién-es)
- [Puesta en marcha](#-puesta-en-marcha)
- [La clave de API: lee esto antes de desplegar](#-la-clave-de-api-lee-esto-antes-de-desplegar)
- [Cómo usarlo](#-cómo-usarlo)
- [Qué contiene el informe](#-qué-contiene-el-informe)
- [Cómo funciona el análisis](#-cómo-funciona-el-análisis)
- [Dónde viven los datos](#-dónde-viven-los-datos)
- [Limitaciones y riesgos](#-limitaciones-y-riesgos)
- [Para desarrolladores](#-para-desarrolladores)
- [Estructura del proyecto](#-estructura-del-proyecto)
- [Solución de problemas](#-solución-de-problemas)
- [Preguntas frecuentes](#-preguntas-frecuentes)
- [Licencia y créditos](#-licencia-y-créditos)

---

## 🎯 ¿Qué es esto?

**HR Intellect** es una herramienta interna de reclutamiento. Le das dos cosas:

1. un **perfil de puesto** (requisitos obligatorios, deseables, nivel, años de
   experiencia y habilidades clave), y
2. el **CV de un candidato en PDF**;

y devuelve un informe visual con un porcentaje de compatibilidad, una recomendación
(*A entrevista* / *A entrevista con reservas* / *No prioritario*), fortalezas, riesgos
críticos, verificación punto por punto de cada requisito, una evaluación de la calidad
del propio currículum y un bloque de preguntas difíciles para la entrevista.

La diferencia respecto a un filtro de palabras clave es que **cada afirmación del informe
va acompañada de la evidencia textual del CV que la respalda**. El objetivo declarado del
proyecto es servir de apoyo a la decisión humana, no sustituirla.

El motor de análisis es **Google Gemini**, al que se le envía el PDF completo y un
esquema JSON estricto con la forma exacta que debe tener la respuesta.

## 👥 Para quién es

| Perfil | Qué hace con la herramienta |
|---|---|
| Reclutador | Define perfiles de puesto reutilizables, sube CVs y lee los informes. |
| Responsable de contratación | Compara candidatos contra criterios explícitos y prepara la entrevista con las preguntas sugeridas. |
| Desarrollador | Ajusta el prompt, el esquema de respuesta o el modelo en `services/geminiService.ts`. |

---

## 🚀 Puesta en marcha

**Requisitos**

- Node.js (Vite 6 requiere Node.js 18 o superior)
- Una clave de API de Google Gemini
- Conexión a internet: la aplicación llama a la API de Gemini y carga estilos, iconos y
  tipografías desde CDNs externos.

**Pasos**

```bash
git clone https://github.com/Leoglez10/HR-intellect.git
cd HR-intellect
npm install
```

Crea un archivo `.env.local` en la raíz del proyecto con tu clave:

```bash
GEMINI_API_KEY=tu_clave_aqui
```

Arranca el servidor de desarrollo:

```bash
npm run dev
```

Abre `http://localhost:3000`.

> 💡 El puerto 3000 y el host `0.0.0.0` están fijados en [`vite.config.ts`](vite.config.ts).

### Variables de entorno

| Variable | Obligatoria | Descripción |
|---|---|---|
| `GEMINI_API_KEY` | Sí | Clave de API de Google Gemini. Vite la lee de `.env.local` y la inyecta en el código como `process.env.API_KEY` y `process.env.GEMINI_API_KEY`. |

---

## 🔐 La clave de API: lee esto antes de desplegar

> ⚠️ **La clave se incrusta en el paquete que se envía al navegador.**
>
> [`vite.config.ts`](vite.config.ts) usa `define` para sustituir `process.env.API_KEY`
> por el valor literal de `GEMINI_API_KEY` en tiempo de compilación, y
> [`services/geminiService.ts`](services/geminiService.ts) crea el cliente de Gemini
> directamente en el navegador. Esto significa que **cualquier persona con acceso al sitio
> publicado puede extraer la clave** desde el código fuente del navegador.

Consecuencias prácticas:

- **No publiques este proyecto en una URL abierta con una clave de producción.** El uso
  facturable de esa clave quedaría a disposición de cualquiera.
- Para uso local o en una red interna controlada, el esquema actual es aceptable.
- Para exponerlo a más gente, la solución correcta es mover la llamada a Gemini a un
  backend propio y que el navegador hable con ese backend, no con Google.
- Nunca hagas commit de `.env.local` ni de ningún archivo con la clave.

> ⚠️ El [`.gitignore`](.gitignore) actual ignora `*.local` —lo que cubre `.env.local`—
> pero **no ignora un archivo llamado `.env`**. Si creas uno, añádelo al `.gitignore`
> antes de hacer commit.

**Modo AI Studio (opcional).** Si la aplicación se ejecuta dentro de un entorno que expone
`window.aistudio`, la pantalla de análisis pregunta a ese entorno si hay una clave
seleccionada y, si no la hay, abre su selector. Fuera de ese entorno el bloque se ignora
sin errores y se usa la clave de `.env.local`.

---

## 📖 Cómo usarlo

### 1. Crear un perfil de puesto

Ve a **Perfiles** → *Nuevo perfil* y define:

- nombre del puesto y nivel (Junior / Mid / Senior),
- área o industria y años de experiencia esperados,
- **requisitos obligatorios** (lista),
- **requisitos deseables** (lista),
- **habilidades clave** (máximo 5).

Los perfiles se guardan y se pueden editar o eliminar después.

### 2. Analizar un CV

Ve a **Analizar CV**. El asistente tiene tres pasos:

| Paso | Qué haces |
|---|---|
| 1. Marco de comparación | Eliges **Perfil Guardado** (análisis exhaustivo contra criterios explícitos) o **Análisis Rápido** (escribes solo el título de la vacante). |
| 2. El candidato | Subes el CV en PDF, arrastrando el archivo o desde el explorador. Solo se aceptan PDF. |
| 3. Revisión final | Confirmas puesto y documento, y pulsas *Iniciar Análisis Gemini*. |

> 💡 **Concepto clave — precisión del informe.** Usar un perfil guardado marca el análisis
> como precisión **Alta**; el análisis rápido lo marca como **Media**, porque el modelo
> tiene que inferir los requisitos del puesto por su cuenta.

Durante el proceso se muestra una pantalla de espera. No cierres la ventana: si la
recargas, el análisis en curso se pierde.

### 3. Leer el informe

Al terminar te lleva al dashboard del resultado. Los últimos análisis quedan listados en
la pantalla de **Inicio** para volver a abrirlos.

---

## 📊 Qué contiene el informe

| Bloque | Contenido |
|---|---|
| Cabecera y veredicto | Nombre del candidato, arquetipo profesional asignado, puesto evaluado y un veredicto en dos frases dirigido al reclutador |
| Recomendación | *A entrevista*, *A entrevista con reservas* o *No prioritario*, con código de color |
| Match general | Porcentaje de compatibilidad de 0 a 100 |
| Radar de 4 ejes | Puntuaciones de Técnico, Experiencia, Estabilidad y Potencial |
| Fortalezas | Cada una con el motivo por el que importa para ese puesto y la evidencia del CV |
| Riesgos críticos | Cada uno con la consecuencia previsible de contratar y la evidencia |
| Checklist obligatorio y deseable | Cada requisito marcado como *cumple*, *no cumple* o *no comprobable*, con su evidencia |
| Calidad de la información | Claridad de fechas, logros cuantificables, consistencia del historial y periodos sin detalle |
| Preguntas *killer* | Preguntas diseñadas para poner a prueba las debilidades detectadas |
| Evidencia utilizada | Lista desplegable de los fragmentos del CV en los que se apoya el análisis |

---

## 🧠 Cómo funciona el análisis

El flujo completo está en [`services/geminiService.ts`](services/geminiService.ts) y en
[`views/Analyze.tsx`](views/Analyze.tsx):

```text
PDF del candidato
      ↓  FileReader → base64 (en el navegador)
      ↓
GoogleGenAI.models.generateContent
      ├── modelo: gemini-3-pro-preview
      ├── parte 1: el PDF como inlineData (mimeType application/pdf)
      ├── parte 2: instrucción de analizar contra el puesto indicado
      ├── systemInstruction: rol de headhunter senior + el perfil de puesto en JSON
      └── config: responseMimeType JSON + responseSchema estricto
      ↓
JSON validado contra el esquema
      ↓
Se añaden metadatos (puesto usado, precisión, id de perfil, fecha)
      ↓
localStorage + dashboard de resultado
```

Detalles que conviene conocer antes de modificarlo:

- **El PDF se envía completo al modelo**, no se extrae texto localmente. Por eso funciona
  también con currículums maquetados o escaneados que Gemini pueda leer.
- **La forma de la respuesta está garantizada por `ANALYSIS_SCHEMA`**, un esquema de
  Gemini con campos requeridos y enumeraciones cerradas. Si añades un campo al informe,
  tienes que añadirlo también al esquema y a su lista `required`.
- **El tono lo fija `systemInstruction`**: se le pide al modelo que hable de tú al
  reclutador, que sea directo y crítico, y que señale posibles inflados en el CV. Es el
  lugar donde ajustar el estilo del informe.
- **El perfil de puesto se inyecta serializado como JSON** dentro de la instrucción de
  sistema. Si no hay perfil, se le indica al modelo que use su criterio experto.

---

## 💾 Dónde viven los datos

- **Todo se guarda en el `localStorage` del navegador**, bajo la clave
  `hr_intellect_app_state`. Contiene dos listas: `perfiles` y `analisis`.
- No hay servidor ni base de datos propios. **Los datos no se comparten entre navegadores,
  equipos ni perfiles de usuario.**
- El PDF del candidato **no se almacena**: se convierte a base64, se envía a la API de
  Gemini para el análisis y se descarta. Lo que queda guardado es el informe resultante.
- Borrar los datos del sitio en el navegador elimina todos los perfiles y análisis
  guardados, de forma irreversible.

**Copia de seguridad.** La aplicación no incluye exportación ni importación. Si necesitas
conservar el historial, la única vía hoy es copiar manualmente el valor de
`hr_intellect_app_state` desde las herramientas de desarrollo del navegador
(*Application → Local Storage*).

> ⚠️ Un CV contiene datos personales. Al analizarlo se envía a la API de Google Gemini.
> Antes de usar la herramienta con candidatos reales, asegúrate de que ese tratamiento
> encaja con tu política de privacidad y con lo que se comunicó al candidato. El texto de
> la interfaz que afirma que los datos «no se almacenan en servidores externos» se
> refiere a que esta aplicación no los guarda; no describe el tratamiento que hace el
> proveedor del modelo.

---

## ⚠️ Limitaciones y riesgos

- **La clave de API queda expuesta en el cliente.** Ver
  [la sección dedicada](#-la-clave-de-api-lee-esto-antes-de-desplegar).
- **Es un MVP sin autenticación.** Cualquiera con acceso a la URL puede usarlo y ver los
  perfiles guardados en ese navegador.
- **Solo acepta PDF.** Otros formatos se rechazan en la interfaz.
- **El resultado depende de un modelo generativo.** Puede equivocarse, y la propia
  recomendación es una sugerencia, no un veredicto. El informe está diseñado para que
  cada punto sea verificable contra la evidencia citada; conviene usarla.
- **El modelo `gemini-3-pro-preview` es una versión preview.** Puede cambiar o dejar de
  estar disponible; en ese caso hay que actualizar el nombre del modelo en
  `services/geminiService.ts`.
- **Sin persistencia compartida, sin exportación a PDF y sin comparación entre
  candidatos.**
- **Deuda técnica conocida:** la interfaz `Analisis` de [`types.ts`](types.ts) está
  desincronizada con lo que devuelve el servicio. Declara `debilidades` y
  `preguntasEntrevista`, que ya no se usan, y le faltan `riesgosCriticos`,
  `killerQuestions`, `arquetipoCandidato`, `veredictoConversacional` y `puntosDeRadar`,
  que sí se usan. Por eso `ResultDashboard` hace un `as any` sobre el análisis. Conviene
  alinear el tipo con `ANALYSIS_SCHEMA`.
- No hay pruebas automatizadas, linter, integración continua ni despliegue publicado.

---

## 👨‍💻 Para desarrolladores

### Stack

| Capa | Tecnología |
|---|---|
| Interfaz | React 19.2 con TypeScript 5.8 |
| Enrutado | react-router-dom 7 con `HashRouter` |
| IA | `@google/genai` 1.38, modelo `gemini-3-pro-preview` |
| Empaquetado | Vite 6.2 con `@vitejs/plugin-react` |
| Estilos | Tailwind CSS por CDN |
| Iconos y tipografía | Font Awesome 6.4 e Inter |
| Persistencia | `localStorage` del navegador |

### Scripts disponibles

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo en `http://localhost:3000` |
| `npm run build` | Compilación de producción en `dist/` |
| `npm run preview` | Sirve localmente el resultado de `build` |

> El proyecto no define scripts de test ni de lint. Para comprobar los tipos puedes
> ejecutar `npx tsc --noEmit`, ya que `tsconfig.json` está configurado con `noEmit`.

### Rutas

Se usa `HashRouter`, así que las URLs llevan `#`.

| Ruta | Vista | Propósito |
|---|---|---|
| `/` | `views/Home.tsx` | Accesos directos y últimos análisis |
| `/perfiles` | `views/Profiles.tsx` | Alta, edición y borrado de perfiles de puesto |
| `/analizar` | `views/Analyze.tsx` | Asistente de tres pasos y llamada al servicio |
| `/resultado/:id` | `views/ResultDashboard.tsx` | Informe del análisis |

> ⚠️ El `id` de un análisis se genera con `Math.random()` y solo existe en el
> `localStorage` de ese navegador. Los enlaces a `/resultado/:id` **no son compartibles**:
> en otro equipo mostrarán «Análisis no encontrado».

### Convenciones útiles

- El estado global (perfiles y análisis) vive en [`App.tsx`](App.tsx) y baja por props.
  Un `useEffect` lo serializa a `localStorage` en cada cambio.
- Los tipos compartidos están en [`types.ts`](types.ts).
- El alias `@` apunta a la raíz del repositorio (`vite.config.ts` y `tsconfig.json`).

---

## 🗺 Estructura del proyecto

```text
.
├── App.tsx                       ← ⭐ Estado global, persistencia y rutas
├── index.tsx                     ← Punto de entrada de React
├── index.html                    ← Tailwind, Font Awesome, tipografía
├── types.ts                      ← Tipos e interfaces del dominio
├── components/
│   └── Layout.tsx                ← Navegación superior, contenedor y pie
├── services/
│   └── geminiService.ts          ← ⭐ Prompt, esquema de respuesta y llamada a Gemini
├── views/
│   ├── Home.tsx                  ← Inicio y últimos análisis
│   ├── Profiles.tsx              ← CRUD de perfiles de puesto
│   ├── Analyze.tsx               ← ⭐ Asistente de análisis y carga del PDF
│   └── ResultDashboard.tsx       ← Informe del candidato
├── vite.config.ts                ← Puerto, alias e inyección de la clave
└── tsconfig.json
```

> 💡 **Regla rápida**
> - ¿Cambiar el prompt, el modelo o los campos del informe? → `services/geminiService.ts`
> - ¿Cambiar una pantalla? → `views/`
> - ¿Cambiar qué se guarda o cómo? → `App.tsx`
> - ¿Cambiar la navegación o el pie? → `components/Layout.tsx`

---

## 🔧 Solución de problemas

| Problema | Causa probable | Solución |
|---|---|---|
| «Configuración expirada. Vuelve a seleccionar tu API Key» | La clave no es válida o ya no existe | Revisa `GEMINI_API_KEY` en `.env.local` y reinicia `npm run dev` |
| Error al analizar sin mensaje claro | La clave falta, se agotó la cuota o el modelo no está disponible para tu cuenta | Abre la consola del navegador: el servicio registra el error completo |
| «Por favor, selecciona un archivo PDF válido» | El archivo no es PDF | Convierte el CV a PDF |
| Se perdieron los perfiles y análisis | Se borraron los datos del sitio, o estás en otro navegador o en modo incógnito | Ver [Dónde viven los datos](#-dónde-viven-los-datos) |
| «Análisis no encontrado» al abrir un enlace | Ese análisis solo existe en el navegador donde se generó | Genera el análisis en ese equipo |
| Cambié `.env.local` y no surte efecto | Vite lee las variables al arrancar | Detén y vuelve a lanzar `npm run dev` |
| La página se ve sin estilos | Tailwind se carga desde CDN y no hay conexión | Comprueba tu acceso a internet |

---

## ❓ Preguntas frecuentes

**¿Necesito una clave de pago?**
Necesitas una clave de API de Google Gemini. El coste depende de tu plan con Google.

**¿Funciona sin internet?**
No. El análisis es una llamada a la API de Gemini, y los estilos e iconos vienen de CDNs.

**¿Se guarda el CV en algún sitio?**
La aplicación no lo guarda. Se envía a Gemini para analizarlo y solo se conserva el
informe resultante en el `localStorage` del navegador.

**¿Puedo analizar varios CVs a la vez?**
No. El flujo actual procesa un PDF por análisis.

**¿Puedo compartir un informe con un compañero?**
No mediante el enlace: los análisis viven solo en tu navegador.

**¿Puedo cambiar el modelo de IA?**
Sí, en la llamada `generateContent` de `services/geminiService.ts`. Si cambias a un modelo
sin soporte para esquema de respuesta, tendrás que adaptar el manejo del JSON.

**¿Hay capturas de pantalla?**
Todavía no se incluyen en el repositorio _(pendiente)_.

---

## 📄 Licencia y créditos

Este repositorio **no incluye actualmente un archivo de licencia**, por lo que no se
otorgan permisos de uso, copia o distribución más allá de lo que permite la ley.

La herramienta está pensada como apoyo a la decisión humana en procesos de selección. Las
recomendaciones que genera no deben usarse como criterio único de descarte de candidatos.

<div align="center">

### Diseñado y desarrollado por **Leonardo González**

[![GitHub](https://img.shields.io/badge/GitHub-Leoglez10-181717?logo=github&logoColor=white)](https://github.com/Leoglez10)

</div>
