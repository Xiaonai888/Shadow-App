import {readFileSync,statSync} from 'node:fs';
const files=['src/AGENTS.md','.github/copilot-instructions.md','docs/AI_WORK_ORDER.md','docs/ui-reference/AI_UI_GATE.md','docs/ui-reference/AGENTS.md','docs/ui-reference/VISUAL_AUDIT.md','src/ui/reference/mineGuestTokens.ts','src/ui/reference/mineGuest.reference.json','src/ui/reference/MineReferenceComponents.tsx','docs/ui-reference/mine-390.png','docs/ui-reference/mine-430.png','scripts/ui-reference/measure.mjs','scripts/ui-reference/capture-viewport.mjs','scripts/ui-reference/visual-compare.py','scripts/ui-reference/geometry-drift.mjs','.github/workflows/shadow-ui-visual-audit.yml'];
for(const p of files) if(!statSync(p).isFile()||!statSync(p).size) throw Error(`Missing evidence: ${p}`);
const r=JSON.parse(readFileSync('src/ui/reference/mineGuest.reference.json','utf8'));
if(!/^[a-f0-9]{40}$/.test(r.webCommit)||!r.viewports?.['390']||!r.viewports?.['430']) throw Error('Invalid reference metadata');
const tokens=readFileSync('src/ui/reference/mineGuestTokens.ts','utf8');
if(!tokens.includes(r.webCommit)) throw Error('Token/reference revision mismatch');
console.log('PASS: UI evidence infrastructure present. Native parity NOT VERIFIED by this check.');
