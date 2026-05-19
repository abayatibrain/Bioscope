export type OutputFormat = 'json' | 'table' | 'markdown';

export function render(data: unknown, format: OutputFormat): string {
  switch (format) {
    case 'json':
      return JSON.stringify(data, null, 2);
    case 'markdown':
      return toMarkdown(data);
    case 'table':
      return toTable(data);
  }
}

function toMarkdown(data: unknown): string {
  if (Array.isArray(data) && data.length > 0 && typeof data[0] === 'object') {
    const rows = data as Record<string, unknown>[];
    const cols = Object.keys(rows[0] ?? {});
    const header = `| ${cols.join(' | ')} |`;
    const sep = `| ${cols.map(() => '---').join(' | ')} |`;
    const body = rows.map((r) => `| ${cols.map((c) => String(r[c] ?? '')).join(' | ')} |`).join('\n');
    return [header, sep, body].join('\n');
  }
  return '```json\n' + JSON.stringify(data, null, 2) + '\n```';
}

function toTable(data: unknown): string {
  if (!Array.isArray(data) || data.length === 0) return String(data);
  const rows = data as Record<string, unknown>[];
  const cols = Object.keys(rows[0] ?? {});
  const widths = cols.map((c) =>
    Math.max(c.length, ...rows.map((r) => String(r[c] ?? '').length)),
  );
  const fmt = (vals: string[]) => vals.map((v, i) => v.padEnd(widths[i] ?? 0)).join('  ');
  return [
    fmt(cols),
    fmt(widths.map((w) => '-'.repeat(w))),
    ...rows.map((r) => fmt(cols.map((c) => String(r[c] ?? '')))),
  ].join('\n');
}
