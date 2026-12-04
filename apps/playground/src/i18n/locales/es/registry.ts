import type { RegistryTranslation } from "../../registry-translation";

/** Module titles, descriptions and search keywords (English ones are in `app/registry.ts`). */
export const registry: RegistryTranslation = {
  generator: {
    description: "Cambia todas las opciones del paquete y mira el resultado",
    keywords: ["ajustes", "opciones", "options", "playground"],
  },
  notes: {
    title: "Bloc de notas",
    description: "Pregunta antes de cerrar si hay cambios sin guardar",
    keywords: ["texto", "escribir", "close guard"],
  },
  calculator: {
    title: "Calculadora",
    description: "Ventana de tamaño fijo",
    keywords: ["cálculo", "matemáticas"],
  },
  counter: {
    title: "Contador",
    description: "Como máximo 4 ventanas; devuelve un resultado al cerrarse",
    keywords: ["maxInstances", "result"],
  },
  "world-clock": {
    title: "Reloj mundial",
    description: "Contenido que se actualiza solo",
    keywords: ["reloj", "hora", "zona horaria"],
  },
  "todo-list": {
    title: "Lista de tareas",
    description: "Su título se actualiza desde el contenido",
    keywords: ["todo", "tareas", "pendientes"],
  },
  paint: {
    title: "Dibujo",
    description: "Dibujo a mano alzada en un canvas",
    keywords: ["canvas", "pintar", "dibujar"],
  },
  terminal: {
    description: "Gestiona las ventanas con comandos",
    keywords: ["consola", "comando", "cli"],
  },
  "customer-list": {
    title: "Clientes",
    description: "Tabla con carga lazy; una fila abre otra ventana",
    keywords: ["crm", "tabla", "lazy"],
  },
  "customer-preview": {
    title: "Detalle del cliente",
    description: "Módulo con una prop obligatoria",
  },
  "sales-chart": {
    title: "Gráfico de ventas",
    description: "Gráfico SVG que se escala con la ventana",
    keywords: ["gráfico", "chart", "informe"],
  },
  "file-explorer": {
    title: "Explorador de archivos",
    description: "Abre otro módulo según el archivo",
    keywords: ["archivo", "carpeta", "árbol"],
  },
  "confirm-dialog": {
    title: "Confirmación",
    description: "Modal; devuelve el resultado a quien lo abrió",
    keywords: ["modal", "diálogo", "sí no"],
  },
  "signup-form": {
    title: "Formulario de registro",
    description: "Devuelve los datos del formulario como resultado",
    keywords: ["formulario", "result"],
  },
  "color-picker": {
    title: "Selector de color",
    description: "Devuelve el color elegido",
    keywords: ["color", "paleta"],
  },
  about: {
    title: "Acerca de",
    description: "Modal pequeño que se cierra con Esc o con un clic en el fondo",
  },
  toast: {
    title: "Notificación (toast)",
  },
  "anchored-notice": {
    title: "Aviso fijo",
    description: "Ventana fijada en una de 9 posiciones",
    keywords: ["anchor", "posición"],
  },
  "image-viewer": {
    title: "Imagen",
    description: "Contenido con la relación de aspecto bloqueada",
    keywords: ["aspect ratio", "imagen", "foto"],
  },
  "responsive-demo": {
    title: "Módulo responsive",
    description: "El diseño sigue el ancho de la ventana (Tailwind @container)",
    keywords: ["responsive", "container query", "breakpoint", "adaptable"],
  },
  "sticky-note": {
    title: "Nota adhesiva",
    description: "Sin chrome, siempre encima",
    keywords: ["nota", "chrome none"],
  },
  welcome: {
    title: "Ventana de ejemplo",
    description: "Para los ejemplos de chrome, opacidad y animación",
    keywords: ["ejemplo", "muestra"],
  },
  settings: {
    title: "Ajustes",
    description: "Tema y radio de las esquinas",
    keywords: ["tema", "oscuro", "dark"],
  },
  "window-inspector": {
    title: "Inspector de ventanas",
    description: "Sigue el estado del manager en vivo",
    keywords: ["debug", "store", "estado"],
  },
  "crash-test": {
    title: "Prueba de errores",
    description: "Un error se queda dentro de su propia ventana",
    keywords: ["error boundary", "error"],
  },
  "slow-module": {
    title: "Módulo lento",
    description: "Carga lazy + Suspense",
    keywords: ["lazy", "suspense", "carga"],
  },
  docs: {
    title: "Guía de uso",
    description: "Cómo usar react-web-windows",
    keywords: ["documentación", "ayuda", "help", "docs", "guía"],
  },
};
