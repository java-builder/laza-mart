import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const rootDir = process.cwd();
const envFilePath = resolve(rootDir, '.env');
const outputPath = resolve(rootDir, 'public/env.js');

function loadDotEnv(filePath) {
  if (!existsSync(filePath)) {
    return;
  }

  const content = readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) {
      continue;
    }

    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) {
      continue;
    }

    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadDotEnv(envFilePath);

const runtimeEnv = {
  apiUrl: process.env.API_URL || 'http://localhost:8080/api/v1',
};

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, `window.__env = ${JSON.stringify(runtimeEnv, null, 2)};\n`, 'utf8');

console.log(`[env] Generated ${outputPath} (apiUrl=${runtimeEnv.apiUrl})`);

