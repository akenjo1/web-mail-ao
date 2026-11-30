
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Mail,
  Copy,
  Check,
  CheckCheck,
  RefreshCw,
  Plus,
  Trash2,
  Key,
  Link2,
  Inbox,
  Search,
  ShieldCheck,
  Sparkles,
  ChevronDown,
  Send,
  Layers,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Archive,
  X,
  Lock,
  Clock,
  Moon,
  Sun,
  Wifi,
  WifiOff,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  Filter,
  ArrowLeft,
  MailOpen,
  Globe,
  Users,
  UserCheck,
  HelpCircle,
} from 'lucide-react';

// Kết nối trực tiếp tới Cloudflare Worker API thật của bạn
const API_BASE = 'https://mailao-api.tuanpham10051978.workers.dev';

// Khóa lưu trữ cục bộ
const STORAGE_READ_KEY = 'vmail_read_msg_ids_v1';
const STORAGE_UNREAD_KEY = 'vmail_unread_msg_ids_v1';
const STORAGE_DELETED_MAILBOX_KEY = 'vmail_deleted_mailboxes_v1';
const STORAGE_DOMAIN_TOKENS_KEY = 'vmail_private_domain_tokens_v1';

// Danh sách Domain hệ thống mặc định
const DEFAULT_DOMAINS = [
  {
    domain: 'gmailaotrail.ggff.net',
    label: 'Domain chính • Đã kết nối MX nhận mail thật',
    badge: 'LIVE',
    visibility: 'default',
  },
];

// Cơ sở dữ liệu nhận diện thương hiệu (Web/App) có Icon SVG riêng
const KNOWN_APPS_DB = {
  capcut: {
    id: 'capcut',
    name: 'CapCut',
    keywords: ['capcut', 'capcut.com', 'capcut.net', 'viamaker'],
    color: '#111827',
    bgLight: '#F1F5F9',
    bgDark: 'rgba(255, 255, 255, 0.14)',
    renderIcon: (size = 15) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 7.5L16.5 14.5a2 2 0 0 1 0 3.5L8 22" />
        <path d="M4 16.5L16.5 9.5a2 2 0 0 0 0-3.5L8 2" />
        <path d="M19 6.5L12 12l7 5.5" />
      </svg>
    ),
  },
  opera: {
    id: 'opera',
    name: 'Opera',
    keywords: ['opera', 'opera.com', 'operasoftware', 'opera gx', 'opera one'],
    color: '#FF1B2D',
    bgLight: '#FFE9EC',
    bgDark: 'rgba(255, 27, 45, 0.2)',
    renderIcon: (size = 15) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 1C5.925 1 1 5.925 1 12s4.925 11 11 11 11-4.925 11-11S18.075 1 12 1zm0 18.2c-2.95 0-5.1-3.15-5.1-7.2S9.05 4.8 12 4.8s5.1 3.15 5.1 7.2-2.15 7.2-5.1 7.2z" />
      </svg>
    ),
  },
  spotify: {
    id: 'spotify',
    name: 'Spotify',
    keywords: ['spotify', 'spotify.com'],
    color: '#1DB954',
    bgLight: '#E8F8EE',
    bgDark: 'rgba(29, 185, 84, 0.2)',
    renderIcon: (size = 15) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
      </svg>
    ),
  },
  facebook: {
    id: 'facebook',
    name: 'Facebook',
    keywords: ['facebook', 'facebookmail', 'fb.com', 'meta.com'],
    color: '#1877F2',
    bgLight: '#E7F3FF',
    bgDark: 'rgba(24, 119, 242, 0.2)',
    renderIcon: (size = 15) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  google: {
    id: 'google',
    name: 'Google',
    keywords: ['google', 'gmail.com', 'accounts.google', 'youtube'],
    color: '#EA4335',
    bgLight: '#FDEDED',
    bgDark: 'rgba(234, 67, 53, 0.2)',
    renderIcon: (size = 15) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" />
      </svg>
    ),
  },
  tiktok: {
    id: 'tiktok',
    name: 'TikTok',
    keywords: ['tiktok', 'tiktok.com'],
    color: '#FE2C55',
    bgLight: '#FFEAEE',
    bgDark: 'rgba(254, 44, 85, 0.2)',
    renderIcon: (size = 15) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
      </svg>
    ),
  },
  openai: {
    id: 'openai',
    name: 'ChatGPT',
    keywords: ['openai', 'chatgpt'],
    color: '#10A37F',
    bgLight: '#E6F7F2',
    bgDark: 'rgba(16, 163, 127, 0.2)',
    renderIcon: (size = 15) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 2a4.5 4.5 0 0 0-3.89 2.25L4.22 11a4.5 4.5 0 0 0 0 4.5l3.89 6.75a4.5 4.5 0 0 0 7.78 0l3.89-6.75a4.5 4.5 0 0 0 0-4.5L15.89 4.25A4.5 4.5 0 0 0 12 2Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    ),
  },
  github: {
    id: 'github',
    name: 'GitHub',
    keywords: ['github', 'github.com'],
    color: '#24292F',
    bgLight: '#F0F2F5',
    bgDark: 'rgba(255, 255, 255, 0.14)',
    renderIcon: (size = 15) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
      </svg>
    ),
  },
  netflix: {
    id: 'netflix',
    name: 'Netflix',
    keywords: ['netflix', 'netflix.com'],
    color: '#E50914',
    bgLight: '#FDE8E9',
    bgDark: 'rgba(229, 9, 20, 0.2)',
    renderIcon: (size = 15) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M5.398 0v.006c3.028 8.556 5.37 15.175 8.348 23.596 2.344.058 4.85.398 4.854.398-2.8-7.924-5.923-16.747-8.487-24zm8.489 0v9.63L18.6 22.951c-.043-7.86-.004-15.913.002-22.95zM5.398 1.05V24c1.873-.225 2.81-.312 4.715-.398v-9.22z" />
      </svg>
    ),
  },
  shopee: {
    id: 'shopee',
    name: 'Shopee',
    keywords: ['shopee', 'shopee.vn'],
    color: '#EE4D2D',
    bgLight: '#FEECE8',
    bgDark: 'rgba(238, 77, 45, 0.2)',
    renderIcon: (size = 15) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <path d="M6 7h12l-1 13H7L6 7z" />
        <path d="M9 7V5a3 3 0 0 1 6 0v2" />
        <path d="M9.5 14.5c.5 1 1.5 1.5 2.5 1.5s2-.5 2-1.5-1-1.5-2-2-2-1-2-2 .8-1.5 2-1.5 1.8.5 2.2 1.2" />
      </svg>
    ),
  },
  discord: {
    id: 'discord',
    name: 'Discord',
    keywords: ['discord', 'discord.com'],
    color: '#5865F2',
    bgLight: '#EEF0FE',
    bgDark: 'rgba(88, 101, 242, 0.2)',
    renderIcon: (size = 15) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
      </svg>
    ),
  },
  canva: {
    id: 'canva',
    name: 'Canva',
    keywords: ['canva', 'canva.com'],
    color: '#00C4CC',
    bgLight: '#E5F9FA',
    bgDark: 'rgba(0, 196, 204, 0.2)',
    renderIcon: (size = 15) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <circle cx="12" cy="12" r="9" />
        <path d="M14.5 9.5a3.5 3.5 0 1 0 0 5" />
      </svg>
    ),
  },
  telegram: {
    id: 'telegram',
    name: 'Telegram',
    keywords: ['telegram', 'telegram.org'],
    color: '#26A5E4',
    bgLight: '#E8F6FC',
    bgDark: 'rgba(38, 165, 228, 0.2)',
    renderIcon: (size = 15) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
      </svg>
    ),
  },
  instagram: {
    id: 'instagram',
    name: 'Instagram',
    keywords: ['instagram', 'instagram.com'],
    color: '#E4405F',
    bgLight: '#FCE9ED',
    bgDark: 'rgba(228, 64, 95, 0.2)',
    renderIcon: (size = 15) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
      </svg>
    ),
  },
  apple: {
    id: 'apple',
    name: 'Apple',
    keywords: ['apple.com', 'icloud.com', 'apple id', 'app store'],
    color: '#334155',
    bgLight: '#F1F5F9',
    bgDark: 'rgba(255, 255, 255, 0.14)',
    renderIcon: (size = 15) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.64-.78 1.08-1.86.96-2.94-.93.04-2.06.62-2.72 1.4-.58.68-1.1 1.78-.96 2.84 1.04.08 2.08-.52 2.72-1.3z" />
      </svg>
    ),
  },
  microsoft: {
    id: 'microsoft',
    name: 'Microsoft',
    keywords: ['microsoft', 'outlook.com', 'live.com', 'xbox'],
    color: '#00A4EF',
    bgLight: '#E6F5FD',
    bgDark: 'rgba(0, 164, 239, 0.2)',
    renderIcon: (size = 15) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M1 1h10.5v10.5H1V1zm11.5 0H23v10.5H12.5V1zM1 12.5h10.5V23H1V12.5zm11.5 0H23V23H12.5V12.5z" />
      </svg>
    ),
  },
  twitter: {
    id: 'twitter',
    name: 'X (Twitter)',
    keywords: ['twitter', 'x.com'],
    color: '#0F172A',
    bgLight: '#F1F5F9',
    bgDark: 'rgba(255, 255, 255, 0.14)',
    renderIcon: (size = 15) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  adobe: {
    id: 'adobe',
    name: 'Adobe',
    keywords: ['adobe', 'adobe.com'],
    color: '#FF0000',
    bgLight: '#FDE8E8',
    bgDark: 'rgba(255, 0, 0, 0.2)',
    renderIcon: (size = 15) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M13.966 22.624l-1.69-4.281H8.122l3.892-9.144 5.662 13.425h-3.71zm-3.932-19.248L2 22.624h4.244L12.41 7.64l-2.376-4.264zm11.966 0h-7.01l7.01 16.58V3.376z" />
      </svg>
    ),
  },
};

const GENERIC_SUBDOMAINS = new Set([
  'mail', 'email', 'mails', 'mailer', 'mg', 'e', 'm', 'em', 's', 'b', 'n',
  'info', 'news', 'notify', 'notification', 'notifications', 'noreply', 'no-reply',
  'account', 'accounts', 'auth', 'id', 'security', 'support', 'help', 'service',
  'send', 'sender', 'bounce', 'post', 'smtp', 'mx', 'tm', 'sg', 'updates', 'update',
  'marketing', 'promo', 'hello', 'team', 'app', 'www', 'web', 'my', 'transactional',
  'comms', 'message', 'messages', 'alert', 'alerts', 'verify', 'verification',
]);

function loadStringSetFromStorage(key) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return new Set();
    const raw = window.localStorage.getItem(key);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr) : new Set();
  } catch (e) {
    return new Set();
  }
}

function saveStringSetToStorage(key, setObj) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, JSON.stringify(Array.from(setObj)));
  } catch (e) {}
}

function extractRootDomain(email = '') {
  const raw = String(email || '').trim().toLowerCase();
  const domainPart = raw.includes('@') ? raw.split('@')[1] : raw;
  const cleanDomain = domainPart.replace(/[^a-z0-9.-]/g, '');
  const labels = cleanDomain.split('.').filter(Boolean);
  if (labels.length <= 2) return cleanDomain;

  const twoPartTlds = new Set(['co', 'com', 'net', 'org', 'gov', 'edu', 'ac', 'id', 'io']);
  const last = labels[labels.length - 1];
  const secondLast = labels[labels.length - 2];
  if (last.length === 2 && twoPartTlds.has(secondLast) && labels.length >= 3) {
    return labels.slice(-3).join('.');
  }
  return labels.slice(-2).join('.');
}

function isNoisyLocalPart(local = '') {
  const s = String(local || '').toLowerCase();
  if (!s) return true;
  if (
    s.includes('bounce') ||
    s.includes('=') ||
    s.includes('+') ||
    s.startsWith('srs0') ||
    s.startsWith('prvs') ||
    s.startsWith('msprvs') ||
    s.startsWith('amazonses')
  ) {
    return true;
  }
  if (/[0-9a-f]{8,}-[0-9a-f]{4,}/i.test(s)) {
    return true;
  }
  const digitCount = (s.match(/\d/g) || []).length;
  if (s.length >= 16 && digitCount >= 6) {
    return true;
  }
  if (/^[0-9a-f_-]{12,}$/i.test(s) && digitCount >= 4) {
    return true;
  }
  return false;
}

function formatCleanSender(msg) {
  if (!msg) return 'Không rõ người gửi';
  const appObj = msg.detectedApp || detectAppFromMessage(msg);
  const rawEmail = String(msg.senderEmail || '').trim();
  const emailMatch = rawEmail.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const pureEmail = emailMatch ? emailMatch[0] : rawEmail;
  const [localPart = '', domainPart = ''] = pureEmail.split('@');
  const rootDomain = extractRootDomain(domainPart || pureEmail);

  if (!pureEmail || isNoisyLocalPart(localPart)) {
    if (rootDomain) {
      return appObj.name + ' • ' + rootDomain;
    }
    return appObj.name;
  }

  if (rootDomain === 'gmail.com' || rootDomain === 'outlook.com' || rootDomain === 'yahoo.com') {
    return pureEmail;
  }

  const shortDomain = domainPart.split('.').length > 2 ? rootDomain : domainPart;
  const cleanEmail = localPart + '@' + shortDomain;
  if (appObj.name && appObj.name !== 'Web/App Khác') {
    return appObj.name + ' (' + cleanEmail + ')';
  }
  return cleanEmail;
}

function decodeBytesWithCharset(bytes, charset = 'utf-8') {
  try {
    return new TextDecoder(charset || 'utf-8').decode(bytes);
  } catch (e) {
    try {
      return new TextDecoder('utf-8').decode(bytes);
    } catch (e2) {
      return String.fromCharCode(...bytes);
    }
  }
}

function decodeQuotedPrintable(input = '', charset = 'utf-8') {
  const unfolded = String(input).replace(/=\r?\n/g, '');
  const bytes = [];
  for (let i = 0; i < unfolded.length; i++) {
    if (
      unfolded[i] === '=' &&
      i + 2 < unfolded.length &&
      /^[0-9A-Fa-f]{2}$/.test(unfolded.slice(i + 1, i + 3))
    ) {
      bytes.push(parseInt(unfolded.slice(i + 1, i + 3), 16));
      i += 2;
    } else {
      bytes.push(unfolded.charCodeAt(i) & 0xff);
    }
  }
  return decodeBytesWithCharset(new Uint8Array(bytes), charset);
}

function decodeBase64Text(input = '', charset = 'utf-8') {
  try {
    const clean = String(input).replace(/\s+/g, '');
    const binary = atob(clean);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return decodeBytesWithCharset(bytes, charset);
  } catch (e) {
    return input;
  }
}

function decodeMimeHeaderValue(str = '') {
  if (!str || !String(str).includes('=?')) return String(str || '');
  const joined = String(str).replace(/\?=\s+=\?/g, '?==?');
  return joined.replace(/=\?([^?]+)\?([BQ])\?([^?]+)\?=/gi, (_, charset, enc, text) => {
    try {
      if (enc.toUpperCase() === 'B') {
        return decodeBase64Text(text, charset);
      }
      return decodeQuotedPrintable(text.replace(/_/g, ' '), charset);
    } catch (e) {
      return text;
    }
  });
}

function parseMimeHeaders(headerBlock = '') {
  const headers = {};
  const lines = headerBlock.replace(/\r?\n[ \t]+/g, ' ').split(/\r?\n/);
  for (const line of lines) {
    const idx = line.indexOf(':');
    if (idx > 0) {
      const key = line.slice(0, idx).trim().toLowerCase();
      const val = line.slice(idx + 1).trim();
      headers[key] = val;
    }
  }
  return headers;
}

function extractBoundaryFromHeader(contentType = '') {
  const match = contentType.match(/boundary=(?:"([^"]+)"|([^;\s]+))/i);
  return match ? (match[1] || match[2]).trim() : '';
}

function extractCharsetFromHeader(contentType = '') {
  const match = contentType.match(/charset=(?:"([^"]+)"|([^;\s]+))/i);
  return match ? (match[1] || match[2]).trim() : 'utf-8';
}

function walkMimeParts(rawChunk, inheritedBoundary, collector) {
  const trimmed = String(rawChunk || '').trimStart();
  if (!trimmed) return;

  let boundary = inheritedBoundary;
  if (!boundary) {
    const firstLineMatch = trimmed.match(/^--([^\r\n]+)/);
    if (firstLineMatch && !firstLineMatch[1].endsWith('--')) {
      boundary = firstLineMatch[1].trim();
    }
  }

  if (boundary) {
    const delimiter = '--' + boundary;
    const segments = trimmed.split(delimiter);
    for (let i = 1; i < segments.length; i++) {
      let seg = segments[i];
      if (!seg || seg.startsWith('--')) continue;
      seg = seg.replace(/^\r?\n/, '');
      const splitMatch = seg.match(/\r?\n\r?\n/);
      if (!splitMatch) continue;

      const splitIdx = splitMatch.index;
      const headStr = seg.slice(0, splitIdx);
      const partBody = seg.slice(splitIdx + splitMatch[0].length).replace(/\r?\n$/, '');
      const headers = parseMimeHeaders(headStr);
      const ct = (headers['content-type'] || 'text/plain').toLowerCase();
      const cte = (headers['content-transfer-encoding'] || '').toLowerCase();
      const cid = (headers['content-id'] || '').replace(/[<>]/g, '').trim();
      const charset = extractCharsetFromHeader(headers['content-type'] || '');

      if (ct.includes('multipart/')) {
        const nestedBoundary = extractBoundaryFromHeader(headers['content-type'] || '');
        if (nestedBoundary) {
          walkMimeParts(partBody, nestedBoundary, collector);
        }
        continue;
      }

      if (ct.startsWith('image/')) {
        const mimeType = ct.split(';')[0].trim();
        const cleanB64 = partBody.replace(/\s+/g, '');
        if (cleanB64) {
          const dataUri = 'data:' + mimeType + ';base64,' + cleanB64;
          if (cid) {
            collector.cidMap[cid] = dataUri;
          }
          collector.attachedImages.push({ cid, mimeType, dataUri });
        }
        continue;
      }

      let decoded = partBody;
      if (cte.includes('quoted-printable')) {
        decoded = decodeQuotedPrintable(partBody, charset);
      } else if (cte.includes('base64')) {
        decoded = decodeBase64Text(partBody, charset);
      }

      if (ct.includes('text/html')) {
        collector.htmlParts.push(decoded);
      } else if (ct.includes('text/plain')) {
        collector.textParts.push(decoded);
      }
    }
    return;
  }

  if (/^content-type:/i.test(trimmed)) {
    const splitMatch = trimmed.match(/\r?\n\r?\n/);
    if (splitMatch) {
      const headers = parseMimeHeaders(trimmed.slice(0, splitMatch.index));
      const bodyStr = trimmed.slice(splitMatch.index + splitMatch[0].length);
      const ct = (headers['content-type'] || '').toLowerCase();
      const cte = (headers['content-transfer-encoding'] || '').toLowerCase();
      const charset = extractCharsetFromHeader(headers['content-type'] || '');

      if (ct.includes('multipart/')) {
        const b = extractBoundaryFromHeader(headers['content-type'] || '');
        if (b) {
          walkMimeParts(bodyStr, b, collector);
          return;
        }
      }

      let decoded = bodyStr;
      if (cte.includes('quoted-printable')) {
        decoded = decodeQuotedPrintable(bodyStr, charset);
      } else if (cte.includes('base64')) {
        decoded = decodeBase64Text(bodyStr, charset);
      }

      if (ct.includes('text/html')) {
        collector.htmlParts.push(decoded);
      } else if (ct.includes('text/plain')) {
        collector.textParts.push(decoded);
      }
      return;
    }
  }

  if (/<(!doctype|html|head|body|table|div|p|img|a|br|span)\b/i.test(trimmed)) {
    const maybeDecoded =
      /=3D/i.test(trimmed) && /=[0-9A-F]{2}/i.test(trimmed)
        ? decodeQuotedPrintable(trimmed, 'utf-8')
        : trimmed;
    collector.htmlParts.push(maybeDecoded);
  } else {
    collector.textParts.push(trimmed);
  }
}

function parseEmailBodyForDisplay(rawBody = '') {
  const raw = String(rawBody || '');
  const collector = {
    htmlParts: [],
    textParts: [],
    cidMap: {},
    attachedImages: [],
  };

  walkMimeParts(raw, '', collector);

  let html = collector.htmlParts.join('\n').trim();
  const plain = collector.textParts.join('\n\n').trim();

  if (html && Object.keys(collector.cidMap).length > 0) {
    html = html.replace(/cid:([^"'\s)>]+)/gi, (full, cidKey) => {
      const cleanedKey = cidKey.replace(/[<>]/g, '').trim();
      return collector.cidMap[cleanedKey] || full;
    });
  }

  if (collector.attachedImages.length > 0) {
    const unusedImages = collector.attachedImages.filter(
      (img) => !img.cid || !html.includes(img.dataUri)
    );
    if (unusedImages.length > 0) {
      const extraImgHtml = unusedImages
        .map(
          (img) =>
            '<div style="margin-top:16px;text-align:center;"><img src="' +
            img.dataUri +
            '" alt="Hình ảnh đính kèm" style="max-width:100%;height:auto;border-radius:8px;border:1px solid #e2e8f0;" /></div>'
        )
        .join('');
      if (html) {
        html += extraImgHtml;
      } else {
        const escapedText = (plain || raw)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/\n/g, '<br/>');
        html = '<div>' + escapedText + '</div>' + extraImgHtml;
      }
    }
  }

  let cleanText = plain;
  if (!cleanText && html) {
    cleanText = html
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|tr|li|h[1-6])>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  if (!html) {
    const escaped = (cleanText || raw || '(Email không có nội dung)')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(
        /(https?:\/\/[^\s<]+)/gi,
        '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>'
      )
      .replace(/\n/g, '<br/>');
    html =
      '<div style="font-size:14px;line-height:1.7;color:#0f172a;padding:6px 4px;">' +
      escaped +
      '</div>';
  }

  return {
    hasHtml: true,
    html,
    plainText: cleanText || raw || '(Email không có nội dung)',
    imageCount:
      (html ? (html.match(/<img\b/gi) || []).length : 0) +
      collector.attachedImages.length,
  };
}

function buildSandboxedEmailDocument(htmlContent = '') {
  let cleanedHtml = String(htmlContent || '')
    .replace(/<meta[^>]*name=["']viewport["'][^>]*>/gi, '')
    .replace(/((?:min-)?width\s*:\s*[^;"}]+)\s*!important/gi, '$1');

  const baseHeader =
    '<meta charset="utf-8" />' +
    '<meta name="viewport" content="width=device-width, initial-scale=1.0" />' +
    '<meta name="referrer" content="no-referrer" />' +
    '<base target="_blank" />' +
    '<style>' +
    '*, *::before, *::after { box-sizing: border-box !important; }' +
    'html { width: 100%; height: 100%; overflow-x: auto !important; overflow-y: auto !important; -webkit-overflow-scrolling: touch !important; background-color: #ffffff; }' +
    'body { margin: 0 !important; padding: 10px 8px 24px 8px !important; width: 100% !important; min-width: 0 !important; background-color: #ffffff; color: #0f172a; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; font-size: 14px; line-height: 1.6; overflow-x: auto !important; -webkit-overflow-scrolling: touch !important; word-wrap: break-word; overflow-wrap: break-word; }' +
    'table, tbody, thead, tfoot, tr, td, th, div, center, section, article, main, header, footer { min-width: 0 !important; max-width: 100% !important; }' +
    'table { width: 100% !important; height: auto !important; margin-left: auto !important; margin-right: auto !important; }' +
    'td, th { width: auto !important; height: auto !important; }' +
    'img { max-width: 100% !important; height: auto !important; }' +
    'h1, h2, h3, h4, p, span, a, button { max-width: 100% !important; white-space: normal !important; overflow-wrap: break-word !important; word-break: break-word !important; }' +
    'a { color: #059669; }' +
    'pre, code { max-width: 100%; overflow-x: auto; display: block; }' +
    '@media (max-width: 560px) {' +
    '  body { padding: 8px 6px 24px 6px !important; }' +
    '  td, th, div { padding-left: min(16px, 4vw); padding-right: min(16px, 4vw); }' +
    '}' +
    '</style>';

  if (/<head[\s>]/i.test(cleanedHtml)) {
    return cleanedHtml.replace(/<head([^>]*)>/i, '<head$1>' + baseHeader);
  }
  if (/<html[\s>]/i.test(cleanedHtml)) {
    return cleanedHtml.replace(
      /<html([^>]*)>/i,
      '<html$1><head>' + baseHeader + '</head>'
    );
  }
  return '<!DOCTYPE html><html><head>' + baseHeader + '</head><body>' + cleanedHtml + '</body></html>';
}

function extractBrandFromEmailAddress(email = '') {
  const domainPart = String(email || '').split('@')[1] || '';
  if (!domainPart) return '';
  const labels = domainPart.toLowerCase().split('.').filter(Boolean);
  if (labels.length === 0) return '';

  const twoPartTlds = new Set(['co', 'com', 'net', 'org', 'gov', 'edu', 'ac']);
  let endIdx = labels.length - 1;
  if (endIdx >= 2 && labels[endIdx].length === 2 && twoPartTlds.has(labels[endIdx - 1])) {
    endIdx -= 2;
  } else if (endIdx >= 1) {
    endIdx -= 1;
  }

  for (let i = endIdx; i >= 0; i--) {
    const seg = labels[i];
    if (!seg) continue;
    if (GENERIC_SUBDOMAINS.has(seg)) continue;
    if (/^(em|mail|mg|sg|m|e|s)\d+$/i.test(seg)) continue;
    return seg.charAt(0).toUpperCase() + seg.slice(1);
  }

  const fallback = labels[Math.max(0, endIdx)] || labels[0];
  return fallback ? fallback.charAt(0).toUpperCase() + fallback.slice(1) : '';
}

function isJunkServiceLabel(label = '') {
  const lower = String(label || '').trim().toLowerCase();
  if (!lower) return true;
  if (GENERIC_SUBDOMAINS.has(lower)) return true;
  if (/^(em|mail|mg|sg|m|e|s)\d+$/i.test(lower)) return true;
  if (lower === 'web/app' || lower === 'web/app khác' || lower === 'unknown' || lower === 'người gửi') {
    return true;
  }
  return false;
}

function resolveServiceApp(rawNameOrDomain = '') {
  const cleaned = String(rawNameOrDomain || '').trim();
  const lower = cleaned.toLowerCase();

  for (const key of Object.keys(KNOWN_APPS_DB)) {
    const app = KNOWN_APPS_DB[key];
    if (
      lower.includes(key) ||
      lower.includes(app.name.toLowerCase()) ||
      (app.keywords && app.keywords.some((kw) => lower.includes(kw)))
    ) {
      return {
        id: app.id,
        name: app.name,
        hasIcon: true,
        knownKey: key,
      };
    }
  }

  const formattedName =
    cleaned.length > 0
      ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1)
      : 'Web/App Khác';

  const slug = lower.replace(/[^a-z0-9]/g, '-') || 'other';
  return {
    id: 'custom-' + slug,
    name: formattedName,
    hasIcon: false,
    knownKey: null,
  };
}

function detectAppFromMessage(msg) {
  if (!msg) return resolveServiceApp('Web/App Khác');

  const parsed = parseEmailBodyForDisplay(msg.body || '');
  const bodySnippet = (parsed.plainText || '').slice(0, 1800);
  const combinedForKnown = [
    msg.senderEmail || '',
    msg.senderName || '',
    msg.serviceName || '',
    msg.subject || '',
    bodySnippet,
  ]
    .join(' ')
    .toLowerCase();

  for (const key of Object.keys(KNOWN_APPS_DB)) {
    const app = KNOWN_APPS_DB[key];
    const allTokens = [key, app.name.toLowerCase(), ...(app.keywords || [])];
    for (const kw of allTokens) {
      if (kw.includes('.') || kw.includes(' ')) {
        if (combinedForKnown.includes(kw)) {
          return {
            id: app.id,
            name: app.name,
            hasIcon: true,
            knownKey: key,
          };
        }
      } else {
        const regex = new RegExp(
          '(^|[^a-z0-9])' + kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z0-9]|$)',
          'i'
        );
        if (regex.test(combinedForKnown)) {
          return {
            id: app.id,
            name: app.name,
            hasIcon: true,
            knownKey: key,
          };
        }
      }
    }
  }

  const brandFromEmail = extractBrandFromEmailAddress(msg.senderEmail || '');
  if (brandFromEmail && !isJunkServiceLabel(brandFromEmail)) {
    return resolveServiceApp(brandFromEmail);
  }

  if (msg.serviceName && !isJunkServiceLabel(msg.serviceName)) {
    return resolveServiceApp(msg.serviceName);
  }
  if (msg.senderName && !isJunkServiceLabel(msg.senderName)) {
    return resolveServiceApp(msg.senderName);
  }

  return resolveServiceApp(brandFromEmail || msg.senderName || 'Web/App Khác');
}

function generateRecoveryToken(emailAddress) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let hash = 0;
  for (let i = 0; i < emailAddress.length; i++) {
    hash = (hash << 5) - hash + emailAddress.charCodeAt(i);
    hash |= 0;
  }
  const absHash = Math.abs(hash)
    .toString(36)
    .toUpperCase()
    .padStart(4, 'X')
    .slice(0, 4);
  let randPart1 = '';
  let randPart2 = '';
  for (let i = 0; i < 4; i++) {
    randPart1 += chars.charAt(Math.floor(Math.random() * chars.length));
    randPart2 += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return 'VM-' + absHash + '-' + randPart1 + '-' + randPart2;
}

function buildRecoveryLink(email, token) {
  const origin =
    typeof window !== 'undefined' && window.location && window.location.origin
      ? window.location.origin
      : 'https://web.gmailaotrail.ggff.net';
  return (
    origin +
    '/?email=' +
    encodeURIComponent(email) +
    '&token=' +
    encodeURIComponent(token)
  );
}

function formatTimeLabel(rawDate) {
  if (!rawDate) return 'Vừa xong';
  if (
    typeof rawDate === 'string' &&
    (rawDate.includes('trước') || rawDate.includes('Hôm') || rawDate.includes('Vừa'))
  ) {
    return rawDate;
  }
  try {
    const iso =
      typeof rawDate === 'string' && !rawDate.includes('T')
        ? rawDate.replace(' ', 'T') + 'Z'
        : rawDate;
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(rawDate);
    return d.toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
    });
  } catch (e) {
    return String(rawDate);
  }
}

function normalizeMailbox(row, existingMessages = []) {
  let rawServices = [];
  if (Array.isArray(row.services)) {
    rawServices = row.services;
  } else if (typeof row.services === 'string') {
    try {
      const parsed = JSON.parse(row.services);
      if (Array.isArray(parsed)) rawServices = parsed;
    } catch (e) {
      rawServices = [];
    }
  }

  const normalizedServices = rawServices
    .map((item) => {
      const nameStr = typeof item === 'string' ? item : item && item.name ? item.name : '';
      if (!nameStr || isJunkServiceLabel(nameStr)) return null;
      return resolveServiceApp(nameStr);
    })
    .filter(Boolean);

  const uniqueServices = [];
  const seen = new Set();
  for (const srv of normalizedServices) {
    const key = srv.name.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      uniqueServices.push(srv);
    }
  }

  const address = (row.address || '').toLowerCase();
  const [fallbackLocal, fallbackDomain] = address.split('@');

  return {
    id: row.id || 'acc-' + address,
    address,
    localPart: row.local_part || row.localPart || fallbackLocal || '',
    domain: row.domain || fallbackDomain || DEFAULT_DOMAINS[0].domain,
    token: row.token || generateRecoveryToken(address),
    createdAt: formatTimeLabel(row.created_at || row.createdAt),
    isArchived: Boolean(row.is_archived || row.isArchived),
    services: uniqueServices,
    messages: existingMessages,
  };
}

function normalizeMessage(row, readIdsSet, unreadIdsSet) {
  const msgId = String(row.id || 'msg-' + Date.now() + '-' + Math.random());
  const serverRead = Boolean(row.is_read === 1 || row.is_read === true || row.isRead === true);
  const effectiveRead = unreadIdsSet && unreadIdsSet.has(msgId)
    ? false
    : serverRead || Boolean(readIdsSet && readIdsSet.has(msgId));

  const baseMsg = {
    id: msgId,
    senderName: decodeMimeHeaderValue(row.sender_name || row.senderName || 'Người gửi'),
    senderEmail: row.sender_email || row.senderEmail || 'unknown@sender.com',
    serviceName: row.service_name || row.serviceName || row.sender_name || '',
    subject: decodeMimeHeaderValue(row.subject || '(Không có tiêu đề)'),
    otp: row.otp || '',
    timestamp: formatTimeLabel(row.created_at || row.timestamp),
    isRead: effectiveRead,
    body: row.body || '(Email không có nội dung văn bản)',
  };

  const detectedApp = detectAppFromMessage(baseMsg);
  return {
    ...baseMsg,
    detectedApp,
    serviceName: detectedApp.name,
  };
}

const WORD_PREFIXES = [
  'nova', 'lynx', 'kairo', 'zenith', 'astra', 'velo', 'orbit', 'pixel',
  'sonic', 'nexus', 'atlas', 'cipher', 'echo', 'prism', 'pulse', 'vertex',
  'minh', 'khanh', 'nam', 'linh', 'anh', 'uy', 'quant', 'solar',
];

const SIMULATION_PRESETS = [
  { name: 'CapCut', senderEmail: 'no-reply@capcut.com', subjectPrefix: 'Mã xác minh CapCut của bạn:' },
  { name: 'Opera', senderEmail: 'no-reply@opera.com', subjectPrefix: 'Chúc mừng bạn đã có tài khoản Opera mới!' },
  { name: 'Spotify', senderEmail: 'no-reply@spotify.com', subjectPrefix: 'Mã xác nhận Spotify:' },
  { name: 'Facebook', senderEmail: 'security@facebookmail.com', subjectPrefix: 'Mã xác nhận Facebook của bạn là' },
  { name: 'Google', senderEmail: 'no-reply@accounts.google.com', subjectPrefix: 'Mã xác minh Google:' },
  { name: 'ChatGPT', senderEmail: 'noreply@openai.com', subjectPrefix: 'Mã đăng nhập OpenAI / ChatGPT:' },
  { name: 'GitHub', senderEmail: 'noreply@github.com', subjectPrefix: '[GitHub] Mã xác thực thiết bị:' },
  { name: 'Shopee', senderEmail: 'no-reply@shopee.vn', subjectPrefix: 'Mã OTP xác thực Shopee:' },
  { name: 'Netflix', senderEmail: 'info@netflix.com', subjectPrefix: 'Mã truy cập Netflix:' },
  { name: 'Discord', senderEmail: 'noreply@discord.com', subjectPrefix: 'Mã bảo mật đăng nhập Discord:' },
  { name: 'TikTok', senderEmail: 'register@tiktok.com', subjectPrefix: 'Mã xác minh đăng ký TikTok:' },
];

function ServiceBadge({
  service,
  darkMode,
  size = 'md',
  count = null,
  active = false,
  onClick,
  onRemove,
}) {
  const knownApp = service.knownKey ? KNOWN_APPS_DB[service.knownKey] : null;
  const isSmall = size === 'sm';
  const clickableClass = onClick
    ? 'cursor-pointer active:scale-95 hover:brightness-95 dark:hover:brightness-110'
    : '';

  if (knownApp) {
    const activeStyle = active
      ? {
          backgroundColor: knownApp.color === '#111827' && darkMode ? '#10B981' : knownApp.color,
          color: '#FFFFFF',
          border: '1px solid transparent',
          boxShadow: '0 4px 12px rgba(16, 185, 129, 0.25)',
        }
      : {
          backgroundColor: darkMode ? knownApp.bgDark : knownApp.bgLight,
          color: darkMode ? '#F8FAFC' : knownApp.color,
          border: `1px solid ${darkMode ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.08)'}`,
        };

    return (
      <span
        onClick={onClick}
        role={onClick ? 'button' : undefined}
        className={`inline-flex items-center gap-1.5 rounded-full font-semibold transition-all select-none ${clickableClass} ${
          isSmall ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1.5 text-xs'
        }`}
        style={activeStyle}
        title={
          onClick
            ? active
              ? 'Bấm lại để tắt lọc ' + knownApp.name
              : 'Bấm để chỉ xem thư từ ' + knownApp.name
            : 'Đã sử dụng trên ' + knownApp.name
        }
      >
        <span
          style={{
            color: active
              ? '#FFFFFF'
              : darkMode && knownApp.color === '#111827'
              ? '#F8FAFC'
              : knownApp.color,
          }}
          className="flex items-center shrink-0"
        >
          {knownApp.renderIcon(isSmall ? 12 : 14)}
        </span>
        <span className="truncate max-w-[115px]">{knownApp.name}</span>
        {count !== null && (
          <span
            className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold leading-4 ${
              active
                ? 'bg-white/25 text-white'
                : darkMode
                ? 'bg-white/15 text-white'
                : 'bg-black/10 text-slate-800'
            }`}
          >
            {count}
          </span>
        )}
        {onRemove && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove(service.id);
            }}
            className="ml-0.5 opacity-60 hover:opacity-100 rounded-full p-0.5"
            title="Xóa nhãn dịch vụ"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </span>
    );
  }

  return (
    <span
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold transition-all select-none ${clickableClass} ${
        isSmall ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1.5 text-xs'
      } ${
        active
          ? 'bg-amber-500 text-white border border-amber-400 shadow-md shadow-amber-500/25'
          : darkMode
          ? 'bg-slate-800 text-amber-300 border border-amber-500/30'
          : 'bg-amber-50 text-amber-900 border border-amber-300/80'
      }`}
      title={
        onClick
          ? active
            ? 'Bấm lại để tắt lọc ' + service.name
            : 'Bấm để chỉ xem thư từ ' + service.name
          : 'Web/App: ' + service.name
      }
    >
      <span
        className={`inline-flex items-center justify-center rounded-full font-bold uppercase shrink-0 ${
          isSmall ? 'w-3.5 h-3.5 text-[9px]' : 'w-4 h-4 text-[10px]'
        } ${
          active
            ? 'bg-white/25 text-white'
            : darkMode
            ? 'bg-amber-500/20 text-amber-300'
            : 'bg-amber-200/80 text-amber-900'
        }`}
      >
        {service.name.charAt(0)}
      </span>
      <span className="truncate max-w-[130px]">{service.name}</span>
      {count !== null && (
        <span
          className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold leading-4 ${
            active
              ? 'bg-white/25 text-white'
              : darkMode
              ? 'bg-amber-400/20 text-amber-200'
              : 'bg-amber-200/80 text-amber-950'
          }`}
        >
          {count}
        </span>
      )}
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove(service.id);
          }}
          className="ml-0.5 opacity-60 hover:opacity-100 rounded-full p-0.5"
          title="Xóa nhãn dịch vụ"
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </span>
  );
}

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState('inbox');

  const [accounts, setAccounts] = useState([]);
  const [activeAccountId, setActiveAccountId] = useState(null);

  // Danh sách tên miền tùy chỉnh (Công khai + Riêng tư)
  const [customPublicDomains, setCustomPublicDomains] = useState([]);
  const [customPrivateDomains, setCustomPrivateDomains] = useState([]);

  // Modal Thêm / Mở khóa / Quên Token Tên Miền
  const [showDomainModal, setShowDomainModal] = useState(false);
  const [domainModalTab, setDomainModalTab] = useState('add');
  const [newDomainInput, setNewDomainInput] = useState('');
  const [newDomainVisibility, setNewDomainVisibility] = useState('public');
  const [isAddingDomain, setIsAddingDomain] = useState(false);
  const [pendingDomainSetup, setPendingDomainSetup] = useState(null);
  const [isVerifyingDomain, setIsVerifyingDomain] = useState(false);
  const [domainModalError, setDomainModalError] = useState('');

  // State mở khóa domain riêng tư bằng token
  const [unlockDomainTokenInput, setUnlockDomainTokenInput] = useState('');
  const [isUnlockingDomain, setIsUnlockingDomain] = useState(false);

  // State cấp lại token khi quên token domain
  const [forgotDomainInput, setForgotDomainInput] = useState('');
  const [isRecoveringDomainToken, setIsRecoveringDomainToken] = useState(false);
  const [recoveredDomainRecord, setRecoveredDomainRecord] = useState(null);

  // Trạng thái kết nối API thật
  const [apiConnected, setApiConnected] = useState(true);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isRefreshingInbox, setIsRefreshingInbox] = useState(false);

  // Bộ tạo mail mới
  const [selectedDomain, setSelectedDomain] = useState(DEFAULT_DOMAINS[0].domain);
  const [customPrefix, setCustomPrefix] = useState('');
  const [initialServiceInput, setInitialServiceInput] = useState('');
  const [generatorError, setGeneratorError] = useState('');
  const [duplicateAccountMatch, setDuplicateAccountMatch] = useState(null);

  // Trạng thái khung đọc thư phóng to
  const [openedMessageId, setOpenedMessageId] = useState(null);
  const [isReaderFullscreen, setIsReaderFullscreen] = useState(false);

  // Bộ lọc hộp thư đến
  const [inboxSearch, setInboxSearch] = useState('');
  const [inboxServiceFilter, setInboxServiceFilter] = useState(null);
  const [isAppPanelOpen, setIsAppPanelOpen] = useState(true);
  const [showRecoveryInfo, setShowRecoveryInfo] = useState(false);

  // Bộ lọc trong tab Mail đã tạo
  const [vaultSearch, setVaultSearch] = useState('');
  const [vaultFilterService, setVaultFilterService] = useState('ALL');

  // Xác nhận xóa địa chỉ Mail đã tạo
  const [mailboxToDelete, setMailboxToDelete] = useState(null);
  const [isDeletingMailbox, setIsDeletingMailbox] = useState(false);

  // Modal Khôi phục bằng Link / Token
  const [showRecoverModal, setShowRecoverModal] = useState(false);
  const [recoverInput, setRecoverInput] = useState('');
  const [recoverStatus, setRecoverStatus] = useState(null);
  const [isRecovering, setIsRecovering] = useState(false);

  // Modal Giả lập nhận Mail để test nhanh
  const [showSimulateModal, setShowSimulateModal] = useState(false);
  const [simServiceName, setSimServiceName] = useState('CapCut');
  const [simCustomService, setSimCustomService] = useState('');
  const [simSubject, setSimSubject] = useState('');
  const [simOtp, setSimOtp] = useState('589204');

  // Gắn nhanh Web/App thủ công
  const [quickAppInput, setQuickAppInput] = useState('');

  // Thông báo Toast & trạng thái đã copy
  const [toast, setToast] = useState(null);
  const [copiedKey, setCopiedKey] = useState('');

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const copyToClipboard = (text, keyLabel = 'copied', customToastMessage = 'Đã sao chép!') => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-9999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopiedKey(keyLabel);
      showToast(customToastMessage, 'success');
      setTimeout(() => setCopiedKey(''), 2000);
    } catch (err) {
      showToast('Không thể tự động sao chép, vui lòng bôi đen văn bản.', 'error');
    }
  };

  const fetchAvailableDomains = useCallback(async () => {
    try {
      const savedTokens = Array.from(loadStringSetFromStorage(STORAGE_DOMAIN_TOKENS_KEY));
      const query = savedTokens.length > 0 ? '?tokens=' + encodeURIComponent(savedTokens.join(',')) : '';
      const res = await fetch(API_BASE + '/api/domains' + query);
      if (!res.ok) return;
      const data = await res.json();

      if (Array.isArray(data.publicDomains)) {
        setCustomPublicDomains(
          data.publicDomains.map((d) => ({
            domain: d.domain,
            label: 'Tên miền cộng đồng • Công khai toàn server',
            badge: 'CỘNG ĐỒNG',
            visibility: 'public',
            status: d.status,
          }))
        );
      }
      if (Array.isArray(data.privateDomains)) {
        setCustomPrivateDomains(
          data.privateDomains.map((d) => ({
            domain: d.domain,
            label: 'Tên miền riêng của bạn • Token: ' + (d.domain_token || ''),
            badge: 'RIÊNG TƯ',
            visibility: 'private',
            domainToken: d.domain_token,
            status: d.status,
          }))
        );
      }
    } catch (e) {}
  }, []);

  const allAvailableDomains = useMemo(() => {
    const map = new Map();
    DEFAULT_DOMAINS.forEach((d) => map.set(d.domain, d));
    customPrivateDomains.forEach((d) => {
      if (d.status === 'active') map.set(d.domain, d);
    });
    customPublicDomains.forEach((d) => {
      if (d.status === 'active' && !map.has(d.domain)) map.set(d.domain, d);
    });
    return Array.from(map.values());
  }, [customPrivateDomains, customPublicDomains]);

  const handleAddCustomDomain = async (e) => {
    if (e) e.preventDefault();
    const cleanDomain = newDomainInput
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/\/.*$/, '');

    if (!cleanDomain) {
      setDomainModalError('Vui lòng nhập tên miền của bạn (VD: tenmiencuaban.com)');
      return;
    }

    setIsAddingDomain(true);
    setDomainModalError('');
    setPendingDomainSetup(null);

    try {
      const res = await fetch(API_BASE + '/api/domains/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain: cleanDomain,
          visibility: newDomainVisibility,
        }),
      });
      const data = await res.json();

      if (res.status === 409 && data.error === 'DOMAIN_EXISTS') {
        setDomainModalError(data.message || 'Tên miền này đã tồn tại trên hệ thống.');
        if (data.domainRecord && data.domainRecord.status === 'pending') {
          setPendingDomainSetup(data.domainRecord);
        }
        return;
      }

      if (!res.ok || !data.domainRecord) {
        throw new Error(data.error || 'Không thể đăng ký tên miền.');
      }

      const rec = data.domainRecord;
      if (rec.domain_token) {
        const tokenSet = loadStringSetFromStorage(STORAGE_DOMAIN_TOKENS_KEY);
        tokenSet.add(rec.domain_token);
        saveStringSetToStorage(STORAGE_DOMAIN_TOKENS_KEY, tokenSet);
      }

      setPendingDomainSetup(rec);
      await fetchAvailableDomains();

      if (rec.status === 'active') {
        setSelectedDomain(rec.domain);
        showToast('Tên miền ' + rec.domain + ' đã kích hoạt thành công!');
      } else {
        showToast('Đã tạo cấu hình! Vui lòng trỏ 2 Nameserver bên dưới.');
      }
    } catch (err) {
      setDomainModalError(err.message || 'Lỗi kết nối máy chủ Cloudflare.');
    } finally {
      setIsAddingDomain(false);
    }
  };

  const handleVerifyCustomDomain = async (domainToVerify) => {
    if (!domainToVerify) return;
    setIsVerifyingDomain(true);
    setDomainModalError('');

    try {
      const res = await fetch(API_BASE + '/api/domains/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain: domainToVerify }),
      });
      const data = await res.json();

      if (data.success && data.domainRecord) {
        setPendingDomainSetup(data.domainRecord);
        await fetchAvailableDomains();
        setSelectedDomain(data.domainRecord.domain);
        showToast('Kích hoạt thành công ' + data.domainRecord.domain + '!');
      } else {
        setDomainModalError(
          data.message || data.error || 'Nameserver chưa cập nhật xong, vui lòng thử lại sau ít phút.'
        );
      }
    } catch (err) {
      setDomainModalError('Lỗi khi kiểm tra Nameserver.');
    } finally {
      setIsVerifyingDomain(false);
    }
  };

  const handleUnlockPrivateDomain = async (e) => {
    if (e) e.preventDefault();
    const token = unlockDomainTokenInput.trim().toUpperCase();
    if (!token) {
      setDomainModalError('Vui lòng nhập Mã Token tên miền (VD: DOM-XXXX-XXXX)');
      return;
    }

    setIsUnlockingDomain(true);
    setDomainModalError('');
    try {
      const res = await fetch(API_BASE + '/api/domains/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      const data = await res.json();

      if (!res.ok || !data.domainRecord) {
        throw new Error(data.error || 'Token tên miền không hợp lệ.');
      }

      const rec = data.domainRecord;
      const tokenSet = loadStringSetFromStorage(STORAGE_DOMAIN_TOKENS_KEY);
      tokenSet.add(rec.domain_token);
      saveStringSetToStorage(STORAGE_DOMAIN_TOKENS_KEY, tokenSet);

      await fetchAvailableDomains();
      if (rec.status === 'active') {
        setSelectedDomain(rec.domain);
        setShowDomainModal(false);
        setUnlockDomainTokenInput('');
        showToast('Đã mở khóa tên miền riêng: @' + rec.domain);
      } else {
        setPendingDomainSetup(rec);
        setDomainModalTab('add');
        showToast('Tên miền chưa hoàn tất trỏ NS. Vui lòng kiểm tra NS bên dưới.');
      }
    } catch (err) {
      setDomainModalError(err.message || 'Không thể mở khóa tên miền.');
    } finally {
      setIsUnlockingDomain(false);
    }
  };

  const handleRecoverForgottenDomainToken = async (e) => {
    if (e) e.preventDefault();
    const domain = forgotDomainInput
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/\/.*$/, '');

    if (!domain) {
      setDomainModalError('Vui lòng nhập tên miền bạn đã đăng ký.');
      return;
    }

    setIsRecoveringDomainToken(true);
    setDomainModalError('');
    setRecoveredDomainRecord(null);

    try {
      const res = await fetch(API_BASE + '/api/domains/recover-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain }),
      });
      const data = await res.json();

      if (!res.ok || !data.domainRecord) {
        throw new Error(data.error || 'Không thể cấp lại Token cho tên miền này.');
      }

      const rec = data.domainRecord;
      const tokenSet = loadStringSetFromStorage(STORAGE_DOMAIN_TOKENS_KEY);
      tokenSet.add(rec.domain_token);
      saveStringSetToStorage(STORAGE_DOMAIN_TOKENS_KEY, tokenSet);

      setRecoveredDomainRecord(rec);
      await fetchAvailableDomains();
      setSelectedDomain(rec.domain);
      showToast('Đã cấp lại Domain Token mới thành công!');
    } catch (err) {
      setDomainModalError(err.message || 'Lỗi xác minh quyền sở hữu tên miền.');
    } finally {
      setIsRecoveringDomainToken(false);
    }
  };

  const persistReadState = useCallback((msgId, isRead, address = '', markAll = false) => {
    const readSet = loadStringSetFromStorage(STORAGE_READ_KEY);
    const unreadSet = loadStringSetFromStorage(STORAGE_UNREAD_KEY);

    if (markAll && Array.isArray(msgId)) {
      msgId.forEach((id) => {
        const strId = String(id);
        if (isRead) {
          readSet.add(strId);
          unreadSet.delete(strId);
        } else {
          readSet.delete(strId);
          unreadSet.add(strId);
        }
      });
    } else if (msgId) {
      const strId = String(msgId);
      if (isRead) {
        readSet.add(strId);
        unreadSet.delete(strId);
      } else {
        readSet.delete(strId);
        unreadSet.add(strId);
      }
    }

    saveStringSetToStorage(STORAGE_READ_KEY, readSet);
    saveStringSetToStorage(STORAGE_UNREAD_KEY, unreadSet);

    fetch(API_BASE + '/api/read', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messageId: markAll ? null : msgId,
        address,
        isRead: Boolean(isRead),
        markAll: Boolean(markAll),
      }),
    }).catch(() => {});
  }, []);

  const fetchInboxForAddress = useCallback(async (address, showSpinner = false) => {
    if (!address) return;
    if (showSpinner) setIsRefreshingInbox(true);
    try {
      const res = await fetch(
        API_BASE + '/api/inbox?address=' + encodeURIComponent(address)
      );
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      setApiConnected(true);

      const readSet = loadStringSetFromStorage(STORAGE_READ_KEY);
      const unreadSet = loadStringSetFromStorage(STORAGE_UNREAD_KEY);

      const serverMessages = Array.isArray(data.messages)
        ? data.messages.map((m) => normalizeMessage(m, readSet, unreadSet))
        : [];

      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.address.toLowerCase() !== address.toLowerCase()) return acc;

          const cleanExisting = acc.services.filter((s) => !isJunkServiceLabel(s.name));
          const mergedServices = [...cleanExisting];
          const existingNames = new Set(mergedServices.map((s) => s.name.toLowerCase()));

          serverMessages.forEach((m) => {
            const detected = m.detectedApp || detectAppFromMessage(m);
            if (!existingNames.has(detected.name.toLowerCase())) {
              existingNames.add(detected.name.toLowerCase());
              mergedServices.push(detected);
            }
          });

          const localSimMessages = acc.messages.filter((m) =>
            String(m.id).startsWith('sim-')
          );
          const mergedMessages = [...serverMessages, ...localSimMessages];

          return {
            ...acc,
            services: mergedServices,
            messages: mergedMessages,
          };
        })
      );
    } catch (err) {
      setApiConnected(false);
    } finally {
      if (showSpinner) setIsRefreshingInbox(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function initApp() {
      setIsLoadingList(true);
      fetchAvailableDomains();

      let loadedAccounts = [];
      const deletedLocalSet = loadStringSetFromStorage(STORAGE_DELETED_MAILBOX_KEY);
      const readSet = loadStringSetFromStorage(STORAGE_READ_KEY);
      const unreadSet = loadStringSetFromStorage(STORAGE_UNREAD_KEY);

      try {
        const res = await fetch(API_BASE + '/api/list');
        if (!res.ok) throw new Error('API list error');
        const data = await res.json();
        setApiConnected(true);

        if (Array.isArray(data.mailboxes)) {
          loadedAccounts = data.mailboxes
            .map((row) => normalizeMailbox(row, []))
            .filter((acc) => !deletedLocalSet.has(acc.address.toLowerCase()));
        }
      } catch (err) {
        setApiConnected(false);
      }

      let urlRecoveredAccount = null;
      try {
        const params = new URLSearchParams(window.location.search);
        const urlToken = (params.get('token') || '').trim();
        const urlEmail = (params.get('email') || '').trim();

        if (urlToken || urlEmail) {
          const recRes = await fetch(API_BASE + '/api/recover', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: urlToken, address: urlEmail }),
          });
          if (recRes.ok) {
            const recData = await recRes.json();
            if (recData.mailbox) {
              const recMsgs = Array.isArray(recData.messages)
                ? recData.messages.map((m) => normalizeMessage(m, readSet, unreadSet))
                : [];
              urlRecoveredAccount = normalizeMailbox(recData.mailbox, recMsgs);
              deletedLocalSet.delete(urlRecoveredAccount.address.toLowerCase());
              saveStringSetToStorage(STORAGE_DELETED_MAILBOX_KEY, deletedLocalSet);
            }
          }
        }
      } catch (err) {}

      if (!isMounted) return;

      if (urlRecoveredAccount) {
        const filtered = loadedAccounts.filter(
          (a) => a.address.toLowerCase() !== urlRecoveredAccount.address.toLowerCase()
        );
        const finalAccounts = [urlRecoveredAccount, ...filtered];
        setAccounts(finalAccounts);
        setActiveAccountId(urlRecoveredAccount.id);
        setActiveTab('inbox');
        showToast('Đã tự động khôi phục hộp thư từ Link: ' + urlRecoveredAccount.address);
      } else {
        setAccounts(loadedAccounts);
        if (loadedAccounts.length > 0) {
          setActiveAccountId(loadedAccounts[0].id);
          setActiveTab('inbox');
        } else {
          setActiveTab('create');
        }
      }

      setIsLoadingList(false);
    }

    initApp();
    return () => {
      isMounted = false;
    };
  }, [showToast, fetchAvailableDomains]);

  const visibleAccounts = useMemo(
    () => accounts.filter((acc) => !acc.isArchived),
    [accounts]
  );

  const activeAccount = useMemo(() => {
    return (
      accounts.find((a) => a.id === activeAccountId) ||
      visibleAccounts[0] ||
      accounts[0] ||
      null
    );
  }, [accounts, activeAccountId, visibleAccounts]);

  useEffect(() => {
    setInboxServiceFilter(null);
    setInboxSearch('');
    setOpenedMessageId(null);
  }, [activeAccount?.id]);

  useEffect(() => {
    if (!activeAccount || !activeAccount.address) return;
    fetchInboxForAddress(activeAccount.address, false);
    const interval = setInterval(() => {
      fetchInboxForAddress(activeAccount.address, false);
    }, 6000);
    return () => clearInterval(interval);
  }, [activeAccount?.address, fetchInboxForAddress]);

  const activeMailboxAppStats = useMemo(() => {
    if (!activeAccount) return { totalMessages: 0, apps: [] };

    const statsMap = new Map();

    activeAccount.messages.forEach((msg) => {
      const appObj = msg.detectedApp || detectAppFromMessage(msg);
      const key = appObj.name.toLowerCase();
      if (!statsMap.has(key)) {
        statsMap.set(key, {
          service: appObj,
          count: 0,
        });
      }
      statsMap.get(key).count += 1;
    });

    activeAccount.services.forEach((srv) => {
      if (isJunkServiceLabel(srv.name)) return;
      const key = srv.name.toLowerCase();
      if (!statsMap.has(key)) {
        statsMap.set(key, {
          service: srv,
          count: 0,
        });
      }
    });

    const apps = Array.from(statsMap.values()).sort((a, b) => b.count - a.count);
    return {
      totalMessages: activeAccount.messages.length,
      apps,
    };
  }, [activeAccount]);

  const filteredMessages = useMemo(() => {
    if (!activeAccount) return [];
    const q = inboxSearch.trim().toLowerCase();

    return activeAccount.messages.filter((m) => {
      const appObj = m.detectedApp || detectAppFromMessage(m);

      if (inboxServiceFilter) {
        if (appObj.name.toLowerCase() !== inboxServiceFilter.toLowerCase()) {
          return false;
        }
      }

      if (!q) return true;
      return (
        m.subject.toLowerCase().includes(q) ||
        m.senderName.toLowerCase().includes(q) ||
        m.senderEmail.toLowerCase().includes(q) ||
        formatCleanSender(m).toLowerCase().includes(q) ||
        m.body.toLowerCase().includes(q) ||
        appObj.name.toLowerCase().includes(q)
      );
    });
  }, [activeAccount, inboxSearch, inboxServiceFilter]);

  const unreadMessages = useMemo(
    () => filteredMessages.filter((m) => !m.isRead),
    [filteredMessages]
  );

  const readMessages = useMemo(
    () => filteredMessages.filter((m) => m.isRead),
    [filteredMessages]
  );

  const existingEmailSet = useMemo(() => {
    return new Set(accounts.map((acc) => acc.address.toLowerCase()));
  }, [accounts]);

  useEffect(() => {
    const cleanedLocal = customPrefix
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, '');
    if (!cleanedLocal) {
      setGeneratorError('');
      setDuplicateAccountMatch(null);
      return;
    }
    const candidateEmail = (cleanedLocal + '@' + selectedDomain).toLowerCase();
    if (existingEmailSet.has(candidateEmail)) {
      const matched = accounts.find((a) => a.address.toLowerCase() === candidateEmail);
      setGeneratorError(
        'Địa chỉ "' + candidateEmail + '" đã tồn tại! Hệ thống chặn tạo trùng lặp.'
      );
      setDuplicateAccountMatch(matched || null);
    } else {
      setGeneratorError('');
      setDuplicateAccountMatch(null);
    }
  }, [customPrefix, selectedDomain, existingEmailSet, accounts]);

  const handleToggleServiceFilter = (appName) => {
    setInboxServiceFilter((prev) => {
      if (prev && prev.toLowerCase() === appName.toLowerCase()) {
        showToast('Đã tắt lọc — Hiển thị toàn bộ ' + activeMailboxAppStats.totalMessages + ' thư');
        return null;
      }
      const stat = activeMailboxAppStats.apps.find(
        (item) => item.service.name.toLowerCase() === appName.toLowerCase()
      );
      const c = stat ? stat.count : 0;
      showToast('Đang lọc ' + appName + ' (' + c + ' thư)');
      return appName;
    });
  };

  const generateUniqueAddress = async (
    domainToUse = selectedDomain,
    preferredPrefix = ''
  ) => {
    let localPart = preferredPrefix
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, '');

    if (localPart) {
      const fullCandidate = (localPart + '@' + domainToUse).toLowerCase();
      if (existingEmailSet.has(fullCandidate)) {
        const matched = accounts.find((a) => a.address.toLowerCase() === fullCandidate);
        setGeneratorError('Mail "' + fullCandidate + '" đã tồn tại! Không thể tạo trùng.');
        setDuplicateAccountMatch(matched || null);
        showToast('Địa chỉ mail này đã tồn tại! Bạn có thể bấm "Sử dụng lại ngay".', 'error');
        return;
      }
    } else {
      let attempts = 0;
      do {
        const word = WORD_PREFIXES[Math.floor(Math.random() * WORD_PREFIXES.length)];
        const randomDigits = Math.floor(1000 + Math.random() * 9000);
        localPart = word + '.' + randomDigits;
        attempts++;
      } while (
        existingEmailSet.has((localPart + '@' + domainToUse).toLowerCase()) &&
        attempts < 500
      );
    }

    setIsCreating(true);
    try {
      const res = await fetch(API_BASE + '/api/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          localPart,
          domain: domainToUse,
          initialService: initialServiceInput.trim(),
        }),
      });

      const data = await res.json();

      if (res.status === 409 && data.error === 'DUPLICATE') {
        const existingNorm = data.mailbox ? normalizeMailbox(data.mailbox, []) : null;
        setGeneratorError(
          'Mail "' + localPart + '@' + domainToUse + '" đã tồn tại trên hệ thống!'
        );
        if (existingNorm) {
          setAccounts((prev) => {
            const has = prev.some((a) => a.address === existingNorm.address);
            return has ? prev : [existingNorm, ...prev];
          });
          setDuplicateAccountMatch(existingNorm);
        }
        showToast('Địa chỉ này đã từng được tạo trước đó!', 'error');
        return;
      }

      if (!res.ok || !data.mailbox) {
        throw new Error(data.error || 'Lỗi máy chủ khi tạo mail');
      }

      setApiConnected(true);
      const createdAccount = normalizeMailbox(data.mailbox, []);

      const deletedLocalSet = loadStringSetFromStorage(STORAGE_DELETED_MAILBOX_KEY);
      if (deletedLocalSet.has(createdAccount.address.toLowerCase())) {
        deletedLocalSet.delete(createdAccount.address.toLowerCase());
        saveStringSetToStorage(STORAGE_DELETED_MAILBOX_KEY, deletedLocalSet);
      }

      setAccounts((prev) => [createdAccount, ...prev]);
      setActiveAccountId(createdAccount.id);
      setOpenedMessageId(null);
      setInboxServiceFilter(null);
      setCustomPrefix('');
      setInitialServiceInput('');
      setGeneratorError('');
      setDuplicateAccountMatch(null);
      setActiveTab('inbox');
      showToast('Đã tạo mail mới: ' + createdAccount.address);
    } catch (err) {
      setApiConnected(false);
      showToast(
        'Lỗi kết nối Worker API (' + (err.message || 'Kiểm tra lại Binding DB') + ')',
        'error'
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleConfirmDeleteMailbox = async () => {
    if (!mailboxToDelete) return;
    const targetAcc = mailboxToDelete;
    setIsDeletingMailbox(true);

    let deletedOnServer = false;
    try {
      const res = await fetch(API_BASE + '/api/delete-mailbox', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: targetAcc.id,
          address: targetAcc.address,
        }),
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        if (data && data.deleted) {
          deletedOnServer = true;
        }
      }
    } catch (err) {}

    const deletedLocalSet = loadStringSetFromStorage(STORAGE_DELETED_MAILBOX_KEY);
    if (deletedOnServer) {
      deletedLocalSet.delete(targetAcc.address.toLowerCase());
    } else {
      deletedLocalSet.add(targetAcc.address.toLowerCase());
    }
    saveStringSetToStorage(STORAGE_DELETED_MAILBOX_KEY, deletedLocalSet);

    const remainingAccounts = accounts.filter(
      (a) => a.id !== targetAcc.id && a.address.toLowerCase() !== targetAcc.address.toLowerCase()
    );
    setAccounts(remainingAccounts);

    if (activeAccount && activeAccount.id === targetAcc.id) {
      const nextVisible = remainingAccounts.find((a) => !a.isArchived) || null;
      setActiveAccountId(nextVisible ? nextVisible.id : null);
      setOpenedMessageId(null);
    }

    setIsDeletingMailbox(false);
    setMailboxToDelete(null);
    showToast('Đã xóa địa chỉ mail: ' + targetAcc.address);
  };

  const handleRecoverEmail = async (e) => {
    if (e) e.preventDefault();
    const raw = recoverInput.trim();
    if (!raw) {
      setRecoverStatus({
        type: 'error',
        text: 'Vui lòng nhập Mã Token (VD: VM-...) hoặc dán đường dẫn Link khôi phục mail.',
      });
      return;
    }

    let extractedToken = '';
    let extractedEmail = '';

    if (
      raw.startsWith('http://') ||
      raw.startsWith('https://') ||
      raw.includes('token=') ||
      raw.includes('email=')
    ) {
      try {
        const queryString = raw.includes('?') ? raw.split('?')[1] : raw;
        const params = new URLSearchParams(queryString);
        extractedToken = (params.get('token') || params.get('recover') || '')
          .trim()
          .toUpperCase();
        extractedEmail = (params.get('email') || params.get('mail') || '')
          .trim()
          .toLowerCase();
      } catch (err) {
        extractedToken = raw.toUpperCase();
      }
    } else if (raw.includes('@')) {
      extractedEmail = raw.toLowerCase();
    } else {
      extractedToken = raw.toUpperCase();
    }

    setIsRecovering(true);
    try {
      const res = await fetch(API_BASE + '/api/recover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: extractedToken,
          address: extractedEmail,
        }),
      });
      const data = await res.json();

      if (res.ok && data.mailbox) {
        setApiConnected(true);
        const readSet = loadStringSetFromStorage(STORAGE_READ_KEY);
        const unreadSet = loadStringSetFromStorage(STORAGE_UNREAD_KEY);
        const recMsgs = Array.isArray(data.messages)
          ? data.messages.map((m) => normalizeMessage(m, readSet, unreadSet))
          : [];
        const restored = normalizeMailbox(data.mailbox, recMsgs);
        restored.isArchived = false;

        const deletedLocalSet = loadStringSetFromStorage(STORAGE_DELETED_MAILBOX_KEY);
        deletedLocalSet.delete(restored.address.toLowerCase());
        saveStringSetToStorage(STORAGE_DELETED_MAILBOX_KEY, deletedLocalSet);

        setAccounts((prev) => {
          const others = prev.filter(
            (a) => a.address.toLowerCase() !== restored.address.toLowerCase()
          );
          return [restored, ...others];
        });
        setActiveAccountId(restored.id);
        setActiveTab('inbox');
        setInboxServiceFilter(null);
        setRecoverStatus({
          type: 'success',
          text:
            'Khôi phục thành công hộp thư "' +
            restored.address +
            '" cùng ' +
            restored.messages.length +
            ' email!',
        });
        showToast('Đã khôi phục mail: ' + restored.address);
        return;
      }

      const localFound = accounts.find((acc) => {
        const matchToken = extractedToken && acc.token.toUpperCase() === extractedToken;
        const matchEmail = extractedEmail && acc.address.toLowerCase() === extractedEmail;
        return matchToken || matchEmail;
      });

      if (localFound) {
        setAccounts((prev) =>
          prev.map((acc) =>
            acc.id === localFound.id ? { ...acc, isArchived: false } : acc
          )
        );
        setActiveAccountId(localFound.id);
        setActiveTab('inbox');
        setRecoverStatus({
          type: 'success',
          text: 'Khôi phục thành công hộp thư "' + localFound.address + '"!',
        });
        showToast('Đã khôi phục mail: ' + localFound.address);
        return;
      }

      setRecoverStatus({
        type: 'error',
        text: data.error || 'Không tìm thấy hộp thư khớp với Mã Token hoặc Link này.',
      });
    } catch (err) {
      setRecoverStatus({
        type: 'error',
        text: 'Lỗi kết nối API khôi phục. Vui lòng thử lại.',
      });
    } finally {
      setIsRecovering(false);
    }
  };

  const handleAddServiceToActive = (e) => {
    e.preventDefault();
    const raw = quickAppInput.trim();
    if (!raw || !activeAccount) return;

    const resolved = resolveServiceApp(raw);
    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id !== activeAccount.id) return acc;
        const exists = acc.services.some(
          (s) => s.name.toLowerCase() === resolved.name.toLowerCase()
        );
        if (exists) return acc;
        return {
          ...acc,
          services: [...acc.services, resolved],
        };
      })
    );
    setQuickAppInput('');
    showToast('Đã gắn "' + resolved.name + '" vào ' + activeAccount.address);
  };

  const handleSimulateIncomingEmail = (e) => {
    e.preventDefault();
    if (!activeAccount) return;

    const targetAppName =
      simServiceName === 'CUSTOM'
        ? simCustomService.trim() || 'MyWeb Portal'
        : simServiceName;

    const resolvedService = resolveServiceApp(targetAppName);
    const preset = SIMULATION_PRESETS.find((p) => p.name === targetAppName);
    const generatedOtp =
      simOtp.trim() || Math.floor(100000 + Math.random() * 900000).toString();

    const senderEmail = preset
      ? preset.senderEmail
      : 'no-reply@' + targetAppName.toLowerCase().replace(/[^a-z0-9]/g, '') + '.vn';

    const subject =
      simSubject.trim() ||
      (preset ? preset.subjectPrefix : 'Xác thực tài khoản ' + targetAppName + ':') +
        ' ' +
        generatedOtp;

    const svgCodeCard =
      '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="84">' +
      '<rect width="100%" height="100%" rx="12" fill="#064e3b"/>' +
      '<text x="50%" y="28" text-anchor="middle" fill="#a7f3d0" font-family="sans-serif" font-size="11" font-weight="bold">MÃ XÁC THỰC ' +
      resolvedService.name.toUpperCase() +
      '</text>' +
      '<text x="50%" y="62" text-anchor="middle" fill="#ffffff" font-family="monospace" font-size="28" font-weight="bold" letter-spacing="5">' +
      generatedOtp +
      '</text></svg>';
    const imgDataUri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgCodeCard);

    const htmlBody =
      '<div style="max-width:480px;margin:0 auto;font-family:sans-serif;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;">' +
      '<div style="background:#059669;color:#fff;padding:14px 18px;font-weight:700;font-size:15px;">' +
      resolvedService.name +
      ' • Thông báo xác thực</div>' +
      '<div style="padding:18px;background:#fff;color:#1e293b;">' +
      '<p>Xin chào <strong>' +
      activeAccount.address +
      '</strong>,</p>' +
      '<p>Đây là email từ <strong>' +
      resolvedService.name +
      '</strong> hiển thị đầy đủ hình ảnh:</p>' +
      '<div style="text-align:center;margin:16px 0;"><img src="' +
      imgDataUri +
      '" alt="OTP Image" style="border-radius:12px;" /></div>' +
      '</div></div>';

    const newMsg = {
      id: 'sim-' + Date.now(),
      senderName: resolvedService.name,
      senderEmail,
      serviceName: resolvedService.name,
      detectedApp: resolvedService,
      subject,
      otp: generatedOtp,
      timestamp: 'Vừa xong (Test)',
      isRead: false,
      body: htmlBody,
    };

    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id !== activeAccount.id) return acc;
        const alreadyHasService = acc.services.some(
          (s) => s.name.toLowerCase() === resolvedService.name.toLowerCase()
        );
        return {
          ...acc,
          services: alreadyHasService
            ? acc.services
            : [...acc.services, resolvedService],
          messages: [newMsg, ...acc.messages],
        };
      })
    );

    setInboxServiceFilter(null);
    setShowSimulateModal(false);
    setSimSubject('');
    setSimOtp(Math.floor(100000 + Math.random() * 900000).toString());
    showToast('Đã nhận thư mới (Chưa đọc) từ ' + resolvedService.name + '!');
  };

  const handleArchiveAccount = (acc) => {
    setAccounts((prev) =>
      prev.map((item) =>
        item.id === acc.id ? { ...item, isArchived: true } : item
      )
    );
    const remaining = visibleAccounts.filter((item) => item.id !== acc.id);
    if (remaining.length > 0 && activeAccountId === acc.id) {
      setActiveAccountId(remaining[0].id);
    }
    showToast(
      'Đã ẩn "' + acc.address + '". Khôi phục lại bằng Token: ' + acc.token
    );
  };

  const openedMessage = useMemo(() => {
    if (!activeAccount || !openedMessageId) return null;
    return activeAccount.messages.find((m) => m.id === openedMessageId) || null;
  }, [activeAccount, openedMessageId]);

  const parsedEmailContent = useMemo(() => {
    if (!openedMessage) return null;
    return parseEmailBodyForDisplay(openedMessage.body);
  }, [openedMessage]);

  const emailIframeSrcDoc = useMemo(() => {
    if (!parsedEmailContent) return '';
    return buildSandboxedEmailDocument(parsedEmailContent.html);
  }, [parsedEmailContent]);

  const handleOpenMessage = (msg) => {
    setOpenedMessageId(msg.id);
    setIsReaderFullscreen(false);
    if (!activeAccount) return;

    if (!msg.isRead) {
      persistReadState(msg.id, true, activeAccount.address, false);
      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.id !== activeAccount.id) return acc;
          return {
            ...acc,
            messages: acc.messages.map((m) =>
              m.id === msg.id ? { ...m, isRead: true } : m
            ),
          };
        })
      );
    }
  };

  const handleMarkAsUnread = (msg) => {
    if (!activeAccount || !msg) return;
    persistReadState(msg.id, false, activeAccount.address, false);
    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id !== activeAccount.id) return acc;
        return {
          ...acc,
          messages: acc.messages.map((m) =>
            m.id === msg.id ? { ...m, isRead: false } : m
          ),
        };
      })
    );
    setOpenedMessageId(null);
    showToast('Đã chuyển thư về mục Chưa đọc.');
  };

  const handleMarkAllRead = () => {
    if (!activeAccount || unreadMessages.length === 0) return;
    const idsToMark = unreadMessages.map((m) => m.id);
    const idSet = new Set(idsToMark);
    persistReadState(idsToMark, true, activeAccount.address, true);

    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id !== activeAccount.id) return acc;
        return {
          ...acc,
          messages: acc.messages.map((m) =>
            idSet.has(m.id) ? { ...m, isRead: true } : m
          ),
        };
      })
    );
    showToast('Đã đánh dấu toàn bộ thư là Đã đọc!');
  };

  const handleDeleteMessage = (msgId) => {
    if (!activeAccount) return;
    fetch(API_BASE + '/api/delete-message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messageId: msgId }),
    }).catch(() => {});

    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id !== activeAccount.id) return acc;
        return {
          ...acc,
          messages: acc.messages.filter((m) => m.id !== msgId),
        };
      })
    );
    if (openedMessageId === msgId) {
      setOpenedMessageId(null);
    }
    showToast('Đã xóa thư khỏi hộp thư đến.');
  };

  const allUsedServices = useMemo(() => {
    const map = new Map();
    visibleAccounts.forEach((acc) => {
      acc.services.forEach((s) => {
        if (!isJunkServiceLabel(s.name) && !map.has(s.name.toLowerCase())) {
          map.set(s.name.toLowerCase(), s);
        }
      });
      acc.messages.forEach((m) => {
        const appObj = m.detectedApp || detectAppFromMessage(m);
        if (!map.has(appObj.name.toLowerCase())) {
          map.set(appObj.name.toLowerCase(), appObj);
        }
      });
    });
    return Array.from(map.values());
  }, [visibleAccounts]);

  const filteredVaultAccounts = useMemo(() => {
    return visibleAccounts.filter((acc) => {
      const q = vaultSearch.trim().toLowerCase();
      const accApps = new Map();
      acc.services.forEach((s) => {
        if (!isJunkServiceLabel(s.name)) accApps.set(s.name.toLowerCase(), s);
      });
      acc.messages.forEach((m) => {
        const appObj = m.detectedApp || detectAppFromMessage(m);
        accApps.set(appObj.name.toLowerCase(), appObj);
      });
      const appNames = Array.from(accApps.keys());

      const matchesQuery =
        !q ||
        acc.address.toLowerCase().includes(q) ||
        acc.token.toLowerCase().includes(q) ||
        appNames.some((n) => n.includes(q));

      const matchesService =
        vaultFilterService === 'ALL' ||
        appNames.includes(vaultFilterService.toLowerCase());

      return matchesQuery && matchesService;
    });
  }, [visibleAccounts, vaultSearch, vaultFilterService]);

  const activeRecoveryLink = activeAccount
    ? buildRecoveryLink(activeAccount.address, activeAccount.token)
    : '';

  const unreadActiveCount = activeAccount
    ? activeAccount.messages.filter((m) => !m.isRead).length
    : 0;

  const renderInboxMessageRow = (msg) => {
    const serviceObj = msg.detectedApp || detectAppFromMessage(msg);
    const isUnread = !msg.isRead;
    const cleanSenderLabel = formatCleanSender(msg);

    return (
      <div
        key={msg.id}
        onClick={() => handleOpenMessage(msg)}
        className={`p-3.5 cursor-pointer transition-all active:scale-[0.99] flex flex-col gap-1.5 ${
          isUnread
            ? darkMode
              ? 'bg-emerald-500/10 hover:bg-emerald-500/15 border-l-4 border-emerald-400'
              : 'bg-emerald-50/75 hover:bg-emerald-50 border-l-4 border-emerald-500'
            : darkMode
            ? 'bg-transparent hover:bg-slate-800/40 border-l-4 border-transparent opacity-80'
            : 'bg-white hover:bg-slate-50 border-l-4 border-transparent opacity-85'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <ServiceBadge service={serviceObj} darkMode={darkMode} size="sm" />
            {isUnread ? (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-extrabold bg-emerald-500 text-white uppercase tracking-wide shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                Mới
              </span>
            ) : (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-slate-400 shrink-0">
                <CheckCheck className="w-3 h-3 text-slate-400" />
                <span>Đã đọc</span>
              </span>
            )}
          </div>

          <span className="text-[11px] text-slate-400 shrink-0">{msg.timestamp}</span>
        </div>

        <div
          className={`text-xs sm:text-sm leading-snug line-clamp-2 ${
            isUnread
              ? darkMode
                ? 'font-bold text-white'
                : 'font-bold text-slate-900'
              : darkMode
              ? 'font-normal text-slate-300'
              : 'font-normal text-slate-600'
          }`}
        >
          {msg.subject}
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
            Từ: {cleanSenderLabel}
          </span>
          {msg.otp && (
            <span
              className={`px-2 py-0.5 rounded-md font-mono text-[11px] font-bold shrink-0 ${
                isUnread
                  ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/35'
                  : 'bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              OTP: {msg.otp}
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 font-sans relative overflow-x-hidden ${
        darkMode ? 'bg-[#070B14] text-slate-100' : 'bg-[#F1F5F9] text-slate-900'
      }`}
    >
      <div className="pointer-events-none fixed inset-x-0 top-0 h-72 overflow-hidden z-0">
        <div
          className={`absolute -top-24 left-1/4 w-72 h-72 rounded-full blur-3xl opacity-35 ${
            darkMode ? 'bg-emerald-500/30' : 'bg-emerald-300/60'
          }`}
        />
        <div
          className={`absolute -top-20 right-1/4 w-72 h-72 rounded-full blur-3xl opacity-35 ${
            darkMode ? 'bg-sky-500/25' : 'bg-sky-300/60'
          }`}
        />
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-4 right-4 left-4 sm:left-auto z-[70] sm:max-w-sm">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl backdrop-blur-xl border ${
              toast.type === 'error'
                ? 'bg-rose-600/95 text-white border-rose-400/50'
                : 'bg-emerald-600/95 text-white border-emerald-400/50'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span className="text-xs sm:text-sm font-medium flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="opacity-80 hover:opacity-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <header
        className={`relative z-30 border-b backdrop-blur-xl ${
          darkMode
            ? 'bg-[#090D16]/70 border-white/10'
            : 'bg-white/75 border-white/60'
        }`}
      >
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/25 shrink-0">
              <Mail className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="font-bold text-sm sm:text-base tracking-tight">
                  VMail<span className="text-emerald-500">.Studio</span>
                </h1>
                <span
                  className={`inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded-full font-semibold ${
                    apiConnected
                      ? darkMode
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-rose-500/15 text-rose-500 border border-rose-500/30'
                  }`}
                >
                  {apiConnected ? <Wifi className="w-2.5 h-2.5" /> : <WifiOff className="w-2.5 h-2.5" />}
                  <span>{apiConnected ? 'LIVE' : 'OFF'}</span>
                </span>
              </div>
              <p className="text-[10px] text-slate-400 truncate hidden sm:block">
                @{selectedDomain} • Tự nhận diện App & Tên miền riêng
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setRecoverStatus(null);
                setShowRecoverModal(true);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all backdrop-blur-md border ${
                darkMode
                  ? 'bg-indigo-500/20 text-indigo-200 border-indigo-400/30 hover:bg-indigo-500/30'
                  : 'bg-indigo-50/90 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
              }`}
            >
              <Key className="w-3.5 h-3.5" />
              <span>Khôi phục</span>
            </button>

            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2 rounded-xl border backdrop-blur-md transition-all ${
                darkMode
                  ? 'bg-white/10 border-white/15 text-amber-400 hover:bg-white/15'
                  : 'bg-white/80 border-slate-200 text-slate-700 hover:bg-white'
              }`}
              title="Đổi giao diện Sáng / Tối"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* THANH 3 NÚT KÍNH LỎNG */}
      <div className="sticky top-0 z-20 pt-3 pb-2 px-3 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <nav
            aria-label="Điều hướng chính"
            className={`grid grid-cols-3 gap-1.5 p-1.5 rounded-[22px] backdrop-blur-2xl transition-all ${
              darkMode
                ? 'bg-slate-900/60 border border-white/15 shadow-[0_10px_32px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.18)]'
                : 'bg-white/60 border border-white/85 shadow-[0_10px_30px_rgba(15,23,42,0.08),inset_0_1px_2px_rgba(255,255,255,0.95)]'
            }`}
          >
            <button
              type="button"
              onClick={() => setActiveTab('create')}
              className={`relative flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-2xl text-[11px] sm:text-xs font-bold transition-all duration-300 select-none ${
                activeTab === 'create'
                  ? darkMode
                    ? 'bg-gradient-to-b from-emerald-400/35 to-teal-500/20 text-white border border-emerald-300/45 shadow-[0_4px_18px_rgba(16,185,129,0.32),inset_0_1px_1px_rgba(255,255,255,0.4)]'
                    : 'bg-gradient-to-b from-white/95 to-emerald-50/90 text-emerald-700 border border-emerald-300/70 shadow-[0_4px_16px_rgba(16,185,129,0.2),inset_0_1px_2px_rgba(255,255,255,1)]'
                  : darkMode
                  ? 'text-slate-300 hover:bg-white/10 border border-transparent'
                  : 'text-slate-600 hover:bg-white/55 border border-transparent'
              }`}
            >
              <Sparkles
                className={`w-3.5 h-3.5 shrink-0 ${
                  activeTab === 'create' ? 'text-emerald-500 dark:text-emerald-300' : ''
                }`}
              />
              <span className="truncate">Tạo mail</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('inbox')}
              className={`relative flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-2xl text-[11px] sm:text-xs font-bold transition-all duration-300 select-none ${
                activeTab === 'inbox'
                  ? darkMode
                    ? 'bg-gradient-to-b from-emerald-400/35 to-teal-500/20 text-white border border-emerald-300/45 shadow-[0_4px_18px_rgba(16,185,129,0.32),inset_0_1px_1px_rgba(255,255,255,0.4)]'
                    : 'bg-gradient-to-b from-white/95 to-emerald-50/90 text-emerald-700 border border-emerald-300/70 shadow-[0_4px_16px_rgba(16,185,129,0.2),inset_0_1px_2px_rgba(255,255,255,1)]'
                  : darkMode
                  ? 'text-slate-300 hover:bg-white/10 border border-transparent'
                  : 'text-slate-600 hover:bg-white/55 border border-transparent'
              }`}
            >
              <Inbox
                className={`w-3.5 h-3.5 shrink-0 ${
                  activeTab === 'inbox' ? 'text-emerald-500 dark:text-emerald-300' : ''
                }`}
              />
              <span className="truncate">Hộp thư</span>
              {activeAccount && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold leading-4 shrink-0 ${
                    unreadActiveCount > 0
                      ? 'bg-emerald-500 text-white'
                      : darkMode
                      ? 'bg-white/15 text-slate-300'
                      : 'bg-slate-200/90 text-slate-700'
                  }`}
                >
                  {unreadActiveCount > 0 ? unreadActiveCount + ' mới' : activeAccount.messages.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('vault')}
              className={`relative flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-2xl text-[11px] sm:text-xs font-bold transition-all duration-300 select-none ${
                activeTab === 'vault'
                  ? darkMode
                    ? 'bg-gradient-to-b from-emerald-400/35 to-teal-500/20 text-white border border-emerald-300/45 shadow-[0_4px_18px_rgba(16,185,129,0.32),inset_0_1px_1px_rgba(255,255,255,0.4)]'
                    : 'bg-gradient-to-b from-white/95 to-emerald-50/90 text-emerald-700 border border-emerald-300/70 shadow-[0_4px_16px_rgba(16,185,129,0.2),inset_0_1px_2px_rgba(255,255,255,1)]'
                  : darkMode
                  ? 'text-slate-300 hover:bg-white/10 border border-transparent'
                  : 'text-slate-600 hover:bg-white/55 border border-transparent'
              }`}
            >
              <Clock
                className={`w-3.5 h-3.5 shrink-0 ${
                  activeTab === 'vault' ? 'text-emerald-500 dark:text-emerald-300' : ''
                }`}
              />
              <span className="truncate">Mail đã tạo</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold leading-4 shrink-0 ${
                  activeTab === 'vault'
                    ? 'bg-emerald-500 text-white'
                    : darkMode
                    ? 'bg-white/15 text-slate-300'
                    : 'bg-slate-200/90 text-slate-700'
                }`}
              >
                {visibleAccounts.length}
              </span>
            </button>
          </nav>
        </div>
      </div>

      {/* NỘI DUNG CHÍNH */}
      <main className="relative z-10 max-w-5xl mx-auto px-3 sm:px-6 pb-8 pt-2">
        {/* ================= TAB 1: TẠO MAIL ================= */}
        {activeTab === 'create' && (
          <section
            className={`max-w-3xl mx-auto rounded-2xl p-4 sm:p-6 border backdrop-blur-xl shadow-sm ${
              darkMode
                ? 'bg-[#111827]/90 border-slate-800'
                : 'bg-white/95 border-slate-200/90'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-200/70 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-bold text-sm sm:text-base">
                    Tạo Mail Ảo Mới
                  </h2>
                  <p className="text-xs text-slate-400">
                    Chống trùng lặp tuyệt đối • Đã lưu {accounts.length} địa chỉ
                  </p>
                </div>
              </div>
              <span className="text-[11px] text-emerald-500 font-semibold flex items-center gap-1 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                <ShieldCheck className="w-3.5 h-3.5" /> MX Nhận Mail Thật
              </span>
            </div>

            <div className="space-y-4">
              {/* CHỌN DOMAIN + NÚT THÊM TÊN MIỀN LÊN WEB */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label className="text-xs font-semibold">
                    Chọn tên miền nhận mail:
                  </label>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setDomainModalTab('unlock');
                        setDomainModalError('');
                        setShowDomainModal(true);
                      }}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all ${
                        darkMode
                          ? 'bg-slate-800 border-slate-700 text-amber-300 hover:bg-slate-700'
                          : 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100'
                      }`}
                    >
                      <Key className="w-3 h-3" />
                      <span>Nhập Token Domain</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setDomainModalTab('add');
                        setDomainModalError('');
                        setPendingDomainSetup(null);
                        setShowDomainModal(true);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-all"
                    >
                      <Globe className="w-3 h-3" />
                      <span>+ Thêm tên miền lên web</span>
                    </button>
                  </div>
                </div>

                <select
                  value={selectedDomain}
                  onChange={(e) => setSelectedDomain(e.target.value)}
                  className={`w-full px-3 py-2.5 rounded-xl font-mono text-xs sm:text-sm font-semibold border focus:outline-none focus:ring-2 focus:ring-emerald-500/40 ${
                    darkMode
                      ? 'bg-[#090D16] border-slate-700 text-slate-100'
                      : 'bg-slate-50 border-slate-200 text-slate-800'
                  }`}
                >
                  {allAvailableDomains.map((d) => (
                    <option key={d.domain} value={d.domain}>
                      @{d.domain} ({d.badge})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Đặt tên định danh (Để trống = Tự sinh ngẫu nhiên):
                </label>
                <div className="flex items-center rounded-xl border overflow-hidden focus-within:ring-2 focus-within:ring-emerald-500/40 border-slate-300 dark:border-slate-700">
                  <input
                    type="text"
                    value={customPrefix}
                    onChange={(e) => setCustomPrefix(e.target.value)}
                    placeholder="VD: capcut.vip2026"
                    className={`w-full px-3 py-2.5 text-xs sm:text-sm font-mono focus:outline-none ${
                      darkMode
                        ? 'bg-[#090D16] text-slate-100 placeholder-slate-500'
                        : 'bg-white text-slate-900 placeholder-slate-400'
                    }`}
                  />
                  <span
                    className={`px-2.5 py-2.5 text-xs font-mono font-semibold border-l shrink-0 ${
                      darkMode
                        ? 'bg-slate-800 border-slate-700 text-emerald-400'
                        : 'bg-slate-100 border-slate-200 text-emerald-700'
                    }`}
                  >
                    @{selectedDomain}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Gắn sẵn Web / App (Tùy chọn — Tự nhận diện khi có thư về):
                </label>
                <input
                  type="text"
                  value={initialServiceInput}
                  onChange={(e) => setInitialServiceInput(e.target.value)}
                  placeholder="VD: CapCut, Opera, Spotify, ChatGPT..."
                  className={`w-full px-3 py-2.5 rounded-xl text-xs sm:text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-500/40 ${
                    darkMode
                      ? 'bg-[#090D16] border-slate-700 text-slate-100 placeholder-slate-500'
                      : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                  }`}
                />
              </div>
            </div>

            {generatorError && (
              <div className="mt-3 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 font-semibold">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{generatorError}</span>
                </div>
                {duplicateAccountMatch && (
                  <button
                    type="button"
                    onClick={() => {
                      setAccounts((prev) =>
                        prev.map((a) =>
                          a.id === duplicateAccountMatch.id
                            ? { ...a, isArchived: false }
                            : a
                        )
                      );
                      setActiveAccountId(duplicateAccountMatch.id);
                      setActiveTab('inbox');
                      setCustomPrefix('');
                      showToast('Đã mở lại mail: ' + duplicateAccountMatch.address);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-semibold text-xs hover:bg-rose-500 shrink-0"
                  >
                    Sử dụng lại ngay
                  </button>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-5 pt-4 border-t border-slate-200/60 dark:border-slate-800">
              <button
                type="button"
                disabled={isCreating}
                onClick={() => generateUniqueAddress(selectedDomain, '')}
                className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-semibold text-xs sm:text-sm border transition-all ${
                  darkMode
                    ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                    : 'bg-slate-100 border-slate-200 text-slate-800 hover:bg-slate-200'
                }`}
              >
                <RefreshCw
                  className={`w-4 h-4 text-emerald-500 ${isCreating ? 'animate-spin' : ''}`}
                />
                <span>Tạo Mail Ngẫu Nhiên</span>
              </button>

              <button
                type="button"
                disabled={Boolean(generatorError) || isCreating}
                onClick={() => generateUniqueAddress(selectedDomain, customPrefix)}
                className={`flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-xs sm:text-sm text-white shadow-sm transition-all ${
                  generatorError || isCreating
                    ? 'bg-slate-400 cursor-not-allowed opacity-60'
                    : 'bg-emerald-600 hover:bg-emerald-500'
                }`}
              >
                <Plus className="w-4 h-4" />
                <span>
                  {isCreating
                    ? 'Đang khởi tạo...'
                    : customPrefix.trim()
                    ? 'Tạo Mail Theo Tên Này'
                    : 'Tạo Mail Ảo Mới Ngay'}
                </span>
              </button>
            </div>
          </section>
        )}

        {/* ================= TAB 2: HỘP THƯ ĐẾN ================= */}
        {activeTab === 'inbox' && (
          <section
            className={`rounded-2xl border shadow-sm overflow-hidden ${
              darkMode
                ? 'bg-[#111827]/95 border-slate-800'
                : 'bg-white/95 border-slate-200/90'
            }`}
          >
            {isLoadingList ? (
              <div className="p-10 text-center">
                <RefreshCw className="w-7 h-7 text-emerald-500 animate-spin mx-auto mb-2" />
                <p className="text-sm font-medium text-slate-400">
                  Đang tải hộp thư từ Cloudflare D1...
                </p>
              </div>
            ) : !activeAccount ? (
              <div className="p-10 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
                  <Mail className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-base">Chưa có địa chỉ Mail ảo nào</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Bấm nút bên dưới để tạo địa chỉ mail thật đầu tiên trên{' '}
                  <span className="font-mono text-emerald-500">@{selectedDomain}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('create')}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm"
                >
                  + Sang mục Tạo Mail
                </button>
              </div>
            ) : (
              <>
                <div className="p-3.5 sm:p-4 border-b border-slate-200/70 dark:border-slate-800 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div
                      className={`flex-1 flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border min-w-0 ${
                        darkMode
                          ? 'bg-[#090D16] border-slate-800'
                          : 'bg-slate-50 border-slate-200/90'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-400 uppercase">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span>Mail đang dùng • Tự quét 6s</span>
                        </div>
                        <div className="font-mono text-sm sm:text-base font-bold text-emerald-500 truncate select-all">
                          {activeAccount.address}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          copyToClipboard(
                            activeAccount.address,
                            'main-email',
                            'Đã sao chép: ' + activeAccount.address
                          )
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold text-xs bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm shrink-0"
                      >
                        {copiedKey === 'main-email' ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Chép</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Chép</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => fetchInboxForAddress(activeAccount.address, true)}
                        className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                          darkMode
                            ? 'bg-slate-800 border-slate-700 text-emerald-400 hover:bg-slate-700'
                            : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${isRefreshingInbox ? 'animate-spin' : ''}`}
                        />
                        <span>Làm mới</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowRecoveryInfo(!showRecoveryInfo)}
                        className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                          showRecoveryInfo
                            ? 'bg-indigo-600 text-white border-indigo-500'
                            : darkMode
                            ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-300'
                            : 'bg-indigo-50 border-indigo-200 text-indigo-700'
                        }`}
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Token & Link</span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform ${
                            showRecoveryInfo ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowSimulateModal(true)}
                        className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                          darkMode
                            ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                            : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                        }`}
                        title="Gửi thử mail mẫu"
                      >
                        <Send className="w-3.5 h-3.5 text-emerald-500" />
                        <span className="hidden sm:inline">Test</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleArchiveAccount(activeAccount)}
                        className={`p-2 rounded-xl border transition-all ${
                          darkMode
                            ? 'border-slate-700 text-slate-400 hover:text-amber-400'
                            : 'border-slate-200 text-slate-500 hover:text-amber-600'
                        }`}
                        title="Ẩn tạm để test khôi phục"
                      >
                        <Archive className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {showRecoveryInfo && (
                    <div
                      className={`rounded-xl p-3 border grid grid-cols-1 sm:grid-cols-12 gap-2 ${
                        darkMode
                          ? 'bg-indigo-950/25 border-indigo-500/30'
                          : 'bg-indigo-50/70 border-indigo-200/80'
                      }`}
                    >
                      <div
                        className={`sm:col-span-5 flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg border ${
                          darkMode
                            ? 'bg-slate-900 border-slate-800'
                            : 'bg-white border-indigo-100'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-[10px] uppercase text-slate-400 font-semibold">
                            Mã Token riêng
                          </div>
                          <div className="font-mono text-xs font-bold text-indigo-500 truncate select-all">
                            {activeAccount.token}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            copyToClipboard(
                              activeAccount.token,
                              'active-token',
                              'Đã chép Mã Token: ' + activeAccount.token
                            )
                          }
                          className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-500 hover:bg-indigo-500/20 shrink-0"
                        >
                          {copiedKey === 'active-token' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      <div
                        className={`sm:col-span-7 flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg border ${
                          darkMode
                            ? 'bg-slate-900 border-slate-800'
                            : 'bg-white border-indigo-100'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-[10px] uppercase text-slate-400 font-semibold">
                            Link khôi phục trực tiếp
                          </div>
                          <div className="font-mono text-xs truncate select-all opacity-85">
                            {activeRecoveryLink}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            copyToClipboard(
                              activeRecoveryLink,
                              'active-link',
                              'Đã sao chép Link khôi phục!'
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold shrink-0"
                        >
                          <Link2 className="w-3.5 h-3.5" />
                          <span>Chép Link</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* KHU VỰC "WEB / APP ĐÃ DÙNG" */}
                  <div
                    className={`rounded-xl border transition-all ${
                      darkMode
                        ? 'bg-slate-900/70 border-slate-800'
                        : 'bg-slate-50/90 border-slate-200/80'
                    }`}
                  >
                    <div className="px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setIsAppPanelOpen(!isAppPanelOpen)}
                        className="flex items-center gap-2 text-left min-w-0"
                      >
                        <Layers className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span className="text-xs font-bold">Web / App đã dùng</span>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                          Tổng {activeMailboxAppStats.totalMessages} thư
                        </span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                            isAppPanelOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {inboxServiceFilter && (
                        <button
                          type="button"
                          onClick={() => {
                            setInboxServiceFilter(null);
                            showToast(
                              'Đã tắt bộ lọc — Hiển thị tổng ' +
                                activeMailboxAppStats.totalMessages +
                                ' thư'
                            );
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-500/15 text-rose-500 border border-rose-500/30 hover:bg-rose-500/25"
                        >
                          <X className="w-3 h-3" />
                          <span>Tắt lọc ({inboxServiceFilter})</span>
                        </button>
                      )}
                    </div>

                    {isAppPanelOpen && (
                      <div className="px-3 pb-3 pt-1 border-t border-slate-200/60 dark:border-slate-800/80 space-y-2.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setInboxServiceFilter(null)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all border ${
                              inboxServiceFilter === null
                                ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                                : darkMode
                                ? 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            <Filter className="w-3 h-3" />
                            <span>Tất cả</span>
                            <span
                              className={`px-1.5 rounded-full text-[10px] leading-4 ${
                                inboxServiceFilter === null
                                  ? 'bg-white/25 text-white'
                                  : darkMode
                                  ? 'bg-white/10 text-slate-300'
                                  : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              {activeMailboxAppStats.totalMessages}
                            </span>
                          </button>

                          {activeMailboxAppStats.apps.length === 0 ? (
                            <span className="text-xs italic text-slate-400 px-1">
                              Chưa có thư từ Web/App nào. Khi nhận thư từ CapCut, Opera, Spotify... sẽ tự hiện ở đây.
                            </span>
                          ) : (
                            activeMailboxAppStats.apps.map(({ service, count }) => {
                              const isActiveFilter =
                                inboxServiceFilter &&
                                inboxServiceFilter.toLowerCase() ===
                                  service.name.toLowerCase();

                              return (
                                <ServiceBadge
                                  key={service.id}
                                  service={service}
                                  darkMode={darkMode}
                                  count={count}
                                  active={Boolean(isActiveFilter)}
                                  onClick={() => handleToggleServiceFilter(service.name)}
                                />
                              );
                            })
                          )}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <span className="text-[11px] text-slate-400">
                            {inboxServiceFilter
                              ? 'Đang chỉ hiện thư từ ' +
                                inboxServiceFilter +
                                ' (' +
                                filteredMessages.length +
                                ' thư). Bấm lại vào ' +
                                inboxServiceFilter +
                                ' để xem tất cả.'
                              : 'Bấm vào tên Web/App bất kỳ để lọc riêng thư của ứng dụng đó.'}
                          </span>

                          <form
                            onSubmit={handleAddServiceToActive}
                            className="inline-flex items-center gap-1"
                          >
                            <input
                              type="text"
                              value={quickAppInput}
                              onChange={(e) => setQuickAppInput(e.target.value)}
                              placeholder="+ Gắn Web/App..."
                              className={`px-2 py-1 rounded-lg text-[11px] border focus:outline-none w-32 ${
                                darkMode
                                  ? 'bg-slate-950 border-slate-700 text-slate-200'
                                  : 'bg-white border-slate-200 text-slate-800'
                              }`}
                            />
                            <button
                              type="submit"
                              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-800 text-white hover:bg-slate-700 dark:bg-slate-700"
                            >
                              Thêm
                            </button>
                          </form>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Hộp Thư Đến */}
                <div>
                  <div className="px-4 py-2.5 border-b border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50/60 dark:bg-slate-900/40">
                    <div className="flex items-center gap-2">
                      <Inbox className="w-4 h-4 text-emerald-500" />
                      <h3 className="font-bold text-xs sm:text-sm">
                        {inboxServiceFilter ? (
                          <span>
                            Hộp thư {inboxServiceFilter} ({filteredMessages.length}/
                            {activeMailboxAppStats.totalMessages} thư)
                          </span>
                        ) : (
                          <span>Hộp Thư Đến ({filteredMessages.length} thư)</span>
                        )}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      {unreadMessages.length > 0 && (
                        <button
                          type="button"
                          onClick={handleMarkAllRead}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border shrink-0 transition-all ${
                            darkMode
                              ? 'bg-slate-800 border-slate-700 text-emerald-400 hover:bg-slate-700'
                              : 'bg-white border-slate-200 text-emerald-700 hover:bg-emerald-50'
                          }`}
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          <span>Đọc tất cả</span>
                        </button>
                      )}

                      <div className="relative flex-1 sm:w-60">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={inboxSearch}
                          onChange={(e) => setInboxSearch(e.target.value)}
                          placeholder="Tìm theo tiêu đề, OTP, App..."
                          className={`w-full pl-8 pr-3 py-1.5 rounded-xl text-xs border focus:outline-none ${
                            darkMode
                              ? 'bg-[#090D16] border-slate-700 text-slate-100 placeholder-slate-500'
                              : 'bg-white border-slate-200 text-slate-800 placeholder-slate-400'
                          }`}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="min-h-[260px]">
                    {filteredMessages.length === 0 ? (
                      <div className="p-10 text-center">
                        <Mail className="w-9 h-9 text-slate-400 mx-auto mb-2 opacity-50" />
                        <p className="text-xs sm:text-sm font-medium text-slate-400">
                          {inboxServiceFilter
                            ? 'Không có thư nào từ ' + inboxServiceFilter + '.'
                            : 'Hộp thư đang trống. Hãy dùng ' +
                              activeAccount.address +
                              ' để nhận thư thật.'}
                        </p>
                        {inboxServiceFilter && (
                          <button
                            type="button"
                            onClick={() => setInboxServiceFilter(null)}
                            className="mt-3 px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
                          >
                            Hiện lại tất cả thư
                          </button>
                        )}
                      </div>
                    ) : (
                      <div>
                        {unreadMessages.length > 0 && (
                          <div>
                            <div
                              className={`px-4 py-2 text-[11px] font-extrabold uppercase tracking-wider flex items-center justify-between border-b ${
                                darkMode
                                  ? 'bg-emerald-950/35 text-emerald-400 border-emerald-500/20'
                                  : 'bg-emerald-50/90 text-emerald-700 border-emerald-200/70'
                              }`}
                            >
                              <span className="flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                Chưa đọc ({unreadMessages.length})
                              </span>
                              <span className="text-[10px] font-medium normal-case opacity-80">
                                Bấm vào thư để phóng to đọc
                              </span>
                            </div>
                            <div className="divide-y divide-slate-200/60 dark:divide-slate-800/80">
                              {unreadMessages.map(renderInboxMessageRow)}
                            </div>
                          </div>
                        )}

                        {readMessages.length > 0 && (
                          <div>
                            <div
                              className={`px-4 py-2 text-[11px] font-bold uppercase tracking-wider flex items-center justify-between border-y ${
                                darkMode
                                  ? 'bg-slate-900/80 text-slate-400 border-slate-800'
                                  : 'bg-slate-100/90 text-slate-500 border-slate-200/80'
                              }`}
                            >
                              <span className="flex items-center gap-1.5">
                                <CheckCheck className="w-3.5 h-3.5" />
                                Đã đọc ({readMessages.length})
                              </span>
                              <span className="text-[10px] font-medium normal-case opacity-75">
                                Đã lưu trạng thái
                              </span>
                            </div>
                            <div className="divide-y divide-slate-200/60 dark:divide-slate-800/80">
                              {readMessages.map(renderInboxMessageRow)}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </section>
        )}

        {/* ================= TAB 3: MAIL ĐÃ TẠO ================= */}
        {activeTab === 'vault' && (
          <section
            className={`rounded-2xl border shadow-sm overflow-hidden ${
              darkMode
                ? 'bg-[#111827]/95 border-slate-800'
                : 'bg-white/95 border-slate-200/90'
            }`}
          >
            <div className="p-4 border-b border-slate-200/70 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-sm sm:text-base flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-500" />
                  <span>Danh Sách Mail Đã Tạo ({visibleAccounts.length} mail)</span>
                </h2>
                <p className="text-xs text-slate-400">
                  Bấm vào địa chỉ để mở lại hộp thư hoặc bấm Xóa nếu không còn sử dụng
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={vaultSearch}
                  onChange={(e) => setVaultSearch(e.target.value)}
                  placeholder="Tìm theo địa chỉ mail, Token, App..."
                  className={`w-full pl-8 pr-3 py-2 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-emerald-500/40 ${
                    darkMode
                      ? 'bg-[#090D16] border-slate-700 text-slate-100 placeholder-slate-500'
                      : 'bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400'
                  }`}
                />
              </div>
            </div>

            {allUsedServices.length > 0 && (
              <div className="px-4 py-2.5 border-b border-slate-200/60 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto bg-slate-50/50 dark:bg-slate-900/30">
                <button
                  type="button"
                  onClick={() => setVaultFilterService('ALL')}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold shrink-0 transition-all ${
                    vaultFilterService === 'ALL'
                      ? 'bg-emerald-600 text-white'
                      : darkMode
                      ? 'bg-slate-800 text-slate-400 hover:text-slate-200'
                      : 'bg-white border border-slate-200 text-slate-600'
                  }`}
                >
                  Tất cả ({visibleAccounts.length})
                </button>
                {allUsedServices.map((srv) => (
                  <ServiceBadge
                    key={srv.id}
                    service={srv}
                    darkMode={darkMode}
                    size="sm"
                    active={vaultFilterService.toLowerCase() === srv.name.toLowerCase()}
                    onClick={() =>
                      setVaultFilterService(
                        vaultFilterService.toLowerCase() === srv.name.toLowerCase()
                          ? 'ALL'
                          : srv.name
                      )
                    }
                  />
                ))}
              </div>
            )}

            <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[68vh] overflow-y-auto">
              {filteredVaultAccounts.length === 0 ? (
                <div className="col-span-full p-10 text-center space-y-2">
                  <p className="text-xs text-slate-400">
                    Chưa có địa chỉ mail nào khớp bộ lọc.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('create')}
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
                  >
                    + Tạo Mail Mới
                  </button>
                </div>
              ) : (
                filteredVaultAccounts.map((acc) => {
                  const isCurrent = activeAccount && acc.id === activeAccount.id;
                  const unreadCount = acc.messages.filter((m) => !m.isRead).length;

                  const cardAppsMap = new Map();
                  acc.messages.forEach((m) => {
                    const appObj = m.detectedApp || detectAppFromMessage(m);
                    const k = appObj.name.toLowerCase();
                    if (!cardAppsMap.has(k)) cardAppsMap.set(k, { service: appObj, count: 0 });
                    cardAppsMap.get(k).count += 1;
                  });
                  acc.services.forEach((s) => {
                    if (!isJunkServiceLabel(s.name)) {
                      const k = s.name.toLowerCase();
                      if (!cardAppsMap.has(k)) cardAppsMap.set(k, { service: s, count: null });
                    }
                  });
                  const cardApps = Array.from(cardAppsMap.values());

                  return (
                    <div
                      key={acc.id}
                      onClick={() => {
                        setActiveAccountId(acc.id);
                        setActiveTab('inbox');
                        showToast('Đã mở hộp thư: ' + acc.address);
                      }}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                        isCurrent
                          ? darkMode
                            ? 'bg-emerald-500/10 border-emerald-500/60 ring-1 ring-emerald-500/40'
                            : 'bg-emerald-50/70 border-emerald-500 ring-1 ring-emerald-500/30'
                          : darkMode
                          ? 'bg-[#090D16] border-slate-800 hover:border-slate-700'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-xs sm:text-sm font-bold truncate text-emerald-500">
                                {acc.address}
                              </span>
                              {unreadCount > 0 && (
                                <span className="px-1.5 rounded-full text-[10px] font-bold bg-emerald-500 text-white shrink-0">
                                  {unreadCount} mới
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                              Token: {acc.token}
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                copyToClipboard(
                                  acc.address,
                                  'vault-mail-' + acc.id,
                                  'Đã sao chép mail: ' + acc.address
                                );
                              }}
                              className={`p-1.5 rounded-lg border text-xs ${
                                darkMode
                                  ? 'border-slate-700 hover:bg-slate-800 text-slate-300'
                                  : 'border-slate-200 hover:bg-slate-100 text-slate-600'
                              }`}
                              title="Sao chép địa chỉ mail"
                            >
                              {copiedKey === 'vault-mail-' + acc.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                copyToClipboard(
                                  buildRecoveryLink(acc.address, acc.token),
                                  'vault-link-' + acc.id,
                                  'Đã chép Link khôi phục của ' + acc.address
                                );
                              }}
                              className={`p-1.5 rounded-lg border text-xs ${
                                darkMode
                                  ? 'border-slate-700 hover:bg-slate-800 text-indigo-400'
                                  : 'border-slate-200 hover:bg-slate-100 text-indigo-600'
                              }`}
                              title="Sao chép Link khôi phục"
                            >
                              {copiedKey === 'vault-link-' + acc.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                              ) : (
                                <Link2 className="w-3.5 h-3.5" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setMailboxToDelete(acc);
                              }}
                              className={`p-1.5 rounded-lg border text-xs transition-colors ${
                                darkMode
                                  ? 'border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20'
                                  : 'border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100'
                              }`}
                              title="Xóa địa chỉ mail này"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1 mt-2">
                          {cardApps.length === 0 ? (
                            <span className="text-[11px] text-slate-400 italic">
                              Chưa có Web/App
                            </span>
                          ) : (
                            cardApps.map(({ service, count }) => (
                              <ServiceBadge
                                key={service.id}
                                service={service}
                                darkMode={darkMode}
                                size="sm"
                                count={count}
                              />
                            ))
                          )}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-200/50 dark:border-slate-800/80 flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">{acc.createdAt}</span>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setMailboxToDelete(acc);
                            }}
                            className="inline-flex items-center gap-1 font-semibold text-rose-500 hover:text-rose-600"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Xóa mail</span>
                          </button>
                          <span className="font-semibold text-emerald-500">
                            {isCurrent ? 'Đang mở' : 'Mở hộp thư →'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        )}
      </main>

      {/* ============================================================
          MODAL THÊM TÊN MIỀN LÊN WEB (CÔNG KHAI / RIÊNG TƯ / QUÊN TOKEN)
      ============================================================ */}
      {showDomainModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-sm"
          onClick={() => setShowDomainModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg rounded-2xl border p-4 sm:p-5 shadow-2xl max-h-[90vh] overflow-y-auto ${
              darkMode
                ? 'bg-[#111827] border-slate-700 text-slate-100'
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-500">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base">
                    Quản Lý Tên Miền Riêng
                  </h3>
                  <p className="text-xs text-slate-400">
                    Tự động cấu hình DNS & Email Routing qua Cloudflare
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowDomainModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 mt-3 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setDomainModalTab('add');
                  setDomainModalError('');
                }}
                className={`py-2 px-2 rounded-lg transition-all ${
                  domainModalTab === 'add'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                + Thêm Domain
              </button>
              <button
                type="button"
                onClick={() => {
                  setDomainModalTab('unlock');
                  setDomainModalError('');
                }}
                className={`py-2 px-2 rounded-lg transition-all ${
                  domainModalTab === 'unlock'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Nhập Token
              </button>
              <button
                type="button"
                onClick={() => {
                  setDomainModalTab('forgot');
                  setDomainModalError('');
                  setRecoveredDomainRecord(null);
                }}
                className={`py-2 px-2 rounded-lg transition-all ${
                  domainModalTab === 'forgot'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Quên Token?
              </button>
            </div>

            {domainModalError && (
              <div className="mt-3 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{domainModalError}</span>
              </div>
            )}

            {domainModalTab === 'add' && (
              <div className="mt-4 space-y-4">
                <form onSubmit={handleAddCustomDomain} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">
                      Nhập tên miền của bạn (không gồm http:// hay @):
                    </label>
                    <input
                      type="text"
                      value={newDomainInput}
                      onChange={(e) => setNewDomainInput(e.target.value)}
                      placeholder="VD: mailrieng.com"
                      className={`w-full px-3.5 py-2.5 rounded-xl font-mono text-xs sm:text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-500/40 ${
                        darkMode
                          ? 'bg-[#090D16] border-slate-700 text-slate-100'
                          : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-semibold">
                      Chế độ hiển thị tên miền:
                    </label>

                    <label
                      onClick={() => setNewDomainVisibility('public')}
                      className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                        newDomainVisibility === 'public'
                          ? darkMode
                            ? 'bg-emerald-500/15 border-emerald-500/60'
                            : 'bg-emerald-50 border-emerald-500'
                          : darkMode
                          ? 'bg-[#090D16] border-slate-800'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <input
                        type="radio"
                        name="domainVisibility"
                        checked={newDomainVisibility === 'public'}
                        onChange={() => setNewDomainVisibility('public')}
                        className="mt-1 accent-emerald-600"
                      />
                      <div className="text-xs">
                        <div className="font-bold flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Sẽ hiển thị lên toàn server (Đóng góp công khai)</span>
                        </div>
                        <p className="text-slate-400 mt-0.5">
                          Tất cả mọi người dùng web đều có thể chọn tên miền này để tạo mail ảo.
                        </p>
                      </div>
                    </label>

                    <label
                      onClick={() => setNewDomainVisibility('private')}
                      className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                        newDomainVisibility === 'private'
                          ? darkMode
                            ? 'bg-amber-500/15 border-amber-500/60'
                            : 'bg-amber-50 border-amber-500'
                          : darkMode
                          ? 'bg-[#090D16] border-slate-800'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <input
                        type="radio"
                        name="domainVisibility"
                        checked={newDomainVisibility === 'private'}
                        onChange={() => setNewDomainVisibility('private')}
                        className="mt-1 accent-amber-600"
                      />
                      <div className="text-xs">
                        <div className="font-bold flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-amber-500" />
                          <span>Chỉ mình sử dụng (Riêng tư qua Domain Token)</span>
                        </div>
                        <p className="text-slate-400 mt-0.5">
                          Ẩn khỏi danh sách chung. Hệ thống cấp riêng 1 mã Token để chỉ bạn mở khóa và dùng.
                        </p>
                      </div>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={isAddingDomain}
                    className="w-full py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm disabled:opacity-60"
                  >
                    {isAddingDomain
                      ? 'Đang khởi tạo trên Cloudflare...'
                      : 'Lấy Nameserver & Kết Nối Tự Động'}
                  </button>
                </form>

                {pendingDomainSetup && (
                  <div
                    className={`p-3.5 rounded-xl border space-y-3 ${
                      darkMode
                        ? 'bg-slate-900 border-emerald-500/40'
                        : 'bg-emerald-50/70 border-emerald-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-xs sm:text-sm text-emerald-500">
                        {pendingDomainSetup.domain}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          pendingDomainSetup.status === 'active'
                            ? 'bg-emerald-500 text-white'
                            : 'bg-amber-500/20 text-amber-500 border border-amber-500/30'
                        }`}
                      >
                        {pendingDomainSetup.status === 'active'
                          ? 'Đã kích hoạt'
                          : 'Chờ trỏ NS'}
                      </span>
                    </div>

                    {pendingDomainSetup.domain_token && (
                      <div className="p-2.5 rounded-lg bg-amber-500/15 border border-amber-500/40 space-y-1">
                        <div className="text-[11px] font-bold text-amber-600 dark:text-amber-300">
                          Mã Token Tên Miền Riêng (Hãy lưu lại!):
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-extrabold select-all">
                            {pendingDomainSetup.domain_token}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              copyToClipboard(
                                pendingDomainSetup.domain_token,
                                'dom-tok',
                                'Đã sao chép Domain Token!'
                              )
                            }
                            className="px-2.5 py-1 rounded-lg bg-amber-600 text-white text-[11px] font-semibold"
                          >
                            Chép Token
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="text-xs space-y-2">
                      <p className="font-semibold">
                        Hướng dẫn cài đặt bên nơi mua tên miền (Namecheap, GoDaddy, MatBao, TenTen...):
                      </p>
                      <ol className="list-decimal list-inside space-y-1 text-slate-500 dark:text-slate-300">
                        <li>Vào trang quản lý DNS / Nameserver của tên miền <strong>{pendingDomainSetup.domain}</strong>.</li>
                        <li>Đổi sang <strong>Custom Nameservers</strong> và thay thế bằng 2 dòng sau:</li>
                      </ol>

                      <div className="space-y-1.5 pt-1">
                        {(pendingDomainSetup.nameservers || []).map((ns, idx) => (
                          <div
                            key={ns}
                            className={`flex items-center justify-between px-3 py-2 rounded-lg border font-mono text-xs ${
                              darkMode
                                ? 'bg-[#090D16] border-slate-700'
                                : 'bg-white border-slate-200'
                            }`}
                          >
                            <span>
                              NS {idx + 1}: <strong>{ns}</strong>
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                copyToClipboard(ns, 'ns-' + idx, 'Đã chép ' + ns)
                              }
                              className="text-emerald-500 font-sans font-semibold text-[11px] hover:underline"
                            >
                              Sao chép
                            </button>
                          </div>
                        ))}
                      </div>

                      <p className="text-[11px] text-slate-400">
                        * Phần còn lại (MX, SPF, Email Routing & Catch-All) hệ thống sẽ tự động cập nhật ngay khi bạn bấm nút kiểm tra bên dưới.
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={isVerifyingDomain}
                      onClick={() => handleVerifyCustomDomain(pendingDomainSetup.domain)}
                      className="w-full py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm flex items-center justify-center gap-1.5"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${isVerifyingDomain ? 'animate-spin' : ''}`}
                      />
                      <span>
                        {isVerifyingDomain
                          ? 'Đang kiểm tra NS & Bật Email Routing...'
                          : 'Tôi đã trỏ NS xong — Kiểm tra & Kích hoạt ngay'}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {domainModalTab === 'unlock' && (
              <form onSubmit={handleUnlockPrivateDomain} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    Nhập Mã Token Tên Miền Riêng (VD: DOM-XXXX-XXXX):
                  </label>
                  <input
                    type="text"
                    value={unlockDomainTokenInput}
                    onChange={(e) => setUnlockDomainTokenInput(e.target.value)}
                    placeholder="DOM-XXXX-XXXX"
                    className={`w-full px-3.5 py-2.5 rounded-xl font-mono text-xs sm:text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-500/40 ${
                      darkMode
                        ? 'bg-[#090D16] border-slate-700 text-slate-100'
                        : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                  <p className="text-[11px] text-slate-400 mt-1.5">
                    Sau khi mở khóa, tên miền riêng sẽ tự động lưu trên trình duyệt này và hiện trong danh sách tạo mail.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isUnlockingDomain}
                  className="w-full py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm"
                >
                  {isUnlockingDomain ? 'Đang kiểm tra Token...' : 'Mở Khóa Tên Miền'}
                </button>
              </form>
            )}

            {domainModalTab === 'forgot' && (
              <div className="mt-4 space-y-4">
                <div
                  className={`p-3 rounded-xl border text-xs space-y-1 ${
                    darkMode
                      ? 'bg-indigo-950/30 border-indigo-500/30 text-indigo-200'
                      : 'bg-indigo-50 border-indigo-200 text-indigo-900'
                  }`}
                >
                  <div className="font-bold flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-indigo-500" />
                    <span>Cơ chế cấp lại Token khi quên:</span>
                  </div>
                  <p className="opacity-85 leading-relaxed">
                    Nếu bạn quên hoặc làm mất Token của tên miền riêng, chỉ cần nhập lại tên miền đó bên dưới. Hệ thống sẽ kiểm tra trực tiếp trên Cloudflare xem tên miền vẫn đang trỏ đúng 2 Nameserver của bạn hay không để cấp lại Token mới (và hủy Token cũ).
                  </p>
                </div>

                <form onSubmit={handleRecoverForgottenDomainToken} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">
                      Nhập tên miền riêng bạn đã thêm trước đó:
                    </label>
                    <input
                      type="text"
                      value={forgotDomainInput}
                      onChange={(e) => setForgotDomainInput(e.target.value)}
                      placeholder="VD: mailrieng.com"
                      className={`w-full px-3.5 py-2.5 rounded-xl font-mono text-xs sm:text-sm border focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                        darkMode
                          ? 'bg-[#090D16] border-slate-700 text-slate-100'
                          : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isRecoveringDomainToken}
                    className="w-full py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm"
                  >
                    {isRecoveringDomainToken
                      ? 'Đang xác minh Nameserver...'
                      : 'Xác Minh Chủ Sở Hữu & Cấp Lại Token'}
                  </button>
                </form>

                {recoveredDomainRecord && (
                  <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 space-y-1.5">
                    <div className="text-xs font-bold text-emerald-600 dark:text-emerald-300">
                      Đã cấp lại Token mới cho @{recoveredDomainRecord.domain}:
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-extrabold select-all">
                        {recoveredDomainRecord.domain_token}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          copyToClipboard(
                            recoveredDomainRecord.domain_token,
                            'rec-dom-tok',
                            'Đã sao chép Token mới!'
                          )
                        }
                        className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                      >
                        Chép Token
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* KHUNG ĐỌC MAIL NỔI PHÓNG TO */}
      {openedMessage && parsedEmailContent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-1.5 sm:p-4"
          onClick={() => setOpenedMessageId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`flex flex-col overflow-hidden border shadow-2xl transition-all duration-200 ${
              isReaderFullscreen
                ? 'w-full h-full rounded-none sm:rounded-2xl'
                : 'w-[97vw] sm:w-[85vw] max-w-4xl h-[88vh] rounded-2xl'
            } ${
              darkMode
                ? 'bg-[#111827] border-slate-700 text-slate-100'
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div
              className={`px-3 sm:px-4 py-2.5 border-b flex items-center justify-between gap-2 shrink-0 ${
                darkMode
                  ? 'bg-[#090D16] border-slate-800'
                  : 'bg-slate-50/90 border-slate-200'
              }`}
            >
              <button
                type="button"
                onClick={() => setOpenedMessageId(null)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all active:scale-95 ${
                  darkMode
                    ? 'bg-slate-800 border-slate-700 text-white hover:bg-slate-700'
                    : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-100 shadow-sm'
                }`}
              >
                <ArrowLeft className="w-4 h-4 text-emerald-500" />
                <span>Quay lại</span>
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleMarkAsUnread(openedMessage)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition-all ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                  title="Đánh dấu lại là Chưa đọc"
                >
                  <MailOpen className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="hidden sm:inline">Chưa đọc</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsReaderFullscreen(!isReaderFullscreen)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition-all ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                  title={isReaderFullscreen ? 'Thu về 85%' : 'Phóng toàn màn hình'}
                >
                  {isReaderFullscreen ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Thu gọn</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Toàn màn hình</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteMessage(openedMessage.id)}
                  className={`p-1.5 rounded-xl border transition-all ${
                    darkMode
                      ? 'border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20'
                      : 'border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100'
                  }`}
                  title="Xóa thư này"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="px-3.5 sm:px-5 pt-3 pb-2.5 border-b border-slate-200/70 dark:border-slate-800 shrink-0 space-y-2.5">
              <div>
                <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                  <ServiceBadge
                    service={
                      openedMessage.detectedApp || detectAppFromMessage(openedMessage)
                    }
                    darkMode={darkMode}
                    size="sm"
                  />
                  <span className="text-[11px] text-slate-400">
                    • {openedMessage.timestamp}
                  </span>
                  {parsedEmailContent.imageCount > 0 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-500/30">
                      <ImageIcon className="w-3 h-3" />
                      <span>{parsedEmailContent.imageCount} ảnh</span>
                    </span>
                  )}
                </div>

                <h4 className="font-bold text-sm sm:text-base leading-snug break-words">
                  {openedMessage.subject}
                </h4>
                <div className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Từ:{' '}
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {formatCleanSender(openedMessage)}
                  </span>
                </div>
              </div>

              {openedMessage.otp && (
                <div
                  className={`p-2.5 sm:p-3 rounded-xl border flex items-center justify-between gap-3 ${
                    darkMode
                      ? 'bg-emerald-950/25 border-emerald-500/30'
                      : 'bg-emerald-50/90 border-emerald-200'
                  }`}
                >
                  <div>
                    <div className="text-[10px] uppercase font-semibold text-emerald-600 dark:text-emerald-400">
                      Mã xác thực (OTP)
                    </div>
                    <div className="font-mono text-xl sm:text-2xl font-extrabold tracking-widest text-emerald-600 dark:text-emerald-400">
                      {openedMessage.otp}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      copyToClipboard(
                        openedMessage.otp,
                        'otp-' + openedMessage.id,
                        'Đã sao chép mã OTP: ' + openedMessage.otp
                      )
                    }
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm shrink-0"
                  >
                    {copiedKey === 'otp-' + openedMessage.id ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Đã chép</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Chép OTP</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            <div className="flex-1 min-h-0 flex flex-col bg-white overflow-hidden">
              <iframe
                title={'Email-' + openedMessage.id}
                srcDoc={emailIframeSrcDoc}
                sandbox="allow-popups allow-popups-to-escape-sandbox"
                className="w-full h-full flex-1 border-0 bg-white"
              />
            </div>
          </div>
        </div>
      )}

      {/* Modal Xác Nhận Xóa Địa Chỉ Mail Đã Tạo */}
      {mailboxToDelete && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
          onClick={() => !isDeletingMailbox && setMailboxToDelete(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md rounded-2xl border p-5 shadow-2xl ${
              darkMode
                ? 'bg-[#111827] border-slate-700 text-slate-100'
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-rose-500/15 text-rose-500 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-sm sm:text-base">
                  Xóa địa chỉ mail này?
                </h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Bạn có chắc muốn xóa mail{' '}
                  <span className="font-mono font-bold text-rose-500 break-all">
                    {mailboxToDelete.address}
                  </span>{' '}
                  và toàn bộ hộp thư bên trong không? Hành động này không thể hoàn tác.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 mt-5 pt-3 border-t border-slate-200/70 dark:border-slate-800">
              <button
                type="button"
                disabled={isDeletingMailbox}
                onClick={() => setMailboxToDelete(null)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                  darkMode
                    ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                    : 'border-slate-300 text-slate-700 hover:bg-slate-100'
                }`}
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={isDeletingMailbox}
                onClick={handleConfirmDeleteMailbox}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white shadow-sm disabled:opacity-60"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isDeletingMailbox ? 'Đang xóa...' : 'Xóa vĩnh viễn'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Khôi Phục Bằng Mã Token Hoặc Link */}
      {showRecoverModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div
            className={`w-full max-w-lg rounded-2xl border p-5 shadow-2xl ${
              darkMode
                ? 'bg-[#111827] border-slate-700 text-slate-100'
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-500/15 text-indigo-500">
                  <Key className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base">
                    Khôi Phục Mail Qua Link Hoặc Mã Token
                  </h3>
                  <p className="text-xs text-slate-400">
                    Truy vấn trực tiếp dữ liệu trên Cloudflare D1
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowRecoverModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRecoverEmail} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Nhập Mã Token (VD: VM-...) hoặc dán Link khôi phục hoặc địa chỉ Mail:
                </label>
                <input
                  type="text"
                  value={recoverInput}
                  onChange={(e) => setRecoverInput(e.target.value)}
                  placeholder="Dán mã Token (VM-...) hoặc Link khôi phục..."
                  className={`w-full px-3.5 py-2.5 rounded-xl font-mono text-xs sm:text-sm border focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                    darkMode
                      ? 'bg-[#090D16] border-slate-700 text-slate-100'
                      : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                />
              </div>

              {recoverStatus && (
                <div
                  className={`p-3 rounded-xl border text-xs ${
                    recoverStatus.type === 'success'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-500'
                  }`}
                >
                  <p className="font-semibold">{recoverStatus.text}</p>
                </div>
              )}

              {accounts.length > 0 && (
                <div
                  className={`p-3 rounded-xl border ${
                    darkMode
                      ? 'bg-[#090D16] border-slate-800'
                      : 'bg-slate-50 border-slate-200/80'
                  }`}
                >
                  <div className="text-[11px] font-semibold uppercase text-slate-400 mb-2">
                    Bấm để điền nhanh Token đã lưu:
                  </div>
                  <div className="space-y-1.5 max-h-36 overflow-y-auto">
                    {accounts.map((acc) => (
                      <div
                        key={acc.id}
                        onClick={() => setRecoverInput(acc.token)}
                        className={`p-2 rounded-lg border text-xs flex items-center justify-between cursor-pointer transition-all ${
                          darkMode
                            ? 'border-slate-800 hover:bg-slate-800'
                            : 'border-slate-200 bg-white hover:bg-indigo-50/50'
                        }`}
                      >
                        <div className="truncate">
                          <span className="font-mono font-bold text-indigo-500 mr-2">
                            {acc.token}
                          </span>
                          <span className="font-mono text-slate-500">
                            ({acc.address})
                          </span>
                        </div>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-semibold shrink-0 ${
                            acc.isArchived
                              ? 'bg-amber-500/20 text-amber-500'
                              : 'bg-emerald-500/15 text-emerald-500'
                          }`}
                        >
                          {acc.isArchived ? 'Đang ẩn' : 'Hoạt động'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRecoverModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={isRecovering}
                  className="px-5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm disabled:opacity-60"
                >
                  {isRecovering ? 'Đang khôi phục...' : 'Khôi Phục Ngay'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Test Nhận Thư Nhanh */}
      {showSimulateModal && activeAccount && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div
            className={`w-full max-w-lg rounded-2xl border p-5 shadow-2xl ${
              darkMode
                ? 'bg-[#111827] border-slate-700 text-slate-100'
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-500">
                  <Send className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base">
                    Test Nhận Thư & Lọc Theo Web/App
                  </h3>
                  <p className="text-xs text-slate-400">
                    Gửi thử thư từ CapCut, Opera, Spotify để kiểm tra lọc
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSimulateModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSimulateIncomingEmail} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Chọn Web/App gửi thư:
                </label>
                <select
                  value={simServiceName}
                  onChange={(e) => setSimServiceName(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm border focus:outline-none ${
                    darkMode
                      ? 'bg-[#090D16] border-slate-700 text-slate-100'
                      : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                >
                  <optgroup label="Ứng dụng có Icon thương hiệu">
                    <option value="CapCut">CapCut</option>
                    <option value="Opera">Opera</option>
                    <option value="Spotify">Spotify</option>
                    <option value="ChatGPT">ChatGPT / OpenAI</option>
                    <option value="Facebook">Facebook</option>
                    <option value="Google">Google</option>
                    <option value="TikTok">TikTok</option>
                    <option value="GitHub">GitHub</option>
                    <option value="Shopee">Shopee</option>
                    <option value="Netflix">Netflix</option>
                    <option value="Discord">Discord</option>
                  </optgroup>
                  <optgroup label="Web / App khác (Hiển thị chữ)">
                    <option value="CUSTOM">+ Tự nhập tên Web / App bất kỳ...</option>
                  </optgroup>
                </select>
              </div>

              {simServiceName === 'CUSTOM' && (
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    Nhập tên Website hoặc App:
                  </label>
                  <input
                    type="text"
                    value={simCustomService}
                    onChange={(e) => setSimCustomService(e.target.value)}
                    placeholder="VD: Sapo POS, FPT Cloud..."
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm border focus:outline-none ${
                      darkMode
                        ? 'bg-[#090D16] border-slate-700 text-slate-100'
                        : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1.5">
                    Tiêu đề thư (Tùy chọn):
                  </label>
                  <input
                    type="text"
                    value={simSubject}
                    onChange={(e) => setSimSubject(e.target.value)}
                    placeholder="Để trống để tự tạo..."
                    className={`w-full px-3 py-2 rounded-xl text-xs border focus:outline-none ${
                      darkMode
                        ? 'bg-[#090D16] border-slate-700 text-slate-100'
                        : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    Mã OTP:
                  </label>
                  <input
                    type="text"
                    value={simOtp}
                    onChange={(e) => setSimOtp(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl font-mono text-xs font-bold border focus:outline-none ${
                      darkMode
                        ? 'bg-[#090D16] border-slate-700 text-emerald-400'
                        : 'bg-slate-50 border-slate-300 text-emerald-700'
                    }`}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSimulateModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm"
                >
                  Gửi Thử Ngay
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
