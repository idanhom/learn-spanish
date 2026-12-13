/**
 * The backup payload (ARC-10), one format for the file, the share sheet and the restore link:
 * `learn-spanish-backup.1.<schema>.<sha256>.<body>`, where `body` is base64url of `CompressionStream('deflate-raw')`
 * over the UTF-8 JSON `{ "events": [...], "recordings": [...] }` and `sha256` is the lowercase hex digest of the
 * compressed bytes. Decoding checks the format name, the schema (older events migrate, newer are refused) and the
 * hash. Uses only platform APIs (CompressionStream, crypto.subtle), so it runs in the browser and in Node 22.
 */
import { BACKUP_FORMAT, BACKUP_FORMAT_VERSION, EVENT_SCHEMA } from '../config';
import { MigrationError, migrateLog } from '../store/migrations';
import { PERSONAL_TYPES, type AppEvent } from '../store/events';

export interface BackupRecording {
  id: string;
  created: number;
  pinned: boolean;
  mime: string;
  /** Audio bytes, base64url */
  data: string;
  /** The stored recording's other fields (item, task, pin, durMs, voicedDb), when present */
  item?: string;
  task?: string;
  pin?: 'baseline' | 'first';
  durMs?: number;
  voicedDb?: number;
}

export interface BackupData {
  events: AppEvent[];
  recordings: BackupRecording[];
}

export type DecodeError = 'format' | 'newer' | 'hash' | 'corrupt';
export type DecodeResult = { ok: true; data: BackupData; schema: number } | { ok: false; error: DecodeError };

export function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function fromBase64Url(text: string): Uint8Array<ArrayBuffer> {
  if (!/^[A-Za-z0-9_-]*$/.test(text)) throw new Error('not base64url');
  const b64 = text.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (text.length % 4)) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function through(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array<ArrayBuffer>> {
  const piped = new Blob([new Uint8Array(bytes)]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(piped).arrayBuffer());
}

export async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new Uint8Array(bytes));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** What goes into a backup: personal entries and recordings only when the learner ticks the box (ARC-08). */
export function selectForBackup(events: readonly AppEvent[], recordings: readonly BackupRecording[], includePersonal: boolean): BackupData {
  return {
    events: includePersonal ? [...events] : events.filter((e) => !PERSONAL_TYPES.includes(e.type)),
    recordings: includePersonal ? [...recordings] : [],
  };
}

export async function encodeBackup(data: BackupData, schema: number = EVENT_SCHEMA): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify({ events: data.events, recordings: data.recordings }));
  const packed = await through(json, new CompressionStream('deflate-raw'));
  return [BACKUP_FORMAT, BACKUP_FORMAT_VERSION, schema, await sha256Hex(packed), toBase64Url(packed)].join('.');
}

export async function decodeBackup(payload: string): Promise<DecodeResult> {
  const parts = payload.trim().split('.');
  if (parts.length !== 5) return { ok: false, error: 'format' };
  const [name, version, schemaText, hash, body] = parts as [string, string, string, string, string];
  const schema = Number(schemaText);
  if (name !== BACKUP_FORMAT || version !== String(BACKUP_FORMAT_VERSION) || !Number.isInteger(schema) || schema < 1 || !/^[0-9a-f]{64}$/.test(hash)) {
    return { ok: false, error: 'format' };
  }
  if (schema > EVENT_SCHEMA) return { ok: false, error: 'newer' };
  let packed: Uint8Array<ArrayBuffer>;
  try {
    packed = fromBase64Url(body);
  } catch {
    return { ok: false, error: 'format' };
  }
  if ((await sha256Hex(packed)) !== hash) return { ok: false, error: 'hash' };
  try {
    const raw = JSON.parse(new TextDecoder().decode(await through(packed, new DecompressionStream('deflate-raw')))) as { events?: unknown; recordings?: unknown };
    if (!Array.isArray(raw.events)) return { ok: false, error: 'corrupt' };
    const recordings = Array.isArray(raw.recordings) ? (raw.recordings as BackupRecording[]) : [];
    return { ok: true, data: { events: migrateLog(raw.events), recordings }, schema };
  } catch (e) {
    if (e instanceof MigrationError && /newer/.test(e.message)) return { ok: false, error: 'newer' };
    return { ok: false, error: 'corrupt' };
  }
}
