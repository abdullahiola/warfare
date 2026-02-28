'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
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

const ARC_HEAD = '#ffd700';
const ARC_TAIL = 'rgba(255, 215, 0, 0.0)';

// Fixed globe diameter in px
const GLOBE_PX = 380;

export default function ConflictMap({ territories, events, selectedEvent }: ConflictMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const globeInstanceRef = useRef<any>(null);
  const [ready, setReady] = useState(false);

  const buildPoints = useCallback(() =>
    events.map((ev) => ({
      lat: ev.coordinates[0],
      lng: ev.coordinates[1],
      size: 0.45,
      color: sideColors[ev.side] || '#94a3b8',
      label: `<div style="background:rgba(2,6,23,0.95);border:1px solid rgba(255,215,0,0.3);padding:8px 12px;border-radius:8px;font-size:12px;color:#f1f5f9;max-width:220px;line-height:1.7;font-family:sans-serif">
        <strong style="color:${sideColors[ev.side] || '#94a3b8'};text-transform:uppercase;letter-spacing:0.08em;font-size:10px">${ev.type}</strong><br/>
        📍 ${ev.location}<br/>
        📅 ${ev.date}<br/>
        ${ev.casualties > 0 ? `💀 ${ev.casualties.toLocaleString()} casualties` : ''}
      </div>`,
    })),
    [events]);

  const buildArcs = useCallback(() => {
    const origins: Record<string, [number, number]> = {
      'Iran': [35.6892, 51.389],
      'Israel': [31.768, 35.2137],
      'USA': [38.9072, -77.0369],
    };
    return events
      .filter((e) => e.type === 'missile' || e.type === 'airstrike')
      .map((e) => {
        const o = origins[e.side];
        if (!o) return null;
        return {
          startLat: o[0], startLng: o[1],
          endLat: e.coordinates[0], endLng: e.coordinates[1],
          color: [ARC_HEAD, ARC_TAIL],
          stroke: 0.8,
        };
      })
      .filter(Boolean);
  }, [events]);

  useEffect(() => {
    if (!containerRef.current) return;
    let destroyed = false;

    const init = async () => {
      const GlobeModule = await import('globe.gl');
      const Globe = (GlobeModule.default ?? GlobeModule) as any;
      if (destroyed || !containerRef.current) return;

      const el = containerRef.current;

      const globe = Globe()(el)
        .width(GLOBE_PX)
        .height(GLOBE_PX)
        .globeImageUrl('https://raw.githubusercontent.com/vasturiano/three-globe/master/example/img/earth-night.jpg')
        .bumpImageUrl('https://raw.githubusercontent.com/vasturiano/three-globe/master/example/img/earth-topology.png')
        .backgroundImageUrl('https://raw.githubusercontent.com/vasturiano/three-globe/master/example/img/night-sky.png')
        .showAtmosphere(true)
        .atmosphereColor('#1e40af')
        .atmosphereAltitude(0.18)
        .pointsData(buildPoints())
        .pointLat('lat')
        .pointLng('lng')
        .pointColor('color')
        .pointRadius('size')
        .pointAltitude(0.012)
        .pointLabel('label')
        .arcsData(buildArcs())
        .arcStartLat('startLat')
        .arcStartLng('startLng')
        .arcEndLat('endLat')
        .arcEndLng('endLng')
        .arcColor('color')
        .arcStroke('stroke')
        .arcDashLength(0.2)
        .arcDashGap(1.5)
        .arcDashInitialGap(() => Math.random() * 4)
        .arcDashAnimateTime(1800)
        .pointOfView({ lat: 31, lng: 37, altitude: 1.8 }, 0);

      const controls = globe.controls();
      controls.autoRotate = true;
      controls.autoRotateSpeed = 0.3;
      controls.enableZoom = true;
      controls.zoomSpeed = 0.8;
      controls.minDistance = 110;
      controls.maxDistance = 700;
      controls.addEventListener('start', () => { controls.autoRotate = false; });
      controls.addEventListener('end', () => { controls.autoRotate = true; });

      // Clip the webgl canvas to circle
      const canvas = el.querySelector('canvas');
      if (canvas) {
        Object.assign(canvas.style, {
          position: 'absolute',
          inset: '0',
          width: '100%',
          height: '100%',
          borderRadius: '50%',
          display: 'block',
        });
      }

      globeInstanceRef.current = globe;
      setReady(true);
    };

    init();
    return () => { destroyed = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!globeInstanceRef.current) return;
    globeInstanceRef.current.pointsData(buildPoints()).arcsData(buildArcs());
  }, [events, buildPoints, buildArcs]);

  useEffect(() => {
    if (!globeInstanceRef.current || !selectedEvent) return;
    globeInstanceRef.current.pointOfView(
      { lat: selectedEvent.coordinates[0], lng: selectedEvent.coordinates[1], altitude: 0.6 },
      1400
    );
  }, [selectedEvent]);

  return (
    <div className="flex flex-col items-center gap-5">
      {/* ── Circular globe ── */}
      <div
        className="relative flex items-center justify-center"
        style={{ width: GLOBE_PX + 24, height: GLOBE_PX + 24 }}
      >
        {/* Outer spinning ring */}
        <div
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            border: '2px solid transparent',
            background: 'linear-gradient(#020617,#020617) padding-box, conic-gradient(from 0deg, transparent 0%, rgba(255,215,0,0.9) 12%, transparent 25%, rgba(96,165,250,0.7) 55%, transparent 70%, rgba(255,215,0,0.5) 88%, transparent 100%) border-box',
            animation: 'ring-spin 8s linear infinite',
          }}
        />
        {/* Inner pulse ring */}
        <div
          className="absolute rounded-full pointer-events-none"
          style={{
            inset: 6,
            border: '1px solid rgba(96,165,250,0.3)',
            animation: 'ring-pulse 3s ease-in-out infinite',
            borderRadius: '50%',
          }}
        />

        {/* Globe canvas — fixed px size, clipped to circle */}
        <div
          ref={containerRef}
          style={{
            width: GLOBE_PX,
            height: GLOBE_PX,
            borderRadius: '50%',
            overflow: 'hidden',
            background: '#00000f',
            position: 'relative',
            boxShadow: '0 0 0 2px rgba(255,215,0,0.12), 0 0 60px rgba(30,64,175,0.5), 0 0 120px rgba(30,64,175,0.2)',
          }}
        />

        {/* LIVE badge */}
        <div className="absolute top-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-red-600/90 backdrop-blur-sm px-3 py-1 rounded-full border border-red-400/40 text-xs font-black tracking-widest text-white shadow-lg shadow-red-900/50 pointer-events-none">
          <span className="w-1.5 h-1.5 bg-white rounded-full status-dot" />
          LIVE
        </div>

        {/* Drag hint */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 bg-black/60 backdrop-blur-md rounded-full px-3 py-1 border border-white/10 text-[10px] text-slate-400 pointer-events-none whitespace-nowrap tracking-wide">
          Drag · Scroll to zoom
        </div>
      </div>

      {/* ── Legend ── */}
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px]">
        {Object.entries(sideColors).map(([side, color]) => (
          <div key={side} className="flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-full" style={{ background: color, boxShadow: `0 0 6px ${color}` }} />
            <span className="text-slate-300 font-medium">{side}</span>
          </div>
        ))}
        <div className="flex items-center gap-1.5">
          <span className="inline-block w-4 h-0.5 rounded" style={{ background: '#ffd700', boxShadow: '0 0 5px #ffd700' }} />
          <span className="text-slate-400">Strike / Missile</span>
        </div>
      </div>
    </div>
  );
}
