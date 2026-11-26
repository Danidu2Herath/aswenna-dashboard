import { useNavigate } from 'react-router';
import { Compass } from 'lucide-react';
import { useRole } from '@/auth/RoleContext';
import { indexPathFor } from '@/auth/nav';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Card } from '@/components/ui/Card';
import { strings } from '@/strings';

export default function NotFound() {
  const { role } = useRole();
  const navigate = useNavigate();
  return (
    <Card>
      <EmptyState
        icon={<Compass className="size-5" />}
        title={strings.notFound.title}
        description={strings.notFound.body}
        action={
          <Button onClick={() => navigate(indexPathFor(role))} withArrow>
            {strings.notFound.action}
          </Button>
        }
      />
    </Card>
  );
}
