'use client';

import { useEffect, useRef, useCallback } from 'react';
import { Territory, ConflictEvent } from '@/lib/types';

interface ConflictMapProps {
  territories: Territory[];
  events: ConflictEvent[];
  selectedEvent?: ConflictEvent | null;
}

const sideColors: Record<string, string> = {
  'Iran': '#f87171',
  'Israel': '#60a5fa',
  'USA': '#4ade80',
  'Disputed': '#fbbf24',
};

// Gold / white arc trail colors
const ARC_HEAD = '#ffd700'; // gold
const ARC_TAIL = 'rgba(255, 215, 0, 0.0)';

export default function ConflictMap({ territories, events, selectedEvent }: ConflictMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const globeInstanceRef = useRef<any>(null);

  const buildPoints = useCallback(() => {
    return events.map((event) => ({
      lat: event.coordinates[0],
      lng: event.coordinates[1],
      size: 0.5,
      color: sideColors[event.side] || '#94a3b8',
      label: `<div style="background:rgba(2,6,23,0.93);border:1px solid rgba(255,215,0,0.25);padding:8px 12px;border-radius:8px;font-size:12px;color:#f1f5f9;max-width:220px;line-height:1.7">
        <strong style="color:${sideColors[event.side] || '#94a3b8'};text-transform:uppercase;letter-spacing:0.08em;font-size:11px">${event.type}</strong><br/>
        📍 ${event.location}<br/>
        📅 ${event.date}<br/>
        ${event.casualties > 0 ? `💀 ${event.casualties.toLocaleString()} casualties` : ''}
      </div>`,
    }));
  }, [events]);

  const buildArcs = useCallback(() => {
    const origins: Record<string, [number, number]> = {
      'Iran': [35.6892, 51.389],
      'Israel': [31.768, 35.2137],
      'USA': [38.9072, -77.0369],
    };
    return events
      .filter((e) => e.type === 'missile' || e.type === 'airstrike')
      .map((e) => {
        const origin = origins[e.side];
        if (!origin) return null;
        return {
          startLat: origin[0],
          startLng: origin[1],
          endLat: e.coordinates[0],
          endLng: e.coordinates[1],
          // gold head → transparent tail (shooting-star effect)
          color: [ARC_HEAD, ARC_TAIL],
          stroke: 1.0,
        };
      })
      .filter(Boolean);
  }, [events]);

  useEffect(() => {
    if (!containerRef.current) return;
    let destroyed = false;

    const init = async () => {
      const Globe = (await import('globe.gl')).default;
      if (destroyed || !containerRef.current) return;

      const el = containerRef.current;

      const globe = Globe()(el)
        .width(el.clientWidth)
        .height(el.clientHeight)
        // Night-side Earth — city lights, dark oceans, dramatic look
        .globeImageUrl('https://raw.githubusercontent.com/vasturiano/three-globe/master/example/img/earth-night.jpg')
        .bumpImageUrl('https://raw.githubusercontent.com/vasturiano/three-globe/master/example/img/earth-topology.png')
        .backgroundImageUrl('https://raw.githubusercontent.com/vasturiano/three-globe/master/example/img/night-sky.png')
        // Deep-blue atmosphere glow
        .showAtmosphere(true)
        .atmosphereColor('#1e3a8a')
        .atmosphereAltitude(0.14)
        // Conflict event points
        .pointsData(buildPoints())
        .pointLat('lat')
        .pointLng('lng')
        .pointColor('color')
        .pointRadius('size')
        .pointAltitude(0.015)
        .pointLabel('label')
        // Gold shooting-rocket arcs
        .arcsData(buildArcs())
        .arcStartLat('startLat')
        .arcStartLng('startLng')
        .arcEndLat('endLat')
        .arcEndLng('endLng')
        .arcColor('color')
        .arcStroke('stroke')
        .arcDashLength(0.25)
        .arcDashGap(1.5)
        .arcDashInitialGap(() => Math.random() * 4)
        .arcDashAnimateTime(1600)
        .pointOfView({ lat: 31, lng: 37, altitude: 1.8 }, 0);

      const controls = globe.controls();
      controls.autoRotate = true;
      controls.autoRotateSpeed = 0.3;
      controls.enableZoom = true;
      controls.zoomSpeed = 1.2;
      controls.minDistance = 110;
      controls.maxDistance = 900;

      // Pause rotation on interaction, resume on release
      controls.addEventListener('start', () => { controls.autoRotate = false; });
      controls.addEventListener('end', () => { controls.autoRotate = true; });

      // Pin canvas to container — eliminates any background bleed
      const canvas = el.querySelector('canvas');
      if (canvas) {
        Object.assign(canvas.style, {
          position: 'absolute',
          inset: '0',
          width: '100%',
          height: '100%',
          display: 'block',
        });
      }

      globeInstanceRef.current = globe;
    };

    init();

    const ro = new ResizeObserver(() => {
      if (globeInstanceRef.current && containerRef.current) {
        globeInstanceRef.current
          .width(containerRef.current.clientWidth)
          .height(containerRef.current.clientHeight);
      }
    });
    ro.observe(containerRef.current);

    return () => {
      destroyed = true;
      ro.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!globeInstanceRef.current) return;
    globeInstanceRef.current.pointsData(buildPoints()).arcsData(buildArcs());
  }, [events, buildPoints, buildArcs]);

  useEffect(() => {
    if (!globeInstanceRef.current || !selectedEvent) return;
    globeInstanceRef.current.pointOfView(
      { lat: selectedEvent.coordinates[0], lng: selectedEvent.coordinates[1], altitude: 0.5 },
      1400
    );
  }, [selectedEvent]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full rounded-xl border border-slate-800"
      style={{ overflow: 'hidden', minHeight: 0, background: '#00000f' }}
    >
      {/* Legend */}
      <div className="absolute bottom-3 left-3 z-10 bg-black/65 backdrop-blur-md rounded-lg px-3 py-2.5 border border-white/10 text-xs space-y-1.5 pointer-events-none">
        {Object.entries(sideColors).map(([side, color]) => (
          <div key={side} className="flex items-center gap-2">
            <span
              className="inline-block w-2 h-2 rounded-full flex-shrink-0"
              style={{ background: color, boxShadow: `0 0 7px ${color}` }}
            />
            <span className="text-slate-300 font-medium">{side}</span>
          </div>
        ))}
        <div className="flex items-center gap-2 pt-1 border-t border-white/10">
          <span className="inline-block w-4 h-0.5 rounded flex-shrink-0" style={{ background: '#ffd700', boxShadow: '0 0 5px #ffd700' }} />
          <span className="text-slate-400">Strike / Missile</span>
        </div>
      </div>

      {/* Controls hint */}
      <div className="absolute top-3 right-3 z-10 bg-black/50 backdrop-blur-md rounded-lg px-2.5 py-1 border border-white/10 text-xs text-slate-400 pointer-events-none">
        🖱 Drag · Scroll to zoom
      </div>
    </div>
  );
}
