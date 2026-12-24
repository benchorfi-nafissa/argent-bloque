import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { build } from 'vite';
import { beforeAll, describe, expect, it } from 'vitest';

/**
 * URLs statiques autorisées dans dist/ :
 * uniquement des espaces de noms XML/SVG et des liens de documentation
 * contenus dans les messages d'erreur internes de React (aucune requête réseau).
 */
const ALLOWED_DIST_URL_PREFIXES = [
  'http://www.w3.org/2000/svg',
  'http://www.w3.org/1998/Math/MathML',
  'http://www.w3.org/1999/xlink',
  'http://www.w3.org/XML/1998/namespace',
  // React/TC39/MDN/WebKit documentation embedded in framework messages.
  // These strings are not requests: CSP connect-src is 'none'.
  'https://github.com/facebook/react/issues',
  'https://react.dev/errors',
  'https://react.dev/link/',
  'https://react.dev/warnings/',
  'https://fb.me/react-',
  'https://reactjs.org/link/react-polyfills',
  'https://github.com/tc39/proposal-import-attributes',
  'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/template',
  'https://bugs.webkit.org/show_bug.cgi',
];

function collectFiles(dir: string, extensions: string[]): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    if (statSync(fullPath).isDirectory()) {
      results.push(...collectFiles(fullPath, extensions));
    } else if (extensions.some((ext) => fullPath.endsWith(ext))) {
      results.push(fullPath);
    }
  }
  return results;
}

describe('T13 — garanties de confidentialité du build', () => {
  beforeAll(async () => {
    if (!existsSync('dist/index.html')) {
      await build();
    }
  }, 30_000);

  it('injecte la politique CSP stricte dans dist/index.html et dist/_headers', () => {
    const html = readFileSync('dist/index.html', 'utf8');
    expect(html).toContain('http-equiv="Content-Security-Policy"');
    expect(html).toContain("connect-src 'none'");
    expect(html).toContain("default-src 'self'");

    const headers = readFileSync('dist/_headers', 'utf8');
    expect(headers).toContain('Content-Security-Policy:');
    expect(headers).toContain("connect-src 'none'");
  });

  it('ne contient aucune URL externe hors exceptions commentées dans dist/', () => {
    const files = collectFiles('dist', ['.html', '.js', '.css']);
    const urlPattern = /https?:\/\/[^\s"'`)\\<>]+/g;
    const unexpected: string[] = [];

    for (const file of files) {
      const content = readFileSync(file, 'utf8');
      const matches = content.match(urlPattern) ?? [];
      for (const url of matches) {
        const allowed = ALLOWED_DIST_URL_PREFIXES.some((prefix) =>
          url.startsWith(prefix),
        );
        if (!allowed) {
          unexpected.push(`${file}: ${url}`);
        }
      }
    }

    expect(unexpected).toEqual([]);
  });

  it('ne contient aucun console.log dans src/', () => {
    const sourceFiles = collectFiles('src', ['.ts', '.tsx']).filter(
      (file) => !file.endsWith('.test.ts') && !file.endsWith('.test.tsx'),
    );
    const matches: string[] = [];

    for (const file of sourceFiles) {
      const content = readFileSync(file, 'utf8');
      if (/\bconsole\.log\s*\(/.test(content)) {
        matches.push(file);
      }
    }

    expect(matches).toEqual([]);
  });
});
