import type { modules as source } from "../en/modules";

export const modules: typeof source = {
  about: {
    tagline: "Gestor de ventanas de estilo escritorio para React",
    close: "Cerrar",
  },
  anchoredNotice: {
    message: "Esta ventana está fijada en <code>{{anchor}}</code>. Prueba a cambiar el tamaño del navegador.",
    close: "Cerrar",
  },
  calculator: {
    clear: "Borrar",
  },
  colorPicker: {
    select: "Seleccionar",
  },
  confirmDialog: {
    confirm: "Confirmar",
    cancel: "Cancelar",
  },
  counter: {
    closeWithResult: "Cerrar devolviendo el resultado",
  },
  crashTest: {
    errorMessage: "Este módulo lanzó un error a propósito.",
    description: "El error se queda en esta ventana; las demás ventanas no se ven afectadas.",
    throwError: "Lanzar un error",
  },
  customerList: {
    id: "N.º",
    name: "Nombre completo",
    city: "Ciudad",
    balance: "Saldo",
    openInNewWindow: "Abrir en una ventana nueva",
  },
  customerPreview: {
    previewTitle: "Vista previa · {{name}}",
    notFound: "No se encontró el cliente n.º {{id}}.",
    customerId: "N.º de cliente",
    name: "Nombre completo",
    city: "Ciudad",
    email: "Correo electrónico",
    balance: "Saldo",
  },
  fileExplorer: {
    hint: "Haz doble clic en un archivo para abrirlo.",
    files: {
      documents: "Documentos",
      meetingNotes: "notas-de-reunion.txt",
      meetingNotesContent: "Lunes 10:00 — planificación del sprint.",
      ideas: "ideas.txt",
      ideasContent: "Un dock que agrupe las ventanas.",
      archive: "Archivo",
      archiveContent: "Registros antiguos.",
      pictures: "Imágenes",
      landscape: "paisaje.jpg",
      readme: "leeme.txt",
      readmeContent: "Al hacer doble clic en un archivo se abre el módulo adecuado.",
    },
  },
  notes: {
    title: "Bloc de notas",
    placeholder: "Escribe algo y prueba a cerrar sin guardar…",
    saved: "Guardado",
    unsaved: "Sin guardar",
    save: "Guardar",
    confirmClose: "Hay cambios sin guardar. ¿Cerrar de todos modos?",
  },
  paint: {
    clear: "Borrar",
  },
  responsiveDemo: {
    title: "Responsive dentro de la ventana",
    description: "Cambia el tamaño de la ventana: el diseño sigue a la ventana, no al navegador.",
    baseBreakpoint: "base",
    stats: {
      revenue: "Ingresos",
      orders: "Pedidos",
      customers: "Clientes",
      conversion: "Conversión",
    },
    weeklySales: "Ventas semanales",
    recentActivity: "Actividad reciente",
    activities: {
      createdOrder: "creó un pedido nuevo",
      paidInvoice: "pagó la factura",
      addedCustomer: "añadió un registro de cliente",
      openedReturn: "abrió una solicitud de devolución",
    },
    quickSignup: "Registro rápido",
    fields: {
      firstName: "Nombre",
      lastName: "Apellidos",
      email: "Correo electrónico",
      phone: "Teléfono",
    },
    howTitle: "¿Cómo?",
    equivalents: "Equivalencias viewport → container:",
  },
  salesChart: {
    title: "Ventas mensuales (miles de ₺)",
    total: "Total {{total}}",
  },
  settings: {
    darkTheme: "Tema oscuro",
    darkThemeHint: "La aplicación y todas las ventanas cambian a la vez.",
    radius: "Redondeo de esquinas",
  },
  signupForm: {
    invalid: "Introduce un nombre y un correo electrónico válido.",
    name: "Nombre completo",
    email: "Correo electrónico",
    plan: "Plan",
    plans: {
      basic: "Básico",
      pro: "Pro",
      team: "Equipo",
    },
    cancel: "Cancelar",
    submit: "Registrarse",
  },
  slowModule: {
    message: "Este módulo se cargó de forma diferida (lazy), con 1,5 s de retraso.",
  },
  stickyNote: {
    defaultText: "Nota adhesiva — siempre visible.",
    close: "Cerrar",
  },
  terminal: {
    welcome: "terminal de react-web-windows — escribe 'help'.",
    help: {
      help: "lista los comandos",
      ls: "claves de los módulos del registro",
      ps: "ventanas abiertas",
      open: "abre un módulo",
      close: "cierra una ventana",
      focus: "trae al frente / minimiza / maximiza una ventana",
      arrange: "organiza las ventanas",
      clear: "limpia la pantalla",
    },
    noOpenWindows: "no hay ventanas abiertas",
    unknownModule: "módulo desconocido: {{key}}",
    opened: "abierta: {{id}}",
    windowNotOpen: "no hay ninguna ventana abierta: {{id}}",
    ok: "ok",
    commandNotFound: "comando no encontrado: {{name}}",
  },
  toast: {
    close: "Cerrar",
  },
  todoList: {
    title_one: "Lista de tareas ({{count}})",
    title_other: "Lista de tareas ({{count}})",
    samples: {
      dragWindow: "Arrastrar la ventana",
      openWithGenerator: "Abrir un módulo con el Generator",
    },
    newTask: "Nueva tarea…",
    add: "Añadir",
    delete: "Eliminar",
  },
  welcome: {
    defaultMessage: "Esta ventana es un módulo de ejemplo.",
    active: "activa",
    yes: "sí",
    no: "no",
  },
  worldClock: {
    cities: {
      istanbul: "Estambul",
      london: "Londres",
      newYork: "Nueva York",
      tokyo: "Tokio",
      sydney: "Sídney",
    },
  },
};
