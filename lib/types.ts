export type Side = 'Iran' | 'Israel' | 'USA';

export interface ConflictEvent {
  id: string;
  date: string;
  type: 'airstrike' | 'missile' | 'attack' | 'operation' | 'response' | 'incident';
  location: string;
  description: string;
  casualties: number;
  side: Side;
  coordinates: [number, number]; // [lat, lng]
}

export interface Territory {
  id: string;
  region: string;
  controlledBy: Side | 'Disputed';
  coordinates: [number, number][];
  area: number; // square km
}

export interface CasualtyData {
  side: Side;
  deaths: number;
  injured: number;
  date: string;
}

export interface EquipmentLoss {
  id: string;
  type: string; // 'Fighter Jet', 'Tank', 'Drone', 'Ship', etc.
  destroyed: number;
  damaged: number;
  side: Side;
  date: string;
}

export interface Statistics {
  side: Side;
  militaryStrength: number; // index
  activePersonnel: number;
  equipment: {
    fighters: number;
    tanks: number;
    ships: number;
    missiles: number;
  };
}

export interface NewsHeadline {
  id: string;
  title: string;
  source: string;
  date: string;
  link: string;
  summary: string;
}
