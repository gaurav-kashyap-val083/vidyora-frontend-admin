import {
  Bold,
  Heading2,
  Italic,
  Link2,
  List,
  ListOrdered,
  Pilcrow,
  Redo2,
  Underline,
  Undo2,
  type LucideIcon,
} from 'lucide-react';

export interface EditorCommand {
  command: string;
  value?: string;
}

const ACTIONS: { label: string; icon: LucideIcon; action: EditorCommand }[] = [
  { label: 'Bold', icon: Bold, action: { command: 'bold' } },
  { label: 'Italic', icon: Italic, action: { command: 'italic' } },
  { label: 'Underline', icon: Underline, action: { command: 'underline' } },
  { label: 'Heading', icon: Heading2, action: { command: 'formatBlock', value: 'h2' } },
  { label: 'Paragraph', icon: Pilcrow, action: { command: 'formatBlock', value: 'p' } },
  { label: 'Bulleted list', icon: List, action: { command: 'insertUnorderedList' } },
  { label: 'Numbered list', icon: ListOrdered, action: { command: 'insertOrderedList' } },
  { label: 'Undo', icon: Undo2, action: { command: 'undo' } },
  { label: 'Redo', icon: Redo2, action: { command: 'redo' } },
];

const BUTTON_CLASS =
  'inline-flex h-8 w-8 items-center justify-center rounded-md text-fg-muted hover:bg-surface-2 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export function EmailEditorToolbar({
  onCommand,
  onLink,
}: {
  onCommand: (action: EditorCommand) => void;
  onLink: () => void;
}) {
  const buttons = [
    ...ACTIONS.map(({ label, icon, action }) => ({
      label,
      icon,
      run: () => onCommand(action),
    })),
    { label: 'Insert link', icon: Link2, run: onLink },
  ];
  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      className="flex flex-wrap gap-1 border-b border-line bg-surface p-1.5"
    >
      {buttons.map(({ label, icon: Icon, run }) => (
        <button
          key={label}
          type="button"
          aria-label={label}
          title={label}
          className={BUTTON_CLASS}
          onMouseDown={(event) => event.preventDefault()}
          onClick={run}
        >
          <Icon aria-hidden="true" className="h-4 w-4" />
        </button>
      ))}
    </div>
  );
}
