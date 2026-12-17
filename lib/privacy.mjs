// Pre-flight only: a high-precision topic screen, not a promise that text is anonymous.
// The existing redact() still masks obvious credentials/identifiers before persistence.
const GROUPS = [
  {
    id: 'credentials', label: '账号、密码或密钥',
    re: /(?:私钥|密码|口令|验证码|access[ _-]?token|refresh[ _-]?token|api[ _-]?key|sk-[A-Za-z0-9_-]{8,}|gh[pousr]_[A-Za-z0-9_]{10,}|-----BEGIN [^-]*PRIVATE KEY|Authorization\s*:\s*Bearer\s+(?!\[已保护))/i,
  },
  {
    id: 'identifiers', label: '证件、联系方式或住址',
    re: /(?:身份证号?|银行卡号?|社保卡号?|护照号?|家庭住址|现住址|门牌号|微信号|QQ号|(?<!\d)1[3-9]\d{9}(?!\d)|(?<![A-Za-z])[\w.%+-]+@[\w.-]+\.[A-Za-z]{2,}(?![A-Za-z]))/,
  },
  {
    id: 'health', label: '健康或医疗细节',
    re: /(?:病历|门诊记录|住院记录|诊断证明|处方药|服药剂量|化验单|检查报告|病情诊断|精神科|传染病|HIV|抑郁症)/i,
  },
  {
    id: 'official', label: '正式公文或内部材料',
    re: /(?:正式公文|红头文件|红头稿|请示|批复|讲话稿|发言稿|汇报材料|工作总结|工作计划|对照检查|民主生活会|组织生活会|政审材料|发展对象材料|入党申请|党内通报|秘密文件|内部通知|未公开文件|报送稿|修订稿)/,
  },
  {
    id: 'people', label: '真实名单或村民个人信息',
    re: /(?:低保名单|脱贫户名单|监测户名单|花名册|党员名单|干部名单|村民名单|学生名单|家长名单|人员名单|联系方式表|身份证复印件|户口簿|户口本)/,
  },
];
export function sensitivityScan(input = {}) {
  const items = Array.isArray(input) ? input : [input];
  const text = items.map(v => typeof v === 'string' ? v : JSON.stringify(v ?? '')).join('\n').slice(0, 24000);
  const hits = GROUPS.filter(g => g.re.test(text));
  return { sensitive: hits.length > 0, reasons: hits.map(g => g.id), labels: hits.map(g => g.label) };
}
