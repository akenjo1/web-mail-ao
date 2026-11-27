```react
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Mail,
  Copy,
  Check,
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
  CheckCircle2,
  Archive,
  X,
  Lock,
  Clock,
  Moon,
  Sun,
  Wifi,
  WifiOff,
} from 'lucide-react';

// Kết nối trực tiếp tới Cloudflare Worker API thật của bạn
const API_BASE = 'https://mailao-api.tuanpham10051978.workers.dev';

// Danh sách Domain hệ thống đã tích hợp MX/Cloudflare Email Routing
const DEFAULT_DOMAINS = [
  {
    domain: 'gmailaotrail.ggff.net',
    label: 'Domain chính • Đã kết nối MX nhận mail thật',
    badge: 'LIVE',
  },
];

// Cơ sở dữ liệu nhận diện thương hiệu (Web/App) có Icon SVG riêng
const KNOWN_APPS_DB = {
  facebook: {
    id: 'facebook',
    name: 'Facebook',
    domain: 'facebook.com',
    color: '#1877F2',
    bgLight: '#E7F3FF',
    bgDark: 'rgba(24, 119, 242, 0.18)',
    renderIcon: (size = 16) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  google: {
    id: 'google',
    name: 'Google',
    domain: 'google.com',
    color: '#EA4335',
    bgLight: '#FDEDED',
    bgDark: 'rgba(234, 67, 53, 0.18)',
    renderIcon: (size = 16) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" />
      </svg>
    ),
  },
  github: {
    id: 'github',
    name: 'GitHub',
    domain: 'github.com',
    color: '#24292F',
    bgLight: '#F0F2F5',
    bgDark: 'rgba(255, 255, 255, 0.14)',
    renderIcon: (size = 16) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
      </svg>
    ),
  },
  openai: {
    id: 'openai',
    name: 'ChatGPT',
    domain: 'openai.com',
    color: '#10A37F',
    bgLight: '#E6F7F2',
    bgDark: 'rgba(16, 163, 127, 0.18)',
    renderIcon: (size = 16) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 2a4.5 4.5 0 0 0-3.89 2.25L4.22 11a4.5 4.5 0 0 0 0 4.5l3.89 6.75a4.5 4.5 0 0 0 7.78 0l3.89-6.75a4.5 4.5 0 0 0 0-4.5L15.89 4.25A4.5 4.5 0 0 0 12 2Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    ),
  },
  netflix: {
    id: 'netflix',
    name: 'Netflix',
    domain: 'netflix.com',
    color: '#E50914',
    bgLight: '#FDE8E9',
    bgDark: 'rgba(229, 9, 20, 0.18)',
    renderIcon: (size = 16) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M5.398 0v.006c3.028 8.556 5.37 15.175 8.348 23.596 2.344.058 4.85.398 4.854.398-2.8-7.924-5.923-16.747-8.487-24zm8.489 0v9.63L18.6 22.951c-.043-7.86-.004-15.913.002-22.95zM5.398 1.05V24c1.873-.225 2.81-.312 4.715-.398v-9.22z" />
      </svg>
    ),
  },
  shopee: {
    id: 'shopee',
    name: 'Shopee',
    domain: 'shopee.vn',
    color: '#EE4D2D',
    bgLight: '#FEECE8',
    bgDark: 'rgba(238, 77, 45, 0.18)',
    renderIcon: (size = 16) => (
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
    domain: 'discord.com',
    color: '#5865F2',
    bgLight: '#EEF0FE',
    bgDark: 'rgba(88, 101, 242, 0.18)',
    renderIcon: (size = 16) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
      </svg>
    ),
  },
  canva: {
    id: 'canva',
    name: 'Canva',
    domain: 'canva.com',
    color: '#00C4CC',
    bgLight: '#E5F9FA',
    bgDark: 'rgba(0, 196, 204, 0.18)',
    renderIcon: (size = 16) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <circle cx="12" cy="12" r="9" />
        <path d="M14.5 9.5a3.5 3.5 0 1 0 0 5" />
      </svg>
    ),
  },
  spotify: {
    id: 'spotify',
    name: 'Spotify',
    domain: 'spotify.com',
    color: '#1DB954',
    bgLight: '#E8F8EE',
    bgDark: 'rgba(29, 185, 84, 0.18)',
    renderIcon: (size = 16) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
      </svg>
    ),
  },
  telegram: {
    id: 'telegram',
    name: 'Telegram',
    domain: 'telegram.org',
    color: '#26A5E4',
    bgLight: '#E8F6FC',
    bgDark: 'rgba(38, 165, 228, 0.18)',
    renderIcon: (size = 16) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
      </svg>
    ),
  },
  tiktok: {
    id: 'tiktok',
    name: 'TikTok',
    domain: 'tiktok.com',
    color: '#FE2C55',
    bgLight: '#FFEAEE',
    bgDark: 'rgba(254, 44, 85, 0.18)',
    renderIcon: (size = 16) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
      </svg>
    ),
  },
};

// Hàm nhận diện Web/App: có icon thì hiện icon, chưa có icon thì hiện chữ
function resolveServiceApp(rawNameOrDomain = '') {
  const cleaned = String(rawNameOrDomain || '').trim();
  const lower = cleaned.toLowerCase();

  for (const key of Object.keys(KNOWN_APPS_DB)) {
    const app = KNOWN_APPS_DB[key];
    if (
      lower.includes(key) ||
      lower.includes(app.name.toLowerCase()) ||
      lower.includes(app.domain.toLowerCase())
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

// Tạo mã Token khôi phục cục bộ dự phòng khi offline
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

// Tạo link khôi phục thực tế theo tên miền đang mở web
function buildRecoveryLink(email, token) {
  const origin =
    typeof window !== 'undefined' && window.location && window.location.origin
      ? window.location.origin
      : 'https://gmailaotrail.ggff.net';
  return (
    origin +
    '/?email=' +
    encodeURIComponent(email) +
    '&token=' +
    encodeURIComponent(token)
  );
}

// Chuẩn hóa bản ghi mailbox trả về từ Cloudflare D1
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
      if (typeof item === 'string') return resolveServiceApp(item);
      if (item && item.name) return resolveServiceApp(item.name);
      return null;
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

// Chuẩn hóa bản ghi thư đến trả về từ Cloudflare D1
function normalizeMessage(row) {
  return {
    id: row.id || 'msg-' + Date.now() + '-' + Math.random(),
    senderName: row.sender_name || row.senderName || 'Người gửi',
    senderEmail: row.sender_email || row.senderEmail || 'unknown@sender.com',
    serviceName: row.service_name || row.serviceName || row.sender_name || 'Web/App',
    subject: row.subject || '(Không có tiêu đề)',
    otp: row.otp || '',
    timestamp: formatTimeLabel(row.created_at || row.timestamp),
    isRead: Boolean(row.is_read || row.isRead),
    body: row.body || '(Email không có nội dung văn bản)',
  };
}

function formatTimeLabel(rawDate) {
  if (!rawDate) return 'Vừa xong';
  if (typeof rawDate === 'string' && (rawDate.includes('trước') || rawDate.includes('Hôm') || rawDate.includes('Vừa'))) {
    return rawDate;
  }
  try {
    const iso = typeof rawDate === 'string' && !rawDate.includes('T')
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

const WORD_PREFIXES = [
  'nova', 'lynx', 'kairo', 'zenith', 'astra', 'velo', 'orbit', 'pixel',
  'sonic', 'nexus', 'atlas', 'cipher', 'echo', 'prism', 'pulse', 'vertex',
  'minh', 'khanh', 'nam', 'linh', 'anh', 'uy', 'quant', 'solar',
];

const SIMULATION_PRESETS = [
  { name: 'Facebook', senderEmail: 'security@facebookmail.com', subjectPrefix: 'Mã xác nhận Facebook của bạn là' },
  { name: 'Google', senderEmail: 'no-reply@accounts.google.com', subjectPrefix: 'Mã xác minh Google:' },
  { name: 'ChatGPT', senderEmail: 'noreply@tm.openai.com', subjectPrefix: 'Mã đăng nhập OpenAI / ChatGPT:' },
  { name: 'GitHub', senderEmail: 'noreply@github.com', subjectPrefix: '[GitHub] Mã xác thực thiết bị:' },
  { name: 'Shopee', senderEmail: 'no-reply@shopee.vn', subjectPrefix: 'Mã OTP xác thực Shopee:' },
  { name: 'Netflix', senderEmail: 'info@account.netflix.com', subjectPrefix: 'Mã truy cập Netflix:' },
  { name: 'Discord', senderEmail: 'noreply@discord.com', subjectPrefix: 'Mã bảo mật đăng nhập Discord:' },
  { name: 'Canva', senderEmail: 'no-reply@canva.com', subjectPrefix: 'Mã xác thực Canva:' },
  { name: 'TikTok', senderEmail: 'register@tiktok.com', subjectPrefix: 'Mã xác minh đăng ký TikTok:' },
  { name: 'Telegram', senderEmail: 'login@telegram.org', subjectPrefix: 'Mã kích hoạt Telegram:' },
];

function ServiceBadge({ service, darkMode, size = 'md', onRemove }) {
  const knownApp = service.knownKey ? KNOWN_APPS_DB[service.knownKey] : null;
  const isSmall = size === 'sm';

  if (knownApp) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full font-medium transition-all select-none ${
          isSmall ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
        }`}
        style={{
          backgroundColor: darkMode ? knownApp.bgDark : knownApp.bgLight,
          color: darkMode ? '#F8FAFC' : knownApp.color,
          border: `1px solid ${darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.06)'}`,
        }}
        title={'Đã sử dụng trên ' + knownApp.name}
      >
        <span style={{ color: knownApp.color }} className="flex items-center shrink-0">
          {knownApp.renderIcon(isSmall ? 12 : 14)}
        </span>
        <span className="truncate max-w-[110px]">{knownApp.name}</span>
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

  // Trường hợp Web/App không có Icon riêng -> hiển thị chữ rõ ràng
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium transition-all select-none ${
        isSmall ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      } ${
        darkMode
          ? 'bg-slate-800 text-amber-300 border border-amber-500/30'
          : 'bg-amber-50 text-amber-900 border border-amber-300/80'
      }`}
      title={'Web/App chưa có icon riêng — Hiển thị chữ: ' + service.name}
    >
      <span
        className={`inline-flex items-center justify-center rounded-full font-bold uppercase shrink-0 ${
          isSmall ? 'w-3.5 h-3.5 text-[9px]' : 'w-4 h-4 text-[10px]'
        } ${darkMode ? 'bg-amber-500/20 text-amber-300' : 'bg-amber-200/80 text-amber-900'}`}
      >
        {service.name.charAt(0)}
      </span>
      <span className="truncate max-w-[130px] font-semibold">{service.name}</span>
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
  const [accounts, setAccounts] = useState([]);
  const [activeAccountId, setActiveAccountId] = useState(null);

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

  // Trạng thái đọc thư
  const [selectedMessageId, setSelectedMessageId] = useState(null);
  const [inboxSearch, setInboxSearch] = useState('');

  // Trạng thái Danh sách Mail đã tạo (Thu gọn mặc định)
  const [vaultSearch, setVaultSearch] = useState('');
  const [vaultFilterService, setVaultFilterService] = useState('ALL');
  const [isVaultOpen, setIsVaultOpen] = useState(false);

  // Modal Khôi phục bằng Link / Token
  const [showRecoverModal, setShowRecoverModal] = useState(false);
  const [recoverInput, setRecoverInput] = useState('');
  const [recoverStatus, setRecoverStatus] = useState(null);
  const [isRecovering, setIsRecovering] = useState(false);

  // Modal Giả lập nhận Mail để test nhanh
  const [showSimulateModal, setShowSimulateModal] = useState(false);
  const [simServiceName, setSimServiceName] = useState('ChatGPT');
  const [simCustomService, setSimCustomService] = useState('');
  const [simSubject, setSimSubject] = useState('');
  const [simOtp, setSimOtp] = useState('589204');

  // Gắn nhanh Web/App vào mail hiện tại
  const [quickAppInput, setQuickAppInput] = useState('');

  // Thông báo Toast & trạng thái đã copy
  const [toast, setToast] = useState(null);
  const [copiedKey, setCopiedKey] = useState('');

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3800);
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

  // Gọi API lấy hộp thư đến của địa chỉ mail đang mở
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

      const serverMessages = Array.isArray(data.messages)
        ? data.messages.map(normalizeMessage)
        : [];

      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.address.toLowerCase() !== address.toLowerCase()) return acc;

          // Tự động cập nhật thêm danh sách Web/App nhận diện được từ các email thật gửi về
          const mergedServices = [...acc.services];
          const existingNames = new Set(mergedServices.map((s) => s.name.toLowerCase()));
          serverMessages.forEach((m) => {
            const detected = resolveServiceApp(m.serviceName || m.senderName || m.senderEmail);
            if (!existingNames.has(detected.name.toLowerCase())) {
              existingNames.add(detected.name.toLowerCase());
              mergedServices.push(detected);
            }
          });

          // Giữ lại các thư giả lập cục bộ (nếu có) và ghép với thư thật từ server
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

  // Gọi API tải danh sách mail đã tạo khi mở web + Tự động khôi phục nếu URL có ?token=... hoặc ?email=...
  useEffect(() => {
    let isMounted = true;

    async function initApp() {
      setIsLoadingList(true);
      let loadedAccounts = [];

      try {
        const res = await fetch(API_BASE + '/api/list');
        if (!res.ok) throw new Error('API list error');
        const data = await res.json();
        setApiConnected(true);

        if (Array.isArray(data.mailboxes)) {
          loadedAccounts = data.mailboxes.map((row) => normalizeMailbox(row, []));
        }
      } catch (err) {
        setApiConnected(false);
      }

      // Kiểm tra xem người dùng có vừa bấm Link khôi phục trực tiếp không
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
                ? recData.messages.map(normalizeMessage)
                : [];
              urlRecoveredAccount = normalizeMailbox(recData.mailbox, recMsgs);
            }
          }
        }
      } catch (err) {
        // Bỏ qua lỗi khôi phục URL tự động nếu mạng yếu
      }

      if (!isMounted) return;

      if (urlRecoveredAccount) {
        const filtered = loadedAccounts.filter(
          (a) => a.address.toLowerCase() !== urlRecoveredAccount.address.toLowerCase()
        );
        const finalAccounts = [urlRecoveredAccount, ...filtered];
        setAccounts(finalAccounts);
        setActiveAccountId(urlRecoveredAccount.id);
        if (urlRecoveredAccount.messages.length > 0) {
          setSelectedMessageId(urlRecoveredAccount.messages[0].id);
        }
        showToast('Đã tự động khôi phục hộp thư từ Link: ' + urlRecoveredAccount.address);
      } else {
        setAccounts(loadedAccounts);
        if (loadedAccounts.length > 0) {
          setActiveAccountId(loadedAccounts[0].id);
        }
      }

      setIsLoadingList(false);
    }

    initApp();
    return () => {
      isMounted = false;
    };
  }, [showToast]);

  const visibleAccounts = useMemo(
    () => accounts.filter((acc) => !acc.isArchived),
    [accounts]
  );

  const archivedAccounts = useMemo(
    () => accounts.filter((acc) => acc.isArchived),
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

  // Tự động quét email mới mỗi 6 giây cho hộp thư đang mở
  useEffect(() => {
    if (!activeAccount || !activeAccount.address) return;
    fetchInboxForAddress(activeAccount.address, false);
    const interval = setInterval(() => {
      fetchInboxForAddress(activeAccount.address, false);
    }, 6000);
    return () => clearInterval(interval);
  }, [activeAccount?.address, fetchInboxForAddress]);

  // Chọn sẵn thư đầu tiên khi đổi hộp thư
  useEffect(() => {
    if (activeAccount && activeAccount.messages.length > 0) {
      const exists = activeAccount.messages.some((m) => m.id === selectedMessageId);
      if (!exists) {
        setSelectedMessageId(activeAccount.messages[0].id);
      }
    } else {
      setSelectedMessageId(null);
    }
  }, [activeAccount, selectedMessageId]);

  const existingEmailSet = useMemo(() => {
    return new Set(accounts.map((acc) => acc.address.toLowerCase()));
  }, [accounts]);

  // Kiểm tra trùng lặp theo thời gian thực khi gõ tên định danh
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

  // Tạo mail mới gọi trực tiếp Cloudflare Worker + D1 (Chống trùng lặp tuyệt đối ở Database)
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

      setAccounts((prev) => [createdAccount, ...prev]);
      setActiveAccountId(createdAccount.id);
      setSelectedMessageId(null);
      setCustomPrefix('');
      setInitialServiceInput('');
      setGeneratorError('');
      setDuplicateAccountMatch(null);
      showToast('Đã tạo mail thật không trùng lặp: ' + createdAccount.address);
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

  // Khôi phục mail bằng Mã Token hoặc Link khôi phục (gọi thẳng API D1)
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
        const recMsgs = Array.isArray(data.messages)
          ? data.messages.map(normalizeMessage)
          : [];
        const restored = normalizeMailbox(data.mailbox, recMsgs);
        restored.isArchived = false;

        setAccounts((prev) => {
          const others = prev.filter(
            (a) => a.address.toLowerCase() !== restored.address.toLowerCase()
          );
          return [restored, ...others];
        });
        setActiveAccountId(restored.id);
        if (restored.messages.length > 0) {
          setSelectedMessageId(restored.messages[0].id);
        }
        setRecoverStatus({
          type: 'success',
          text:
            'Khôi phục thành công hộp thư "' +
            restored.address +
            '" cùng ' +
            restored.messages.length +
            ' email trong kho dữ liệu!',
        });
        showToast('Đã khôi phục mail: ' + restored.address);
        return;
      }

      // Kiểm tra dự phòng trong bộ nhớ phiên hiện tại (trường hợp vừa bấm Ẩn test khôi phục)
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

  // Gắn thêm Web/App thủ công cho mail hiện tại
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
    showToast(
      resolved.hasIcon
        ? 'Đã gắn icon "' + resolved.name + '" vào ' + activeAccount.address
        : 'Đã gắn nhãn chữ "' + resolved.name + '" vào ' + activeAccount.address
    );
  };

  const handleRemoveServiceFromActive = (serviceId) => {
    if (!activeAccount) return;
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === activeAccount.id
          ? { ...acc, services: acc.services.filter((s) => s.id !== serviceId) }
          : acc
      )
    );
  };

  // Giả lập nhanh 1 email để test giao diện đọc thư & nhận diện icon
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

    const newMsg = {
      id: 'sim-' + Date.now(),
      senderName: targetAppName,
      senderEmail,
      serviceName: resolvedService.name,
      subject,
      otp: generatedOtp,
      timestamp: 'Vừa xong (Test)',
      isRead: false,
      body:
        'Xin chào ' +
        activeAccount.address +
        ',\n\nBạn vừa thử nghiệm nhận email từ ' +
        resolvedService.name +
        '.\n\n• Mã xác thực (OTP): ' +
        generatedOtp +
        '\n• Website / Ứng dụng: ' +
        resolvedService.name +
        ' (' +
        senderEmail +
        ')\n\nĐể nhận email thật 100%, bạn chỉ cần gửi thư từ Gmail hoặc đăng ký trên web/app bằng địa chỉ ' +
        activeAccount.address +
        ' và đợi 5 giây.',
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

    setSelectedMessageId(newMsg.id);
    setShowSimulateModal(false);
    setSimSubject('');
    setSimOtp(Math.floor(100000 + Math.random() * 900000).toString());
    showToast('Đã thêm thư thử nghiệm từ ' + resolvedService.name + '!');
  };

  // Ẩn tạm thời 1 mail khỏi giao diện để test khôi phục bằng Token/Link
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
      'Đã ẩn "' + acc.address + '". Bạn có thể khôi phục lại bằng Token: ' + acc.token
    );
  };

  const filteredMessages = useMemo(() => {
    if (!activeAccount) return [];
    const q = inboxSearch.trim().toLowerCase();
    if (!q) return activeAccount.messages;
    return activeAccount.messages.filter(
      (m) =>
        m.subject.toLowerCase().includes(q) ||
        m.senderName.toLowerCase().includes(q) ||
        m.senderEmail.toLowerCase().includes(q) ||
        m.body.toLowerCase().includes(q) ||
        (m.serviceName && m.serviceName.toLowerCase().includes(q))
    );
  }, [activeAccount, inboxSearch]);

  const selectedMessage = useMemo(() => {
    if (!activeAccount) return null;
    return (
      activeAccount.messages.find((m) => m.id === selectedMessageId) ||
      filteredMessages[0] ||
      null
    );
  }, [activeAccount, selectedMessageId, filteredMessages]);

  const handleSelectMessage = (msgId) => {
    setSelectedMessageId(msgId);
    if (!activeAccount) return;
    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id !== activeAccount.id) return acc;
        return {
          ...acc,
          messages: acc.messages.map((m) =>
            m.id === msgId ? { ...m, isRead: true } : m
          ),
        };
      })
    );
  };

  const handleDeleteMessage = (msgId) => {
    if (!activeAccount) return;
    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id !== activeAccount.id) return acc;
        return {
          ...acc,
          messages: acc.messages.filter((m) => m.id !== msgId),
        };
      })
    );
    showToast('Đã ẩn thư khỏi danh sách hiển thị.');
  };

  const allUsedServices = useMemo(() => {
    const map = new Map();
    visibleAccounts.forEach((acc) => {
      acc.services.forEach((s) => {
        if (!map.has(s.name.toLowerCase())) {
          map.set(s.name.toLowerCase(), s);
        }
      });
    });
    return Array.from(map.values());
  }, [visibleAccounts]);

  const filteredVaultAccounts = useMemo(() => {
    return visibleAccounts.filter((acc) => {
      const q = vaultSearch.trim().toLowerCase();
      const matchesQuery =
        !q ||
        acc.address.toLowerCase().includes(q) ||
        acc.token.toLowerCase().includes(q) ||
        acc.services.some((s) => s.name.toLowerCase().includes(q));

      const matchesService =
        vaultFilterService === 'ALL' ||
        acc.services.some(
          (s) => s.name.toLowerCase() === vaultFilterService.toLowerCase()
        );

      return matchesQuery && matchesService;
    });
  }, [visibleAccounts, vaultSearch, vaultFilterService]);

  const activeRecoveryLink = activeAccount
    ? buildRecoveryLink(activeAccount.address, activeAccount.token)
    : '';

  return (
    <div
      className={`min-h-screen transition-colors duration-200 font-sans ${
        darkMode ? 'bg-[#090D16] text-slate-100' : 'bg-[#F8FAFC] text-slate-900'
      }`}
    >
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl border ${
              toast.type === 'error'
                ? 'bg-rose-600 text-white border-rose-500'
                : 'bg-emerald-600 text-white border-emerald-500'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-5 h-5 shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 shrink-0" />
            )}
            <span className="text-sm font-medium">{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="ml-2 opacity-80 hover:opacity-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md ${
          darkMode
            ? 'bg-[#090D16]/85 border-slate-800'
            : 'bg-white/90 border-slate-200'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-bold text-base sm:text-lg tracking-tight">
                  VMail<span className="text-emerald-500">.Studio</span>
                </h1>
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-full font-semibold ${
                    apiConnected
                      ? darkMode
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-rose-500/15 text-rose-500 border border-rose-500/30'
                  }`}
                >
                  {apiConnected ? (
                    <Wifi className="w-3 h-3" />
                  ) : (
                    <WifiOff className="w-3 h-3" />
                  )}
                  <span>{apiConnected ? 'API Đã Kết Nối' : 'Mất Kết Nối API'}</span>
                </span>
              </div>
              <p
                className={`text-xs hidden sm:block truncate ${
                  darkMode ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                Domain thật: @gmailaotrail.ggff.net • Tự nhận diện Icon Web/App • Khôi phục Link & Token
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setRecoverStatus(null);
                setShowRecoverModal(true);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all border ${
                darkMode
                  ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30 hover:bg-indigo-500/25'
                  : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
              }`}
            >
              <Key className="w-4 h-4" />
              <span className="hidden xs:inline">Khôi phục Token / Link</span>
              <span className="xs:hidden">Khôi phục</span>
              {archivedAccounts.length > 0 && (
                <span className="px-1.5 rounded-full bg-indigo-600 text-white text-[10px]">
                  {archivedAccounts.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2.5 rounded-xl border transition-all ${
                darkMode
                  ? 'bg-slate-800 border-slate-700 text-amber-400 hover:bg-slate-700'
                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
              }`}
              title="Đổi giao diện Sáng / Tối"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* 1. TẠO MAIL ẢO MỚI TỪ DOMAIN SẴN CÓ */}
        <section
          className={`rounded-2xl p-5 border shadow-sm ${
            darkMode
              ? 'bg-[#111827] border-slate-800'
              : 'bg-white border-slate-200/90'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-200/70 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                1
              </span>
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-bold text-sm sm:text-base">
                  Tạo Mail Ảo Mới Từ Domain Sẵn Có
                </h2>
                <p
                  className={`text-xs ${
                    darkMode ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  Chống trùng lặp tuyệt đối trên Cloudflare D1 • Đã tạo {accounts.length} mail
                </p>
              </div>
            </div>
            <span className="text-xs text-emerald-500 font-semibold flex items-center gap-1.5 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
              <ShieldCheck className="w-4 h-4" /> MX Nhận Mail Thật
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div className="md:col-span-4">
              <label className="block text-xs font-semibold mb-1.5">
                Domain hệ thống sẵn có:
              </label>
              <select
                value={selectedDomain}
                onChange={(e) => setSelectedDomain(e.target.value)}
                className={`w-full px-3 py-2.5 rounded-xl font-mono text-xs sm:text-sm font-semibold border focus:outline-none focus:ring-2 focus:ring-emerald-500/40 ${
                  darkMode
                    ? 'bg-[#090D16] border-slate-700 text-slate-100'
                    : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                {DEFAULT_DOMAINS.map((d) => (
                  <option key={d.domain} value={d.domain}>
                    @{d.domain} ({d.badge})
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4">
              <label className="block text-xs font-semibold mb-1.5">
                Đặt tên định danh (Để trống = Tự sinh ngẫu nhiên):
              </label>
              <div className="flex items-center rounded-xl border overflow-hidden focus-within:ring-2 focus-within:ring-emerald-500/40 border-slate-300 dark:border-slate-700">
                <input
                  type="text"
                  value={customPrefix}
                  onChange={(e) => setCustomPrefix(e.target.value)}
                  placeholder="VD: test.vip2026"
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

            <div className="md:col-span-4">
              <label className="block text-xs font-semibold mb-1.5">
                Dùng cho Web / App nào? (Tự hiện Icon hoặc Chữ):
              </label>
              <input
                type="text"
                value={initialServiceInput}
                onChange={(e) => setInitialServiceInput(e.target.value)}
                placeholder="VD: Facebook, ChatGPT, Shopee, WebABC..."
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
                    setCustomPrefix('');
                    showToast(
                      'Đã mở lại địa chỉ mail cũ: ' + duplicateAccountMatch.address
                    );
                  }}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-semibold text-xs hover:bg-rose-500 shrink-0"
                >
                  Sử dụng lại ngay
                </button>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-800">
            <button
              type="button"
              disabled={isCreating}
              onClick={() => generateUniqueAddress(selectedDomain, '')}
              className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs sm:text-sm border transition-all ${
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
              className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-xs sm:text-sm text-white shadow-sm transition-all ${
                generatorError || isCreating
                  ? 'bg-slate-400 cursor-not-allowed opacity-60'
                  : 'bg-emerald-600 hover:bg-emerald-500'
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>
                {isCreating
                  ? 'Đang tạo trên máy chủ...'
                  : customPrefix.trim()
                  ? 'Tạo Mail Theo Tên Này'
                  : 'Tạo Mail Ảo Mới Ngay'}
              </span>
            </button>
          </div>
        </section>

        {/* 2. NƠI XEM MAIL HIỆN TẠI & THÔNG TIN KHÔI PHỤC */}
        <section
          className={`rounded-2xl border shadow-sm overflow-hidden ${
            darkMode
              ? 'bg-[#111827] border-slate-800'
              : 'bg-white border-slate-200/90'
          }`}
        >
          {isLoadingList ? (
            <div className="p-10 text-center">
              <RefreshCw className="w-7 h-7 text-emerald-500 animate-spin mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-400">
                Đang tải danh sách hộp thư từ Cloudflare D1...
              </p>
            </div>
          ) : !activeAccount ? (
            <div className="p-10 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
                <Mail className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-base">Chưa có địa chỉ Mail ảo nào</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Hãy bấm nút <strong>"Tạo Mail Ảo Mới Ngay"</strong> ở mục 1 phía trên để khởi tạo địa chỉ mail thật đầu tiên trên tên miền{' '}
                <span className="font-mono text-emerald-500">@gmailaotrail.ggff.net</span>.
              </p>
              <button
                type="button"
                onClick={() => generateUniqueAddress(selectedDomain, '')}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm"
              >
                + Tạo Mail Đầu Tiên Ngay
              </button>
            </div>
          ) : (
            <>
              <div className="p-5 border-b border-slate-200/70 dark:border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                      2
                    </span>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="font-bold text-sm sm:text-base">
                          Mail Hiện Tại & Thông Tin Khôi Phục
                        </h2>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          Tự quét thư mỗi 6s
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">
                        Tạo lúc: {activeAccount.createdAt} • Lưu Mã Token hoặc Link để mở lại hộp thư bất cứ lúc nào
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fetchInboxForAddress(activeAccount.address, true)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                        darkMode
                          ? 'bg-slate-800 border-slate-700 text-emerald-400 hover:bg-slate-700'
                          : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                      }`}
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${isRefreshingInbox ? 'animate-spin' : ''}`}
                      />
                      <span>Làm mới thư</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowSimulateModal(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-all"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Test nhận thư</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleArchiveAccount(activeAccount)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                        darkMode
                          ? 'border-slate-700 text-slate-400 hover:text-rose-400 hover:border-rose-500/40'
                          : 'border-slate-200 text-slate-600 hover:text-rose-600 hover:border-rose-200'
                      }`}
                      title="Ẩn tạm để test khôi phục bằng Token/Link"
                    >
                      <Archive className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Ẩn để test</span>
                    </button>
                  </div>
                </div>

                {/* Khung Địa chỉ Mail + Thông tin khôi phục */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div
                    className={`lg:col-span-5 p-4 rounded-xl border flex items-center justify-between gap-3 ${
                      darkMode
                        ? 'bg-[#090D16] border-slate-800'
                        : 'bg-slate-50 border-slate-200/80'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 mb-0.5">
                        Địa chỉ Mail ảo đang xem
                      </div>
                      <div className="font-mono text-base sm:text-lg font-bold tracking-tight truncate select-all text-emerald-500">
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
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-semibold text-xs bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-all shrink-0"
                    >
                      {copiedKey === 'main-email' ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Đã chép</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Sao chép</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Khung Mã Token & Link Khôi Phục */}
                  <div
                    className={`lg:col-span-7 rounded-xl p-3.5 border flex flex-col justify-center ${
                      darkMode
                        ? 'bg-indigo-950/20 border-indigo-500/25'
                        : 'bg-indigo-50/70 border-indigo-200/80'
                    }`}
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                      <div
                        className={`sm:col-span-5 flex items-center justify-between gap-2 px-3 py-2 rounded-lg border ${
                          darkMode
                            ? 'bg-slate-900/90 border-slate-800'
                            : 'bg-white border-indigo-100'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-[10px] uppercase text-slate-400 font-semibold flex items-center gap-1">
                            <Lock className="w-3 h-3 text-indigo-500" />
                            <span>Mã Token riêng</span>
                          </div>
                          <div className="font-mono text-xs sm:text-sm font-bold text-indigo-500 truncate select-all">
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
                          className={`p-1.5 rounded-lg border text-xs font-medium shrink-0 ${
                            darkMode
                              ? 'border-slate-700 hover:bg-slate-800 text-slate-300'
                              : 'border-slate-200 hover:bg-slate-100 text-slate-700'
                          }`}
                          title="Sao chép mã Token"
                        >
                          {copiedKey === 'active-token' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      <div
                        className={`sm:col-span-7 flex items-center justify-between gap-2 px-3 py-2 rounded-lg border ${
                          darkMode
                            ? 'bg-slate-900/90 border-slate-800'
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
                              'Đã sao chép Link khôi phục trực tiếp!'
                            )
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold shrink-0 ${
                            darkMode
                              ? 'border-indigo-500/40 bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/20'
                              : 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                          }`}
                        >
                          {copiedKey === 'active-link' ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-500" />
                              <span>Đã chép</span>
                            </>
                          ) : (
                            <>
                              <Link2 className="w-3.5 h-3.5" />
                              <span>Chép Link</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Danh sách Web / App đã sử dụng */}
                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold mr-1">
                      <Layers className="w-4 h-4 text-emerald-500" />
                      <span>Web / App đã dùng ({activeAccount.services.length}):</span>
                    </div>
                    {activeAccount.services.length === 0 ? (
                      <span
                        className={`text-xs italic ${
                          darkMode ? 'text-slate-500' : 'text-slate-400'
                        }`}
                      >
                        Sẽ tự hiển thị Icon hoặc Tên chữ khi có thư đến.
                      </span>
                    ) : (
                      activeAccount.services.map((srv) => (
                        <ServiceBadge
                          key={srv.id}
                          service={srv}
                          darkMode={darkMode}
                          onRemove={handleRemoveServiceFromActive}
                        />
                      ))
                    )}
                  </div>

                  <form
                    onSubmit={handleAddServiceToActive}
                    className="inline-flex items-center gap-1.5"
                  >
                    <input
                      type="text"
                      value={quickAppInput}
                      onChange={(e) => setQuickAppInput(e.target.value)}
                      placeholder="+ Gắn thêm Web/App..."
                      className={`px-2.5 py-1 rounded-lg text-xs border focus:outline-none focus:ring-2 focus:ring-emerald-500/40 w-44 sm:w-52 ${
                        darkMode
                          ? 'bg-slate-900 border-slate-700 text-slate-200 placeholder-slate-500'
                          : 'bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400'
                      }`}
                    />
                    <button
                      type="submit"
                      className="px-3 py-1 rounded-lg text-xs font-semibold bg-slate-800 text-white hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600 transition-all"
                    >
                      Thêm
                    </button>
                  </form>
                </div>
              </div>

              {/* Hộp Thư Đến & Đọc Mail */}
              <div>
                <div className="px-5 py-3.5 border-b border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-900/40">
                  <div className="flex items-center gap-2">
                    <Inbox className="w-4 h-4 text-emerald-500" />
                    <h3 className="font-bold text-xs sm:text-sm">
                      Hộp Thư Đến ({filteredMessages.length} thư)
                    </h3>
                  </div>

                  <div className="relative w-full sm:w-64">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={inboxSearch}
                      onChange={(e) => setInboxSearch(e.target.value)}
                      placeholder="Tìm thư theo tiêu đề, OTP, Web/App..."
                      className={`w-full pl-8 pr-3 py-1.5 rounded-xl text-xs border focus:outline-none ${
                        darkMode
                          ? 'bg-[#090D16] border-slate-700 text-slate-100 placeholder-slate-500'
                          : 'bg-white border-slate-200 text-slate-800 placeholder-slate-400'
                      }`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 min-h-[380px]">
                  {/* Cột danh sách thư */}
                  <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-slate-200/70 dark:border-slate-800 divide-y divide-slate-200/60 dark:divide-slate-800/80 max-h-[440px] overflow-y-auto">
                    {filteredMessages.length === 0 ? (
                      <div className="p-8 text-center">
                        <Mail className="w-8 h-8 text-slate-400 mx-auto mb-2 opacity-60" />
                        <p className="text-xs font-medium text-slate-400 mb-2">
                          Hộp thư đến đang trống. Hãy dùng{' '}
                          <span className="font-mono text-emerald-500">
                            {activeAccount.address}
                          </span>{' '}
                          để nhận thư thật hoặc bấm Làm mới thư.
                        </p>
                      </div>
                    ) : (
                      filteredMessages.map((msg) => {
                        const isSelected =
                          selectedMessage && msg.id === selectedMessage.id;
                        const serviceObj = resolveServiceApp(
                          msg.serviceName || msg.senderName || msg.senderEmail
                        );

                        return (
                          <div
                            key={msg.id}
                            onClick={() => handleSelectMessage(msg.id)}
                            className={`p-3.5 cursor-pointer transition-all ${
                              isSelected
                                ? darkMode
                                  ? 'bg-slate-800/90'
                                  : 'bg-emerald-50/60'
                                : darkMode
                                ? 'hover:bg-slate-800/40'
                                : 'hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                              <ServiceBadge
                                service={serviceObj}
                                darkMode={darkMode}
                                size="sm"
                              />
                              <div className="flex items-center gap-1.5">
                                {!msg.isRead && (
                                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                )}
                                <span className="text-[11px] text-slate-400">
                                  {msg.timestamp}
                                </span>
                              </div>
                            </div>

                            <div
                              className={`text-xs sm:text-sm mb-1 line-clamp-2 ${
                                !msg.isRead ? 'font-bold' : 'font-medium'
                              }`}
                            >
                              {msg.subject}
                            </div>

                            <div className="flex items-center justify-between gap-2 mt-2">
                              <span className="text-[11px] font-mono text-slate-400 truncate">
                                {msg.senderEmail}
                              </span>
                              {msg.otp && (
                                <span className="px-2 py-0.5 rounded-md font-mono text-[11px] font-bold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 shrink-0">
                                  OTP: {msg.otp}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Cột đọc nội dung thư chi tiết */}
                  <div className="md:col-span-7 p-5 flex flex-col justify-between">
                    {selectedMessage ? (
                      <div>
                        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200/70 dark:border-slate-800">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                              <ServiceBadge
                                service={resolveServiceApp(
                                  selectedMessage.serviceName ||
                                    selectedMessage.senderName
                                )}
                                darkMode={darkMode}
                              />
                              <span className="text-xs text-slate-400">
                                • {selectedMessage.timestamp}
                              </span>
                            </div>
                            <h4 className="font-bold text-base sm:text-lg leading-snug break-words">
                              {selectedMessage.subject}
                            </h4>
                            <div className="mt-1.5 text-xs text-slate-400 font-mono break-all">
                              Từ:{' '}
                              <strong className="text-slate-600 dark:text-slate-200">
                                {selectedMessage.senderName}
                              </strong>{' '}
                              &lt;{selectedMessage.senderEmail}&gt;
                            </div>
                            <div className="text-xs text-slate-400 font-mono break-all">
                              Đến:{' '}
                              <span className="text-emerald-500">
                                {activeAccount.address}
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleDeleteMessage(selectedMessage.id)}
                            className={`p-2 rounded-lg border transition-all shrink-0 ${
                              darkMode
                                ? 'border-slate-700 text-slate-400 hover:text-rose-400 hover:bg-slate-800'
                                : 'border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50'
                            }`}
                            title="Ẩn thư này"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {selectedMessage.otp && (
                          <div
                            className={`my-4 p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                              darkMode
                                ? 'bg-emerald-950/25 border-emerald-500/30'
                                : 'bg-emerald-50/90 border-emerald-200'
                            }`}
                          >
                            <div>
                              <div className="text-[11px] uppercase font-semibold text-emerald-600 dark:text-emerald-400">
                                Mã xác thực (OTP) tự động trích xuất
                              </div>
                              <div className="font-mono text-xl font-extrabold tracking-widest text-emerald-600 dark:text-emerald-400">
                                {selectedMessage.otp}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                copyToClipboard(
                                  selectedMessage.otp,
                                  'otp-' + selectedMessage.id,
                                  'Đã sao chép mã OTP: ' + selectedMessage.otp
                                )
                              }
                              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm shrink-0"
                            >
                              {copiedKey === 'otp-' + selectedMessage.id ? (
                                <>
                                  <Check className="w-4 h-4" />
                                  <span>Đã chép</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-4 h-4" />
                                  <span>Chép OTP</span>
                                </>
                              )}
                            </button>
                          </div>
                        )}

                        <div
                          className={`mt-4 p-4 rounded-xl border font-sans text-sm leading-relaxed whitespace-pre-wrap break-words max-h-[320px] overflow-y-auto ${
                            darkMode
                              ? 'bg-[#090D16] border-slate-800 text-slate-200'
                              : 'bg-slate-50/70 border-slate-200/70 text-slate-800'
                          }`}
                        >
                          {selectedMessage.body}
                        </div>
                      </div>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-center py-12">
                        <Mail className="w-10 h-10 text-slate-400 mb-2 opacity-50" />
                        <p className="text-sm font-medium text-slate-400">
                          Chọn một thư ở cột bên trái để đọc nội dung chi tiết
                        </p>
                      </div>
                    )}

                    <div className="mt-6 pt-3 border-t border-slate-200/60 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-500" />
                        <span>Cloudflare Email Routing • Nhận diện Web/App tự động</span>
                      </div>
                      <span className="font-mono">Token: {activeAccount.token}</span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </section>

        {/* 3. DANH SÁCH MAIL ĐÃ TẠO (THU GỌN MẶC ĐỊNH - BẤM MŨI TÊN CHỈ XUỐNG ĐỂ XEM) */}
        <section
          className={`rounded-2xl border shadow-sm overflow-hidden transition-all ${
            darkMode
              ? 'bg-[#111827] border-slate-800'
              : 'bg-white border-slate-200/90'
          }`}
        >
          <button
            type="button"
            onClick={() => setIsVaultOpen(!isVaultOpen)}
            className={`w-full p-5 flex items-center justify-between gap-4 text-left transition-colors ${
              darkMode ? 'hover:bg-slate-800/50' : 'hover:bg-slate-50/80'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shadow-sm shrink-0">
                3
              </span>
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500 shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-bold text-sm sm:text-base">
                    Danh Sách Mail Đã Tạo ({visibleAccounts.length} mail)
                  </h2>
                  <span
                    className={`text-[11px] px-2.5 py-0.5 rounded-full font-semibold ${
                      darkMode
                        ? 'bg-slate-800 text-emerald-400 border border-slate-700'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}
                  >
                    {isVaultOpen ? 'Đang mở' : 'Đang thu gọn • Bấm để xem'}
                  </span>
                </div>
                <p
                  className={`text-xs truncate ${
                    darkMode ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  Lưu trữ toàn bộ mail đã tạo kèm Icon/Tên Web-App & Token để tái sử dụng bất cứ lúc nào
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`text-xs font-semibold hidden sm:inline ${
                  darkMode ? 'text-slate-300' : 'text-slate-600'
                }`}
              >
                {isVaultOpen ? 'Thu gọn' : 'Xem danh sách'}
              </span>
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-transform duration-200 ${
                  isVaultOpen ? 'rotate-180' : 'rotate-0'
                } ${
                  darkMode
                    ? 'bg-slate-800 border-slate-700 text-emerald-400'
                    : 'bg-slate-100 border-slate-200 text-slate-700'
                }`}
              >
                <ChevronDown className="w-5 h-5" />
              </div>
            </div>
          </button>

          {isVaultOpen && (
            <div className="border-t border-slate-200/70 dark:border-slate-800">
              <div className="p-4 border-b border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={vaultSearch}
                    onChange={(e) => setVaultSearch(e.target.value)}
                    placeholder="Tìm theo địa chỉ mail, mã Token hoặc tên Web/App..."
                    className={`w-full pl-8 pr-3 py-2 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-emerald-500/40 ${
                      darkMode
                        ? 'bg-[#090D16] border-slate-700 text-slate-100 placeholder-slate-500'
                        : 'bg-white border-slate-200 text-slate-800 placeholder-slate-400'
                    }`}
                  />
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                  <button
                    type="button"
                    onClick={() => setVaultFilterService('ALL')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-all ${
                      vaultFilterService === 'ALL'
                        ? 'bg-emerald-600 text-white'
                        : darkMode
                        ? 'bg-slate-800 text-slate-400 hover:text-slate-200'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Tất cả ({visibleAccounts.length})
                  </button>
                  {allUsedServices.map((srv) => (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() =>
                        setVaultFilterService(
                          vaultFilterService === srv.name ? 'ALL' : srv.name
                        )
                      }
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-all ${
                        vaultFilterService === srv.name
                          ? 'bg-emerald-600 text-white'
                          : darkMode
                          ? 'bg-slate-800 text-slate-400 hover:text-slate-200'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {srv.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 max-h-[500px] overflow-y-auto">
                {filteredVaultAccounts.length === 0 ? (
                  <div className="col-span-full p-8 text-center">
                    <p className="text-xs text-slate-400 mb-2">
                      Chưa có địa chỉ mail nào khớp bộ lọc.
                    </p>
                  </div>
                ) : (
                  filteredVaultAccounts.map((acc) => {
                    const isCurrent = activeAccount && acc.id === activeAccount.id;
                    const unreadCount = acc.messages.filter((m) => !m.isRead).length;

                    return (
                      <div
                        key={acc.id}
                        onClick={() => {
                          setActiveAccountId(acc.id);
                          showToast('Đang mở hộp thư: ' + acc.address);
                        }}
                        className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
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
                          <div className="flex items-start justify-between gap-2 mb-1.5">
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
                              <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400 font-mono">
                                <span>Token: {acc.token}</span>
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
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                            {acc.services.length === 0 ? (
                              <span className="text-[11px] text-slate-400 italic">
                                Chưa có Web/App
                              </span>
                            ) : (
                              acc.services.map((srv) => (
                                <ServiceBadge
                                  key={srv.id}
                                  service={srv}
                                  darkMode={darkMode}
                                  size="sm"
                                />
                              ))
                            )}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-200/50 dark:border-slate-800/80 flex items-center justify-between text-[11px]">
                          <span className="text-slate-400">{acc.createdAt}</span>
                          <span className="font-semibold text-emerald-500">
                            {isCurrent ? 'Đang xem hộp thư này' : 'Bấm để dùng lại →'}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Modal Khôi Phục Bằng Mã Token Hoặc Link */}
      {showRecoverModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div
            className={`w-full max-w-lg rounded-2xl border p-6 shadow-2xl ${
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
                  <h3 className="font-bold text-base">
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
                  className={`p-3.5 rounded-xl border text-xs ${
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
                  className={`p-3.5 rounded-xl border ${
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
                  {isRecovering ? 'Đang khôi phục...' : 'Khôi Phục Hộp Thư Ngay'}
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
            className={`w-full max-w-lg rounded-2xl border p-6 shadow-2xl ${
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
                  <h3 className="font-bold text-base">
                    Thử Nghiệm Hiển Thị Email & Icon Web/App
                  </h3>
                  <p className="text-xs text-slate-400">
                    Test nhanh giao diện trước khi gửi email thật từ Gmail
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
                    <option value="ChatGPT">ChatGPT / OpenAI</option>
                    <option value="Facebook">Facebook</option>
                    <option value="Google">Google</option>
                    <option value="GitHub">GitHub</option>
                    <option value="Shopee">Shopee</option>
                    <option value="Netflix">Netflix</option>
                    <option value="Discord">Discord</option>
                    <option value="Canva">Canva</option>
                    <option value="Spotify">Spotify</option>
                    <option value="TikTok">TikTok</option>
                    <option value="Telegram">Telegram</option>
                  </optgroup>
                  <optgroup label="Web / App chưa có Icon (Hiển thị chữ)">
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
                    className={`w-full px-3.5 py-2 rounded-xl text-xs sm:text-sm border focus:outline-none ${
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
                  Gửi Thử Vào {activeAccount.address}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
```
