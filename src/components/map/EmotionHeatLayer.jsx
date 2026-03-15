import { useMap } from 'react-leaflet';
import { useEffect } from 'react';
import L from 'leaflet';

const emotionWeights = {
  happy: 0.8,
  relaxed: 0.6,
  excited: 0.9,
  tired: -0.3,
  stressed: -0.8,
};

const emotionHeatColors = {
  happy: [16, 185, 129],
  relaxed: [6, 182, 212],
  excited: [139, 92, 246],
  tired: [245, 158, 11],
  stressed: [239, 68, 68],
};

export default function EmotionHeatLayer({ checkins }) {
  const map = useMap();

  useEffect(() => {
    if (!checkins || checkins.length === 0) return;

    const circles = checkins.map((c) => {
      const [r, g, b] = emotionHeatColors[c.emotion] || [128, 128, 128];
      const weight = Math.abs(emotionWeights[c.emotion] || 0.5);
      const radius = 200 + weight * 300;

      return L.circle([c.latitude, c.longitude], {
        radius,
        color: 'transparent',
        fillColor: `rgb(${r}, ${g}, ${b})`,
        fillOpacity: 0.15 + weight * 0.1,
        interactive: false,
      });
    });

    const layerGroup = L.layerGroup(circles);
    layerGroup.addTo(map);

    return () => {
      map.removeLayer(layerGroup);
    };
  }, [checkins, map]);

  return null;
}