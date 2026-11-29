import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DataTable, type Column } from './DataTable';

interface Row {
  id: string;
  name: string;
  score: number;
}

const rows: Row[] = [
  { id: '1', name: 'Chandra', score: 30 },
  { id: '2', name: 'Arjuna', score: 90 },
  { id: '3', name: 'Bimal', score: 60 },
  { id: '4', name: 'Dilani', score: 10 },
  { id: '5', name: 'Eranga', score: 50 },
  { id: '6', name: 'Fathima', score: 70 },
];

const columns: Column<Row>[] = [
  { key: 'name', header: 'Name', sortable: true, render: (r) => r.name },
  { key: 'score', header: 'Score', sortable: true, render: (r) => r.score, sortValue: (r) => r.score },
];

function firstBodyCell() {
  const body = screen.getAllByRole('rowgroup')[1];
  return body.querySelectorAll('td')[0].textContent;
}

describe('DataTable', () => {
  it('sorts ascending then descending when a sortable header is clicked', async () => {
    render(<DataTable rows={rows} columns={columns} getRowId={(r) => r.id} />);
    await userEvent.click(screen.getByRole('button', { name: /Name/ }));
    expect(firstBodyCell()).toBe('Arjuna');
    await userEvent.click(screen.getByRole('button', { name: /Name/ }));
    expect(firstBodyCell()).toBe('Fathima');
  });

  it('filters rows by the search term across searchKeys', async () => {
    render(
      <DataTable rows={rows} columns={columns} getRowId={(r) => r.id} searchKeys={['name']} />,
    );
    await userEvent.type(screen.getByRole('searchbox'), 'Bim');
    expect(screen.getAllByRole('rowgroup')[1].querySelectorAll('tr')).toHaveLength(1);
    expect(screen.getByText('Bimal')).toBeInTheDocument();
  });

  it('paginates and reports the visible range', () => {
    render(<DataTable rows={rows} columns={columns} getRowId={(r) => r.id} pageSize={5} />);
    expect(screen.getAllByRole('rowgroup')[1].querySelectorAll('tr')).toHaveLength(5);
    expect(screen.getByText(/Showing 1 to 5 of 6/)).toBeInTheDocument();
  });

  it('moves to the next page', async () => {
    render(<DataTable rows={rows} columns={columns} getRowId={(r) => r.id} pageSize={5} />);
    await userEvent.click(screen.getByRole('button', { name: '2' }));
    expect(screen.getByText(/Showing 6 to 6 of 6/)).toBeInTheDocument();
  });

  it('shows the empty state when nothing matches the search', async () => {
    render(
      <DataTable rows={rows} columns={columns} getRowId={(r) => r.id} searchKeys={['name']} />,
    );
    await userEvent.type(screen.getByRole('searchbox'), 'zzzz');
    expect(screen.getByText(/no results/i)).toBeInTheDocument();
  });

  it('shows the empty state when there are no rows at all', () => {
    render(<DataTable rows={[]} columns={columns} getRowId={(r) => r.id} emptyTitle="No devices" />);
    expect(screen.getByText('No devices')).toBeInTheDocument();
  });

  it('calls onRowClick with the row that was clicked', async () => {
    const onRowClick = vi.fn();
    render(
      <DataTable rows={rows} columns={columns} getRowId={(r) => r.id} onRowClick={onRowClick} />,
    );
    await userEvent.click(screen.getByText('Bimal'));
    expect(onRowClick).toHaveBeenCalledWith(rows[2]);
  });
});
