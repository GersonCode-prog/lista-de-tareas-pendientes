# ✅ Lista de tareas pendientes

Gestor de tareas hecho con **React 19** y **Vite**. Permite organizar pendientes con prioridades, fechas límite y categorías, ver el progreso de un vistazo y trabajar cómodo con teclado, en modo claro u oscuro.

🔗 **Demo:** https://gersoncode-prog.github.io/lista-de-tareas-pendientes/

## Características

- **CRUD completo**: crear, editar en línea (doble clic), completar y eliminar tareas.
- **Prioridad** (alta, media, baja), **fecha límite** y **categoría** por tarea, más notas opcionales.
- **Avisos de vencimiento**: "Vence hoy", "Vence mañana", "Venció hace 2 días"…
- **Resumen y progreso**: anillo de porcentaje y contadores de pendientes, completadas, para hoy y vencidas.
- **Búsqueda** sin importar acentos ni mayúsculas (busca también en notas y categorías).
- **Filtros** por estado y categoría; **orden** manual, por fecha límite, por prioridad o por más recientes.
- **Arrastrar y soltar** para reordenar en modo manual.
- **Deshacer** al eliminar una tarea o limpiar las completadas.
- **Persistencia** en `localStorage`, sincronizada entre pestañas y tolerante a datos corruptos.
- **Tema claro / oscuro**, respetando la preferencia del sistema y sin parpadeo al cargar.
- **Responsive** y **accesible**: etiquetas ARIA, navegación con teclado, foco visible y `prefers-reduced-motion`.

### Atajos de teclado

| Tecla              | Acción                       |
| ------------------ | ---------------------------- |
| `N`                | Enfocar el campo de nueva tarea |
| `/`                | Enfocar la búsqueda          |
| `Esc`              | Limpiar búsqueda / cancelar edición |
| `Ctrl` + `Enter`   | Guardar la edición           |

## Tecnologías

- [React 19](https://react.dev/) con hooks (`useReducer`, hooks personalizados)
- [Vite](https://vite.dev/) como bundler y servidor de desarrollo
- [Vitest](https://vitest.dev/) + [Testing Library](https://testing-library.com/) para pruebas
- [ESLint](https://eslint.org/) con reglas de React Hooks
- CSS puro con variables (sin dependencias de UI)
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

| Comando              | Descripción                              |
| -------------------- | ---------------------------------------- |
| `npm run dev`        | Servidor de desarrollo con recarga en caliente |
| `npm run build`      | Build de producción en `dist/`           |
| `npm run preview`    | Sirve el build de producción localmente  |
| `npm test`           | Ejecuta las pruebas una vez              |
| `npm run test:watch` | Pruebas en modo observación              |
| `npm run lint`       | Revisa el código con ESLint              |

## Estructura del proyecto

```
src/
├── components/        # Componentes de interfaz
│   ├── Header.jsx         # Título, fecha y cambio de tema
│   ├── StatsPanel.jsx     # Progreso y contadores
│   ├── TaskForm.jsx       # Formulario de nueva tarea
│   ├── TaskFields.jsx     # Campos compartidos (prioridad, fecha, categoría, notas)
│   ├── Toolbar.jsx        # Búsqueda, filtros y orden
│   ├── TaskList.jsx       # Lista con arrastrar y soltar
│   ├── TaskItem.jsx       # Tarea individual y edición en línea
│   ├── EmptyState.jsx     # Estados vacíos
│   ├── Toast.jsx          # Avisos con "Deshacer"
│   └── Icons.jsx          # Íconos SVG
├── hooks/
│   ├── useTasks.js        # Estado de tareas (reducer) + persistencia
│   ├── useLocalStorage.js
│   ├── useTheme.js
│   └── useToast.js
├── utils/
│   ├── tasks.js           # Reducer, filtros, orden y estadísticas (lógica pura)
│   ├── dates.js           # Utilidades de fechas
│   └── tasks.test.js
├── styles/index.css   # Estilos y temas
├── App.jsx
├── App.test.jsx
└── main.jsx
```

La lógica de negocio vive en funciones puras (`utils/`), separada de los componentes, lo que facilita probarla y reutilizarla.

## Despliegue en GitHub Pages

El workflow `.github/workflows/deploy.yml` ejecuta lint, pruebas y build en cada push a `main`, y publica el resultado en GitHub Pages.

Para activarlo la primera vez: en el repositorio ve a **Settings → Pages → Build and deployment → Source** y elige **GitHub Actions**.

## Autor

**Gerson Batún** — [@GersonCode-prog](https://github.com/GersonCode-prog)
