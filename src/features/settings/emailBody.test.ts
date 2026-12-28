import { describe, expect, it } from 'vitest';

import {
  hasEmailContent,
  htmlToMjml,
  mjmlToHtml,
  safeLinkUrl,
  sanitizeEmailHtml,
} from '@/features/settings/emailBody';

describe('emailBody', () => {
  it('should convert MJML text blocks into paragraphs', () => {
    const mjml = '<mjml><mj-body><mj-text>Hello</mj-text><mj-text>World</mj-text></mj-body></mjml>';
    expect(mjmlToHtml(mjml)).toBe('<p>Hello</p><p>World</p>');
  });

  it('should wrap plain text in a paragraph', () => {
    expect(mjmlToHtml('hello')).toBe('<p>hello</p>');
    expect(mjmlToHtml('')).toBe('');
  });

  it('should round-trip formatted content through MJML', () => {
    const html = '<h2>Hi</h2><p><strong>Bold</strong> {{name}}</p><ul><li>One</li></ul>';
    expect(mjmlToHtml(htmlToMjml(html))).toBe(html);
  });

  it('should drop unsafe markup and normalize tags', () => {
    const html =
      '<div onclick="x()"><b>A</b><script>alert(1)</script><a href="javascript:alert(1)">B</a>' +
      '<a href="https://example.com/">C</a><span style="color:red">D</span></div>';
    expect(sanitizeEmailHtml(html)).toBe(
      '<p><strong>A</strong>B<a href="https://example.com/">C</a>D</p>',
    );
  });

  it('should accept only safe link protocols', () => {
    expect(safeLinkUrl('mailto:a@example.com')).toBe('mailto:a@example.com');
    expect(safeLinkUrl('ftp://example.com')).toBeNull();
    expect(safeLinkUrl('nope')).toBeNull();
  });

  it('should detect whether the body has text', () => {
    expect(hasEmailContent('<p><br></p>')).toBe(false);
    expect(hasEmailContent('<p>Hi</p>')).toBe(true);
  });
});
