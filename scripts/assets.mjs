// Draws the banner and project cards: node scripts/assets.mjs
import { writeFileSync } from 'node:fs';
import { THEMES, svg } from './theme.mjs';

const out = (name, s) => writeFileSync(new URL(`../assets/${name}.svg`, import.meta.url), s);

function banner(t) {
  const levels = [3, 5, 8, 6, 9, 7, 4, 6, 8, 5, 3, 4];
  const base = 190, step = 14;
  let bars = '';
  levels.forEach((n, i) => {
    const x = 612 + i * 17;
    for (let s = 0; s < 10; s++) {
      const y = base - s * step;
      bars += `<rect x="${x}" y="${y}" width="12" height="9" rx="2" fill="${t.off}"/>`;
      if (s < n) {
        const top = s >= n - 2;
        bars += `<rect x="${x}" y="${y}" width="12" height="9" rx="2" fill="${s > 7 ? t.hot : t.amber}"${top ? ` class="b" style="animation-delay:${-(i * 0.37 % 1.6).toFixed(2)}s;animation-duration:${(1.3 + (i % 4) * 0.25).toFixed(2)}s"` : ''}/>`;
      }
    }
  });
  return svg(846, 250, 'Goutham Bittla. Full Stack Software Engineer. Web, mobile and AI-powered products.',
    `.b{animation:b 1.6s steps(1) infinite}@keyframes b{0%,55%{opacity:1}56%,100%{opacity:.12}}
.in{animation:in .7s cubic-bezier(.2,.7,.2,1) both}.d{animation-delay:.15s}@keyframes in{from{opacity:0;transform:translateY(10px)}}`,
    `<rect x=".5" y=".5" width="845" height="249" rx="14" fill="${t.bg}" stroke="${t.line}"/>
<g class="in"><text x="40" y="112" font-size="66" font-weight="800" letter-spacing="-2.2" fill="${t.ink}">Goutham Bittla</text></g>
<g class="in d"><text x="43" y="160" font-size="26" font-weight="600" fill="${t.ink}">Full Stack Software Engineer</text>
<text x="43" y="194" font-size="26" fill="${t.soft}">Web, mobile and AI-powered products</text></g>
${bars}`);
}

const card = (t, { title, tag, lines, stack, art, css = '' }) => svg(410, 250, `${title}. ${lines.join(' ')}`, css,
`<rect x=".5" y=".5" width="409" height="249" rx="12" fill="${t.bg}" stroke="${t.line}"/>
${art(t)}
<text x="22" y="144" font-size="20" font-weight="700" letter-spacing="-.3" fill="${t.ink}">${title}</text>
${tag ? `<text x="388" y="143" text-anchor="end" font-size="12.5" font-weight="600" fill="${t.soft}">${tag}</text>` : ''}
${lines.map((l, i) => `<text x="22" y="${169 + i * 20}" font-size="14" fill="${t.soft}">${l}</text>`).join('\n')}
<text class="m" x="22" y="230" font-size="12" fill="${t.ink}">${stack}</text>`);

const cards = {
  // A bank SMS with the entities the model pulls out of it.
  'expense-tracker': {
    title: 'Automated Expense Tracker', tag: 'Android build',
    lines: ['Turns bank and UPI texts into expenses. When the', 'model is unsure, it asks you before saving.'],
    stack: 'React Native · Node.js · FastAPI · DistilBERT',
    css: `.h{animation:h 7s ease-in-out -2s infinite}.h2{animation-delay:-1.65s}.h3{animation-delay:-1.3s}@keyframes h{0%,4%{opacity:0}12%,92%{opacity:1}100%{opacity:0}}`,
    art: (t) => {
      const tok = (x, w, text, label, c) =>
        `<text class="m" x="${x + w / 2}" y="55" text-anchor="middle" font-size="14" fill="${t.ink}">${text}</text>
<g class="h ${c}"><rect x="${x}" y="37" width="${w}" height="26" rx="5" fill="${t.amber}"/><text class="m" x="${x + w / 2}" y="55" text-anchor="middle" font-size="14" font-weight="700" fill="${t.onAmber}">${text}</text>
<text x="${x + w / 2}" y="84" text-anchor="middle" font-size="12" font-weight="600" fill="${t.soft}">${label}</text></g>`;
      return `<path d="M34 22H376a12 12 0 0 1 12 12V86a12 12 0 0 1-12 12H22V34a12 12 0 0 1 12-12Z" fill="${t.off}"/>
${tok(36, 72, 'Rs 250', 'amount', '')}<text class="m" x="142" y="55" text-anchor="middle" font-size="14" fill="${t.soft}">paid to</text>
${tok(176, 72, 'SWIGGY', 'merchant', 'h2')}<text class="m" x="272" y="55" text-anchor="middle" font-size="14" fill="${t.soft}">via</text>
${tok(296, 48, 'UPI', 'method', 'h3')}`;
    },
  },
  // Seven states; the three diamonds are the human gates.
  'sdlc-kit': {
    title: 'sdlc-kit', tag: 'Claude Code plugin',
    lines: ['Agents do the work, people approve it at three', 'gates. A state engine decides what happens next.'],
    stack: 'Node.js · Claude Code · Spec-driven delivery',
    css: `.r{animation:r 9s linear infinite}@keyframes r{0%{transform:translateX(0)}10%,20%{transform:translateX(57px)}45%,55%{transform:translateX(228px)}62%,72%{transform:translateX(285px)}80%,96%{transform:translateX(342px);opacity:1}100%{transform:translateX(342px);opacity:0}}`,
    art: (t) => {
      const xs = [0, 1, 2, 3, 4, 5, 6].map((i) => 34 + i * 57);
      const gate = { 1: 'plan', 4: 'accept', 5: 'merge' };
      return `<path d="M34 56H376" stroke="${t.line}" stroke-width="3"/>
${xs.map((x, i) => gate[i]
  ? `<rect x="${x - 12}" y="44" width="24" height="24" rx="4" transform="rotate(45 ${x} 56)" fill="${t.bg}" stroke="${t.amber}" stroke-width="2.5"/><text x="${x}" y="95" text-anchor="middle" font-size="12.5" font-weight="600" fill="${t.soft}">${gate[i]}</text>`
  : `<circle cx="${x}" cy="56" r="8" fill="${t.off}" stroke="${t.line}" stroke-width="2"/>`).join('\n')}
<circle class="r" cx="34" cy="56" r="6" fill="${t.hot}"/>`;
    },
  },
  // A day's calendar with a reminder arriving before the next meeting.
  'meeting-assistant': {
    title: 'Meeting Assistant', tag: 'In progress',
    lines: ['Windows app with calendar sync, reminders and', 'one-click Teams joins. Data stays encrypted locally.'],
    stack: 'Rust · Tauri · React · Claude API',
    css: `.n{animation:n 7s cubic-bezier(.2,.8,.2,1) -1.5s infinite}@keyframes n{0%,8%{opacity:0;transform:translateY(14px)}16%,90%{opacity:1;transform:none}100%{opacity:0}}`,
    art: (t) => `${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${22 + i * 73.2} 24V98" stroke="${t.line}"/>`).join('')}
<rect x="30" y="32" width="84" height="20" rx="5" fill="${t.off}"/><rect x="132" y="58" width="60" height="20" rx="5" fill="${t.off}"/>
<rect x="30" y="76" width="66" height="20" rx="5" fill="${t.off}"/>
<path d="M174 20V100" stroke="${t.hot}" stroke-width="2"/><circle cx="174" cy="20" r="4" fill="${t.hot}"/>
<g class="n"><rect x="204" y="32" width="184" height="58" rx="9" fill="${t.amber}"/>
<text x="218" y="56" font-size="14" font-weight="700" fill="${t.onAmber}">Design review</text>
<text x="218" y="76" font-size="12.5" fill="${t.onAmber}">in 10 minutes</text>
<rect x="334" y="49" width="42" height="24" rx="6" fill="${t.onAmber}"/><text x="355" y="65.5" text-anchor="middle" font-size="12.5" font-weight="700" fill="#ffb224">Join</text></g>`,
  },
  // Stage lights over a microphone.
  stagely: {
    title: 'Stagely', tag: 'In progress',
    lines: ['Where venues find and book live artists, with', 'bookings, payments and reviews in one app.'],
    stack: 'React Native · TypeScript · Node.js · Razorpay',
    css: `.l{transform-origin:120px 14px;animation:s 5s ease-in-out infinite alternate}.q{transform-origin:290px 14px;animation:s 5s ease-in-out infinite alternate-reverse}@keyframes s{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}`,
    art: (t) => `<clipPath id="c"><rect x="1" y="1" width="408" height="103" rx="11"/></clipPath><g clip-path="url(#c)">
<path class="l" d="M114 14H126L236 130H150Z" fill="${t.amber}" opacity=".38"/><path class="q" d="M284 14H296L260 130H174Z" fill="${t.hot}" opacity=".32"/></g>
<rect x="108" y="8" width="24" height="12" rx="3" fill="${t.soft}"/><rect x="278" y="8" width="24" height="12" rx="3" fill="${t.soft}"/>
<path d="M22 104H388" stroke="${t.line}" stroke-width="2"/>
<path d="M205 60V102M190 103H220" stroke="${t.ink}" stroke-width="3" stroke-linecap="round"/><rect x="197" y="32" width="16" height="28" rx="8" fill="${t.ink}"/><path d="M191 48v2a14 14 0 0 0 28 0v-2" fill="none" stroke="${t.ink}" stroke-width="2.5" stroke-linecap="round"/>`,
  },
  // Two tickets that share no words but mean the same thing.
  'ticket-search': {
    title: 'Similar Ticket Search',
    lines: ['Finds past support tickets by meaning, not', 'keywords, then drafts an answer from them.'],
    stack: 'Node.js · Ollama · Embeddings · RAG',
    css: `.k{stroke-dasharray:5 5;animation:k 1.2s linear infinite}@keyframes k{to{stroke-dashoffset:-10}}`,
    art: (t) => `<rect x="22" y="24" width="222" height="30" rx="8" fill="${t.off}"/><text x="35" y="44" font-size="13" fill="${t.ink}">My Wi-Fi keeps disconnecting</text>
<rect x="22" y="68" width="222" height="30" rx="8" fill="${t.off}"/><text x="35" y="88" font-size="13" fill="${t.ink}">Wireless signal lost repeatedly</text>
<path class="k" d="M244 39H262Q272 39 272 49V73Q272 83 262 83H244M272 61H288" fill="none" stroke="${t.amber}" stroke-width="2.5"/>
<rect x="288" y="46" width="100" height="30" rx="8" fill="${t.amber}"/><text x="338" y="65.5" text-anchor="middle" font-size="12.5" font-weight="700" fill="${t.onAmber}">same issue</text>`,
  },
  // Speech in, speech out, in English or Telugu.
  'speech-craft': {
    title: 'Speech-craft', tag: 'English + Telugu',
    lines: ['A voice assistant you can talk to in Telugu or', 'English. It can also look at images you share.'],
    stack: 'Python · Streamlit · Llama 3 · Gemini',
    css: `.v{transform-box:fill-box;transform-origin:center;animation:v 1.1s ease-in-out infinite alternate}@keyframes v{from{transform:scaleY(.35)}to{transform:scaleY(1)}}`,
    art: (t) => `<rect x="22" y="43" width="76" height="36" rx="10" fill="${t.off}"/><text x="60" y="66.5" text-anchor="middle" font-size="15" font-weight="600" fill="${t.ink}">Hello</text>
${[14, 26, 40, 22, 52, 34, 60, 44, 56, 28, 46, 24, 36, 16].map((h, i) => `<rect class="v" style="animation-delay:${-(i * 0.43 % 2.2).toFixed(2)}s" x="${113 + i * 10.6}" y="${61 - h / 2}" width="5.5" height="${h}" rx="2.75" fill="${i > 5 && i < 9 ? t.hot : t.amber}"/>`).join('')}
<rect x="272" y="43" width="116" height="36" rx="10" fill="${t.off}"/><text x="330" y="66.5" text-anchor="middle" font-size="15" font-weight="600" fill="${t.ink}">నమస్కారం</text>`,
  },
};

for (const [mode, t] of Object.entries(THEMES)) {
  out(`banner-${mode}`, banner(t));
  for (const [name, c] of Object.entries(cards)) out(`card-${name}-${mode}`, card(t, c));
}
