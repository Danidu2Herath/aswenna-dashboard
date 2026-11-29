import { describe, expect, it } from 'vitest';
import { navFor, routePathsFor, indexPathFor } from './nav';
import type { Role } from '@/types';

const STAFF: Role[] = ['admin', 'technician', 'officer'];

function tos(role: Role) {
  return navFor(role).flatMap((g) => g.items.map((i) => i.to));
}

describe('navFor', () => {
  it('gives the admin every admin section', () => {
    expect(tos('admin')).toEqual(
      expect.arrayContaining([
        '/admin',
        '/admin/users',
        '/admin/devices',
        '/admin/areas',
        '/admin/health',
        '/admin/audit',
        '/admin/model',
        '/admin/crops',
        '/admin/broadcasts',
        '/admin/consent',
      ]),
    );
  });

  it('gives the technician their own sections only', () => {
    expect(tos('technician')).toEqual(
      expect.arrayContaining(['/technician', '/technician/devices', '/technician/farmers', '/technician/activate']),
    );
  });

  it('gives the officer their own sections only', () => {
    expect(tos('officer')).toEqual(
      expect.arrayContaining([
        '/officer',
        '/officer/plots',
        '/officer/review',
        '/officer/devices',
        '/officer/broadcasts',
        '/officer/farmers',
      ]),
    );
  });

  it('never gives an officer or technician an admin route', () => {
    (['officer', 'technician'] as const).forEach((role) =>
      tos(role).forEach((to) => expect(to.startsWith('/admin')).toBe(false)),
    );
  });

  it('gives every role an index path inside its own section', () => {
    STAFF.forEach((role) => {
      const index = indexPathFor(role);
      expect(routePathsFor(role)).toContain(index);
    });
  });

  it('includes the shared profile route for every role', () => {
    STAFF.forEach((role) => expect(routePathsFor(role)).toContain('/profile'));
  });
});
