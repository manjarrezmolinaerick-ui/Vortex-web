// DATOS DE VORTEX. Edita aquí horarios, precios y contacto; la página se actualiza sola.
const VORTEX = {
  // WhatsApp con lada de país y sin espacios, por ejemplo "5212441234567".
  // Mientras esté vacío, los botones abren un mensaje de Instagram.
  whatsapp: "",
  mensaje: "Hola, quiero ir a Vortex por primera vez.",
  instagram: "vortexclimb",
  mapa: "https://maps.app.goo.gl/SvRa4gMPMSXCB46k8",
  direccion: "Av. Manuel Ávila Camacho 1101, Atlixco, Puebla.", // calle, número y colonia. Vacío = "Atlixco, Puebla"

  entrada: "$50",
  mensualidad: "$500",
  anualidad: { anio: "2027", precio: "$2,500", pases: 12 },

  abierto: [
    { dias: "Lunes a viernes", horas: "5:00 a 10:00 p. m." },
    { dias: "Sábado y domingo", horas: "11:00 a. m. a 4:00 p. m." },
  ],

  // hora en formato de 24 horas
  horario: {
    Lunes: [
      { hora: "09:00", clase: "Pilates", nota: "con Cecy" },
      { hora: "19:00", clase: "Calistenia" },
    ],
    Martes: [
      { hora: "08:00", clase: "Barre", nota: "con Andy" },
      { hora: "19:00", clase: "Barre", nota: "con Andy" },
      { hora: "19:00", clase: "Calistenia" },
      { hora: "19:00", clase: "Niños", nota: "con Venesa y Jesús Tapia" },
    ],
    Miércoles: [
      { hora: "17:30", clase: "Niños", nota: "con Jesús Tapia" },
      { hora: "19:00", clase: "Calistenia" },
    ],
    Jueves: [
      { hora: "07:00", clase: "Barre", nota: "con Andy" },
      { hora: "08:00", clase: "Movilidad", nota: "con Mimi" },
      { hora: "09:00", clase: "Strong", nota: "con Mimi" },
      { hora: "19:00", clase: "Barre", nota: "con Andy" },
      { hora: "19:00", clase: "Calistenia" },
      { hora: "19:00", clase: "Niños", nota: "con Venesa y Jesús Tapia" },
    ],
    Viernes: [
      { hora: "08:00", clase: "Barre", nota: "con Andy" },
      { hora: "09:00", clase: "Pilates", nota: "con Cecy" },
      { hora: "17:00", clase: "Running club", nota: "sin costo, confirma por mensaje" },
    ],
    Sábado: [
      { hora: "12:30", clase: "Defensa personal", nota: "con Jesús Tapia" },
    ],
  },
};
