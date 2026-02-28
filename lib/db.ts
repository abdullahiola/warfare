import { ConflictEvent, Territory, CasualtyData, EquipmentLoss, Statistics, NewsHeadline } from './types';

// Initial seed data for the conflict tracker
export const events: ConflictEvent[] = [
  {
    id: '1',
    date: '2024-10-01',
    type: 'airstrike',
    location: 'Gaza Strip',
    description: 'Multiple airstrikes reported on military facilities',
    casualties: 156,
    side: 'Israel',
    coordinates: [31.9454, 35.2272]
  },
  {
    id: '2',
    date: '2024-10-02',
    type: 'missile',
    location: 'Tel Aviv',
    description: 'Rocket attacks on civilian areas',
    casualties: 42,
    side: 'Iran',
    coordinates: [32.0853, 34.7818]
  },
  {
    id: '3',
    date: '2024-10-05',
    type: 'operation',
    location: 'Northern Israel',
    description: 'Large-scale military operation',
    casualties: 89,
    side: 'USA',
    coordinates: [33.2156, 35.1264]
  },
  {
    id: '4',
    date: '2024-10-08',
    type: 'response',
    location: 'Persian Gulf',
    description: 'Naval response exercises',
    casualties: 0,
    side: 'Iran',
    coordinates: [26.1207, 55.1694]
  },
  {
    id: '5',
    date: '2024-10-12',
    type: 'incident',
    location: 'Syria-Iraq Border',
    description: 'Border skirmish reported',
    casualties: 23,
    side: 'USA',
    coordinates: [34.7603, 42.0683]
  },
  {
    id: '6',
    date: '2024-10-15',
    type: 'airstrike',
    location: 'Iranian Military Base',
    description: 'Precision strikes on strategic targets',
    casualties: 78,
    side: 'Israel',
    coordinates: [32.6546, 51.4755]
  }
];

export const territories: Territory[] = [
  {
    id: 't1',
    region: 'Gaza Strip',
    controlledBy: 'Israel',
    coordinates: [[31.8853, 34.2654], [31.9067, 34.2759], [31.9270, 34.5521], [31.9067, 34.5626]],
    area: 365
  },
  {
    id: 't2',
    region: 'West Bank',
    controlledBy: 'Disputed',
    coordinates: [[31.9267, 35.1193], [32.3521, 35.5404], [32.2315, 35.6433], [31.8853, 35.2272]],
    area: 5860
  },
  {
    id: 't3',
    region: 'Golan Heights',
    controlledBy: 'Israel',
    coordinates: [[32.8156, 35.7815], [33.2345, 35.9876], [33.1234, 36.1234], [32.7654, 35.9234]],
    area: 1800
  },
  {
    id: 't4',
    region: 'Southern Iran',
    controlledBy: 'Iran',
    coordinates: [[25.2, 54.3], [26.5, 55.8], [27.1, 56.2], [26.0, 57.0]],
    area: 42000
  },
  {
    id: 't5',
    region: 'Northern Iraq',
    controlledBy: 'USA',
    coordinates: [[36.2, 42.0], [37.5, 43.2], [37.8, 44.1], [36.5, 44.8]],
    area: 25000
  }
];

export const casualties: CasualtyData[] = [
  { side: 'Israel', deaths: 1247, injured: 3456, date: '2024-10-15' },
  { side: 'Iran', deaths: 2134, injured: 5678, date: '2024-10-15' },
  { side: 'USA', deaths: 234, injured: 789, date: '2024-10-15' }
];

export const equipmentLosses: EquipmentLoss[] = [
  { id: 'e1', type: 'Fighter Jet', destroyed: 3, damaged: 8, side: 'Israel', date: '2024-10-15' },
  { id: 'e2', type: 'Tank', destroyed: 12, damaged: 34, side: 'Iran', date: '2024-10-15' },
  { id: 'e3', type: 'Drone', destroyed: 45, damaged: 76, side: 'USA', date: '2024-10-15' },
  { id: 'e4', type: 'Helicopter', destroyed: 2, damaged: 5, side: 'Israel', date: '2024-10-15' },
  { id: 'e5', type: 'Missile System', destroyed: 4, damaged: 9, side: 'Iran', date: '2024-10-15' },
  { id: 'e6', type: 'Aircraft Carrier Support', destroyed: 0, damaged: 1, side: 'USA', date: '2024-10-15' }
];

export const statistics: Statistics[] = [
  {
    side: 'Israel',
    militaryStrength: 92,
    activePersonnel: 170000,
    equipment: {
      fighters: 208,
      tanks: 2760,
      ships: 65,
      missiles: 1250
    }
  },
  {
    side: 'Iran',
    militaryStrength: 78,
    activePersonnel: 610000,
    equipment: {
      fighters: 162,
      tanks: 4700,
      ships: 79,
      missiles: 2800
    }
  },
  {
    side: 'USA',
    militaryStrength: 98,
    activePersonnel: 1300000,
    equipment: {
      fighters: 3847,
      tanks: 6289,
      ships: 296,
      missiles: 5800
    }
  }
];

export const news: NewsHeadline[] = [
  {
    id: 'n1',
    title: 'Regional Tensions Escalate with New Military Operations',
    source: 'International News',
    date: '2024-10-15',
    link: '#',
    summary: 'Multiple military operations reported across the region in the past 24 hours with significant diplomatic implications.'
  },
  {
    id: 'n2',
    title: 'Humanitarian Crisis Worsens Amid Ongoing Conflict',
    source: 'World Report',
    date: '2024-10-15',
    link: '#',
    summary: 'International organizations report deteriorating humanitarian conditions affecting millions of civilians.'
  },
  {
    id: 'n3',
    title: 'UN Security Council Calls Emergency Session',
    source: 'Global News',
    date: '2024-10-14',
    link: '#',
    summary: 'Emergency diplomatic efforts underway as regional powers respond to latest developments in the conflict.'
  },
  {
    id: 'n4',
    title: 'Military Equipment Losses Mount',
    source: 'Defense Analysis',
    date: '2024-10-14',
    link: '#',
    summary: 'Analysis shows significant losses in military hardware across all parties involved in regional tensions.'
  },
  {
    id: 'n5',
    title: 'Ceasefire Negotiations Begin',
    source: 'Diplomatic Watch',
    date: '2024-10-13',
    link: '#',
    summary: 'International mediators begin formal negotiations aimed at reducing regional military tensions.'
  }
];
