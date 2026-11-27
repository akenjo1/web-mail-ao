```react
import React, { useState, useEffect, useMemo, useRef } from 'react';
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
  ExternalLink,
  Clock,
  Tag,
  ChevronRight,
  ChevronDown,
  RotateCcw,
  Send,
  Globe,
  Layers,
  AlertCircle,
  CheckCircle2,
  Eye,
  Archive,
  SlidersHorizontal,
  X,
  ArrowUpRight,
  Lock,
  Terminal,
  FolderClock,
  Moon,
  Sun
} from 'lucide-react';

const DEFAULT_DOMAINS = [
  { domain: 'vmail.id.vn', label: 'Mặc định • Tốc độ cao', badge: 'VIP' },
  { domain: 'devbox.io.vn', label: 'Developer • Ít bị chặn', badge: 'DEV' },
  { domain: 'cloudmail.pro', label: 'Quốc tế • Đa dịch vụ', badge: 'PRO' },
  { domain: 'smail.tech', label: 'Công nghệ • Nhận OTP nhanh', badge: 'FAST' },
  { domain: 'privvault.net', label: 'Bảo mật • Lưu trữ dài hạn', badge: 'SAFE' },
];

// Cơ sở dữ liệu nhận diện thương hiệu (Web/App) có icon SVG riêng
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
    bgLight: '#FZR0ED',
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

// Hàm nhận diện Web/App từ tên hoặc tên miền người gửi
function resolveServiceApp(rawNameOrDomain = '') {
  const cleaned = rawNameOrDomain.trim();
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

  // Nếu không nằm trong danh sách có icon sẵn -> hiển thị chữ của Web/App đó
  const formattedName =
    cleaned.length > 0
      ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1)
      : 'Web/App Khác';

  return {
    id: `custom-${lower.replace(/[^a-z0-9]/g, '-')}`,
    name: formattedName,
    hasIcon: false,
    knownKey: null,
  };
}

// Tạo mã Token khôi phục riêng biệt cho từng mail
function generateRecoveryToken(emailAddress) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let hash = 0;
  for (let i = 0; i < emailAddress.length; i++) {
    hash = (hash << 5) - hash + emailAddress.charCodeAt(i);
    hash |= 0;
  }
  const absHash = Math.abs(hash).toString(36).toUpperCase().padStart(4, 'X').slice(0, 4);
  let randPart1 = '';
  let randPart2 = '';
  for (let i = 0; i < 4; i++) {
    randPart1 += chars.charAt(Math.floor(Math.random() * chars.length));
    randPart2 += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `VM-${absHash}-${randPart1}-${randPart2}`;
}

// Tạo link khôi phục từ email + mã token
function buildRecoveryLink(email, token) {
  return `https://vmail.id.vn/recover?email=${encodeURIComponent(email)}&token=${encodeURIComponent(token)}`;
}

// Các từ gốc giúp tạo tên mail tự nhiên, dễ nhớ và không trùng lặp
const WORD_PREFIXES = [
  'nova', 'lynx', 'kairo', 'zenith', 'astra', 'velo', 'orbit', 'pixel',
  'sonic', 'nexus', 'atlas', 'cipher', 'echo', 'prism', 'pulse', 'vertex',
  'minh', 'khanh', 'nam', 'linh', 'anh', 'uy', 'quant', 'solar'
];

const INITIAL_MAIL_ACCOUNTS = [
  {
    id: 'acc-1',
    address: 'nova.8421@vmail.id.vn',
    localPart: 'nova.8421',
    domain: 'vmail.id.vn',
    token: 'VM-7K9P-4X2M-9Q8L',
    createdAt: '21/10/2026 22:45',
    note: 'Tài khoản chính test AI & MXH',
    isArchived: false,
    services: [
      { id: 'openai', name: 'ChatGPT', hasIcon: true, knownKey: 'openai' },
      { id: 'github', name: 'GitHub', hasIcon: true, knownKey: 'github' },
      { id: 'custom-fpt-cloud', name: 'FPT Cloud Portal', hasIcon: false, knownKey: null },
    ],
    messages: [
      {
        id: 'msg-101',
        senderName: 'OpenAI Security',
        senderEmail: 'noreply@tm.openai.com',
        serviceName: 'ChatGPT',
        subject: 'Mã xác thực đăng nhập ChatGPT Workspace của bạn: 482910',
        otp: '482910',
        timestamp: '2 phút trước',
        isRead: false,
        body: `Xin chào nova.8421,\n\nChúng tôi nhận được yêu cầu đăng nhập vào tài khoản ChatGPT bằng địa chỉ email này.\n\nMã xác thực một lần (OTP) của bạn là: 482910\n\nMã này có hiệu lực trong vòng 10 phút. Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email này.`,
      },
      {
        id: 'msg-102',
        senderName: 'GitHub',
        senderEmail: 'noreply@github.com',
        serviceName: 'GitHub',
        subject: '[GitHub] Xác nhận địa chỉ email cho tài khoản Developer',
        otp: '910442',
        timestamp: '18 phút trước',
        isRead: true,
        body: `Chào mừng bạn đến với GitHub!\n\nĐể hoàn tất thiết lập bảo mật 2 lớp và kích hoạt GitHub Actions cho tài khoản nova.8421@vmail.id.vn, vui lòng nhập mã xác minh: 910442.\n\nTrân trọng,\nĐội ngũ GitHub Security.`,
      },
      {
        id: 'msg-103',
        senderName: 'FPT Cloud Portal',
        senderEmail: 'support@fptcloud.vn',
        serviceName: 'FPT Cloud Portal',
        subject: 'Kích hoạt thành công VPS Server tại cụm máy chủ Đà Nẵng',
        otp: '773829',
        timestamp: '1 giờ trước',
        isRead: true,
        body: `Xin chào khách hàng,\n\nTài khoản FPT Cloud Portal đăng ký bằng email nova.8421@vmail.id.vn đã được kích hoạt.\nMã PIN truy cập Console của bạn là: 773829.\n\nHệ thống đã ghi nhận dịch vụ FPT Cloud Portal trong danh sách ứng dụng của bạn.`,
      },
    ],
  },
  {
    id: 'acc-2',
    address: 'cipher.3095@devbox.io.vn',
    localPart: 'cipher.3095',
    domain: 'devbox.io.vn',
    token: 'VM-3B6N-8W5T-2R9K',
    createdAt: '21/10/2026 21:15',
    note: 'Mua sắm & Giải trí',
    isArchived: false,
    services: [
      { id: 'netflix', name: 'Netflix', hasIcon: true, knownKey: 'netflix' },
      { id: 'shopee', name: 'Shopee', hasIcon: true, knownKey: 'shopee' },
      { id: 'custom-vieon-vip', name: 'VieON VIP', hasIcon: false, knownKey: null },
    ],
    messages: [
      {
        id: 'msg-201',
        senderName: 'Netflix Vietnam',
        senderEmail: 'info@account.netflix.com',
        serviceName: 'Netflix',
        subject: 'Mã xác nhận thiết bị mới đăng nhập Netflix: 650128',
        otp: '650128',
        timestamp: '12 phút trước',
        isRead: false,
        body: `Xin chào,\n\nMột thiết bị Smart TV mới vừa yêu cầu đăng nhập vào tài khoản Netflix liên kết với cipher.3095@devbox.io.vn.\n\nMã đăng nhập tạm thời: 650128\n\nChúc bạn có những giây phút giải trí tuyệt vời!`,
      },
      {
        id: 'msg-202',
        senderName: 'VieON VIP',
        senderEmail: 'no-reply@vieon.vn',
        serviceName: 'VieON VIP',
        subject: 'Xác thực tài khoản VieON VIP - Mã OTP: 339104',
        otp: '339104',
        timestamp: '45 phút trước',
        isRead: true,
        body: `Cảm ơn bạn đã đăng ký gói VieON VIP bằng địa chỉ cipher.3095@devbox.io.vn.\n\nNhập mã OTP 339104 để hoàn tất liên kết tài khoản trên ứng dụng.`,
      },
    ],
  },
  {
    id: 'acc-3',
    address: 'astra.5518@cloudmail.pro',
    localPart: 'astra.5518',
    domain: 'cloudmail.pro',
    token: 'VM-9M4C-7L2P-6H3W',
    createdAt: '20/10/2026 16:30',
    note: 'Thiết kế & Cộng đồng',
    isArchived: false,
    services: [
      { id: 'canva', name: 'Canva', hasIcon: true, knownKey: 'canva' },
      { id: 'discord', name: 'Discord', hasIcon: true, knownKey: 'discord' },
    ],
    messages: [
      {
        id: 'msg-301',
        senderName: 'Discord Security',
        senderEmail: 'noreply@discord.com',
        serviceName: 'Discord',
        subject: 'Xác minh địa chỉ email đăng ký Discord từ vị trí mới',
        otp: '827364',
        timestamp: 'Hôm qua',
        isRead: true,
        body: `Chào astra.5518,\n\nBạn vừa đăng ký hoặc đăng nhập Discord từ địa chỉ IP mới. Mã xác nhận bảo mật của bạn là: 827364.`,
      },
    ],
  },
];

// Danh sách dịch vụ mẫu để người dùng bấm "Giả lập nhận Mail" hoặc gắn thẻ nhanh
const SIMULATION_PRESETS = [
  { name: 'Facebook', senderEmail: 'security@facebookmail.com', subjectPrefix: 'Mã xác nhận Facebook của bạn là' },
  { name: 'Google', senderEmail: 'no-reply@accounts.google.com', subjectPrefix: 'Mã xác minh Google Workspace:' },
  { name: 'ChatGPT', senderEmail: 'noreply@tm.openai.com', subjectPrefix: 'Mã đăng nhập OpenAI / ChatGPT:' },
  { name: 'GitHub', senderEmail: 'noreply@github.com', subjectPrefix: '[GitHub] Mã xác thực thiết bị:' },
  { name: 'Shopee', senderEmail: 'no-reply@shopee.vn', subjectPrefix: 'Mã OTP xác thực tài khoản Shopee:' },
  { name: 'Netflix', senderEmail: 'info@account.netflix.com', subjectPrefix: 'Mã truy cập hộ gia đình Netflix:' },
  { name: 'Discord', senderEmail: 'noreply@discord.com', subjectPrefix: 'Mã bảo mật đăng nhập Discord:' },
  { name: 'Canva', senderEmail: 'no-reply@canva.com', subjectPrefix: 'Mã xác thực tài khoản Canva Pro:' },
  { name: 'TikTok', senderEmail: 'register@tiktok.com', subjectPrefix: 'Mã xác minh đăng ký TikTok:' },
  { name: 'Telegram', senderEmail: 'login@telegram.org', subjectPrefix: 'Mã kích hoạt Telegram Web:' },
  { name: 'Zalo Cloud', senderEmail: 'noreply@zalo.me', subjectPrefix: 'Mã kích hoạt dịch vụ Zalo Cloud:' },
  { name: 'Haravan Web', senderEmail: 'support@haravan.com', subjectPrefix: 'Xác thực cửa hàng Haravan:' },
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
        title={`Đã sử dụng trên ${knownApp.name} (Có Icon nhận diện)`}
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

  // Trường hợp Web hoặc App chưa có icon trong thư viện -> Hiển thị chữ tên Web/App rõ ràng kèm chữ cái đầu
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium transition-all select-none ${
        isSmall ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      } ${
        darkMode
          ? 'bg-slate-800 text-amber-300 border border-amber-500/30'
          : 'bg-amber-50 text-amber-900 border border-amber-300/80'
      }`}
      title={`Web/App chưa có icon riêng — Hiển thị tên chữ: ${service.name}`}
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
  const [accounts, setAccounts] = useState(INITIAL_MAIL_ACCOUNTS);
  const [activeAccountId, setActiveAccountId] = useState(INITIAL_MAIL_ACCOUNTS[0].id);

  // Trạng thái bộ tạo mail mới (Chỉ sử dụng các domain sẵn có đã tích hợp MX/DNS của hệ thống)
  const [selectedDomain, setSelectedDomain] = useState(DEFAULT_DOMAINS[0].domain);
  const [customPrefix, setCustomPrefix] = useState('');
  const [initialServiceInput, setInitialServiceInput] = useState('');
  const [generatorError, setGeneratorError] = useState('');
  const [duplicateAccountMatch, setDuplicateAccountMatch] = useState(null);

  // Trạng thái đọc mail
  const [selectedMessageId, setSelectedMessageId] = useState(
    INITIAL_MAIL_ACCOUNTS[0].messages[0]?.id || null
  );
  const [inboxSearch, setInboxSearch] = useState('');

  // Trạng thái lọc danh sách mail đã tạo (Vault)
  const [vaultSearch, setVaultSearch] = useState('');
  const [vaultFilterService, setVaultFilterService] = useState('ALL');
  const [isVaultOpen, setIsVaultOpen] = useState(false);

  // Trạng thái Khôi phục mail bằng Link hoặc Mã Token
  const [showRecoverModal, setShowRecoverModal] = useState(false);
  const [recoverInput, setRecoverInput] = useState('');
  const [recoverStatus, setRecoverStatus] = useState(null);

  // Trạng thái Modal Giả lập nhận Mail / Thêm Web-App sử dụng
  const [showSimulateModal, setShowSimulateModal] = useState(false);
  const [simServiceName, setSimServiceName] = useState('ChatGPT');
  const [simCustomService, setSimCustomService] = useState('');
  const [simSubject, setSimSubject] = useState('');
  const [simOtp, setSimOtp] = useState('589204');

  // Trạng thái gắn thêm Web/App trực tiếp cho mail đang mở
  const [quickAppInput, setQuickAppInput] = useState('');

  // Thông báo Toast & Copy state
  const [toast, setToast] = useState(null);
  const [copiedKey, setCopiedKey] = useState('');

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(timer);
  }, [toast]);

  // Hàm sao chép an toàn trong môi trường iframe
  const copyToClipboard = (text, keyLabel = 'copied', customToastMessage = 'Đã sao chép vào bộ nhớ tạm!') => {
    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-9999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopiedKey(keyLabel);
      showToast(customToastMessage, 'success');
      setTimeout(() => setCopiedKey(''), 2000);
    } catch (err) {
      showToast('Không thể tự động sao chép, vui lòng bôi đen văn bản.', 'error');
    }
  };

  // Danh sách mail đang hoạt động (chưa bị ẩn/lưu trữ) và toàn bộ kho lưu trữ (bao gồm cả mail đã xóa tạm để test khôi phục)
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
      accounts[0]
    );
  }, [accounts, activeAccountId, visibleAccounts]);

  // Đảm bảo selectedMessageId luôn hợp lệ khi đổi tài khoản mail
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

  // Tập hợp toàn bộ địa chỉ email đã từng được tạo (đảm bảo 100% không trùng lặp)
  const existingEmailSet = useMemo(() => {
    return new Set(accounts.map((acc) => acc.address.toLowerCase()));
  }, [accounts]);

  // Kiểm tra trùng lặp theo thời gian thực khi người dùng gõ tên mail tùy chỉnh
  useEffect(() => {
    const cleanedLocal = customPrefix.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
    if (!cleanedLocal) {
      setGeneratorError('');
      setDuplicateAccountMatch(null);
      return;
    }
    const candidateEmail = `${cleanedLocal}@${selectedDomain}`.toLowerCase();
    if (existingEmailSet.has(candidateEmail)) {
      const matched = accounts.find((a) => a.address.toLowerCase() === candidateEmail);
      setGeneratorError(`Địa chỉ "${candidateEmail}" đã từng được tạo trước đó! Hệ thống chặn tạo trùng lặp.`);
      setDuplicateAccountMatch(matched || null);
    } else {
      setGeneratorError('');
      setDuplicateAccountMatch(null);
    }
  }, [customPrefix, selectedDomain, existingEmailSet, accounts]);

  // Sinh tên ngẫu nhiên đảm bảo chưa từng tồn tại trong lịch sử
  const generateUniqueAddress = (domainToUse = selectedDomain, preferredPrefix = '') => {
    let localPart = preferredPrefix.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');

    if (localPart) {
      const fullCandidate = `${localPart}@${domainToUse}`.toLowerCase();
      if (existingEmailSet.has(fullCandidate)) {
        const matched = accounts.find((a) => a.address.toLowerCase() === fullCandidate);
        setGeneratorError(`Mail "${fullCandidate}" đã tồn tại trong danh sách! Không thể tạo trùng.`);
        setDuplicateAccountMatch(matched || null);
        showToast('Địa chỉ mail này đã tồn tại! Bạn có thể bấm "Sử dụng lại ngay".', 'error');
        return null;
      }
    } else {
      // Sinh ngẫu nhiên với kiểm tra chống trùng lặp tuyệt đối
      let attempts = 0;
      do {
        const word = WORD_PREFIXES[Math.floor(Math.random() * WORD_PREFIXES.length)];
        const randomDigits = Math.floor(1000 + Math.random() * 9000);
        localPart = `${word}.${randomDigits}`;
        attempts++;
      } while (
        existingEmailSet.has(`${localPart}@${domainToUse}`.toLowerCase()) &&
        attempts < 500
      );
    }

    const fullAddress = `${localPart}@${domainToUse}`;
    const token = generateRecoveryToken(fullAddress);
    const nowStr = new Date().toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    }) + ' Hôm nay';

    // Nếu người dùng nhập sẵn Web/App dự kiến dùng khi tạo mail
    const initialServices = [];
    if (initialServiceInput.trim()) {
      initialServices.push(resolveServiceApp(initialServiceInput.trim()));
    }

    const welcomeOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const welcomeService = initialServices[0] ? initialServices[0].name : 'Hệ thống VMail';

    const newAccount = {
      id: `acc-${Date.now()}`,
      address: fullAddress,
      localPart,
      domain: domainToUse,
      token,
      createdAt: nowStr,
      note: initialServiceInput.trim()
        ? `Đăng ký ${initialServiceInput.trim()}`
        : 'Mail tạo mới',
      isArchived: false,
      services: initialServices,
      messages: [
        {
          id: `msg-${Date.now()}`,
          senderName: initialServices[0] ? `${initialServices[0].name} Team` : 'VMail Identity Guard',
          senderEmail: initialServices[0]
            ? `no-reply@${initialServices[0].name.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`
            : 'guard@vmail.id.vn',
          serviceName: welcomeService,
          subject: initialServices[0]
            ? `Xác thực đăng ký ${initialServices[0].name} - Mã OTP: ${welcomeOtp}`
            : `Khởi tạo hộp thư ${fullAddress} thành công (Token: ${token})`,
          otp: welcomeOtp,
          timestamp: 'Vừa xong',
          isRead: false,
          body: `Chào mừng bạn!\n\nĐịa chỉ mail ảo "${fullAddress}" đã được khởi tạo độc quyền (đảm bảo không trùng lặp).\n\n• Mã Token khôi phục riêng của mail này: ${token}\n• Link khôi phục nhanh: ${buildRecoveryLink(fullAddress, token)}\n${
            initialServices[0]
              ? `\n• Dịch vụ đã liên kết: ${initialServices[0].name}\n• Mã xác thực (OTP) mẫu: ${welcomeOtp}`
              : ''
          }\n\nBạn có thể lưu lại Mã Token hoặc Link khôi phục để mở lại hộp thư này bất cứ lúc nào!`,
        },
      ],
    };

    setAccounts((prev) => [newAccount, ...prev]);
    setActiveAccountId(newAccount.id);
    setSelectedMessageId(newAccount.messages[0].id);
    setCustomPrefix('');
    setInitialServiceInput('');
    setGeneratorError('');
    setDuplicateAccountMatch(null);
    showToast(`Đã tạo mail mới không trùng lặp: ${fullAddress}`);
    return newAccount;
  };

  // Xử lý khôi phục mail từ Mã Token hoặc Link khôi phục
  const handleRecoverEmail = (e) => {
    if (e) e.preventDefault();
    const raw = recoverInput.trim();
    if (!raw) {
      setRecoverStatus({
        type: 'error',
        text: 'Vui lòng nhập Mã Token (VD: VM-7K9P-...) hoặc dán đường dẫn Link khôi phục mail.',
      });
      return;
    }

    let extractedToken = '';
    let extractedEmail = '';

    // Kiểm tra nếu người dùng dán Link khôi phục (có chứa ?email=...&token=... hoặc ?recover=...)
    if (raw.startsWith('http://') || raw.startsWith('https://') || raw.includes('token=') || raw.includes('email=')) {
      try {
        const queryString = raw.includes('?') ? raw.split('?')[1] : raw;
        const params = new URLSearchParams(queryString);
        extractedToken = (params.get('token') || params.get('recover') || '').trim().toUpperCase();
        extractedEmail = (params.get('email') || params.get('mail') || '').trim().toLowerCase();
      } catch (err) {
        extractedToken = raw.toUpperCase();
      }
    } else if (raw.includes('@')) {
      extractedEmail = raw.toLowerCase();
    } else {
      extractedToken = raw.toUpperCase();
    }

    // Tìm trong danh sách đã tạo (kể cả những mail đã ẩn/lưu trữ)
    const foundAccount = accounts.find((acc) => {
      const matchToken = extractedToken && acc.token.toUpperCase() === extractedToken;
      const matchEmail = extractedEmail && acc.address.toLowerCase() === extractedEmail;
      return matchToken || matchEmail;
    });

    if (foundAccount) {
      // Nếu mail đang ở trạng thái ẩn/lưu trữ thì khôi phục lại vào danh sách chính
      setAccounts((prev) =>
        prev.map((acc) =>
          acc.id === foundAccount.id ? { ...acc, isArchived: false } : acc
        )
      );
      setActiveAccountId(foundAccount.id);
      setRecoverStatus({
        type: 'success',
        text: `Khôi phục thành công hộp thư "${foundAccount.address}" cùng toàn bộ ${foundAccount.messages.length} email và ${foundAccount.services.length} Web/App liên kết!`,
        account: foundAccount,
      });
      showToast(`Đã khôi phục mail: ${foundAccount.address}`);
      return;
    }

    // Nếu người dùng dán một Link khôi phục hợp lệ của phiên trước chưa có trong bộ nhớ hiện tại -> Tái tạo hộp thư từ Link/Token đó!
    if (extractedEmail && extractedEmail.includes('@')) {
      const [localPart, domainPart] = extractedEmail.split('@');
      const finalToken = extractedToken || generateRecoveryToken(extractedEmail);
      const restoredAcc = {
        id: `acc-restored-${Date.now()}`,
        address: extractedEmail,
        localPart,
        domain: domainPart,
        token: finalToken,
        createdAt: 'Khôi phục từ Link/Token',
        note: 'Khôi phục qua đường dẫn bảo mật',
        isArchived: false,
        services: [],
        messages: [
          {
            id: `msg-restored-${Date.now()}`,
            senderName: 'VMail Recovery Engine',
            senderEmail: 'recovery@vmail.id.vn',
            serviceName: 'VMail Recovery',
            subject: `Hộp thư ${extractedEmail} đã được khôi phục thành công!`,
            otp: '',
            timestamp: 'Vừa xong',
            isRead: false,
            body: `Xin chào,\n\nHộp thư ${extractedEmail} đã được khôi phục thông qua Mã Token / Link khôi phục (${finalToken}).\nHiện tại bạn có thể tiếp tục nhận thư mới và tra cứu các dịch vụ đã đăng ký.`,
          },
        ],
      };

      setAccounts((prev) => [restoredAcc, ...prev]);
      setActiveAccountId(restoredAcc.id);
      setRecoverStatus({
        type: 'success',
        text: `Đã tái kích hoạt địa chỉ "${extractedEmail}" với Token ${finalToken}!`,
        account: restoredAcc,
      });
      showToast(`Đã khôi phục mail: ${extractedEmail}`);
      return;
    }

    setRecoverStatus({
      type: 'error',
      text: 'Không tìm thấy hộp thư khớp với Mã Token hoặc Link này. Hãy kiểm tra lại mã (VD: VM-7K9P-4X2M-9Q8L).',
    });
  };

  // Thêm Web/App thủ công vào mail đang chọn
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
        ? `Đã gắn icon ứng dụng "${resolved.name}" vào ${activeAccount.address}`
        : `Đã gắn tên chữ "${resolved.name}" (chưa có icon riêng) vào ${activeAccount.address}`
    );
  };

  // Xóa nhãn Web/App khỏi mail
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

  // Giả lập nhận email thực tế từ một Website hoặc App bất kỳ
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
      : `no-reply@${targetAppName.toLowerCase().replace(/[^a-z0-9]/g, '')}.vn`;

    const subject =
      simSubject.trim() ||
      `${preset ? preset.subjectPrefix : `Xác thực tài khoản ${targetAppName}:`} ${generatedOtp}`;

    const newMsg = {
      id: `msg-${Date.now()}`,
      senderName: targetAppName,
      senderEmail,
      serviceName: resolvedService.name,
      subject,
      otp: generatedOtp,
      timestamp: 'Vừa xong',
      isRead: false,
      body: `Xin chào ${activeAccount.address},\n\nBạn vừa sử dụng địa chỉ email này để đăng ký hoặc đăng nhập trên hệ thống ${resolvedService.name}.\n\n• Mã xác thực (OTP) của bạn là: ${generatedOtp}\n• Website / Ứng dụng: ${resolvedService.name} (${senderEmail})\n\nHệ thống VMail đã tự động nhận diện "${resolvedService.name}" và thêm vào danh sách Web/App đã sử dụng của email này.`,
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
    showToast(`Hộp thư vừa nhận 1 email mới từ ${resolvedService.name}!`);
  };

  // Ẩn / Lưu trữ tạm thời 1 mail khỏi danh sách để người dùng có thể thử khôi phục bằng Token/Link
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
      `Đã đưa "${acc.address}" vào kho lưu trữ ẩn. Bạn có thể khôi phục lại bằng Token: ${acc.token}`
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

  // Đánh dấu đã đọc khi chọn thư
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

  // Xóa 1 thư trong hộp thư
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
    showToast('Đã xóa thư khỏi hộp thư đến.');
  };

  // Danh sách tất cả các dịch vụ đã từng xuất hiện để làm bộ lọc nhanh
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

  // Lọc danh sách các mail đã tạo (Vault)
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
        <div className="fixed bottom-5 right-5 z-50 max-w-md animate-bounce">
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
              onClick={() => setToast(null)}
              className="ml-2 opacity-80 hover:opacity-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Top Header */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md ${
          darkMode
            ? 'bg-[#090D16]/85 border-slate-800'
            : 'bg-white/90 border-slate-200'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-base sm:text-lg tracking-tight">
                  VMail<span className="text-emerald-500">.Studio</span>
                </h1>
                <span
                  className={`text-[11px] font-mono uppercase px-2 py-0.5 rounded-full font-semibold ${
                    darkMode
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  }`}
                >
                  Chống Trùng Lặp • Lưu Token
                </span>
              </div>
              <p
                className={`text-xs hidden sm:block ${
                  darkMode ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                Tạo mail ảo từ domain hệ thống sẵn có • Nhận diện Icon Web/App • Khôi phục bằng Link & Token
              </p>
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                setRecoverStatus(null);
                setShowRecoverModal(true);
              }}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all border ${
                darkMode
                  ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30 hover:bg-indigo-500/25'
                  : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
              }`}
            >
              <Key className="w-4 h-4" />
              <span>Khôi phục bằng Token / Link</span>
              {archivedAccounts.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-indigo-600 text-white text-[10px]">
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
              title="Chuyển đổi giao diện Sáng / Tối"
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
                  Tự động kiểm tra chống trùng lặp với {accounts.length} mail đã tạo trong hệ thống
                </p>
              </div>
            </div>
            <span className="text-xs text-emerald-500 font-semibold flex items-center gap-1.5 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
              <ShieldCheck className="w-4 h-4" /> Đã kết nối MX nhận mail tự động
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            {/* Bước 1: Chọn Domain */}
            <div className="md:col-span-4">
              <label className="block text-xs font-semibold mb-1.5">
                Chọn Domain sẵn có của hệ thống:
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
                    @{d.domain} — ({d.label})
                  </option>
                ))}
              </select>
            </div>

            {/* Bước 2: Đặt tên định danh */}
            <div className="md:col-span-4">
              <label className="block text-xs font-semibold mb-1.5">
                Đặt tên định danh (Để trống = Tự sinh ngẫu nhiên):
              </label>
              <div className="flex items-center rounded-xl border overflow-hidden focus-within:ring-2 focus-within:ring-emerald-500/40 border-slate-300 dark:border-slate-700">
                <input
                  type="text"
                  value={customPrefix}
                  onChange={(e) => setCustomPrefix(e.target.value)}
                  placeholder="VD: shop.vip2026"
                  className={`w-full px-3 py-2.5 text-xs sm:text-sm font-mono focus:outline-none ${
                    darkMode
                      ? 'bg-[#090D16] text-slate-100 placeholder-slate-500'
                      : 'bg-white text-slate-900 placeholder-slate-400'
                  }`}
                />
                <span
                  className={`px-3 py-2.5 text-xs font-mono font-semibold border-l shrink-0 ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700 text-emerald-400'
                      : 'bg-slate-100 border-slate-200 text-emerald-700'
                  }`}
                >
                  @{selectedDomain}
                </span>
              </div>
            </div>

            {/* Bước 3: Gắn Web/App dự kiến */}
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

          {/* Cảnh báo trùng lặp nếu có */}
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
                      `Đã chuyển sang sử dụng lại mail: ${duplicateAccountMatch.address}`
                    );
                  }}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-semibold text-xs hover:bg-rose-500 shrink-0"
                >
                  Sử dụng lại ngay
                </button>
              )}
            </div>
          )}

          {/* Nút bấm Tạo Mail */}
          <div className="flex flex-wrap items-center justify-end gap-3 mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-800">
            <button
              type="button"
              onClick={() => generateUniqueAddress(selectedDomain, '')}
              className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs sm:text-sm border transition-all ${
                darkMode
                  ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                  : 'bg-slate-100 border-slate-200 text-slate-800 hover:bg-slate-200'
              }`}
            >
              <RefreshCw className="w-4 h-4 text-emerald-500" />
              <span>Đổi Nhanh Mail Ngẫu Nhiên Khác</span>
            </button>

            <button
              type="button"
              disabled={Boolean(generatorError)}
              onClick={() => generateUniqueAddress(selectedDomain, customPrefix)}
              className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-xs sm:text-sm text-white shadow-sm transition-all ${
                generatorError
                  ? 'bg-slate-400 cursor-not-allowed opacity-60'
                  : 'bg-emerald-600 hover:bg-emerald-500'
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>
                {customPrefix.trim() ? 'Tạo Mail Theo Tên Này' : 'Tạo Mail Ảo Mới Ngay'}
              </span>
            </button>
          </div>
        </section>

        {/* 2. NƠI XEM MAIL HIỆN TẠI & THÔNG TIN KHÔI PHỤC (KÈM HỘP THƯ ĐẾN) */}
        <section
          className={`rounded-2xl border shadow-sm overflow-hidden ${
            darkMode
              ? 'bg-[#111827] border-slate-800'
              : 'bg-white border-slate-200/90'
          }`}
        >
          {/* Phần đầu: Thông tin Mail hiện tại & Thông tin khôi phục */}
          {activeAccount && (
            <div className="p-5 border-b border-slate-200/70 dark:border-slate-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                    2
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-bold text-sm sm:text-base">
                        Mail Hiện Tại & Thông Tin Khôi Phục
                      </h2>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Đang kích hoạt
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Tạo lúc: {activeAccount.createdAt} • Sao chép Token hoặc Link bên dưới để khôi phục bất kỳ lúc nào
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowSimulateModal(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-all"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Giả lập nhận Mail / OTP</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleArchiveAccount(activeAccount)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                      darkMode
                        ? 'border-slate-700 text-slate-400 hover:text-rose-400 hover:border-rose-500/40'
                        : 'border-slate-200 text-slate-600 hover:text-rose-600 hover:border-rose-200'
                    }`}
                    title="Ẩn khỏi danh sách để thử nghiệm khôi phục lại bằng Token/Link"
                  >
                    <Archive className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Ẩn để test khôi phục</span>
                  </button>
                </div>
              </div>

              {/* Khung Địa chỉ Mail hiện tại + Thông tin khôi phục (Token & Link) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Địa chỉ Mail */}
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
                    <div className="font-mono text-lg sm:text-xl font-bold tracking-tight truncate select-all text-emerald-500">
                      {activeAccount.address}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      copyToClipboard(
                        activeAccount.address,
                        'main-email',
                        `Đã sao chép địa chỉ: ${activeAccount.address}`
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
                        <span>Sao chép Mail</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Khung Token & Link Khôi Phục */}
                <div
                  className={`lg:col-span-7 rounded-xl p-3.5 border flex flex-col justify-center ${
                    darkMode
                      ? 'bg-indigo-950/20 border-indigo-500/25'
                      : 'bg-indigo-50/70 border-indigo-200/80'
                  }`}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                    {/* Mã Token riêng */}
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
                          <span>Mã Token khôi phục</span>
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
                            `Đã sao chép Mã Token: ${activeAccount.token}`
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

                    {/* Link khôi phục trực tiếp */}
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
                            'Đã sao chép Link khôi phục của mail này!'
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

              {/* Danh sách Web / App đã sử dụng trên mail hiện tại */}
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
                      Chưa có Web/App nào.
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

                {/* Form gắn nhanh tên Web/App */}
                <form
                  onSubmit={handleAddServiceToActive}
                  className="inline-flex items-center gap-1.5"
                >
                  <input
                    type="text"
                    value={quickAppInput}
                    onChange={(e) => setQuickAppInput(e.target.value)}
                    placeholder="+ Gắn thêm Web/App (VD: Shopee, WebABC)..."
                    className={`px-2.5 py-1 rounded-lg text-xs border focus:outline-none focus:ring-2 focus:ring-emerald-500/40 w-56 ${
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
          )}

          {/* Phần dưới của المục 2: Hộp Thư Đến & Đọc Mail Hiện Tại */}
          <div>
            <div className="px-5 py-3.5 border-b border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-900/40">
              <div className="flex items-center gap-2">
                <Inbox className="w-4 h-4 text-emerald-500" />
                <h3 className="font-bold text-xs sm:text-sm">
                  Hộp Thư Đến Của Mail Hiện Tại ({filteredMessages.length} thư)
                </h3>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={inboxSearch}
                  onChange={(e) => setInboxSearch(e.target.value)}
                  placeholder="Tìm thư theo tiêu đề, OTP, tên Web/App..."
                  className={`w-full pl-8 pr-3 py-1.5 rounded-xl text-xs border focus:outline-none ${
                    darkMode
                      ? 'bg-[#090D16] border-slate-700 text-slate-100 placeholder-slate-500'
                      : 'bg-white border-slate-200 text-slate-800 placeholder-slate-400'
                  }`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 min-h-[420px]">
              {/* Cột danh sách thư (5/12) */}
              <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-slate-200/70 dark:border-slate-800 divide-y divide-slate-200/60 dark:divide-slate-800/80 max-h-[460px] overflow-y-auto">
                {filteredMessages.length === 0 ? (
                  <div className="p-8 text-center">
                    <Mail className="w-8 h-8 text-slate-400 mx-auto mb-2 opacity-60" />
                    <p className="text-xs font-medium text-slate-400 mb-3">
                      Chưa có email nào trong hộp thư này.
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowSimulateModal(true)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-500"
                    >
                      + Giả lập nhận Mail đăng ký Web/App
                    </button>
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

              {/* Cột đọc nội dung thư chi tiết (7/12) */}
              <div className="md:col-span-7 p-5 flex flex-col justify-between">
                {selectedMessage ? (
                  <div>
                    <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200/70 dark:border-slate-800">
                      <div>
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
                        <h4 className="font-bold text-base sm:text-lg leading-snug">
                          {selectedMessage.subject}
                        </h4>
                        <div className="mt-1.5 text-xs text-slate-400 font-mono">
                          Từ:{' '}
                          <strong className="text-slate-600 dark:text-slate-200">
                            {selectedMessage.senderName}
                          </strong>{' '}
                          &lt;{selectedMessage.senderEmail}&gt;
                        </div>
                        <div className="text-xs text-slate-400 font-mono">
                          Đến:{' '}
                          <span className="text-emerald-500">
                            {activeAccount?.address}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteMessage(selectedMessage.id)}
                        className={`p-2 rounded-lg border transition-all ${
                          darkMode
                            ? 'border-slate-700 text-slate-400 hover:text-rose-400 hover:bg-slate-800'
                            : 'border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50'
                        }`}
                        title="Xóa email này"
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
                              `otp-${selectedMessage.id}`,
                              `Đã sao chép mã OTP: ${selectedMessage.otp}`
                            )
                          }
                          className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
                        >
                          {copiedKey === `otp-${selectedMessage.id}` ? (
                            <>
                              <Check className="w-4 h-4" />
                              <span>Đã chép OTP</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" />
                              <span>Sao chép OTP</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    <div
                      className={`mt-4 p-4 rounded-xl border font-sans text-sm leading-relaxed whitespace-pre-line ${
                        darkMode
                          ? 'bg-[#090D16] border-slate-800 text-slate-200'
                          : 'bg-slate-50/70 border-slate-200/70 text-slate-800'
                      }`}
                    >
                      {selectedMessage.body}
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center py-16">
                    <Mail className="w-10 h-10 text-slate-400 mb-2 opacity-50" />
                    <p className="text-sm font-medium text-slate-400">
                      Chọn một thư ở cột bên trái để đọc nội dung chi tiết
                    </p>
                  </div>
                )}

                <div className="mt-6 pt-3 border-t border-slate-200/60 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    <span>Xác thực SPF / DKIM hợp lệ • Tự động gắn nhãn Web/App</span>
                  </div>
                  {activeAccount && (
                    <span className="font-mono">Token: {activeAccount.token}</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. DANH SÁCH MAIL ĐÃ TẠO (THU GỌN MẶC ĐỊNH - BẤM MŨI TÊN CHỈ XUỐNG ĐỂ XEM) */}
        <section
          className={`rounded-2xl border shadow-sm overflow-hidden transition-all ${
            darkMode
              ? 'bg-[#111827] border-slate-800'
              : 'bg-white border-slate-200/90'
          }`}
        >
          {/* Thanh tiêu đề bấm để Mở rộng / Thu gọn */}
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
                <FolderClock className="w-4 h-4" />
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
                    {isVaultOpen ? 'Đang mở danh sách' : 'Đang thu gọn • Bấm để xem'}
                  </span>
                </div>
                <p
                  className={`text-xs truncate ${
                    darkMode ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  Lưu trữ toàn bộ mail đã tạo kèm Icon/Tên Web-App và mã Token riêng để tái sử dụng bất cứ lúc nào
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

          {/* Nội dung Danh sách Mail đã tạo khi mở rộng */}
          {isVaultOpen && (
            <div className="border-t border-slate-200/70 dark:border-slate-800">
              {/* Thanh tìm kiếm & Bộ lọc theo Web/App */}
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

              {/* Lưới hiển thị các Mail đã tạo */}
              <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 max-h-[500px] overflow-y-auto">
                {filteredVaultAccounts.length === 0 ? (
                  <div className="col-span-full p-8 text-center">
                    <p className="text-xs text-slate-400 mb-2">
                      Không tìm thấy địa chỉ mail nào khớp bộ lọc.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setVaultSearch('');
                        setVaultFilterService('ALL');
                      }}
                      className="text-xs font-semibold text-emerald-500 hover:underline"
                    >
                      Xóa bộ lọc tìm kiếm
                    </button>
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
                          showToast(`Đang xem hộp thư: ${acc.address}`);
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
                                  <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-emerald-500 text-white shrink-0">
                                    {unreadCount} mới
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400 font-mono">
                                <span>Token: {acc.token}</span>
                                <span>•</span>
                                <span>{acc.messages.length} thư</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  copyToClipboard(
                                    acc.address,
                                    `vault-mail-${acc.id}`,
                                    `Đã sao chép mail: ${acc.address}`
                                  );
                                }}
                                className={`p-1.5 rounded-lg border text-xs ${
                                  darkMode
                                    ? 'border-slate-700 hover:bg-slate-800 text-slate-300'
                                    : 'border-slate-200 hover:bg-slate-100 text-slate-600'
                                }`}
                                title="Sao chép địa chỉ mail"
                              >
                                {copiedKey === `vault-mail-${acc.id}` ? (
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
                                    `vault-link-${acc.id}`,
                                    `Đã chép Link khôi phục của ${acc.address}`
                                  );
                                }}
                                className={`p-1.5 rounded-lg border text-xs ${
                                  darkMode
                                    ? 'border-slate-700 hover:bg-slate-800 text-indigo-400'
                                    : 'border-slate-200 hover:bg-slate-100 text-indigo-600'
                                }`}
                                title="Sao chép Link khôi phục của mail này"
                              >
                                {copiedKey === `vault-link-${acc.id}` ? (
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
                                Chưa gắn Web/App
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

      {}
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
                    Mỗi mail đã tạo đều có mã Token và Link riêng để khôi phục bất kỳ lúc nào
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
                  Nhập Mã Token riêng (VD: VM-7K9P-4X2M-9Q8L) hoặc dán Link khôi phục:
                </label>
                <input
                  type="text"
                  value={recoverInput}
                  onChange={(e) => setRecoverInput(e.target.value)}
                  placeholder="Dán mã Token (VM-...) hoặc https://vmail.id.vn/recover?..."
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

              {/* Quick List of Archived / All Tokens for Easy Testing */}
              <div
                className={`p-3.5 rounded-xl border ${
                  darkMode
                    ? 'bg-[#090D16] border-slate-800'
                    : 'bg-slate-50 border-slate-200/80'
                }`}
              >
                <div className="text-[11px] font-semibold uppercase text-slate-400 mb-2">
                  Danh sách Token & Mail trong hệ thống (Bấm để điền nhanh):
                </div>
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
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
                        className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                          acc.isArchived
                            ? 'bg-amber-500/20 text-amber-500'
                            : 'bg-emerald-500/15 text-emerald-500'
                        }`}
                      >
                        {acc.isArchived ? 'Đang ẩn (Cần khôi phục)' : 'Đang hoạt động'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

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
                  className="px-5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm"
                >
                  Khôi Phục Hộp Thư Ngay
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {}
      {showSimulateModal && (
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
                    Giả Lập Nhận Email Đăng Ký Từ Web / App
                  </h3>
                  <p className="text-xs text-slate-400">
                    Kiểm tra tính năng đọc mail & tự động hiển thị Icon hoặc Tên chữ của Web/App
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
                  Chọn Web/App gửi thư (Thử cả App có Icon và Web tự nhập chưa có Icon):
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
                  <optgroup label="Ứng dụng phổ biến (Sẽ hiển thị Icon thương hiệu)">
                    <option value="ChatGPT">ChatGPT / OpenAI (Có Icon)</option>
                    <option value="Facebook">Facebook (Có Icon)</option>
                    <option value="Google">Google (Có Icon)</option>
                    <option value="GitHub">GitHub (Có Icon)</option>
                    <option value="Shopee">Shopee (Có Icon)</option>
                    <option value="Netflix">Netflix (Có Icon)</option>
                    <option value="Discord">Discord (Có Icon)</option>
                    <option value="Canva">Canva (Có Icon)</option>
                    <option value="Spotify">Spotify (Có Icon)</option>
                    <option value="TikTok">TikTok (Có Icon)</option>
                    <option value="Telegram">Telegram (Có Icon)</option>
                  </optgroup>
                  <optgroup label="Web / App khác (Chưa có Icon -> Sẽ hiển thị chữ tên Web/App)">
                    <option value="CUSTOM">
                      + Tự nhập tên Web / App bất kỳ (Hiển thị chữ)...
                    </option>
                    <option value="Zalo Cloud">Zalo Cloud (Hiển thị chữ)</option>
                    <option value="Haravan Web">Haravan Web (Hiển thị chữ)</option>
                  </optgroup>
                </select>
              </div>

              {simServiceName === 'CUSTOM' && (
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    Nhập tên Website hoặc App của bạn (Sẽ hiển thị bằng chữ nếu không có icon):
                  </label>
                  <input
                    type="text"
                    value={simCustomService}
                    onChange={(e) => setSimCustomService(e.target.value)}
                    placeholder="VD: Sapo POS, VNG Cloud, Học Viện AI..."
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
                    placeholder="Để trống để tạo tiêu đề tự động..."
                    className={`w-full px-3 py-2 rounded-xl text-xs border focus:outline-none ${
                      darkMode
                        ? 'bg-[#090D16] border-slate-700 text-slate-100'
                        : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    Mã OTP đính kèm:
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
                  Gửi Thư Vào {activeAccount?.address}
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