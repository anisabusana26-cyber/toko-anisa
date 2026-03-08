import fs from 'fs';
import path from 'path';

const replacements = {
  '#F9F9F8': '#eff6ff',
  '#EAEAEA': '#bfdbfe',
  '#1C1C1C': '#1e3a8a',
  '#F5F5F5': '#dbeafe',
  '#878787': '#3b82f6',
  '#A1A1A1': '#60a5fa',
  '#F0F0F0': '#dbeafe',
  '#333333': '#1e40af',
  '#6B6B6B': '#2563eb',
  '#2A6F5D': '#059669',
  '#1E5245': '#047857',
  '#E65F2B': '#e11d48',
  '#CC5426': '#be123c',
  '#FFF5F2': '#ffe4e6',
  '#FADCD1': '#fecdd3'
};

function replaceInFile(filePath: string) {
  let content = fs.readFileSync(filePath, 'utf8');
  for (const [key, value] of Object.entries(replacements)) {
    content = content.replace(new RegExp(key, 'g'), value);
  }
  fs.writeFileSync(filePath, content);
}

function walkDir(dir: string) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walkDir(fullPath);
    } else if (fullPath.endsWith('.tsx')) {
      replaceInFile(fullPath);
    }
  }
}

walkDir('./src');
console.log('Colors replaced successfully!');
