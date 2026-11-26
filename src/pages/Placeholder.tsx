import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Hammer } from 'lucide-react';

/** Temporary stand-in for a page that a later task fills in. */
export default function Placeholder({ name }: { name: string }) {
  return (
    <Card>
      <EmptyState icon={<Hammer className="size-5" />} title={name} description="Coming in a later task." />
    </Card>
  );
}
