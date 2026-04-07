export const mockAreas = [
  'Todas',
  'Emergencia',
  'Farmacia',
  'Quirófano',
  'Sala 1',
  'Triage',
  'Laboratorio',
  'TI',
];

const DEFAULT_FOOTER =
  'Si su caso no pone en riesgo su vida, su Centro de Salud puede atenderlo más rápido.';

function createImageItem(id, url, duration = 8) {
  return {
    id,
    type: 'image',
    url,
    duration,
  };
}

function createVideoItem(id, url) {
  return {
    id,
    type: 'video',
    url,
  };
}

export const mockPantallas = [
  {
    id: 1,
    nombre: 'TV Turnos Emergencia',
    slug: 'tv-turnos-emergencia',
    plantilla: 'turnos',
    area: 'Emergencia',
    tituloPantalla: 'Sala espera emergencias',
    logoSrc: '/logos/MSP.png',
    videoVolumen: '0',
    estado: 'Activa',
    ultimaActualizacion: '25/03/2026 09:40',
    activo: true,

    layoutOptions: {
      showFooter: false,
    },

    footerMensaje: '',
    mediaItems: [
      createImageItem('turnos-emergencia-1', '/img/hospital.jpg'),
    ],

    configTecnica: {
      ip: '172.20.27.51',
      servidor: '172.20.7.43',
      teamViewer: '1027028100',
      version: '2.0',
    },
  },

  {
    id: 2,
    nombre: 'TV Turnos Farmacia',
    slug: 'tv-turnos-farmacia',
    plantilla: 'turnos',
    area: 'Farmacia',
    tituloPantalla: 'Sala espera farmacia',
    logoSrc: '/logos/MSP.png',
    videoVolumen: '0',
    estado: 'Activa',
    ultimaActualizacion: '25/03/2026 09:42',
    activo: true,

    layoutOptions: {
      showFooter: false,
    },

    footerMensaje: '',
    mediaItems: [
      createVideoItem('turnos-farmacia-1', '/Media/farmacia.mp4'),
    ],

    configTecnica: {
      ip: '172.20.27.52',
      servidor: '172.20.7.43',
      teamViewer: '1027028101',
      version: '2.0',
    },
  },

  {
    id: 4,
    nombre: 'TV Tiempo Espera Emergencia',
    slug: 'tv-tiempo-emergencia',
    plantilla: 'tiempo-espera',
    area: 'Emergencia',
    tituloPantalla: 'Tiempo de espera emergencias',
    logoSrc: '/logos/MSP.png',
    videoVolumen: '0',
    estado: 'Activa',
    ultimaActualizacion: '25/03/2026 09:45',
    activo: true,

    layoutOptions: {
      showFooter: true,
    },

    footerMensaje:
      'Los tiempos mostrados son referenciales y pueden variar según la demanda.',
    mediaItems: [
      createImageItem('tiempo-emergencia-1', '/img/hospital.jpg', 10),
    ],

    configTecnica: {
      ip: '172.20.27.53',
      servidor: '172.20.7.43',
      teamViewer: '1027028102',
      version: '2.0',
    },
  },

  {
    id: 50,
    nombre: 'TV Turnos',
    slug: 'tv-turnos',
    plantilla: 'turnos',
    area: 'Triage',
    tituloPantalla: 'Sala Espera Triaje',
    logoSrc: '/logos/MSP.png',
    videoVolumen: '0',
    estado: 'Activa',
    ultimaActualizacion: '25/03/2026 09:50',
    activo: true,

    layoutOptions: {
      showFooter: false,
    },

    footerMensaje: '',
    mediaItems: [
      createImageItem('tv-turnos-1', '/img/hospital.jpg'),
    ],

    configTecnica: {
      ip: '172.20.27.54',
      servidor: '172.20.7.43',
      teamViewer: '1027028103',
      version: '2.0',
    },
  },

  {
    id: 31,
    nombre: 'TV Emergencia',
    slug: 'tv-emergencia',
    plantilla: 'sala-espera',
    area: 'TI',
    tituloPantalla: 'Sala de espera emergencias',
    logoSrc: '/logos/MSP.png',
    videoVolumen: '0',
    estado: 'Activa',
    ultimaActualizacion: '25/03/2026 09:55',
    activo: true,

    layoutOptions: {
      showFooter: true,
    },

    footerMensaje: DEFAULT_FOOTER,
    mediaItems: [
      createVideoItem('tv-emergencia-1', '/Media/prueba.mp4'),
    ],

    configTecnica: {
      ip: '172.20.27.47',
      servidor: '172.20.8.43',
      teamViewer: '1038376874',
      version: '2.0',
    },
  },

  {
    id: 24,
    nombre: 'TV Farmacia',
    slug: 'tv-farmacia',
    plantilla: 'sala-espera',
    area: 'Farmacia',
    tituloPantalla: 'Sala de espera farmacia',
    logoSrc: '/logos/MSP.png',
    videoVolumen: '0',
    estado: 'Activa',
    ultimaActualizacion: '25/03/2026 09:58',
    activo: true,

    layoutOptions: {
      showFooter: true,
    },

    footerMensaje: DEFAULT_FOOTER,
    mediaItems: [
      createVideoItem('tv-farmacia-1', '/Media/prueba.mp4'),
    ],

    configTecnica: {
      ip: '172.20.27.44',
      servidor: '172.20.8.43',
      teamViewer: '1258319819',
      version: '2.0',
    },
  },

  {
    id: 21,
    nombre: 'TV Quirófano',
    slug: 'tv-quirofano',
    plantilla: 'sala-espera',
    area: 'Quirófano',
    tituloPantalla: 'Sala de espera quirófano',
    logoSrc: '/logos/MSP.png',
    videoVolumen: '0',
    estado: 'Activa',
    ultimaActualizacion: '25/03/2026 10:00',
    activo: true,

    layoutOptions: {
      showFooter: true,
    },

    footerMensaje: DEFAULT_FOOTER,
    mediaItems: [
      createImageItem('tv-quirofano-1', '/img/hospital.jpg'),
    ],

    configTecnica: {
      ip: '172.20.27.58',
      servidor: '172.20.8.43',
      teamViewer: '1025317410',
      version: '2.0',
    },
  },

  {
    id: 20,
    nombre: 'TV General',
    slug: 'tv-general',
    plantilla: 'tiempo-espera',
    area: 'Emergencia',
    tituloPantalla: 'Tiempo de espera promedio',
    logoSrc: '/logos/MSP.png',
    videoVolumen: '0',
    estado: 'Activa',
    ultimaActualizacion: '25/03/2026 10:05',
    activo: true,

    layoutOptions: {
      showFooter: true,
    },

    footerMensaje:
      'Los tiempos mostrados son referenciales y pueden variar según la demanda.',
    mediaItems: [
      createVideoItem('tv-general-1', '/Media/prueba.mp4'),
    ],

    configTecnica: {
      ip: '172.20.27.57',
      servidor: '172.20.8.43',
      teamViewer: '1027028097',
      version: '2.0',
    },
  },

  {
    id: 18,
    nombre: 'TV Triage',
    slug: 'tv-triage',
    plantilla: 'sala-espera',
    area: 'Laboratorio',
    tituloPantalla: 'Sala de espera',
    logoSrc: '/logos/MSP.png',
    videoVolumen: '0',
    estado: 'Activa',
    ultimaActualizacion: '25/03/2026 10:07',
    activo: true,

    layoutOptions: {
      showFooter: true,
    },

    footerMensaje: DEFAULT_FOOTER,
    mediaItems: [
      createVideoItem('tv-triage-1', '/Media/prueba.mp4'),
    ],

    configTecnica: {
      ip: '172.20.27.56',
      servidor: '172.20.8.43',
      teamViewer: '1027028099',
      version: '2.0',
    },
  },
];