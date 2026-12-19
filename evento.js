// ============================================================
//  CAMILA & ANDRÉS · Jardín Botánico
//  Todo lo personalizable está aquí: textos, fecha, lugar,
//  programa, fotos e invitados. El diseño no se toca.
// ============================================================
window.EVENTO = {
  id: "camila-y-andres",                // igual que el nombre de la carpeta
  novios: ["Camila", "Andrés"],

  // Fecha con zona horaria (Puebla: -06:00)
  inicio: "2027-04-17T17:00:00-06:00",
  fin: "2027-04-18T01:00:00-06:00",
  fechaTexto: "Sábado 17 de abril de 2027",
  horaTexto: "17:00 h",
  confirmarAntesDe: "17 de marzo",

  portadaTitulo: "La boda de",
  carta: {
    titulo: "Con amor",
    texto: "Nuestro amor creció como crecen los jardines: con paciencia, con sol y con mucho cuidado. Ahora que está en flor, queremos celebrarlo rodeados de las personas que nos ayudaron a regarlo. Nos hará muy felices que nos acompañes.",
  },

  // Lugar de ejemplo
  lugar: {
    nombre: "Hacienda Las Magnolias",
    direccion: "Camino a los Viveros 45, Atlixco, Puebla",
    mapa: "Atlixco, Puebla",
  },

  programa: [
    { hora: "17:00", titulo: "Ceremonia", texto: "En el jardín de las magnolias" },
    { hora: "18:00", titulo: "Cóctel de bienvenida", texto: "Bajo los árboles del patio" },
    { hora: "19:30", titulo: "Cena", texto: "En la terraza de la hacienda" },
    { hora: "21:00", titulo: "¡A bailar!", texto: "Hasta que se apaguen las luces" },
  ],

  vestimenta: {
    tipo: "Formal de jardín",
    texto: "Ven en tonos de flores y hojas. Como la fiesta es sobre el pasto, te recomendamos tacón ancho. El blanco lo reservamos para la novia.",
    colores: ["#cf4a77", "#e8683a", "#9788c6", "#8fa860", "#f3c6c8"],
  },

  // Mesa de regalos. Para quitar la sección, borra este bloque.
  regalos: {
    texto: "Tu presencia es nuestro mejor regalo. Si además deseas tener un detalle con nosotros, aquí te dejamos algunas opciones.",
    mesas: [
      // Número de ejemplo: cámbialo por el número de evento real de Liverpool
      { tienda: "Liverpool", numero: "51234567", url: "https://mesaderegalos.liverpool.com.mx/milistaderegalo/51234567" },
    ],
    sobres: "El día de la boda también habrá lluvia de sobres en la recepción.",
  },

  // Preguntas extra en la confirmación
  bebidas: ["Vino tinto", "Vino blanco", "Champaña", "Tequila", "Mezcal", "Sin alcohol"],

  despedida: "Te esperamos en nuestro jardín, para ver florecer juntos el comienzo de nuestra historia.",

  // Fotos de la galería (Unsplash o archivos propios)
  fotos: {
    galeria: [
      "photo-1777918175978-8a1529d58bdf",
      "photo-1777918176415-f4d9a967efc7",
      "photo-1777651929455-0c88641610ff",
    ],
  },

  // Sin link personal, ¿cuántos acompañantes puede poner alguien?
  maxAcompanantesGeneral: 3,
  rsvpEndpoint: "",   // vacío = demo (se guarda solo en el navegador)

  // ----------------------------------------------------------
  //  INVITADOS · su link: .../camila-y-andres/?i=CODIGO
  // ----------------------------------------------------------
  invitados: [
    { codigo: "f8p3", nombre: "Familia Pérez",  lugares: 4, telefono: "" },
    { codigo: "t2r6", nombre: "Tía Rosa",       lugares: 1, telefono: "" },
    { codigo: "k9m4", nombre: "Carlos y Ana",   lugares: 2, telefono: "" },
    { codigo: "s3v7", nombre: "Sofía Ramírez",  lugares: 2, telefono: "" },
    { codigo: "v7l2", nombre: "Victoria López", lugares: 2, telefono: "" },
  ],
};
