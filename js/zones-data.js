// Base de datos geoespacial inicial de Zonas Rojas y Rangos de Peligrosidad
// Coordenadas centradas en Machala, Ecuador (totalmente editable o ampliable desde la interfaz)

const INITIAL_RED_ZONES = [
  {
    id: "zn-001",
    name: "Sector Puerto Bolívar - Muelle Pesquero",
    sector: "Zona Portuaria Sur",
    lat: -3.2688,
    lng: -79.9965,
    radius: 550,
    level: "critical",
    score: 94,
    hours: "18:30 - 05:30",
    description: "Zona de altísima incidencia delictiva y baja visibilidad nocturna en callejones aledaños al estero. Se recomienda evitar tránsito peatonal o vehicular no escoltado fuera de horario comercial.",
    incidents: ["Asalto armado", "Extorsión", "Robo vehicular", "Baja iluminación"],
    protocols: [
      "Evitar circular por vías secundarias después de las 18:30.",
      "Mantener ventanas cerradas y seguros activados en todo momento.",
      "Utilizar únicamente rutas principales patrulladas."
    ]
  },
  {
    id: "zn-002",
    name: "Intersección Av. Circunvalación Norte y Ferroviaria",
    sector: "Perímetro Norte",
    lat: -3.2415,
    lng: -79.9510,
    radius: 480,
    level: "critical",
    score: 88,
    hours: "20:00 - 04:30",
    description: "Corredor de escape rápido con reportes recurrentes de interceptación a vehículos detenidos en semáforos y transporte de carga.",
    incidents: ["Interceptación vehicular", "Robo a transportistas", "Poca señalética"],
    protocols: [
      "Reducir velocidad con anticipación para evitar detención total prolongada.",
      "No exhibir dispositivos electrónicos visibles desde el exterior.",
      "Reportar cualquier vehículo sospechoso al ECU-911."
    ]
  },
  {
    id: "zn-003",
    name: "Zona Comercial Mercado Central y Alrededores",
    sector: "Casco Central",
    lat: -3.2595,
    lng: -79.9602,
    radius: 400,
    level: "high",
    score: 74,
    hours: "11:00 - 21:00",
    description: "Alta aglomeración peatonal que facilita hurtos al descuido, arrebatos de celulares y estafas rápidas durante horas pico de comercio.",
    incidents: ["Hurto / Carterismo", "Arrebato de celulares", "Congestión crítica"],
    protocols: [
      "Llevar bolsos y mochilas hacia el frente del cuerpo.",
      "Evitar retirar dinero en cajeros aislados del perímetro.",
      "Preferir parqueaderos privados vigilados."
    ]
  },
  {
    id: "zn-004",
    name: "Vía Pajonal - Tramo Industrial",
    sector: "Acceso Sureste",
    lat: -3.2740,
    lng: -79.9420,
    radius: 600,
    level: "high",
    score: 69,
    hours: "19:00 - 06:00",
    description: "Tramo con escasa densidad residencial y largos tramos sin luminarias operativas durante la madrugada.",
    incidents: ["Asalto en vía", "Falta de alumbrado", "Tránsito pesado"],
    protocols: [
      "Circular en caravana o acompañado durante horas nocturnas.",
      "Verificar estado de neumáticos y combustible antes de ingresar al tramo."
    ]
  },
  {
    id: "zn-005",
    name: "Av. 25 de Junio y Kleber Franco",
    sector: "Eje Financiero / Centro",
    lat: -3.2578,
    lng: -79.9554,
    radius: 320,
    level: "moderate",
    score: 48,
    hours: "13:00 - 18:00",
    description: "Riesgo moderado asociado principalmente a salidas de entidades bancarias y estacionamiento en vía pública.",
    incidents: ["Marcaje bancario", "Apertura de vehículos"],
    protocols: [
      "Solicitar resguardo policial gratuito para traslados de efectivo.",
      "Verificar cierre manual de puertas del vehículo al estacionar."
    ]
  },
  {
    id: "zn-006",
    name: "Parque Lineal y Zona Residencial Oeste",
    sector: "Sector Residencial",
    lat: -3.2520,
    lng: -79.9720,
    radius: 350,
    level: "low",
    score: 26,
    hours: "22:00 - 02:00",
    description: "Nivel de riesgo bajo. Patrullaje comunitario activo, aunque se recomienda precaución básica al ejercitarse en horas tardías.",
    incidents: ["Ruidos nocturnos", "Hurto menor ocasional"],
    protocols: [
      "Transitar por senderos iluminados.",
      "Mantener comunicación activa con contactos de confianza."
    ]
  }
];
