import type { Project } from './projects';
// The one or two phrases a visitor should catch on each project page. Every phrase must appear word for word in the project's summary or outcome.
const marks: Record<string, string[]> = {
  'system-documentation': ['living documentation', '3 to 5 developer hours', 'under 45 minutes'],
  'customs-document-reader': ['widely different formats', '93% overall accuracy'],
  'document-ocr-platform': ['prompt tuning and accuracy testing', 'extract, tune and evaluate'],
  'sop-agent': ['scanned pages and images', 'grounded in current procedures'],
  'branch-automation': ['in the background', 'about 30 seconds'],
  finly: ['chat messages, receipt photos and voice notes', 'masked before it reaches the language model'],
  'ai-content-creation': ['short-form TikTok content', 'complete production workflow'],
  cognava: ['finds relevant document context', 'reduce unsupported responses'],
  scrapr: ['chooses sources', 'relevance and sufficiency decisions'],
  nutri: ['personalized calorie targets', 'personalized targets and intake reports'],
  'decentralized-healthcare': ['five healthcare stakeholder interfaces', 'consent-based record-access'],
  atmakitchen: ['three operational roles', 'role-aware Android application'],
  alumnitreasures: ['geolocation and real-time chat', 'discovery and communication in one experience'],
  doctor2doctor: ['React Native frontend', 'QA-driven fixes'],
  gofit: ['web application and an Android companion', 'web and mobile applications'],
  jogjakost: ['camera access, and QR scanning', 'native device features'],
  atmalibrary: ['library and account workflows', 'Administrative and reader-facing'],
  'clean-fresh-laundry': ['Java desktop application', 'core laundry operations'],
};
// Work done at MOSTRANS lists capabilities the page already describes, never the tools behind them.
const capabilities: Record<string, string[]> = {
  'customs-document-reader': ['OCR', 'AI models', 'Benchmarking', 'Dashboard'],
  'document-ocr-platform': ['OCR', 'Prompt tuning', 'Document chat', 'Accuracy tests'],
  'sop-agent': ['AI agent', 'Scan reading', 'Daily sync', 'Evaluation'],
  'branch-automation': ['Bot', 'Background jobs'],
};
export const badges = (p: Project) => (p.stack.length ? p.stack : capabilities[p.slug] ?? []);

/** Splits text into plain and highlighted runs. */
export function highlight(p: Project, text: string) {
  const all = marks[p.slug] ?? [], lost = all.filter(m => !(p.summary + ' ' + p.outcome).includes(m));
  if (!all.length || lost.length) throw new Error(`marks.ts: ${p.slug} has no match for ${lost.join(', ') || 'any phrase'}`);
  let rest = text; const runs: { t: string; on: boolean }[] = [];
  while (rest) { const [at, m] = all.map(m => [rest.indexOf(m), m] as const).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0])[0] ?? [-1, ''];
    if (at < 0) { runs.push({ t: rest, on: false }); break; }
    if (at) runs.push({ t: rest.slice(0, at), on: false }); runs.push({ t: m, on: true }); rest = rest.slice(at + m.length); }
  return runs;
}
