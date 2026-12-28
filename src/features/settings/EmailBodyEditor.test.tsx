import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { EmailBodyEditor, type EmailBodyEditorHandle } from '@/features/settings/EmailBodyEditor';

const execCommand = vi.fn(() => true);

function renderEditor(disabled = false) {
  const onChange = vi.fn();
  const ref = createRef<EmailBodyEditorHandle>();
  render(
    <EmailBodyEditor
      ref={ref}
      label="Body"
      initialHtml="<p>Hello</p>"
      disabled={disabled}
      onChange={onChange}
    />,
  );
  return { onChange, ref, editor: screen.getByRole('textbox', { name: 'Body' }) };
}

describe('EmailBodyEditor', () => {
  beforeEach(() => {
    execCommand.mockClear();
    document.execCommand = execCommand;
  });

  it('should run the formatting command when a toolbar button is clicked', () => {
    renderEditor();
    fireEvent.click(screen.getByRole('button', { name: 'Bold' }));
    fireEvent.click(screen.getByRole('button', { name: 'Heading' }));
    expect(execCommand).toHaveBeenCalledWith('bold', false, undefined);
    expect(execCommand).toHaveBeenCalledWith('formatBlock', false, 'h2');
  });

  it('should emit sanitized HTML when content changes', () => {
    const { editor, onChange } = renderEditor();
    editor.innerHTML = '<div><b>Hi</b><img src="x"></div>';
    fireEvent.input(editor);
    expect(onChange).toHaveBeenCalledWith('<p><strong>Hi</strong></p>');
  });

  it('should insert text through the editor handle', () => {
    const { ref } = renderEditor();
    ref.current?.insertText('{{name}}');
    expect(execCommand).toHaveBeenCalledWith('insertText', false, '{{name}}');
  });

  it('should sanitize pasted HTML', () => {
    const { editor } = renderEditor();
    fireEvent.paste(editor, {
      clipboardData: {
        getData: (type: string) => (type === 'text/html' ? '<i>x</i><script>1</script>' : 'x'),
      },
    });
    expect(execCommand).toHaveBeenCalledWith('insertHTML', false, '<em>x</em>');
  });

  it('should validate and insert a link', () => {
    renderEditor();
    fireEvent.click(screen.getByRole('button', { name: 'Insert link' }));
    const input = screen.getByLabelText('Link URL');
    fireEvent.change(input, { target: { value: 'javascript:alert(1)' } });
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(screen.getByText(/Enter a valid/)).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'https://example.com/' } });
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(execCommand).toHaveBeenCalledWith(
      'insertHTML',
      false,
      '<a href="https://example.com/">https://example.com/</a>',
    );
  });

  it('should be read-only when disabled', () => {
    const { editor } = renderEditor(true);
    expect(editor).toHaveAttribute('contenteditable', 'false');
    expect(screen.queryByRole('toolbar')).not.toBeInTheDocument();
  });
});
