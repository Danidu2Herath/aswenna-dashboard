import { MapPin } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Avatar } from '@/components/ui/Avatar';
import { areas, devices, lands, userById, users } from '@/mock';
import { strings } from '@/strings';

export default function AdminAreas() {
  return (
    <>
      <PageHeader title={strings.admin.areasTitle} subtitle={strings.admin.areasSubtitle} />

      <div className="grid gap-5 lg:grid-cols-2">
        {areas.map((area) => {
          const farmers = users.filter((u) => u.role === 'farmer' && u.areaId === area.id);
          const plots = lands.filter((l) => l.areaId === area.id);
          const areaDevices = devices.filter((d) => d.areaId === area.id);
          const officer = userById(area.officerId);
          const technician = userById(area.technicianId);

          return (
            <Card key={area.id} className="flex flex-col gap-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-heading text-lg font-semibold">{area.name}</h3>
                  <p className="text-soft mt-0.5 flex items-center gap-1.5 text-sm">
                    <MapPin className="size-3.5" />
                    {area.district} · {area.organisation}
                  </p>
                </div>
                {officer ? (
                  <Chip variant="live" label="Covered" />
                ) : (
                  <Chip variant="note" label="No officer assigned" />
                )}
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                {[
                  ['Farmers', farmers.length],
                  ['Plots', plots.length],
                  ['Devices', areaDevices.length],
                ].map(([label, value]) => (
                  <div key={label} className="bg-section-light rounded-panel px-3 py-2.5">
                    <p className="font-heading tabular text-xl font-semibold">{value}</p>
                    <p className="text-soft text-xs">{label}</p>
                  </div>
                ))}
              </div>

              <div className="border-card-line flex flex-col gap-3 border-t pt-4">
                {[
                  [strings.roles.officer, officer],
                  [strings.roles.technician, technician],
                ].map(([label, person]) => (
                  <div key={label as string} className="flex items-center justify-between gap-3">
                    <span className="text-soft text-sm">{label as string}</span>
                    {person && typeof person !== 'string' ? (
                      <span className="flex items-center gap-2">
                        <Avatar name={person.name} size="sm" />
                        <span className="text-sm font-medium">{person.name}</span>
                      </span>
                    ) : (
                      <span className="text-soft text-sm">Unassigned</span>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
