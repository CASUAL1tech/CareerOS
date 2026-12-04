import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const errors: string[] = [];

function slugifyHeading(heading: string): string {
  return heading
    .trim()
    .toLowerCase()
    .replace(/[`*_~]/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function collectHeadingSlugs(markdown: string): Set<string> {
  const slugs = new Set<string>();
  const counts = new Map<string, number>();
  let inFence = false;

  for (const line of markdown.split(/\r?\n/)) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = line.match(/^#{1,6}\s+(.+)$/);
    if (!match) continue;

    const base = slugifyHeading(match[1]);
    const count = counts.get(base) ?? 0;
    counts.set(base, count + 1);
    slugs.add(count === 0 ? base : `${base}-${count}`);
  }
  return slugs;
}

function checkMarkdownFile(relPath: string): number {
  const fullPath = path.join(ROOT, relPath);
  if (!fs.existsSync(fullPath)) {
    errors.push(`Missing expected documentation file: ${relPath}`);
    return 0;
  }

  const content = fs.readFileSync(fullPath, 'utf8');
  const slugs = collectHeadingSlugs(content);
  const lines = content.split(/\r?\n/);

  let inFence = false;
  let linkCount = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNo = i + 1;

    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }

    if (inFence) {
      // Catch accidentally pasted markdown links inside shell/code blocks
      if (/\[https?:\/\/[^\]]+\]\(https?:\/\/[^)]+\)/.test(line)) {
        errors.push(`${relPath}:${lineNo} contains broken Markdown link syntax inside a code block.`);
      }
      continue;
    }

    const lineWithoutInlineCode = line.replace(/`[^`]*`/g, '');
    const linkRegex = /!?\[[^\]]*\]\(([^)]+)\)/g;
    let match: RegExpExecArray | null;
    while ((match = linkRegex.exec(lineWithoutInlineCode)) !== null) {
      linkCount++;
      const target = match[1].trim().split(/\s+/)[0];

      if (/^(javascript|data):/i.test(target)) {
        errors.push(`${relPath}:${lineNo} contains unsafe URL scheme: ${target}`);
        continue;
      }

      if (target.startsWith('#')) {
        const anchor = target.slice(1);
        if (!slugs.has(anchor)) {
          errors.push(`${relPath}:${lineNo} links to missing heading anchor "${target}".`);
        }
        continue;
      }

      if (/^https?:\/\//i.test(target)) {
        try {
          const parsed = new URL(target);
          if (!parsed.hostname) {
            errors.push(`${relPath}:${lineNo} has malformed external URL "${target}".`);
          }
        } catch {
          errors.push(`${relPath}:${lineNo} has invalid external URL "${target}".`);
        }
        continue;
      }

      if (target.startsWith('mailto:')) continue;

      const [filePart] = target.split('#');
      if (filePart) {
        const resolved = path.resolve(path.dirname(fullPath), filePart);
        if (!fs.existsSync(resolved)) {
          errors.push(`${relPath}:${lineNo} links to missing local file "${target}".`);
        }
      }
    }
  }

  if (inFence) {
    errors.push(`${relPath} has an unclosed Markdown fenced code block.`);
  }

  return linkCount;
}

function checkHtmlAndStaticRefs(): number {
  const indexPath = path.join(ROOT, 'index.html');
  if (!fs.existsSync(indexPath)) {
    errors.push('index.html is missing.');
    return 0;
  }
  const html = fs.readFileSync(indexPath, 'utf8');
  let checked = 0;

  const attrRegex = /(?:src|href)=["']([^"']+)["']/g;
  let match: RegExpExecArray | null;
  while ((match = attrRegex.exec(html)) !== null) {
    checked++;
    const ref = match[1].trim();
    if (/^(javascript|data):/i.test(ref)) {
      errors.push(`index.html contains unsafe URL scheme: ${ref}`);
    } else if (/^https?:\/\//i.test(ref)) {
      try {
        new URL(ref);
      } catch {
        errors.push(`index.html contains malformed URL: ${ref}`);
      }
    } else if (ref.startsWith('/')) {
      const localPath = path.join(ROOT, ref.slice(1));
      const publicPath = path.join(ROOT, 'public', ref.slice(1));
      if (!fs.existsSync(localPath) && !fs.existsSync(publicPath)) {
        errors.push(`index.html references missing asset "${ref}".`);
      }
    }
  }

  return checked;
}

const totalChecked =
  checkMarkdownFile('README.md') +
  checkMarkdownFile('security_spec.md') +
  checkHtmlAndStaticRefs();

if (errors.length > 0) {
  console.error(`Link check failed with ${errors.length} error(s):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(`Link check passed offline: ${totalChecked} documentation and entry-point references verified.`);
