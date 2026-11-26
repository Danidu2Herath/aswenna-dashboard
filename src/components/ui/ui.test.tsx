import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';
import { Card } from './Card';
import { Chip, type ChipVariant } from './Chip';
import { EmptyState } from './EmptyState';
import { Timeline } from './Timeline';

const VARIANTS: ChipVariant[] = ['measured', 'estimated', 'planned', 'neutral', 'note', 'live'];

describe('Chip', () => {
  it('renders each variant with its label', () => {
    VARIANTS.forEach((v) => {
      const { unmount } = render(<Chip variant={v} label={v} />);
      expect(screen.getByText(v)).toBeInTheDocument();
      unmount();
    });
  });

  it('pulses the dot only on the live variant', () => {
    const { container, rerender } = render(<Chip variant="live" label="Live" />);
    expect(container.querySelector('.animate-pulse')).toBeTruthy();
    rerender(<Chip variant="neutral" label="Retired" />);
    expect(container.querySelector('.animate-pulse')).toBeFalsy();
  });
});

describe('Card', () => {
  it('lifts on hover only when interactive', () => {
    const { container, rerender } = render(<Card interactive>content</Card>);
    expect(container.firstChild).toHaveClass('hover:-translate-y-1');
    rerender(<Card>content</Card>);
    expect(container.firstChild).not.toHaveClass('hover:-translate-y-1');
  });
});

describe('Button', () => {
  it('fires onClick when pressed', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Send</Button>);
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('does not fire when disabled', async () => {
    const onClick = vi.fn();
    render(
      <Button onClick={onClick} disabled>
        Send
      </Button>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe('EmptyState', () => {
  it('renders its title, description and action', () => {
    render(
      <EmptyState title="Nothing here" description="Try again later" action={<Button>Retry</Button>} />,
    );
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
    expect(screen.getByText('Try again later')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  });
});

describe('Timeline', () => {
  it('renders one row per entry', () => {
    render(
      <Timeline
        entries={[
          { id: '1', title: 'Signed in', meta: 'Admin', at: '2026-11-26T09:00:00Z' },
          { id: '2', title: 'Activated device', meta: 'Technician', at: '2026-11-25T09:00:00Z' },
        ]}
      />,
    );
    expect(screen.getAllByTestId('timeline-entry')).toHaveLength(2);
  });
});
