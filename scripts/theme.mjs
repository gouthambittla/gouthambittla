// Shared look for every SVG on the profile. Change a colour here, rerun the scripts.
export const THEMES = {
  dark:  { bg: '#16130f', line: '#3a3229', ink: '#f6f0e6', soft: '#b5aa9a', off: '#2b251e', amber: '#ffb224', hot: '#ff6b3d', onAmber: '#1c1508' },
  light: { bg: '#fdf8ef', line: '#e3d8c5', ink: '#221c13', soft: '#665b4b', off: '#ece2d0', amber: '#f0a010', hot: '#dd4b1f', onAmber: '#1c1508' },
};
export const SANS = `-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif`;
export const MONO = `ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,monospace`;
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const svg = (w, h, title, css, body) =>
`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>
text{font-family:${SANS}}
.m{font-family:${MONO}}
${css}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
${body}
</svg>
`;
