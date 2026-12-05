import { useId, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { navFor } from '@/auth/nav';
import { SearchInput } from '@/components/data/SearchInput';
import type { Role } from '@/types';

export function PageSearch({ role }: { role: Role }) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const terms = query.trim().toLowerCase().split(/\s+/);
  const pages = [
    ...navFor(role).flatMap((group) => group.items),
    { to: '/profile', label: 'Profile and settings' },
  ];
  const matches = pages.filter((page) => terms.every((term) => page.label.toLowerCase().includes(term)));

  function close(returnFocus = false) {
    setOpen(false);
    setQuery('');
    if (returnFocus) trigger.current?.focus();
  }

  return (
    <div className="sm:relative" onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) close();
    }} onKeyDown={(event) => {
      if (event.key === 'Escape' && open) {
        event.stopPropagation();
        close(true);
      }
    }}>
      <button ref={trigger} type="button" aria-label="Find a page" aria-expanded={open} aria-controls={open ? id : undefined}
        onClick={() => open ? close() : setOpen(true)}
        className="border-card-line text-soft hover:text-text flex size-9 items-center gap-2 rounded-pill border px-2.5 lg:w-auto lg:px-3">
        <Search className="size-4 shrink-0" />
        <span className="hidden lg:inline">Find a page</span>
      </button>
      {open && (
        <form id={id} aria-label="Dashboard page search"
          className="bg-surface border-card-line absolute top-full right-3 z-40 mt-2 w-64 max-w-[calc(100vw-24px)] sm:top-auto sm:right-0 rounded-panel border p-2 shadow-float sm:w-72"
          onSubmit={(event) => {
            event.preventDefault();
            if (matches[0]) {
              navigate(matches[0].to);
              close(true);
            }
          }}>
          <SearchInput value={query} onChange={setQuery} label="Find a dashboard page" placeholder="Search pages" autoFocus />
          {matches.length ? (
            <ul className="mt-1 max-h-60 overflow-y-auto">
              {matches.map((page) => (
                <li key={page.to}>
                  <Link to={page.to} onClick={() => close(true)}
                    className="hover:bg-raised focus-visible:bg-raised block rounded-tile px-3 py-2 text-sm">
                    {page.label}
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="text-soft px-3 py-2 text-sm">No pages match your search.</p>}
        </form>
      )}
    </div>
  );
}
