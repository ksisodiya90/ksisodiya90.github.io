export function formatTenure(startYm: string): string {
  const [sy, sm] = startYm.split('-').map((n) => parseInt(n, 10));
  if (!sy || !sm) return 'ongoing';
  const now = new Date();
  const total = Math.max(0, (now.getFullYear() - sy) * 12 + (now.getMonth() + 1 - sm));
  const years = Math.floor(total / 12);
  const months = total % 12;
  if (years > 0 && months > 0) return `${years} yr ${months} mo`;
  if (years > 0) return `${years} yr`;
  return `${Math.max(1, months)} mo`;
}

export function formatCareerYears(startYm: string): string {
  const [sy, sm] = startYm.split('-').map((n) => parseInt(n, 10));
  if (!sy || !sm) return '5+ years';
  const now = new Date();
  const totalMonths = Math.max(0, (now.getFullYear() - sy) * 12 + (now.getMonth() + 1 - sm));
  const years = Math.floor(totalMonths / 12);
  return `${Math.max(1, years)}+ years`;
}

export function formatIstTime(): string {
  try {
    const formatted = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date());
    return `${formatted} IST`;
  } catch {
    return 'UTC+5:30 IST';
  }
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function safeStorageGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeStorageSet(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}
