import { describe, expect, it } from 'vitest';
import { visibleFarmer } from './consent';
import type { User } from '@/types';

const base = { id: 'u1', name: 'Nimal Perera', phone: '0771234567' } as User;

describe('visibleFarmer', () => {
  it('masks identity for a farmer who has not consented', () => {
    const v = visibleFarmer({ ...base, consentGiven: false });
    expect(v.name).not.toContain('Nimal');
    expect(v.name).not.toContain('Perera');
    expect(v.phone).toBeNull();
    expect(v.consented).toBe(false);
  });

  it('shows identity for a farmer who has consented', () => {
    const v = visibleFarmer({ ...base, consentGiven: true });
    expect(v.name).toBe('Nimal Perera');
    expect(v.phone).toBe('0771234567');
    expect(v.consented).toBe(true);
  });

  it('still gives a stable non-identifying label without consent', () => {
    const a = visibleFarmer({ ...base, consentGiven: false });
    const b = visibleFarmer({ ...base, consentGiven: false });
    expect(a.name).toBe(b.name);
    expect(a.name.length).toBeGreaterThan(0);
  });
});
