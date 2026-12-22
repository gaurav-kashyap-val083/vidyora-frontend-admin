export type PageToken = number | 'ellipsis-start' | 'ellipsis-end';

export function getPageTokens(page: number, pageCount: number): PageToken[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1);
  const tokens: PageToken[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(pageCount - 1, page + 1);
  if (start > 2) tokens.push('ellipsis-start');
  for (let p = start; p <= end; p += 1) tokens.push(p);
  if (end < pageCount - 1) tokens.push('ellipsis-end');
  tokens.push(pageCount);
  return tokens;
}
