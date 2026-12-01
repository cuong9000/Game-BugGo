#!/usr/bin/env node
// Kiểm tra một trang theo reference/constraints.md (rule ID khớp nhau).
// Cài một lần: bash scripts/setup.sh (cài vào scripts/node_modules), hoặc cài vào dự án đích.
// Dùng:  node check-ui.mjs <url|file.html> [--type=website|dashboard|landing|app]
//        [--primary=".btn-primary,[data-variant=primary]"] [--json]
// Exit 1 nếu có lỗi mức FAIL. WARN = cần người/LLM xem lại.
import { pathToFileURL, fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';

const args = process.argv.slice(2);
const opt = Object.fromEntries(args.filter(a => a.startsWith('--')).map(a => {
  const [k, v] = a.slice(2).split('='); return [k, v ?? true];
}));
const target = args.find(a => !a.startsWith('--'));
if (!target) { console.error('Usage: node check-ui.mjs <url|file.html> [--type=landing] [--json]'); process.exit(2); }
const url = existsSync(target) ? pathToFileURL(resolve(target)).href : target;
const type = opt.type || 'website';
const PRIMARY = opt.primary || '.btn-primary,[data-variant="primary"],[data-primary]';

// Resolve dependency từ dự án (cwd) trước, fallback sang node_modules của skill (scripts/).
const reqs = [createRequire(resolve(process.cwd(), 'package.json')), createRequire(import.meta.url)];
const load = async name => {
  for (const r of reqs) { try { return await import(pathToFileURL(r.resolve(name)).href); } catch {} }
  throw new Error('missing ' + name);
};
let chromium, AxeBuilder;
try {
  const pw = await load('playwright');
  chromium = pw.chromium ?? pw.default?.chromium;
  const axeMod = await load('@axe-core/playwright');
  AxeBuilder = axeMod.default?.default ?? axeMod.default ?? axeMod.AxeBuilder;
} catch {
  console.error('Thiếu dependency. Chạy một lần: bash ' + fileURLToPath(new URL('./setup.sh', import.meta.url)));
  process.exit(2);
}

// Ngưỡng cỡ chữ theo loại (px) — reference/constraints.md
const SIZES = {
  landing:   { h1: [48, 72], body: [16, 20] },
  dashboard: { h1: [24, 32], body: [14, 14] },
  app:       { h1: [24, 32], body: [14, 16] },
  website:   { h1: null,     body: [16, 20] },
}[type];

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 768, height: 1024, pad: [32, 48] },
  { name: 'mobile', width: 375, height: 812, pad: [16, 24] },
];

const results = [];
const add = (id, level, vp, msg, samples = []) => results.push({ id, level, vp, msg, samples: samples.slice(0, 5) });

const browser = await chromium.launch();
try {
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } }); // axe cần context riêng
    const page = await ctx.newPage();
    await page.goto(url, { waitUntil: 'networkidle' });

    // LAY-4: không tràn ngang
    const ov = await page.evaluate(() => {
      const de = document.documentElement;
      const off = [...document.querySelectorAll('body *')].filter(e => {
        const r = e.getBoundingClientRect(); return r.width && r.right > de.clientWidth + 1;
      }).map(sel);
      function sel(e) { return e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.classList[0] ? '.' + e.classList[0] : ''); }
      return { overflow: de.scrollWidth > de.clientWidth, off };
    });
    if (ov.overflow) add('LAY-4', 'FAIL', vp.name, 'Trang tràn ngang', ov.off);

    const m = await page.evaluate(({ PRIMARY }) => {
      const sel = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.classList[0] ? '.' + e.classList[0] : '');
      const visible = e => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
      const textEls = [...document.querySelectorAll('body *')].filter(e => visible(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()));
      const families = new Set(), weights = new Set();
      let minLeft = Infinity, minLeftEl = null;
      for (const e of textEls) {
        const s = getComputedStyle(e);
        families.add(s.fontFamily.split(',')[0].replace(/["']/g, '').trim().toLowerCase());
        weights.add(s.fontWeight);
        const l = e.getBoundingClientRect().left;
        if (l >= 0 && l < minLeft) { minLeft = l; minLeftEl = sel(e); }
      }
      const lh = e => { const s = getComputedStyle(e); return s.lineHeight === 'normal' ? null : parseFloat(s.lineHeight) / parseFloat(s.fontSize); };
      const paras = [...document.querySelectorAll('p')].filter(p => visible(p) && p.textContent.trim().length > 80);
      const measure = p => {
        const sp = document.createElement('span'); sp.style.cssText = 'position:absolute;white-space:nowrap;visibility:hidden';
        const t = p.textContent.trim().slice(0, 200); sp.textContent = t; p.appendChild(sp);
        const avg = sp.getBoundingClientRect().width / t.length; sp.remove();
        const cs = getComputedStyle(p);
        const w = p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        return Math.round(w / avg);
      };
      const h1s = [...document.querySelectorAll('h1')].filter(visible);
      const bodySizes = paras.map(p => parseFloat(getComputedStyle(p).fontSize));
      // Mỗi section chỉ một primary
      const sections = [...document.querySelectorAll('header, footer, section, main > *, [role=region], dialog')];
      const multiPrimary = sections.filter(s => [...s.querySelectorAll(PRIMARY)].filter(visible).length > 1 && !s.querySelector('section')).map(sel);
      // Vùng chạm
      const small = [...document.querySelectorAll('a, button, input:not([type=hidden]), select, [role=button], [tabindex]:not([tabindex="-1"])')]
        .filter(e => visible(e) && !e.closest('p, li > p, td'))
        .filter(e => { const r = e.getBoundingClientRect(); return r.width < 44 || r.height < 44; }).map(sel);
      const ctaText = [...document.querySelectorAll('button, [role=button], a[class*=btn], a[class*=button], input[type=submit]')]
        .filter(visible).map(e => (e.value || e.textContent).trim()).filter(Boolean);
      const badges = [...document.querySelectorAll('[class*=badge], [class*=status], [class*=dot], [class*=indicator]')]
        .filter(e => visible(e) && !e.textContent.trim() && !e.getAttribute('aria-label') && !e.getAttribute('title')).map(sel);
      const numRe = /^[\s$€£¥₫+\-−]*\d[\d.,\s]*(%|[kKMB]|đ|₫|VND|USD)?$/;
      const badNum = [...document.querySelectorAll('td, th[scope=row]')]
        .filter(td => numRe.test(td.textContent.trim()) && !/right|end/.test(getComputedStyle(td).textAlign)).map(td => td.textContent.trim());
      const durs = new Set();
      for (const e of document.querySelectorAll('body *')) {
        const s = getComputedStyle(e);
        for (const d of (s.transitionDuration + ',' + s.animationDuration).split(',')) {
          const ms = d.trim().endsWith('ms') ? parseFloat(d) : parseFloat(d) * 1000;
          if (ms > 0) durs.add(ms);
        }
      }
      let reducedMotion = false;
      for (const sh of document.styleSheets) { try { for (const r of sh.cssRules) if (r.media && /prefers-reduced-motion/.test(r.media.mediaText)) reducedMotion = true; } catch {} }
      const navItems = Math.max(0, ...[...document.querySelectorAll('header nav, nav[aria-label]')].map(n => {
        const ul = n.querySelector('ul'); return ul ? [...ul.children].filter(visible).length : 0;
      }));
      const maxWidths = [...document.querySelectorAll('body *')].map(e => getComputedStyle(e).maxWidth).filter(v => v.endsWith('px')).map(parseFloat);
      const imgs = [...document.images].filter(visible).map(i => ({
        src: i.currentSrc || i.src, lazy: i.loading === 'lazy', srcset: !!i.srcset || !!i.closest('picture'),
        belowFold: i.getBoundingClientRect().top > innerHeight, w: i.getBoundingClientRect().width,
      }));
      return {
        families: [...families], weights: [...weights], minLeft, minLeftEl,
        bodyLH: paras.map(p => [sel(p), lh(p)]).filter(([, v]) => v !== null),
        h1LH: h1s.map(h => [sel(h), lh(h)]).filter(([, v]) => v !== null),
        cpl: paras.map(p => [sel(p), measure(p)]),
        h1Count: document.querySelectorAll('h1').length,
        h1Size: h1s.map(h => parseFloat(getComputedStyle(h).fontSize)),
        bodySizes, multiPrimary, small, ctaText, badges, badNum,
        durs: [...durs], reducedMotion, navItems, maxWidths, imgs,
        bodyText: document.body.innerText,
        title: document.title, desc: document.querySelector('meta[name=description]')?.content,
        og: !!document.querySelector('meta[property^="og:"]'),
      };
    }, { PRIMARY });

    if (vp.pad && m.minLeft !== Infinity && (m.minLeft < vp.pad[0] - 0.5 || m.minLeft > vp.pad[1] + 0.5))
      add('LAY-2', 'WARN', vp.name, `Lề trái ${Math.round(m.minLeft)}px, chuẩn ${vp.pad.join('–')}px`, [m.minLeftEl]);
    if (m.multiPrimary.length) add('CTA-1', 'FAIL', vp.name, '>1 nút primary trong cùng section', m.multiPrimary);
    if (m.small.length) add('A11Y-4', 'WARN', vp.name, `${m.small.length} vùng chạm <44×44px`, m.small);

    if (vp.name === 'desktop') {
      // A11Y-1/2/3, SEM-1: axe, chạy cả light và dark
      for (const scheme of ['light', 'dark']) {
        await page.emulateMedia({ colorScheme: scheme });
        const axe = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
        for (const v of axe.violations) {
          if (scheme === 'dark' && v.id !== 'color-contrast') continue;
          const id = v.id === 'color-contrast' ? 'A11Y-1'
            : /heading|page-has-heading-one/.test(v.id) ? 'SEM-1'
            : /focus|tabindex|keyboard|scrollable/.test(v.id) ? 'A11Y-3'
            : v.id === 'target-size' ? 'A11Y-4' : 'A11Y-2';
          add(id, ['critical', 'serious'].includes(v.impact) ? 'FAIL' : 'WARN', `desktop/${scheme}`,
            `axe ${v.id}: ${v.help}`, v.nodes.map(n => n.target.join(' ')));
        }
      }
      await page.emulateMedia({ colorScheme: 'light' });

      if (m.h1Count !== 1) add('SEM-1', 'FAIL', 'desktop', `Có ${m.h1Count} thẻ H1 (cần đúng 1)`);
      if (m.families.length > 2) add('TYP-1', 'FAIL', 'desktop', `${m.families.length} font family`, m.families);
      if (m.weights.length > 4) add('TYP-2', 'WARN', 'desktop', `${m.weights.length} font weight`, m.weights);
      const badLH = m.bodyLH.filter(([, v]) => v < 1.45 || v > 1.75);
      if (badLH.length) add('TYP-3', 'WARN', 'desktop', 'Line-height body ngoài 1.5–1.7', badLH.map(([s, v]) => `${s}: ${v.toFixed(2)}`));
      const badH1LH = m.h1LH.filter(([, v]) => v < 1.0 || v > 1.25);
      if (badH1LH.length) add('TYP-3', 'WARN', 'desktop', 'Line-height H1 ngoài 1.05–1.2', badH1LH.map(([s, v]) => `${s}: ${v.toFixed(2)}`));
      const badCPL = m.cpl.filter(([, n]) => n > 80);
      if (badCPL.length) add('TYP-4', 'WARN', 'desktop', 'Dòng body >75 ký tự', badCPL.map(([s, n]) => `${s}: ~${n}`));
      if (SIZES.h1) for (const s of m.h1Size) if (s < SIZES.h1[0] || s > SIZES.h1[1])
        add('SIZE', 'WARN', 'desktop', `H1 ${s}px, chuẩn ${type} ${SIZES.h1.join('–')}px`);
      const offBody = m.bodySizes.filter(s => s < SIZES.body[0] || s > SIZES.body[1]);
      if (offBody.length) add('SIZE', 'WARN', 'desktop', `Body font ${[...new Set(offBody)].join(',')}px, chuẩn ${type} ${SIZES.body.join('–')}px`);
      if (m.maxWidths.length && !m.maxWidths.some(w => w >= 1200 && w <= 1440))
        add('LAY-1', 'WARN', 'desktop', 'Không thấy container max-width 1200–1440px', [...new Set(m.maxWidths)].sort((a, b) => b - a).slice(0, 5).map(String));
      const badDur = m.durs.filter(d => d < 100 || d > 400);
      if (badDur.length) add('MOT-1', 'WARN', 'desktop', 'Thời lượng chuyển động ngoài 150–400ms', badDur.map(d => d + 'ms'));
      if (m.durs.length && !m.reducedMotion) add('A11Y-5', 'WARN', 'desktop', 'Có animation nhưng không có @media (prefers-reduced-motion)');
      if (m.navItems > 7) add('NAV-1', 'WARN', 'desktop', `Menu cấp 1 có ${m.navItems} mục (>7)`);
      const bannedCta = /^(submit|click here|more|ok|continue|gửi|bấm vào đây|xem thêm)$/i;
      const badCta = m.ctaText.filter(t => bannedCta.test(t));
      if (badCta.length) add('CTA-2', 'WARN', 'desktop', 'Chữ CTA chung chung', badCta);
      const badCopy = ['Invalid input', 'Something went wrong', 'Lỗi 500', 'Error 500', 'Đã xảy ra lỗi'].filter(p => m.bodyText.includes(p));
      if (badCopy.length) add('CPY-1', 'FAIL', 'desktop', 'Thông báo lỗi không hướng dẫn cách xử lý', badCopy);
      if (m.badges.length) add('STA-1', 'FAIL', 'desktop', 'Badge/trạng thái chỉ có màu, không có chữ', m.badges);
      if (m.badNum.length) add('TBL-1', 'FAIL', 'desktop', `${m.badNum.length} ô số không căn phải`, m.badNum);
      if (['website', 'landing'].includes(type)) {
        const miss = [!m.title && 'title', !m.desc && 'meta description', !m.og && 'og:*'].filter(Boolean);
        if (miss.length) add('SEO-1', 'FAIL', 'desktop', 'Thiếu ' + miss.join(', '));
      }
      const oldFmt = m.imgs.filter(i => /\.(jpe?g|png)(\?|$)/i.test(i.src)).map(i => i.src);
      if (oldFmt.length) add('PERF-2', 'WARN', 'desktop', 'Ảnh chưa dùng WebP/AVIF', oldFmt);
      const notLazy = m.imgs.filter(i => i.belowFold && !i.lazy).map(i => i.src);
      if (notLazy.length) add('PERF-2', 'WARN', 'desktop', 'Ảnh dưới fold không lazy', notLazy);
      const noSrcset = m.imgs.filter(i => i.w > 400 && !i.srcset).map(i => i.src);
      if (noSrcset.length) add('PERF-2', 'WARN', 'desktop', 'Ảnh lớn không có srcset/picture', noSrcset);
    }
    await ctx.close();
  }
} finally {
  await browser.close();
}

const fails = results.filter(r => r.level === 'FAIL').length;
if (opt.json) console.log(JSON.stringify({ url, type, fails, warns: results.length - fails, results }, null, 2));
else {
  for (const r of results) console.log(`${r.level.padEnd(4)} ${r.id.padEnd(7)} [${r.vp}] ${r.msg}${r.samples.length ? '\n       → ' + r.samples.join(' | ') : ''}`);
  console.log(`\n${fails} FAIL, ${results.length - fails} WARN — ${url} (${type})`);
  console.log('Ngoài phạm vi script: PERF-1 (chạy Lighthouse CI), TOK-1/TOK-2/MOT-1 tĩnh (stylelint.config.mjs), STA-2 (Storybook), SPL-1 (cspell).');
}
process.exit(fails ? 1 : 0);
