# SENTINEL-GEO — Mapa Táctico de Alerta de Zonas Rojas

Aplicación web interactiva de monitoreo geoespacial para la visualización de **zonas rojas (zonas peligrosas)**, clasificación detallada de **rangos de peligrosidad (Niveles 1 al 4 / Puntaje 1-100)**, alertas de proximidad por GPS y reporte dinámico de incidentes.

## Características Principales
- **100% Estático (Sin instalaciones ni servidores):** Construido con HTML5, CSS3, JavaScript puro y Leaflet.js vía CDN. Listo para **GitHub Pages** sin requerir `npm`, Node.js ni claves API de pago.
- **Clasificación por Rangos de Peligro:**
  - **Nivel 4 (80–100):** Crítico / Peligro Extremo
  - **Nivel 3 (60–79):** Alto / Riesgo Frecuente
  - **Nivel 2 (35–59):** Moderado / Precaución Nocturna
  - **Nivel 1 (1–34):** Precaución / Vigilancia Preventiva
- **Radar de Proximidad y Simulador de Ruta:** Detecta automáticamente si la ubicación del usuario ingresa al perímetro de una zona peligrosa.
- **Múltiples Capas Cartográficas:** Modo Táctico Oscuro, Calles estándar y Vista Satelital.
- **Reporte Ciudadano Interactivo:** Permite agregar nuevas zonas rojas directamente sobre el mapa.

## Cómo publicar en GitHub Pages en 3 pasos
1. Descomprime el contenido de este archivo `.zip`.
2. Sube los archivos (`index.html`, `README.md`, y las carpetas `css/` y `js/`) a la raíz de tu repositorio en GitHub.
3. En tu repositorio, ve a **Settings → Pages**, selecciona la rama `main` (carpeta `/ (root)`) y haz clic en **Save**. Tu sitio quedará publicado automáticamente.
