#!/usr/bin/env node
/**
 * Markdown Utils CLI - File info, front matter, links, outline
 */

import fs from 'fs';

function getFrontMatter(content) {
  const m = content.match(/^---\n([\s\S]*?)\n---/);
  return m ? m[1] : null;
}

function getStats(content) {
  return {
    words: content.split(/\s+/).filter(w => w).length,
    headings: (content.match(/^#{1,6}\s/gm) || []).length,
    links: (content.match(/\[([^\]]+)\]\([^)]+\)/g) || []).length,
    codeBlocks: (content.match(/```[\s\S]*?```/g) || []).length
  };
}

function getOutline(content) {
  return content.split('\n')
    .map(l => l.match(/^(#{1,6})\s+(.+)$/))
    .filter(m => m)
    .map(m => ({ level: m[1].length, title: m[2] }));
}

function getLinks(content) {
  const links = [];
  const regex = /\[([^\]]+)\]\(([^)]+)\)/g;
  let m;
  while ((m = regex.exec(content)) !== null) {
    links.push({ text: m[1], url: m[2] });
  }
  return links;
}

const args = process.argv.slice(2);
const cmd = args[0];
const filePath = args[1];

if (!filePath) {
  console.log(`
Markdown Utils

Commands:
  info <file>     Show statistics
  extract <file>  Show front matter
  links <file>    List all links
  outline <file>  Show heading hierarchy
`);
  process.exit(1);
}

if (!fs.existsSync(filePath)) {
  console.log('File not found');
  process.exit(1);
}

const content = fs.readFileSync(filePath, 'utf-8');

if (cmd === 'info') {
  const fm = getFrontMatter(content);
  const s = getStats(content);
  console.log('\nFile Info\n');
  console.log(`  Front Matter: ${fm ? 'Yes' : 'No'}`);
  console.log(`  Words: ${s.words}`);
  console.log(`  Headings: ${s.headings}`);
  console.log(`  Links: ${s.links}`);
  console.log(`  Code Blocks: ${s.codeBlocks}\n`);
} else if (cmd === 'extract') {
  console.log('\nFront Matter\n');
  console.log(getFrontMatter(content) || 'None found\n');
} else if (cmd === 'links') {
  const links = getLinks(content);
  console.log('\nLinks\n');
  links.forEach(l => console.log(`  [${l.text}](${l.url})`));
  console.log(`\nTotal: ${links.length}\n`);
} else if (cmd === 'outline') {
  const outline = getOutline(content);
  console.log('\nOutline\n');
  outline.forEach(o => console.log('  ' + '  '.repeat(o.level-1) + '└─ ' + o.title));
  console.log();
} else {
  console.log('Unknown command');
}
