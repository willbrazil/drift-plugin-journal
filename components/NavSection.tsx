import { useState, useMemo } from 'react';
import { NavSection, NavItem } from '@drift/design/components';
import { usePluginStorage } from '@drift/plugin-api';

interface NavSectionProps {
  onSelect?: (item: { id: string; type?: string; data?: unknown }) => void;
}

interface JournalEntry {
  id: string;
  date: string;
  summary: string;
}

function getToday(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function JournalNavSection({ onSelect }: NavSectionProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [entries, setEntries] = usePluginStorage<JournalEntry[]>('entries', []);

  const today = getToday();
  const hasToday = entries.some((e: JournalEntry) => e.date === today);

  const recentEntries = useMemo(
    () => [...entries].sort((a: JournalEntry, b: JournalEntry) => b.date.localeCompare(a.date)).slice(0, 7),
    [entries],
  );

  const sectionData = {
    id: 'daily-journal',
    label: `Journal (${entries.length})`,
    items: [],
  };

  return (
    <NavSection
      section={sectionData}
      isExpanded={isExpanded}
      onToggle={(_, expanded) => setIsExpanded(expanded)}
    >
      {!hasToday && (
        <div className="px-3 pb-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              const entry: JournalEntry = { id: `journal-${today}`, date: today, summary: '' };
              setEntries((prev: JournalEntry[]) => [...prev, entry]);
              onSelect?.({ id: entry.id, type: 'drawer', data: { view: 'edit', entryId: entry.id } });
            }}
            className="w-full px-2 py-1 text-xs rounded"
            style={{ backgroundColor: 'var(--brand-primary)', color: 'white' }}
          >
            + New Entry
          </button>
        </div>
      )}

      {recentEntries.map((entry: JournalEntry) => (
        <NavItem
          key={entry.id}
          item={{
            id: entry.id,
            label: entry.date === today ? 'Today' : entry.date,
            variant: 'item',
          }}
          onSelect={() =>
            onSelect?.({ id: entry.id, type: 'drawer', data: { view: 'edit', entryId: entry.id } })
          }
        />
      ))}

      {recentEntries.length === 0 && (
        <div className="px-4 py-2 text-xs italic" style={{ color: 'var(--text-muted)' }}>
          No journal entries yet
        </div>
      )}
    </NavSection>
  );
}
