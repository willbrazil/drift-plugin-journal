import { useState } from 'react';
import { DrawerHeaderTitle } from '@drift/design/components';
import { usePluginStorage } from '@drift/plugin-api';

interface DrawerProps {
  payload: { view?: string; entryId?: string; [key: string]: unknown };
  drawer: {
    close: () => void;
    open: (payload: Record<string, unknown>) => void;
    push: (payload: Record<string, unknown>) => void;
    pop: () => void;
    canPop: boolean;
  };
  pluginId: string;
}

interface JournalEntry {
  id: string;
  date: string;
  summary: string;
}

export default function JournalDrawer({ payload }: DrawerProps) {
  const { entryId } = payload;
  const [entries, setEntries] = usePluginStorage<JournalEntry[]>('entries', []);
  const entry = entries.find((e: JournalEntry) => e.id === entryId);
  const [text, setText] = useState(entry?.summary ?? '');

  const handleSave = () => {
    setEntries((prev: JournalEntry[]) =>
      prev.map((e: JournalEntry) => (e.id === entryId ? { ...e, summary: text } : e)),
    );
  };

  if (!entry) {
    return (
      <>
        <DrawerHeaderTitle>Journal</DrawerHeaderTitle>
        <div style={{ padding: '20px', color: 'var(--text-muted)' }}>
          Select an entry from the sidebar.
        </div>
      </>
    );
  }

  return (
    <>
      <DrawerHeaderTitle>Journal: {entry.date}</DrawerHeaderTitle>
      <div style={{ padding: '20px' }}>
        <div style={{ marginBottom: '8px', fontSize: '12px', color: 'var(--text-muted)' }}>
          What did you accomplish today? What will you focus on tomorrow?
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={handleSave}
          placeholder="Write your reflections..."
          style={{
            width: '100%',
            minHeight: '200px',
            padding: '12px',
            borderRadius: '8px',
            border: '1px solid var(--border-muted)',
            backgroundColor: 'var(--surface-elevated)',
            color: 'var(--text-primary)',
            fontSize: '14px',
            lineHeight: '1.6',
            resize: 'vertical',
          }}
        />
      </div>
    </>
  );
}
