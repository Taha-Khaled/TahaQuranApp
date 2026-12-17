import fs from 'fs';
import path from 'path';
import { licenses, policy, sources, sourcesLine } from '../../src/about/data';
import about from '../../src/about/data/about.json';

// Feature 7, T021 (contracts/about-data.md): about.json is up to date with its inputs.
const lib = require('../../scripts/lib/about.js') as {
  ROOT: string;
  COPY_NOTE: RegExp | string;
  parsePolicy: (md: string) => unknown;
  SOURCES: unknown[];
  jsLicense: (name: string) => {
    id: string;
    version: string;
    text: string;
  };
};

const read = (rel: string) =>
  fs.readFileSync(path.join(lib.ROOT, rel), 'utf8').replace(/\r\n/g, '\n');

type Stored = { id: string; kind: string; text: string; version?: string };
const stored = about.licenses as Stored[];

describe('about.json (feature 7)', () => {
  it('has the policy parsed from docs/privacy-policy.md', () => {
    expect(about.policy).toEqual(
      lib.parsePolicy(read('docs/privacy-policy.md')),
    );
    expect(policy.updated).toBe('17 ديسمبر 2026');
  });

  it('keeps every policy line (except the copy note)', () => {
    const join = (spans: { text: string }[]) => spans.map(x => x.text).join('');
    const texts = (about.policy.blocks as Record<string, unknown>[]).flatMap(
      b => {
        if ('text' in b) return [b.text as string];
        if ('p' in b) return [join(b.p as { text: string }[])];
        if ('ul' in b) return (b.ul as { text: string }[][]).map(join);
        const t = b.table as { head: string[]; rows: string[][] };
        return [...t.head, ...t.rows.flat()];
      },
    );
    const all = texts.join('\n');
    const lines = read('docs/privacy-policy.md')
      .split('\n')
      .map(l => l.trim())
      .filter(l => l && !l.startsWith('>') && !/^\|?[\s|:-]+$/.test(l));
    for (const line of lines) {
      const parts = line.startsWith('|')
        ? line
            .split('|')
            .map(c => c.trim())
            .filter(Boolean)
        : [line.replace(/^#+\s*|^[-*]\s+/, '')];
      for (const part of parts) {
        // Markdown marks: bold and autolinks.
        expect(all).toContain(
          part
            .replace(/\*\*/g, '')
            .replace(/<([^>]+)>/g, '$1')
            .trim(),
        );
      }
    }
  });

  it('lists the 8 Release 1 sources in FR-021 order', () => {
    expect(about.sources).toEqual(lib.SOURCES);
    expect(sources.map(s => s.use)).toEqual([
      'نص المصحف',
      'خط المصحف',
      'حدود الأجزاء والأحزاب',
      'الأذكار: نص حصن المسلم للقحطاني وتخريجه',
      'المدن والمحافظات',
      'حساب مواقيت الصلاة والقبلة',
      'خطوط الواجهة والأذكار',
      'أصوات الأذان',
    ]);
    expect(sources[7]!.name).toBe('تسجيل خاص بتطبيق طه');
    expect(sourcesLine()).toBe('مصادر المحتوى ورخصها · ٨ مصادر');
    const ids = new Set(licenses.map(l => l.id));
    for (const s of sources)
      for (const id of s.licenseIds) expect(ids).toContain(id);
  });

  it('has the texts of licenses/ as they are on disk', () => {
    for (const dir of ['data', 'fonts', 'libraries']) {
      const prefix = { data: 'content', fonts: 'font', libraries: 'library' }[
        dir
      ];
      for (const name of fs.readdirSync(path.join(lib.ROOT, 'licenses', dir))) {
        if (!/\.(md|txt)$/.test(name)) continue;
        const id = `${prefix}:${name.replace(/\.(md|txt)$/, '')}`;
        const entry = stored.find(l => l.id === id);
        expect(entry?.text).toBe(read(`licenses/${dir}/${name}`).trimEnd());
      }
    }
  });

  it('matches the installed JS packages', () => {
    const js = stored.filter(l => l.kind === 'js');
    expect(js.length).toBeGreaterThan(40);
    for (const entry of js) {
      const now = lib.jsLicense(entry.id.slice(3));
      expect({
        id: entry.id,
        version: entry.version,
        text: entry.text,
      }).toEqual({
        id: now.id,
        version: now.version,
        text: now.text,
      });
    }
  });

  it('has a text for every Android license kind', () => {
    const list = JSON.parse(read('data/android-licenses.json')) as {
      texts: Record<string, string>;
      groups: { name: string; license: string }[];
    };
    for (const kind of Object.keys(list.texts)) {
      expect(stored.find(l => l.id === `android-license:${kind}`)?.text).toBe(
        read(list.texts[kind]!).trimEnd(),
      );
    }
    for (const g of list.groups) {
      expect(stored.some(l => l.id === `android:${g.name}`)).toBe(true);
    }
  });
});
