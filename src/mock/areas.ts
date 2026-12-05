import type { Area } from '@/types';

export const areas: Area[] = [
  {
    id: 'area-anuradhapura',
    name: 'Nochchiyagama',
    district: 'Anuradhapura',
    organisation: 'Nochchiyagama Govi Sangamaya',
    officerId: 'user-officer-1',
    technicianIds: ['user-tech-1'],
  },
  {
    id: 'area-polonnaruwa',
    name: 'Hingurakgoda',
    district: 'Polonnaruwa',
    organisation: 'Hingurakgoda Farmer Organisation',
    officerId: 'user-officer-2',
    technicianIds: ['user-tech-1'],
  },
  {
    id: 'area-matale',
    name: 'Dambulla',
    district: 'Matale',
    organisation: 'Dambulla Vegetable Growers',
    officerId: 'user-officer-3',
    technicianIds: ['user-tech-2'],
  },
  {
    id: 'area-badulla',
    name: 'Welimada',
    district: 'Badulla',
    organisation: 'Welimada Upcountry Growers',
    officerId: null,
    technicianIds: ['user-tech-2'],
  },
];

export const areaById = (id: string | null) => areas.find((a) => a.id === id) ?? null;
