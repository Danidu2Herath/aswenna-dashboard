import { useMemo } from 'react';
import { useRole } from '@/auth/RoleContext';
import { areaById, cultivations, devices, diagnoses, lands, users, useStore } from '@/mock';

/** Everything an officer may see is scoped to the area they cover. */
export function useOfficerArea() {
  const { user } = useRole();
  const version = useStore();

  return useMemo(() => {
    const areaId = user.areaId;
    const areaLands = lands.filter((l) => l.areaId === areaId);
    const landIds = new Set(areaLands.map((l) => l.id));
    return {
      area: areaById(areaId),
      farmers: users.filter((u) => u.role === 'farmer' && u.areaId === areaId),
      lands: areaLands,
      cultivations: cultivations.filter((c) => landIds.has(c.landId)),
      diagnoses: diagnoses.filter((d) => landIds.has(d.landId)),
      devices: devices.filter((d) => d.areaId === areaId),
    };
  }, [user.areaId, version]);
}
