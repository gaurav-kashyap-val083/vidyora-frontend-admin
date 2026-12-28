import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { EmailTemplateForm } from '@/features/settings/EmailTemplateForm';
import { htmlToMjml } from '@/features/settings/emailBody';
import { adminPanelApi, type EmailTemplate } from '@/lib/api/endpoints/adminPanel';

vi.mock('@/lib/api/endpoints/adminPanel', () => ({
  adminPanelApi: {
    updateEmailTemplate: vi.fn(),
    testEmailTemplate: vi.fn(),
  },
}));

const mockedApi = vi.mocked(adminPanelApi);

const template: EmailTemplate = {
  key: 'welcome',
  subject: 'Welcome',
  body_mjml: '<mjml><mj-body><mj-text>Hi</mj-text></mj-body></mjml>',
  variables: ['display_name'],
  updated_at: '2026-01-01T00:00:00Z',
};

function renderForm(canWrite: boolean, value: EmailTemplate = template) {
  const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <EmailTemplateForm template={value} canWrite={canWrite} />
    </QueryClientProvider>,
  );
}

describe('EmailTemplateForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should show allowed variables as placeholders when the template has variables', () => {
    renderForm(true);
    expect(screen.getByText('{{display_name}}')).toBeInTheDocument();
  });

  it('should show an empty message when the template has no variables', () => {
    renderForm(true, { ...template, variables: [] });
    expect(screen.getByText('No variables for this template.')).toBeInTheDocument();
  });

  it('should disable editing and hide actions when the user cannot write', () => {
    renderForm(false);
    expect(screen.getByLabelText('Subject')).toBeDisabled();
    expect(screen.getByRole('textbox', { name: 'Body' })).toHaveAttribute(
      'contenteditable',
      'false',
    );
    expect(screen.queryByRole('button', { name: 'Save template' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Send test' })).not.toBeInTheDocument();
  });

  it('should save the edited subject and body when Save template is clicked', async () => {
    mockedApi.updateEmailTemplate.mockResolvedValue({ ...template, subject: 'Hello' });
    renderForm(true);

    fireEvent.change(screen.getByLabelText('Subject'), { target: { value: 'Hello' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save template' }));

    expect(await screen.findByText('Template saved.')).toBeInTheDocument();
    expect(mockedApi.updateEmailTemplate).toHaveBeenCalledWith('welcome', {
      subject: 'Hello',
      body_mjml: htmlToMjml('<p>Hi</p>'),
    });
  });

  it('should insert a variable into the body when it is clicked', () => {
    const execCommand = vi.fn(() => true);
    document.execCommand = execCommand;
    renderForm(true);
    fireEvent.click(screen.getByRole('button', { name: '{{display_name}}' }));
    expect(execCommand).toHaveBeenCalledWith('insertText', false, '{{display_name}}');
  });

  it('should disable saving when the body is empty', () => {
    renderForm(true);
    const editor = screen.getByRole('textbox', { name: 'Body' });
    editor.innerHTML = '';
    fireEvent.input(editor);
    expect(screen.getByRole('button', { name: 'Save template' })).toBeDisabled();
  });

  it('should disable saving when the subject is blank', () => {
    renderForm(true);
    fireEvent.change(screen.getByLabelText('Subject'), { target: { value: '  ' } });
    expect(screen.getByRole('button', { name: 'Save template' })).toBeDisabled();
  });

  it('should send a test email when Send test is submitted', async () => {
    mockedApi.testEmailTemplate.mockResolvedValue({ status: 'sent', message: 'Test sent.' });
    renderForm(true);

    fireEvent.change(screen.getByLabelText('Send test of saved template to'), {
      target: { value: 'qa@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send test' }));

    await waitFor(() =>
      expect(mockedApi.testEmailTemplate).toHaveBeenCalledWith('welcome', 'qa@example.com'),
    );
    expect(await screen.findByText('Test sent.')).toBeInTheDocument();
  });
});
