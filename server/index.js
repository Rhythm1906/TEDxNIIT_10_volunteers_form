import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import XLSX from 'xlsx';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const port = Number(process.env.PORT || 3001);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const dataDir = path.join(rootDir, 'data');
const configuredPath = process.env.EXPORT_FILE_PATH;
const exportPath = configuredPath
  ? path.resolve(rootDir, configuredPath)
  : path.join(dataDir, `volunteer_list.${(process.env.EXPORT_FORMAT || 'xlsx').toLowerCase() === 'csv' ? 'csv' : 'xlsx'}`);
const exportFormat = path.extname(exportPath).toLowerCase() === '.csv' ? 'csv' : 'xlsx';
const sheetName = 'Volunteers';
const teamColumns = ['capture', 'tech', 'design', 'operations', 'experience'];
const teamLabelToId = new Map([
  ['capture team', 'capture'],
  ['tech team', 'tech'],
  ['design team', 'design'],
  ['operations team', 'operations'],
  ['experience team', 'experience'],
]);

app.use(cors());
app.use(express.json({ limit: '1mb' }));

function normalizeText(value) {
  return String(value || '').trim();
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePhone(phone) {
  return /^[+()\d\s-]{8,}$/.test(phone);
}

function formatIstTimestamp(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const values = Object.fromEntries(parts.filter((part) => part.type !== 'literal').map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day} ${values.hour}:${values.minute}:${values.second} IST`;
}

function normalizeIstTimestamp(value) {
  const text = normalizeText(value);
  if (!text) {
    return formatIstTimestamp();
  }

  if (text.endsWith('IST')) {
    return text;
  }

  const parsedDate = new Date(text);
  if (Number.isNaN(parsedDate.getTime())) {
    return text;
  }

  return formatIstTimestamp(parsedDate);
}

function buildRecord(body) {
  return {
    time: formatIstTimestamp(),
    name: normalizeText(body.fullName),
    'enroll no': normalizeText(body.enrollmentNumber),
    ph: normalizeText(body.phone),
    email: normalizeText(body.email).toLowerCase(),
    selectedTeams: Array.isArray(body.selectedTeams) ? body.selectedTeams.map((item) => normalizeText(item)).filter(Boolean) : [],
  };
}

function isModernRow(row) {
  return Object.prototype.hasOwnProperty.call(row, 'time') && Object.prototype.hasOwnProperty.call(row, 'name');
}

function getTeamId(value) {
  const normalized = normalizeText(value).toLowerCase();
  if (!normalized) {
    return null;
  }

  if (teamColumns.includes(normalized)) {
    return normalized;
  }

  if (teamLabelToId.has(normalized)) {
    return teamLabelToId.get(normalized);
  }

  return normalized.replace(/\s+team$/, '');
}

function hydrateModernRow(row) {
  const hydrated = {
    time: normalizeIstTimestamp(row.time),
    name: normalizeText(row.name),
    'enroll no': normalizeText(row['enroll no']),
    ph: normalizeText(row.ph),
    email: normalizeText(row.email).toLowerCase(),
  };

  for (const teamId of teamColumns) {
    hydrated[teamId] = normalizeText(row[teamId]).toUpperCase() === 'YES' ? 'YES' : '';
  }

  return hydrated;
}

function isValidRow(row) {
  return Boolean(row.time && row.name && row['enroll no'] && row.ph && row.email);
}

function migrateLegacyRows(rows) {
  const groupedRows = new Map();

  for (const row of rows) {
    if (isModernRow(row)) {
      const hydrated = hydrateModernRow(row);
      if (!isValidRow(hydrated)) {
        continue;
      }

      groupedRows.set(`${hydrated.time}|${hydrated.name}|${hydrated['enroll no']}|${hydrated.ph}|${hydrated.email}`, hydrated);
      continue;
    }

    const submittedAt = normalizeIstTimestamp(row.submittedAt || row.time || formatIstTimestamp());
    const name = normalizeText(row.fullName || row.name);
    const enrollmentNumber = normalizeText(row.enrollmentNumber || row['enroll no']);
    const phone = normalizeText(row.phone || row.ph);
    const email = normalizeText(row.email).toLowerCase();
    const key = `${submittedAt}|${name}|${enrollmentNumber}|${phone}|${email}`;

    if (!name || !enrollmentNumber || !phone || !email) {
      continue;
    }

    if (!groupedRows.has(key)) {
      const migrated = {
        time: submittedAt,
        name,
        'enroll no': enrollmentNumber,
        ph: phone,
        email,
      };

      for (const teamId of teamColumns) {
        migrated[teamId] = '';
      }

      groupedRows.set(key, migrated);
    }

    const teamId = getTeamId(row.team || row.selectedTeams || row.selected);
    const selected = normalizeText(row.selected).toUpperCase() === 'YES';
    if (teamId && selected) {
      groupedRows.get(key)[teamId] = 'YES';
    }

    if (typeof row.selectedTeams === 'string') {
      const selectedTeamId = getTeamId(row.selectedTeams);
      if (selectedTeamId && teamColumns.includes(selectedTeamId)) {
        groupedRows.get(key)[selectedTeamId] = 'YES';
      }
    }

    if (Array.isArray(row.selectedTeams)) {
      for (const selectedTeam of row.selectedTeams) {
        const selectedTeamId = getTeamId(selectedTeam);
        if (selectedTeamId && teamColumns.includes(selectedTeamId)) {
          groupedRows.get(key)[selectedTeamId] = 'YES';
        }
      }
    }
  }

  return [...groupedRows.values()];
}

function serializeRows(rows) {
  return rows.map((row) => {
    const serialized = {
      time: normalizeIstTimestamp(row.time),
      name: normalizeText(row.name),
      'enroll no': normalizeText(row['enroll no']),
      ph: normalizeText(row.ph),
      email: normalizeText(row.email).toLowerCase(),
    };

    for (const teamId of teamColumns) {
      serialized[teamId] = normalizeText(row[teamId]).toUpperCase() === 'YES' ? 'YES' : '';
    }

    return serialized;
  });
}

async function loadRows() {
  if (!fs.existsSync(exportPath)) {
    return [];
  }

  const workbook = XLSX.readFile(exportPath);
  const firstSheet = workbook.SheetNames[0];
  if (!firstSheet) {
    return [];
  }

  const rows = XLSX.utils.sheet_to_json(workbook.Sheets[firstSheet], { defval: '' });
  return migrateLegacyRows(rows);
}

async function saveRows(rows) {
  await fsp.mkdir(path.dirname(exportPath), { recursive: true });
  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.json_to_sheet(serializeRows(rows));

  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

  if (exportFormat === 'csv') {
    const csv = XLSX.utils.sheet_to_csv(worksheet);
    await fsp.writeFile(exportPath, csv, 'utf8');
    return;
  }

  XLSX.writeFile(workbook, exportPath);
}

app.get('/api/health', (_request, response) => {
  response.json({ ok: true, exportFormat, exportPath });
});

app.get('/api/submissions/export', async (_request, response) => {
  if (!fs.existsSync(exportPath)) {
    response.status(404).json({ message: 'No submission file exists yet.' });
    return;
  }

  response.download(exportPath);
});

app.post('/api/submissions', async (request, response) => {
  const record = buildRecord(request.body);
  try {
    const debugPath = path.join(dataDir, 'phone-debug.log');
    fs.appendFileSync(debugPath, JSON.stringify({ t: new Date().toISOString(), ph: record.ph, body: request.body }) + '\n');
  } catch (e) {
    console.error('DEBUG: failed to write phone-debug.log ->', e && e.message ? e.message : String(e));
  }

  if (!record.name || !record['enroll no'] || !record.ph || !record.email) {
    response.status(400).json({ message: 'All fields are required.' });
    return;
  }

  if (!validatePhone(record.ph)) {
    response.status(400).json({ message: 'Please enter a valid phone number.', received: record.ph });
    return;
  }

  if (!validateEmail(record.email)) {
    response.status(400).json({ message: 'Please enter a valid email address.' });
    return;
  }

  if (!record.selectedTeams.length) {
    response.status(400).json({ message: 'Select at least one team.' });
    return;
  }

  try {
    const rows = await loadRows();
    const nextRow = {
      time: record.time,
      name: record.name,
      'enroll no': record['enroll no'],
      ph: record.ph,
      email: record.email,
    };

    for (const teamId of teamColumns) {
      nextRow[teamId] = record.selectedTeams.includes(teamId) ? 'YES' : '';
    }

    rows.push(nextRow);
    await saveRows(rows);

    response.status(201).json({
      message: `Your response have been submitted. The volunteer sheet is now stored as ${path.basename(exportPath)}.`,
      exportFormat,
    });
  } catch (error) {
    response.status(500).json({
      message: 'Unable to save the response right now.',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));

  app.use((request, response, next) => {
    if (request.method !== 'GET' || request.path.startsWith('/api')) {
      next();
      return;
    }

    response.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(port, () => {
  console.log(`TEDxNIIT server running on http://localhost:${port}`);
  console.log(`Export file: ${exportPath}`);
});
