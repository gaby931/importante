// SENTINEL-GEO // Motor Táctico Geoespacial (100% Frontend, cero dependencias de servidor)

const LEVEL_CONFIG = {
  critical: { label: "NIVEL 4 • CRÍTICO", color: "#ff2a55", fillOpacity: 0.32 },
  high:     { label: "NIVEL 3 • ALTO",    color: "#ff7b00", fillOpacity: 0.26 },
  moderate: { label: "NIVEL 2 • MODERADO",color: "#facc15", fillOpacity: 0.22 },
  low:      { label: "NIVEL 1 • PRECAUCIÓN", color: "#10b981", fillOpacity: 0.18 }
};

let zones = JSON.parse(localStorage.getItem("sentinel_zones_v1")) || [...INITIAL_RED_ZONES];
let activeFilter = "all";
let searchQuery = "";
let selectedZone = null;
let userMarker = null;
let userRadarCircle = null;
let simulationInterval = null;
let lastClickedCoords = { lat: -3.2581, lng: -79.9554 };

// 1. Inicializar Mapa (Centrado en Machala, Ecuador)
const map = L.map("map", {
  center: [-3.2581, -79.9585],
  zoom: 14,
  zoomControl: false
});

L.control.zoom({ position: "bottomright" }).addTo(map);

// Capas Base (Estilo Google Maps: Táctico Oscuro, Calles, Satélite)
const tileLayers = {
  dark: L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
    attribution: '&copy; OpenStreetMap &copy; CARTO',
    maxZoom: 19
  }),
  streets: L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19
  }),
  satellite: L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
    attribution: 'Tiles &copy; Esri',
    maxZoom: 19
  })
};

let currentBaseLayer = tileLayers.dark.addTo(map);
const zonesLayerGroup = L.layerGroup().addTo(map);

// 2. Renderizar Zonas Rojas en el Mapa y Lista Lateral
function renderZones() {
  zonesLayerGroup.clearLayers();
  const listEl = document.getElementById("zones-list");
  listEl.innerHTML = "";

  // Actualizar contadores
  document.getElementById("count-all").textContent = zones.length;
  document.getElementById("count-critical").textContent = zones.filter(z => z.level === "critical").length;
  document.getElementById("count-high").textContent = zones.filter(z => z.level === "high").length;
  document.getElementById("count-moderate").textContent = zones.filter(z => z.level === "moderate").length;
  document.getElementById("count-low").textContent = zones.filter(z => z.level === "low").length;

  const filtered = zones.filter(z => {
    const matchesLevel = activeFilter === "all" || z.level === activeFilter;
    const matchesSearch = z.name.toLowerCase().includes(searchQuery) ||
                          z.sector.toLowerCase().includes(searchQuery) ||
                          z.description.toLowerCase().includes(searchQuery);
    return matchesLevel && matchesSearch;
  });

  // Ordenar de mayor a menor peligrosidad
  filtered.sort((a, b) => b.score - a.score);

  filtered.forEach(zone => {
    const cfg = LEVEL_CONFIG[zone.level] || LEVEL_CONFIG.critical;

    // Círculo de área de peligro
    const circle = L.circle([zone.lat, zone.lng], {
      radius: zone.radius,
      color: cfg.color,
      weight: 2,
      fillColor: cfg.color,
      fillOpacity: cfg.fillOpacity
    });

    // Marcador central pulsante
    const pulseIcon = L.divIcon({
      className: "",
      html: `<div class="pulse-marker" style="width:16px;height:16px;background:${cfg.color};color:${cfg.color};"></div>`,
      iconSize: [16, 16],
      iconAnchor: [8, 8]
    });

    const marker = L.marker([zone.lat, zone.lng], { icon: pulseIcon });

    const tooltipHtml = `
      <div style="font-family:Inter,sans-serif;min-width:170px;">
        <strong style="color:${cfg.color};font-size:11px;">${cfg.label} (${zone.score}/100)</strong><br/>
        <span style="font-weight:700;font-size:13px;">${zone.name}</span><br/>
        <span style="font-size:11px;color:#64748b;">Radio: ${zone.radius}m • Clic para detalles</span>
      </div>
    `;

    circle.bindTooltip(tooltipHtml, { sticky: true });
    marker.bindTooltip(tooltipHtml);

    circle.on("click", () => openZoneDetail(zone));
    marker.on("click", () => openZoneDetail(zone));

    zonesLayerGroup.addLayer(circle);
    zonesLayerGroup.addLayer(marker);

    // Tarjeta en la barra lateral
    const card = document.createElement("div");
    card.className = `zone-card lvl-${zone.level}`;
    card.innerHTML = `
      <div class="zone-card-top">
        <h3>${zone.name}</h3>
        <span class="score-pill">${zone.score}/100</span>
      </div>
      <p>${zone.description}</p>
    `;
    card.addEventListener("click", () => {
      map.flyTo([zone.lat, zone.lng], 16, { duration: 1.1 });
      openZoneDetail(zone);
    });
    listEl.appendChild(card);
  });

  updateSectorRiskIndex();
}

function updateSectorRiskIndex() {
  if (zones.length === 0) return;
  const avg = Math.round(zones.reduce((acc, z) => acc + z.score, 0) / zones.length);
  const el = document.getElementById("sector-risk-index");
  el.textContent = `${avg}/100`;
}

// 3. Panel de Detalle de Peligrosidad
function openZoneDetail(zone) {
  selectedZone = zone;
  const cfg = LEVEL_CONFIG[zone.level];
  const drawer = document.getElementById("detail-drawer");
  drawer.classList.remove("hidden");

  const badge = document.getElementById("drawer-badge");
  badge.textContent = cfg.label;
  badge.style.color = cfg.color;
  badge.style.borderColor = cfg.color;
  badge.style.background = `${cfg.color}26`;

  document.getElementById("drawer-title").textContent = zone.name;
  document.getElementById("drawer-sector").textContent = `${zone.sector} • LAT ${zone.lat.toFixed(4)}, LNG ${zone.lng.toFixed(4)}`;
  document.getElementById("drawer-score").textContent = `${zone.score} / 100`;
  document.getElementById("drawer-score").style.color = cfg.color;

  const meterFill = document.getElementById("drawer-meter-fill");
  meterFill.style.width = `${zone.score}%`;
  meterFill.style.background = cfg.color;

  document.getElementById("drawer-desc").textContent = zone.description;
  document.getElementById("drawer-hours").textContent = zone.hours;
  document.getElementById("drawer-radius").textContent = `${zone.radius} metros`;

  const tagsEl = document.getElementById("drawer-tags");
  tagsEl.innerHTML = (zone.incidents || ["Riesgo reportado"]).map(t => `<span class="tag">⚠️ ${t}</span>`).join("");

  const protoEl = document.getElementById("drawer-protocols");
  protoEl.innerHTML = (zone.protocols || ["Mantener precaución extrema en el perímetro."]).map(p => `<li>${p}</li>`).join("");
}

document.getElementById("close-drawer").addEventListener("click", () => {
  document.getElementById("detail-drawer").classList.add("hidden");
});

document.getElementById("btn-center-zone").addEventListener("click", () => {
  if (selectedZone) {
    map.flyTo([selectedZone.lat, selectedZone.lng], 17, { duration: 1 });
  }
});

// 4. Geolocalización en Tiempo Real y Detección de Proximidad
function updateUserPosition(lat, lng) {
  if (!userMarker) {
    const userIcon = L.divIcon({
      className: "",
      html: `<div style="width:18px;height:18px;background:#38bdf8;border:3px solid #fff;border-radius:50%;box-shadow:0 0 18px #38bdf8;"></div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9]
    });
    userMarker = L.marker([lat, lng], { icon: userIcon }).addTo(map).bindPopup("<b>Tu Ubicación Actual</b>");
    userRadarCircle = L.circle([lat, lng], {
      radius: 250,
      color: "#38bdf8",
      weight: 1,
      fillColor: "#38bdf8",
      fillOpacity: 0.1
    }).addTo(map);
  } else {
    userMarker.setLatLng([lat, lng]);
    userRadarCircle.setLatLng([lat, lng]);
  }

  checkProximityAlerts(lat, lng);
}

function checkProximityAlerts(lat, lng) {
  const userLatLng = L.latLng(lat, lng);
  let nearestDanger = null;
  let minDistance = Infinity;

  zones.forEach(z => {
    const dist = userLatLng.distanceTo(L.latLng(z.lat, z.lng));
    // Alerta si entra al radio + 200m de margen preventivo
    if (dist <= z.radius + 200 && dist < minDistance) {
      minDistance = dist;
      nearestDanger = z;
    }
  });

  const banner = document.getElementById("proximity-banner");
  const text = document.getElementById("proximity-text");

  if (nearestDanger) {
    const inside = minDistance <= nearestDanger.radius;
    const cfg = LEVEL_CONFIG[nearestDanger.level];
    banner.classList.remove("hidden");
    text.textContent = inside
      ? `⚠️ DENTRO DE ZONA ROJA (${cfg.label}): ${nearestDanger.name} — RIESGO ${nearestDanger.score}/100`
      : `📡 PROXIMIDAD A ZONA DE RIESGO (${Math.round(minDistance)}m): ${nearestDanger.name}`;
  } else {
    banner.classList.add("hidden");
  }
}

document.getElementById("btn-locate").addEventListener("click", () => {
  if (!navigator.geolocation) {
    alert("Tu navegador no soporta geolocalización GPS.");
    return;
  }
  navigator.geolocation.getCurrentPosition(
    pos => {
      const { latitude, longitude } = pos.coords;
      updateUserPosition(latitude, longitude);
      map.flyTo([latitude, longitude], 16);
    },
    () => {
      // Fallback si el usuario deniega permisos o está en escritorio sin GPS
      const fallbackLat = -3.2610;
      const fallbackLng = -79.9630;
      updateUserPosition(fallbackLat, fallbackLng);
      map.flyTo([fallbackLat, fallbackLng], 15);
    }
  );
});

// Simulador de Ruta hacia Zona Crítica (Demostración tecnológica)
document.getElementById("btn-simulate").addEventListener("click", () => {
  const btn = document.getElementById("btn-simulate");
  if (simulationInterval) {
    clearInterval(simulationInterval);
    simulationInterval = null;
    btn.innerHTML = "<span>🛰️</span> Simular Ruta";
    document.getElementById("proximity-banner").classList.add("hidden");
    return;
  }

  btn.innerHTML = "<span>⏹️</span> Detener Sim.";
  let step = 0;
  const startLat = -3.2620, startLng = -79.9850;
  const endLat = -3.2688, endLng = -79.9965; // Hacia Zona Crítica Puerto Bolívar

  map.flyTo([-3.2655, -79.9910], 15);

  simulationInterval = setInterval(() => {
    step += 0.08;
    if (step > 1) step = 0;
    const curLat = startLat + (endLat - startLat) * step;
    const curLng = startLng + (endLng - startLng) * step;
    updateUserPosition(curLat, curLng);
  }, 900);
});

document.getElementById("dismiss-banner").addEventListener("click", () => {
  document.getElementById("proximity-banner").classList.add("hidden");
});

// 5. Cambio de Capas de Mapa
document.querySelectorAll(".layer-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".layer-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    map.removeLayer(currentBaseLayer);
    currentBaseLayer = tileLayers[btn.dataset.layer].addTo(map);
  });
});

// 6. Filtros y Buscador
document.querySelectorAll(".chip").forEach(chip => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    activeFilter = chip.dataset.level;
    renderZones();
  });
});

document.getElementById("search-input").addEventListener("input", e => {
  searchQuery = e.target.value.trim().toLowerCase();
  renderZones();
});

// 7. Reportar / Agregar Nueva Zona Roja
map.on("click", e => {
  lastClickedCoords = { lat: e.latlng.lat, lng: e.latlng.lng };
  document.getElementById("cursor-coords").textContent =
    `LAT: ${e.latlng.lat.toFixed(4)} | LNG: ${e.latlng.lng.toFixed(4)}`;
});

map.on("mousemove", e => {
  document.getElementById("cursor-coords").textContent =
    `LAT: ${e.latlng.lat.toFixed(4)} | LNG: ${e.latlng.lng.toFixed(4)}`;
});

const modal = document.getElementById("report-modal");
document.getElementById("btn-add-zone").addEventListener("click", () => modal.classList.remove("hidden"));
document.getElementById("close-modal").addEventListener("click", () => modal.classList.add("hidden"));
document.getElementById("cancel-modal").addEventListener("click", () => modal.classList.add("hidden"));

document.getElementById("report-form").addEventListener("submit", e => {
  e.preventDefault();
  const center = map.getCenter();
  const newZone = {
    id: "zn-" + Date.now(),
    name: document.getElementById("rep-name").value,
    sector: "Reporte Ciudadano Georreferenciado",
    lat: lastClickedCoords.lat || center.lat,
    lng: lastClickedCoords.lng || center.lng,
    radius: parseInt(document.getElementById("rep-radius").value, 10),
    level: document.getElementById("rep-level").value,
    score: parseInt(document.getElementById("rep-score").value, 10),
    hours: document.getElementById("rep-hours").value,
    description: document.getElementById("rep-desc").value,
    incidents: ["Reporte comunitario", "Alerta activa"],
    protocols: [
      "Evitar transitar solo por el área señalada.",
      "Mantener alerta situacional y rutas alternas."
    ]
  };

  zones.unshift(newZone);
  localStorage.setItem("sentinel_zones_v1", JSON.stringify(zones));
  modal.classList.add("hidden");
  e.target.reset();
  renderZones();
  map.flyTo([newZone.lat, newZone.lng], 16);
  openZoneDetail(newZone);
});

// 8. UI Extras (Reloj en tiempo real y colapsar sidebar)
setInterval(() => {
  const now = new Date();
  document.getElementById("clock").textContent = now.toTimeString().split(" ")[0];
}, 1000);

document.getElementById("toggle-sidebar").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("collapsed");
  setTimeout(() => map.invalidateSize(), 310);
});

// Inicializar aplicación
renderZones();
