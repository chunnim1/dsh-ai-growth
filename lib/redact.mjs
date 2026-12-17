const RULES = [
  [/-----BEGIN [^-]*PRIVATE KEY-----[\s\S]*?-----END [^-]*PRIVATE KEY-----/g, '[已保护：私钥]'],
  [/\b(?:sk-|hsk_|pk-|rk-)[A-Za-z0-9_\-.]{10,}/g, '[已保护：密钥]'],
  [/\b(?:ghp_|gho_|github_pat_)[A-Za-z0-9_]{10,}/g, '[已保护：密钥]'],
  [/\b(?:AKIA|ASIA)[A-Z0-9]{12,}/g, '[已保护：密钥]'],
  [/\beyJ[A-Za-z0-9_\-]{8,}\.[A-Za-z0-9_\-]{8,}\.[A-Za-z0-9_\-]{6,}/g, '[已保护：令牌]'],
  [/AQ\.[A-Za-z0-9_\-]{12,}/g, '[已保护：令牌]'],
  [/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}\b/gi, '[已保护：邮箱]'],
  [/(?<!\d)1[3-9]\d{9}(?!\d)/g, '[已保护：手机号]'],
  [/(?:api[_ -]?key|secret|password|passwd|token|access[_ -]?token|refresh[_ -]?token|密码|密钥|口令|验证码)\s*(?:是|为|[:=：])\s*[^\s，。；,;]{4,}/gi, '[已保护：凭据信息]'],
  [/(?:Authorization\s*:\s*Bearer\s+)[A-Za-z0-9._~+\/-]+=*/gi, 'Authorization: Bearer [已保护]'],
];
export function redact(input) {
  let s = String(input ?? '');
  for (const [re, replacement] of RULES) s = s.replace(re, replacement);
  return s;
}
export function stripControl(input, keepNewlines = true) {
  const s = String(input ?? '').replace(/\u0000/g, '').replace(/\r\n?/g, '\n');
  return keepNewlines ? s.replace(/[\u0001-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '') : s.replace(/[\u0001-\u001f\u007f]/g, ' ');
}
export function clipChars(input, n) {
  const s = String(input ?? '');
  return s.length <= n ? s : s.slice(0, Math.max(0, n - 1)) + '…';
}
