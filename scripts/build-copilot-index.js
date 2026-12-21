#!/usr/bin/env node

/**
 * Build the documentation index used by the m3u-editor AI Copilot.
 *
 * Walks each docs version's **\/*.md(x), strips MDX/JSX noise, splits each
 * page into sections by heading, and writes one index per version to
 * static/data/copilot-docs-<version>.json, served at
 * <site>/data/copilot-docs-<version>.json, where the editor's Copilot
 * downloads it. Because the URLs are derived from the files on disk, the
 * Copilot can never point at a page that does not exist.
 *
 * copilot-docs.json is the 0.x index, under the name 0.x (PHP) installs fetch
 * and will always fetch; 1.x (Rust) fetches copilot-docs-1.x.json.
 *
 * Runs automatically before `npm run build` / `npm start` (see package.json).
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUTPUT_DIR = path.join(ROOT, 'static', 'data');
const SITE_URL = 'https://m3ue.sparkison.dev';

// Each docs version: its folder, the route docusaurus.config.js serves it at,
// and the files its index is written to. When 1.x becomes the default version,
// swap the routes here too (1.x to /docs, 0.x to its own path).
const VERSIONS = [
  {
    dir: path.join(ROOT, 'versioned_docs', 'version-0.x'),
    route: '/docs',
    outputs: ['copilot-docs.json', 'copilot-docs-0.x.json'],
  },
  {
    dir: path.join(ROOT, 'docs'),
    route: '/docs/next',
    outputs: ['copilot-docs-1.x.json'],
  },
];

// Bump when the JSON shape changes in a way the editor must know about.
const SCHEMA_VERSION = 1;

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return /\.mdx?$/.test(entry.name) ? [full] : [];
  });
}

/** Minimal frontmatter reader (flat keys plus simple "- item" lists). */
function parseFrontmatter(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { data: {}, body: source };

  const data = {};
  let listKey = null;

  for (const line of match[1].split(/\r?\n/)) {
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && listKey) {
      data[listKey].push(unquote(item[1]));
      continue;
    }
    const pair = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!pair) continue;
    if (pair[2] === '') {
      listKey = pair[1];
      data[listKey] = [];
    } else {
      listKey = null;
      data[pair[1]] = unquote(pair[2]);
    }
  }

  return { data, body: source.slice(match[0].length) };
}

function unquote(value) {
  return value.trim().replace(/^(['"])(.*)\1$/, '$2');
}

/** Same algorithm Docusaurus uses for heading anchors (github-slugger style). */
function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');
}

function cleanInline(text) {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '') // images
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // links -> label
    .replace(/<\/?[A-Za-z][^>]*>/g, ' ') // inline JSX / HTML tags
    .replace(/\{#[\w-]+\}/g, '') // explicit heading ids
    .replace(/[ \t]+/g, ' ')
    .trim();
}

/**
 * Split an MDX body into sections. Code fences are preserved verbatim since
 * config snippets and env vars are often the answer.
 */
function toSections(body, pageTitle) {
  const lines = body.split(/\r?\n/);
  const sections = [];
  let current = { heading: pageTitle, anchor: '', lines: [] };
  let inFence = false;
  let inEsmBlock = false;

  const flush = () => {
    const text = current.lines
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    if (text) sections.push({ heading: current.heading, anchor: current.anchor, text });
  };

  for (const rawLine of lines) {
    const line = rawLine.replace(/\s+$/, '');

    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      current.lines.push(line);
      continue;
    }
    if (inFence) {
      current.lines.push(line);
      continue;
    }

    // MDX import/export statements (possibly multi-line)
    if (inEsmBlock) {
      if (/[;}]\s*$/.test(line) || /from\s+['"].*['"];?\s*$/.test(line)) inEsmBlock = false;
      continue;
    }
    if (/^(import|export)\s/.test(line)) {
      if (!/from\s+['"].*['"];?\s*$/.test(line) && !/;\s*$/.test(line)) inEsmBlock = true;
      continue;
    }

    // Admonition fences (:::tip) keep their content, drop the markers
    if (/^:::/.test(line)) {
      const label = line.match(/^:::(\w+)/);
      if (label) current.lines.push(`${label[1].toUpperCase()}:`);
      continue;
    }

    // Tab labels carry meaning (Discord / Slack / Telegram), so surface them
    const tab = line.match(/<TabItem[^>]*\blabel=["']([^"']+)["']/);
    if (tab) {
      current.lines.push(`**${tab[1]}**`);
      continue;
    }

    // Self-contained JSX lines (components, wrappers) carry no docs text
    if (/^\s*<\/?[A-Z][\w.]*(\s[^>]*)?\/?>\s*$/.test(line)) continue;
    if (/^\s*<!--.*-->\s*$/.test(line)) continue;

    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      const explicitId = heading[2].match(/\{#([\w-]+)\}/);
      const title = cleanInline(heading[2]);

      // The H1 repeats the page title; it only starts the first section.
      if (level === 1) {
        current.heading = title || pageTitle;
        continue;
      }

      // Merge H3/H4 into their parent H2 so sections stay answer-sized,
      // but keep the sub-heading in the text for context.
      if (level >= 3) {
        current.lines.push(`${'#'.repeat(level)} ${title}`);
        continue;
      }

      flush();
      current = {
        heading: title,
        anchor: explicitId ? explicitId[1] : slugify(title),
        lines: [],
      };
      continue;
    }

    current.lines.push(cleanInline(line) === '' ? '' : cleanInlinePreserveCode(line));
  }

  flush();
  return sections;
}

/** Strip links/images/tags but keep list markers, table pipes, and inline code. */
function cleanInlinePreserveCode(line) {
  const parts = line.split(/(`[^`]*`)/);
  return parts
    .map((part, index) => (index % 2 === 1 ? part : cleanInlineKeepSpacing(part)))
    .join('');
}

function cleanInlineKeepSpacing(text) {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<\/?[A-Za-z][^>]*>/g, ' ')
    .replace(/\{#[\w-]+\}/g, '');
}

function buildPage(file, docsDir, route) {
  const relative = path.relative(docsDir, file).split(path.sep).join('/');
  const { data, body } = parseFrontmatter(fs.readFileSync(file, 'utf8'));

  const withoutExt = relative.replace(/\.mdx?$/, '');
  const slug = data.slug
    ? data.slug.replace(/^\//, '')
    : withoutExt.replace(/\/index$/, '').replace(/^index$/, '');
  const title = data.title || (body.match(/^#\s+(.*)$/m) || [])[1] || path.basename(withoutExt);

  return {
    path: withoutExt,
    url: `${SITE_URL}${route}/${slug}`.replace(/\/$/, ''),
    title: cleanInline(title),
    description: data.description || '',
    tags: Array.isArray(data.tags) ? data.tags : [],
    sections: toSections(body, cleanInline(title)),
  };
}

function buildIndex({ dir, route, outputs }) {
  const pages = walk(dir)
    .sort()
    .map((file) => buildPage(file, dir, route))
    .filter((page) => page.sections.length > 0);

  const index = {
    schema: SCHEMA_VERSION,
    generated_at: new Date().toISOString(),
    site_url: SITE_URL,
    pages,
  };

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  const json = JSON.stringify(index);
  const sectionCount = pages.reduce((sum, page) => sum + page.sections.length, 0);
  for (const name of outputs) {
    const output = path.join(OUTPUT_DIR, name);
    fs.writeFileSync(output, json);
    const kb = (fs.statSync(output).size / 1024).toFixed(0);
    console.log(`Copilot docs index: ${pages.length} pages, ${sectionCount} sections, ${kb} KB -> ${path.relative(process.cwd(), output)}`);
  }
}

VERSIONS.forEach(buildIndex);
