import { Permission, PermissionKey, SERVER_BOOST_LEVELS, BoostLevel } from '@vortex/types';

// ─── Permission Utilities ─────────────────────────────────────────────────────

export function hasPermission(userPermissions: bigint, flag: bigint): boolean {
  if (userPermissions & Permission.ADMINISTRATOR) return true;
  return (userPermissions & flag) === flag;
}

export function hasAnyPermission(userPermissions: bigint, ...flags: bigint[]): boolean {
  if (userPermissions & Permission.ADMINISTRATOR) return true;
  return flags.some((f) => (userPermissions & f) === f);
}

export function combinePermissions(...flags: bigint[]): bigint {
  return flags.reduce((acc, f) => acc | f, 0n);
}

export function serializePermissions(bits: bigint): string {
  return bits.toString();
}

export function deserializePermissions(str: string): bigint {
  return BigInt(str);
}

// ─── Snowflake ID ─────────────────────────────────────────────────────────────

const EPOCH = 1704067200000n; // 2024-01-01T00:00:00.000Z
let sequence = 0n;

export function generateSnowflake(): string {
  const now = BigInt(Date.now()) - EPOCH;
  const id = (now << 22n) | (1n << 17n) | sequence;
  sequence = (sequence + 1n) & 0x1ffn;
  return id.toString();
}

export function snowflakeToDate(snowflake: string): Date {
  const id = BigInt(snowflake);
  return new Date(Number((id >> 22n) + EPOCH));
}

// ─── Boost Level ──────────────────────────────────────────────────────────────

export function getBoostLevel(boostCount: number): BoostLevel {
  if (boostCount >= SERVER_BOOST_LEVELS[3].minBoosts) return 3;
  if (boostCount >= SERVER_BOOST_LEVELS[2].minBoosts) return 2;
  if (boostCount >= SERVER_BOOST_LEVELS[1].minBoosts) return 1;
  return 0;
}

export function getNextBoostLevel(currentLevel: BoostLevel): BoostLevel | null {
  const next = (currentLevel + 1) as BoostLevel;
  return next <= 3 ? next : null;
}

export function boostsNeededForNextLevel(currentBoosts: number): number | null {
  const nextLevel = getNextBoostLevel(getBoostLevel(currentBoosts));
  if (!nextLevel) return null;
  return SERVER_BOOST_LEVELS[nextLevel].minBoosts - currentBoosts;
}

// ─── Formatting ───────────────────────────────────────────────────────────────

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

export function formatRelativeTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const diff = Date.now() - d.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return 'şimdi';
  if (minutes < 60) return `${minutes}dk önce`;
  if (hours < 24) return `${hours}sa önce`;
  if (days < 7) return `${days}g önce`;
  return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatMessageTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
}

export function formatMessageDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);

  if (d.toDateString() === now.toDateString()) return 'Bugün';
  if (d.toDateString() === yesterday.toDateString()) return 'Dün';
  return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
}

// ─── String Utilities ─────────────────────────────────────────────────────────

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return `${str.slice(0, maxLength - 3)}...`;
}

export function generateTag(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

// ─── Message Parsing ──────────────────────────────────────────────────────────

export interface ParsedContent {
  text: string;
  mentions: string[];     // user IDs
  roleMentions: string[]; // role IDs
  channelMentions: string[]; // channel IDs
}

const USER_MENTION_REGEX = /<@!?(\d+)>/g;
const ROLE_MENTION_REGEX = /<@&(\d+)>/g;
const CHANNEL_MENTION_REGEX = /<#(\d+)>/g;

export function parseMessageContent(content: string): ParsedContent {
  const mentions: string[] = [];
  const roleMentions: string[] = [];
  const channelMentions: string[] = [];

  let m: RegExpExecArray | null;
  while ((m = USER_MENTION_REGEX.exec(content)) !== null) mentions.push(m[1]!);
  while ((m = ROLE_MENTION_REGEX.exec(content)) !== null) roleMentions.push(m[1]!);
  while ((m = CHANNEL_MENTION_REGEX.exec(content)) !== null) channelMentions.push(m[1]!);

  return { text: content, mentions, roleMentions, channelMentions };
}

// ─── URL / Media ──────────────────────────────────────────────────────────────

const IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'gif', 'webp', 'avif', 'svg']);
const VIDEO_EXTENSIONS = new Set(['mp4', 'webm', 'ogg', 'mov']);
const AUDIO_EXTENSIONS = new Set(['mp3', 'wav', 'ogg', 'flac', 'aac']);

export function getFileType(filename: string): 'image' | 'video' | 'audio' | 'other' {
  const ext = filename.split('.').pop()?.toLowerCase() ?? '';
  if (IMAGE_EXTENSIONS.has(ext)) return 'image';
  if (VIDEO_EXTENSIONS.has(ext)) return 'video';
  if (AUDIO_EXTENSIONS.has(ext)) return 'audio';
  return 'other';
}

export function isGif(url: string): boolean {
  return url.toLowerCase().endsWith('.gif');
}

// ─── Color ────────────────────────────────────────────────────────────────────

export function numberToHex(color: number): string {
  return `#${color.toString(16).padStart(6, '0')}`;
}

export function hexToNumber(hex: string): number {
  return parseInt(hex.replace('#', ''), 16);
}
