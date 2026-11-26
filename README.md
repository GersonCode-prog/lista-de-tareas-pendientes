# 📋 Lista de tareas · Tablero estilo Jira

Gestor de incidencias con **tablero Kanban** inspirado en Jira, hecho con **React 19** y **Vite**. Organiza tareas, historias y errores en columnas, arrástralas entre estados y gestiona cada detalle desde una ventana de edición en línea.

🔗 **Demo:** https://gersoncode-prog.github.io/lista-de-tareas-pendientes/

## Características

### Tablero
- Columnas **Por hacer → En curso → En revisión → Hecho**, con contador y suma de puntos por columna.
- **Arrastrar y soltar** tarjetas entre columnas o para reordenar, con indicador de posición.
- **Creación rápida** al pie de cada columna (escribe y presiona Enter).
- Tarjetas con clave (`TAR-12`), tipo, prioridad, puntos de historia, etiqueta, vencimiento y avatar de la persona asignada. Las claves resueltas aparecen tachadas.

### Incidencias
- Tipos: **Tarea**, **Historia** y **Error**, cada uno con su ícono.
- Cinco niveles de **prioridad** (Más alta → Más baja) con los íconos de flecha clásicos.
- **Modal de creación** con validación y la opción *Crear otra* para capturar varias seguidas.
- **Vista de detalle** con edición en línea: resumen, descripción, estado, persona asignada, prioridad, tipo, puntos, etiqueta y vencimiento. Todo se guarda al instante.
- Historial de actividad (creada, actualizada, resuelta) y **eliminación con confirmación y Deshacer**.

### Vistas y filtros
- **Vista de lista** en tabla, ordenable por cualquier columna.
- **Búsqueda** por clave, resumen, descripción, etiqueta o persona (sin importar acentos).
- **Filtro por persona asignada** con avatares, y **filtro por tipo**.

### General
- Persistencia en `localStorage`, sincronizada entre pestañas y tolerante a datos corruptos.
- Datos de ejemplo en la primera visita, con opción de vaciar el tablero.
- **Tema claro / oscuro**, diseño **responsive** (en móvil las columnas se deslizan) y **accesible** (ARIA, foco atrapado en modales, navegación con teclado).

### Atajos de teclado

| Tecla            | Acción                                  |
| ---------------- | --------------------------------------- |
| `C`              | Crear incidencia                        |
| `/`              | Buscar en el tablero                    |
| `B` / `L`        | Ir al tablero / a la lista              |
| `?`              | Ver los atajos                          |
| `Esc`            | Cerrar la ventana o cancelar la edición |
| `Enter`          | Abrir la tarjeta enfocada / guardar     |

## Tecnologías

- [React 19](https://react.dev/) con `useReducer` y hooks personalizados
- [Vite](https://vite.dev/) como bundler y servidor de desarrollo
- [Vitest](https://vitest.dev/) + [Testing Library](https://testing-library.com/) para pruebas
- [ESLint](https://eslint.org/) con reglas de React Hooks
- CSS puro con variables de diseño (sin librerías de UI ni de drag & drop)
- GitHub Actions para CI y despliegue en GitHub Pages

## Cómo ejecutarlo

Requiere **Node.js 20.19+ o 22.12+**.

```bash
git clone https://github.com/GersonCode-prog/lista-de-tareas-pendientes.git
cd lista-de-tareas-pendientes
npm install
npm run dev
```

Abre http://localhost:5173 en el navegador.

### Scripts

| Comando              | Descripción                                   |
| -------------------- | --------------------------------------------- |
| `npm run dev`        | Servidor de desarrollo con recarga en caliente |
| `npm run build`      | Build de producción en `dist/`                |
| `npm run preview`    | Sirve el build de producción localmente       |
| `npm test`           | Ejecuta las pruebas una vez                   |
| `npm run test:watch` | Pruebas en modo observación                   |
| `npm run lint`       | Revisa el código con ESLint                   |

## Estructura del proyecto

```
src/
├── components/
│   ├── Sidebar.jsx            # Navegación del proyecto y tema
│   ├── FilterBar.jsx          # Búsqueda y filtros por persona y tipo
│   ├── Board.jsx              # Tablero Kanban con arrastrar y soltar
│   ├── IssueCard.jsx          # Tarjeta de incidencia
│   ├── InlineCreate.jsx       # Creación rápida en columna
│   ├── ListView.jsx           # Vista de tabla ordenable
│   ├── CreateIssueModal.jsx   # Formulario de nueva incidencia
│   ├── IssueDetailModal.jsx   # Detalle con edición en línea
│   ├── ShortcutsModal.jsx     # Ayuda de atajos
│   ├── Modal.jsx              # Diálogo accesible reutilizable
│   ├── Toast.jsx              # Avisos con "Deshacer"
│   ├── ui.jsx                 # Avatar, lozenges e insignias
│   └── Icons.jsx              # Íconos SVG (tipos y prioridades)
├── data/
│   ├── constants.js           # Proyecto, estados, tipos y prioridades
│   └── sample.js              # Datos de ejemplo
├── hooks/
│   ├── useIssues.js           # Estado (reducer) + persistencia
│   ├── useLocalStorage.js
│   ├── useTheme.js
│   └── useToast.js
├── utils/
│   ├── issues.js              # Reducer, filtros, orden y agregados (lógica pura)
│   ├── dates.js               # Fechas y tiempo relativo
│   ├── avatar.js              # Iniciales y color de avatar
│   └── issues.test.js
├── styles/index.css           # Tokens de diseño, temas y componentes
├── App.jsx
├── App.test.jsx
└── main.jsx
```

La lógica de negocio vive en funciones puras (`utils/issues.js`), separada de los componentes, lo que facilita probarla y reutilizarla.

## Despliegue en GitHub Pages

El workflow `.github/workflows/deploy.yml` ejecuta lint, pruebas y build en cada push a `main`, y publica el resultado en GitHub Pages.

Para activarlo la primera vez: en el repositorio ve a **Settings → Pages → Build and deployment → Source** y elige **GitHub Actions**.

---

Proyecto de portafolio inspirado en la experiencia de tableros de Jira; no está afiliado a Atlassian.

**Autor:** Gerson Batún — [@GersonCode-prog](https://github.com/GersonCode-prog)
