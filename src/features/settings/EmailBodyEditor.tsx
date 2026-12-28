import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ClipboardEvent,
  type DragEvent,
} from 'react';

import { EmailEditorToolbar, type EditorCommand } from '@/features/settings/EmailEditorToolbar';
import { EmailLinkForm } from '@/features/settings/EmailLinkForm';
import { sanitizeEmailHtml } from '@/features/settings/emailBody';
import { cn } from '@/lib/utils/cn';

function exec(command: string, value?: string): void {
  if (typeof document.execCommand === 'function') document.execCommand(command, false, value);
}

export interface EmailBodyEditorHandle {
  insertText: (text: string) => void;
}

interface EmailBodyEditorProps {
  label: string;
  initialHtml: string;
  disabled?: boolean;
  onChange: (html: string) => void;
}

export const EmailBodyEditor = forwardRef<EmailBodyEditorHandle, EmailBodyEditorProps>(
  function EmailBodyEditor({ label, initialHtml, disabled = false, onChange }, ref) {
    const labelId = useId();
    const editorRef = useRef<HTMLDivElement>(null);
    const rangeRef = useRef<Range | null>(null);
    const [linking, setLinking] = useState(false);

    useEffect(() => {
      if (editorRef.current) editorRef.current.innerHTML = sanitizeEmailHtml(initialHtml);
    }, [initialHtml]);

    const emit = () => {
      if (editorRef.current) onChange(sanitizeEmailHtml(editorRef.current.innerHTML));
    };

    const rememberSelection = () => {
      const selection = window.getSelection();
      if (selection?.rangeCount && editorRef.current?.contains(selection.anchorNode)) {
        rangeRef.current = selection.getRangeAt(0).cloneRange();
      }
    };

    const restoreSelection = () => {
      const editor = editorRef.current;
      if (!editor) return;
      editor.focus();
      const selection = window.getSelection();
      if (!selection) return;
      let range = rangeRef.current;
      if (!range || !editor.contains(range.startContainer)) {
        range = document.createRange();
        range.selectNodeContents(editor);
        range.collapse(false);
      }
      selection.removeAllRanges();
      selection.addRange(range);
    };

    const run = ({ command, value }: EditorCommand) => {
      if (disabled) return;
      restoreSelection();
      exec(command, value);
      rememberSelection();
      emit();
    };

    useImperativeHandle(ref, () => ({
      insertText: (text: string) => run({ command: 'insertText', value: text }),
    }));

    const onPaste = (event: ClipboardEvent<HTMLDivElement>) => {
      event.preventDefault();
      const html = event.clipboardData.getData('text/html');
      if (html) exec('insertHTML', sanitizeEmailHtml(html));
      else exec('insertText', event.clipboardData.getData('text/plain'));
      emit();
    };

    const onDrop = (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
    };

    const applyLink = (url: string) => {
      setLinking(false);
      restoreSelection();
      if (window.getSelection()?.isCollapsed) {
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.textContent = url;
        exec('insertHTML', link.outerHTML);
      } else {
        exec('createLink', url);
      }
      rememberSelection();
      emit();
    };

    return (
      <div className="space-y-1">
        <span id={labelId} className="block text-xs font-medium text-fg">
          {label}
        </span>
        <div
          className={cn(
            'overflow-hidden rounded-md border border-line bg-surface focus-within:ring-2 focus-within:ring-ring',
            disabled && 'bg-surface-2 opacity-60',
          )}
        >
          {disabled ? null : (
            <EmailEditorToolbar
              onCommand={(action) => {
                rememberSelection();
                run(action);
              }}
              onLink={() => {
                rememberSelection();
                setLinking(true);
              }}
            />
          )}
          {linking ? (
            <EmailLinkForm onApply={applyLink} onCancel={() => setLinking(false)} />
          ) : null}
          <div
            ref={editorRef}
            role="textbox"
            aria-multiline="true"
            aria-labelledby={labelId}
            aria-readonly={disabled}
            contentEditable={!disabled}
            suppressContentEditableWarning
            tabIndex={0}
            className="prose prose-sm min-h-80 max-w-none overflow-y-auto px-3 py-2 text-fg dark:prose-invert focus:outline-none"
            onFocus={() => {
              if (!disabled) exec('defaultParagraphSeparator', 'p');
            }}
            onInput={() => {
              rememberSelection();
              emit();
            }}
            onKeyUp={rememberSelection}
            onMouseUp={rememberSelection}
            onBlur={rememberSelection}
            onPaste={onPaste}
            onDrop={onDrop}
          />
        </div>
      </div>
    );
  },
);
