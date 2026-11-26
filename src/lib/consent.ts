import type { User } from '@/types';

export interface VisibleFarmer {
  name: string;
  phone: string | null;
  consented: boolean;
}

/**
 * Officers see individual farmer data only with consent (proposal §3.7).
 * Without it they still need to work the plot, so the farmer keeps a stable,
 * non-identifying label rather than disappearing from the list.
 */
export function visibleFarmer(user: Pick<User, 'id' | 'name' | 'phone' | 'consentGiven'>): VisibleFarmer {
  if (user.consentGiven) {
    return { name: user.name, phone: user.phone, consented: true };
  }
  const ref = user.id.replace(/^user-farmer-/, '');
  return { name: `Farmer #${ref}`, phone: null, consented: false };
}
