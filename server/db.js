import fs from 'node:fs';
import path from 'node:path';

// Almacenamiento sencillo en un fichero JSON (escritura atómica).
export const DATA_DIR = path.resolve(process.env.DATA_DIR || 'data');
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const FILE = path.join(DATA_DIR, 'db.json');

let state = null;

export function load() {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  state = fs.existsSync(FILE)
    ? JSON.parse(fs.readFileSync(FILE, 'utf8'))
    : { users: [], nextUserId: 1, config: {} };
  state.users ??= [];
  state.nextUserId ??= 1;
  state.config ??= {};
  return state;
}

export function db() {
  if (!state) load();
  return state;
}

export function save() {
  const tmp = `${FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2));
  fs.renameSync(tmp, FILE);
}
