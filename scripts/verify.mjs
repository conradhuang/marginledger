#!/usr/bin/env node
/**
 * MarginLedger — Automated Formula Unit Tests, STL Parser Tests & Full dist/ SEO/Link Audit
 * Zero external dependencies. Runs in CI before GitHub Pages deployment.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as F from '../src/scripts/formulas.js';
import { parseStl, estimateFilamentGrams, createSampleBoxBinaryStl } from '../src/scripts/stl-parser.js';
import { CALCULATORS } from '../src/data/calculators.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

function approx(actual, expected, tol = 0.02, label = '') {
  const diff = Math.abs(actual - expected);
  assert.ok(
    diff <= tol,
    `${label}: expected ~${expected} (±${tol}), got ${actual} (diff ${diff.toFixed(4)})`,
  );
}

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`  ✓ ${name}`);
  } catch (err) {
    console.error(`  ✗ ${name}\n    ${err.message}`);
    process.exitCode = 1;
  }
}

console.log('\n1. Formula & Financial Accounting Unit Tests');

test('TikTok Shop US: 6% standard referral, 5% fine jewelry, affiliate & sample cost', () => {
  const std = F.calcTikTokShop({
    price: 38,
    shippingCharged: 0,
    cogs: 9.5,
    shippingCost: 4.85,
    packaging: 0.65,
    category: 'standard',
    affiliatePct: 12,
    sampleCost: 0.75,
    adPct: 0,
  });
  // Referral = 2.28, Affiliate = 4.56, TotalFees = 6.84, TotalCosts = 15.75 -> Net = 15.41
  approx(std.totalFees, 6.84, 0.01, 'TikTok std fees');
  approx(std.netProfit, 15.41, 0.01, 'TikTok std net');
  approx(std.breakEvenRoas, 38 / 15.41, 0.02, 'TikTok BE ROAS');

  const jew = F.calcTikTokShop({ price: 100, shippingCharged: 0, cogs: 30, shippingCost: 5, packaging: 1, category: 'jewelry', affiliatePct: 0, sampleCost: 0 });
  approx(jew.totalFees, 5.0, 0.01, 'TikTok 5% jewelry');
  approx(jew.netProfit, 59.0, 0.01, 'TikTok jewelry net');
});

test('Etsy US: $0.20 listing, 6.5% transaction, 3%+$0.25 payments, 12%/15% Offsite Ads + $100 cap', () => {
  const base = F.calcEtsy({
    price: 42,
    shippingCharged: 5.99,
    cogs: 11,
    shippingCost: 6.1,
    packaging: 1.2,
    quantity: 1,
    offsiteAdsRate: 0,
  });
  // Rev = 47.99; Listing 0.20 + Trans 3.11935 + Pay 1.6897 = 5.009 -> 5.01; Costs 18.30 -> Net 24.68
  approx(base.totalFees, 5.01, 0.01, 'Etsy base fees');
  approx(base.netProfit, 24.68, 0.02, 'Etsy base net');

  const capped = F.calcEtsy({ price: 1200, shippingCharged: 0, cogs: 400, shippingCost: 20, packaging: 5, offsiteAdsRate: 15 });
  const offsiteItem = capped.itemized.find((i) => i.label.includes('Offsite Ads'));
  assert.equal(offsiteItem.amount, 100, 'Etsy Offsite Ads must cap at $100');
});

test('eBay US: 13.25% FVF, $0.30 vs $0.40 per-order threshold, Top Rated Plus & Promoted Listings', () => {
  const small = F.calcEbay({ price: 8, shippingCharged: 2, cogs: 2, shippingCost: 2, packaging: 0, promotedPct: 0 });
  // feeBasis = 10 -> $0.30 per-order fee + 1.325 FVF = 1.63
  approx(small.totalFees, 1.63, 0.01, 'eBay <=$10 fees');

  const std = F.calcEbay({ price: 65, shippingCharged: 8.5, cogs: 28, shippingCost: 7.9, packaging: 1.1, promotedPct: 5 });
  // feeBasis = 73.50 -> FVF 9.73875 + 0.40 = 10.14; Promoted 3.68; Costs 37.00 -> Net 22.69
  approx(std.totalFees, 10.14, 0.01, 'eBay >$10 fees');
  approx(std.adSpend, 3.68, 0.01, 'eBay promoted');
  approx(std.netProfit, 22.69, 0.02, 'eBay std net');

  const trp = F.calcEbay({ price: 100, shippingCharged: 0, cogs: 40, shippingCost: 5, packaging: 0, topRatedPlus: true });
  // 13.25 * 0.9 + 0.40 = 12.325 -> 12.33
  approx(trp.totalFees, 12.33, 0.01, 'eBay TRP 10% FVF discount');
});

test('Amazon FBA: category referral, $0.30 min, size tier fulfillment, storage & Break-Even ACOS', () => {
  const fba = F.calcAmazonFba({
    price: 34.99,
    cogs: 7.5,
    inboundCost: 0.9,
    packaging: 0.4,
    category: 'standard',
    sizeTier: 'large_std_1lb',
    storageFee: 0.18,
    ppcAcosPct: 12,
  });
  // Ref 5.2485 + FBA 4.75 + Storage 0.18 = 10.18; Costs 8.80; PPC 4.20 -> Net 11.81
  approx(fba.totalFees, 10.18, 0.01, 'Amazon FBA fees');
  approx(fba.netProfit, 11.81, 0.02, 'Amazon FBA net');
  approx(fba.breakEvenAcosPct, 45.76, 0.1, 'Amazon Break-Even ACOS');

  const cheap = F.calcAmazonFba({ price: 1.5, cogs: 0.2, inboundCost: 0, packaging: 0, sizeTier: 'small_std', storageFee: 0 });
  assert.equal(cheap.itemized[0].amount, 0.3, 'Amazon minimum referral fee $0.30');
});

test('Shopify: Basic/Grow/Advanced rates, 3rd-party surcharge & plan amortization', () => {
  const basic = F.calcShopify({
    price: 68,
    shippingCharged: 6,
    cogs: 19.5,
    shippingCost: 6.4,
    packaging: 1.1,
    plan: 'basic',
    adCpa: 14,
    monthlyOrders: 200,
  });
  // Rev 74 -> 2.9%+0.30 = 2.446 + (39/200=0.195) = 2.641; Costs 27; Ad 14 -> Net 30.36
  approx(basic.totalFees, 2.64, 0.01, 'Shopify Basic fees');
  approx(basic.netProfit, 30.36, 0.02, 'Shopify Basic net');

  const adv3p = F.calcShopify({ price: 100, shippingCharged: 0, cogs: 30, shippingCost: 5, packaging: 0, plan: 'advanced', useThirdParty: true });
  // 2.5% + 0.30 + 0.6% = 3.40
  approx(adv3p.totalFees, 3.4, 0.01, 'Shopify Advanced + 3rd party');
});

test('Poshmark: $2.95 flat under $15 vs 20% at $15+ and shipping discounts', () => {
  const under = F.calcPoshmark({ price: 14, cogs: 3, shippingDiscount: 0, packaging: 0 });
  approx(under.totalFees, 2.95, 0.01, 'Poshmark under $15 flat');
  approx(under.netProfit, 8.05, 0.01, 'Poshmark under $15 net');

  const over = F.calcPoshmark({ price: 45, cogs: 11, shippingDiscount: 1.97, packaging: 0.5 });
  // 20% of 45 = 9.00 + 1.97 = 10.97; Costs 11.50 -> Net 22.53
  approx(over.totalFees, 10.97, 0.01, 'Poshmark $15+ fees');
  approx(over.netProfit, 22.53, 0.01, 'Poshmark $15+ net');
});

test('Mercari: 10% seller fee & break-even price', () => {
  const m = F.calcMercari({ price: 50, shippingCharged: 6.99, cogs: 22, shippingCost: 6.99, packaging: 0.8 });
  // Rev 56.99 -> 10% = 5.70; Costs 29.79 -> Net 21.50
  approx(m.totalFees, 5.7, 0.01, 'Mercari 10% fee');
  approx(m.netProfit, 21.5, 0.02, 'Mercari net');
  approx(m.breakEvenPrice, 29.79 / 0.9, 0.02, 'Mercari break-even');
});

test('Whatnot vs Depop US: 8% + 2.9%+$0.30 vs 0% + 3.3%+$0.45 (+8% boosted)', () => {
  const w = F.calcWhatnot({ price: 45, shippingCharged: 5, cogs: 14, shippingCost: 4.75, packaging: 0.5 });
  // 8% of 45 (3.60) + 2.9% of 50 (1.45) + 0.30 = 5.35 -> Net 25.40
  approx(w.totalFees, 5.35, 0.01, 'Whatnot fees');
  approx(w.netProfit, 25.4, 0.01, 'Whatnot net');

  const d = F.calcDepop({ price: 45, shippingCharged: 5, cogs: 14, shippingCost: 4.75, packaging: 0.5, boosted: false });
  // 3.3% of 50 (1.65) + 0.45 = 2.10 -> Net 28.65
  approx(d.totalFees, 2.1, 0.01, 'Depop US fees');
  approx(d.netProfit, 28.65, 0.01, 'Depop US net');

  const dBoost = F.calcDepop({ price: 45, shippingCharged: 5, cogs: 14, shippingCost: 4.75, packaging: 0.5, boosted: true });
  approx(dBoost.adSpend, 4.0, 0.01, 'Depop 8% Boosted');
  assert.ok(dBoost.netProfit < w.netProfit, 'Boosted Depop should net less than Whatnot');
});

test('Cross-Platform compareAllPlatforms returns 9 consistent marketplace ledgers', () => {
  const rows = F.compareAllPlatforms({ price: 40, shippingCharged: 5, cogs: 10, shippingCost: 4.75, packaging: 0.65, adPct: 10 });
  assert.equal(rows.length, 9, 'Should compare 9 marketplaces');
  for (const r of rows) {
    assert.ok(Number.isFinite(r.netProfit), `Finite netProfit for ${r.platform}`);
    assert.ok(r.itemized.length > 0, `Itemized breakdown for ${r.platform}`);
  }
});

test('3D Printing Cost Calculator: material, power, depreciation, failure buffer & Etsy fee gross-up', () => {
  const p = F.calc3DPrinting({
    spoolPrice: 22,
    weightGrams: 65,
    printerWatts: 150,
    electricityRate: 0.16,
    printHours: 4.5,
    printerCost: 699,
    lifespanHours: 3000,
    failurePct: 10,
    laborMinutes: 12,
    laborHourlyRate: 25,
    hardwareCost: 1.25,
    markupMultiplier: 3,
    channel: 'etsy',
  });
  approx(p.materialCost, 1.43, 0.01, 'Filament cost');
  approx(p.electricityCost, 0.11, 0.01, 'Electricity cost');
  approx(p.depreciationCost, 1.05, 0.01, 'Depreciation cost');
  approx(p.laborCost, 5.0, 0.01, 'Labor cost');
  approx(p.totalUnitCost, 9.1, 0.02, 'Total 3D landed cost');
  // Grossed-up retail ensures netProfit ~= 2 * totalUnitCost (3x markup after fees)
  approx(p.netProfit, p.totalUnitCost * 2, 0.05, '3D print 3x markup preserved after Etsy fees');
});

test('Break-Even ROAS & Sensitivity Table', () => {
  const r = F.calcBreakEvenRoas({ aov: 65, cogs: 18, shipping: 6.5, feePct: 2.9, fixedFee: 0.3, targetMarginPct: 20, monthlyAdBudget: 3000 });
  // Fee = 2.185; Contribution = 38.315; BE ROAS = 65 / 38.315 = 1.696 -> 1.70
  approx(r.contributionMargin, 38.32, 0.02, 'ROAS contribution margin');
  approx(r.breakEvenRoas, 1.7, 0.02, 'Break-Even ROAS');
  approx(r.targetRoas, 2.57, 0.02, 'Target ROAS');
  assert.equal(r.sensitivity.length, 7, '7 sensitivity scenarios');
  const beRow = r.sensitivity.find((x) => x.isBreakEven);
  approx(beRow.netProfitPerOrder, 0, 0.25, 'Break-even row nets ~$0');
});

test('Import Tariff & Landed Cost Calculator (US CBP FOB Valuation)', () => {
  const l = F.calcLandedCost({
    unitFob: 8.5,
    quantity: 500,
    totalFreight: 1450,
    insurancePct: 0.5,
    mfnDutyPct: 5.5,
    additionalTariffPct: 25,
    brokerageFee: 325,
    domesticPrepPerUnit: 0.45,
  });
  approx(l.unitFreight, 2.9, 0.01, 'Unit freight');
  approx(l.unitMfnDuty, 0.47, 0.01, 'MFN duty');
  approx(l.unitAdditionalTariff, 2.13, 0.01, 'Section 301 tariff');
  approx(l.unitBrokerage, 0.65, 0.01, 'Unit brokerage');
  approx(l.landedCostPerUnit, 15.15, 0.02, 'Exact landed cost');
  assert.equal(l.pricingTiers.length, 4, '4 pricing tiers');
});

console.log('\n2. Client-Side Binary & ASCII STL Parser Tests');

test('Binary STL parser: 50×50×40 mm box yields exact 100.0 cm³ & 130.0 cm²', () => {
  const buf = createSampleBoxBinaryStl(50, 50, 40);
  const mesh = parseStl(buf);
  assert.equal(mesh.format, 'Binary STL');
  assert.equal(mesh.triangles, 12);
  approx(mesh.volumeCm3, 100.0, 0.01, 'Binary STL volume');
  approx(mesh.surfaceAreaCm2, 130.0, 0.01, 'Binary STL surface area');
  assert.deepEqual(mesh.dimensionsMm, { x: 50, y: 50, z: 40 });

  const pla = estimateFilamentGrams(mesh, { material: 'pla', infillPct: 20, wallThicknessMm: 1.2, supportOverheadPct: 0 });
  // Shell = 130 * 0.12 = 15.6 cm³; Interior = 84.4 * 0.20 = 16.88 cm³; Eff = 32.48 cm³ * 1.24 = 40.275g
  approx(pla.estimatedGrams, 40.3, 0.2, 'PLA shell+infill grams');
  approx(pla.solidGrams, 124.0, 0.2, 'PLA 100% solid grams');
});

test('ASCII STL parser: 20×20×20 mm cube yields exact 8.0 cm³ & 24.0 cm²', () => {
  const s = 20;
  const tris = [
    [[0, 0, 0], [s, s, 0], [s, 0, 0]],
    [[0, 0, 0], [0, s, 0], [s, s, 0]],
    [[0, 0, s], [s, 0, s], [s, s, s]],
    [[0, 0, s], [s, s, s], [0, s, s]],
    [[0, 0, 0], [s, 0, 0], [s, 0, s]],
    [[0, 0, 0], [s, 0, s], [0, 0, s]],
    [[0, s, 0], [s, s, s], [s, s, 0]],
    [[0, s, 0], [0, s, s], [s, s, s]],
    [[0, 0, 0], [0, 0, s], [0, s, s]],
    [[0, 0, 0], [0, s, s], [0, s, 0]],
    [[s, 0, 0], [s, s, s], [s, 0, s]],
    [[s, 0, 0], [s, s, 0], [s, s, s]],
  ];
  const ascii = [
    'solid unit_cube',
    ...tris.map(
      ([a, b, c]) => `  facet normal 0 0 0
    outer loop
      vertex ${a.join(' ')}
      vertex ${b.join(' ')}
      vertex ${c.join(' ')}
    endloop
  endfacet`,
    ),
    'endsolid unit_cube',
  ].join('\n');

  const bytes = new TextEncoder().encode(ascii);
  const mesh = parseStl(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
  assert.equal(mesh.format, 'ASCII STL');
  assert.equal(mesh.triangles, 12);
  approx(mesh.volumeCm3, 8.0, 0.01, 'ASCII STL volume');
  approx(mesh.surfaceAreaCm2, 24.0, 0.01, 'ASCII STL surface area');

  const petg = estimateFilamentGrams(mesh, { material: 'petg', infillPct: 100, wallThicknessMm: 1.2, supportOverheadPct: 0 });
  approx(petg.estimatedGrams, 8 * 1.27, 0.2, 'PETG 100% infill grams');
});

console.log('\n3. Built dist/ SEO, JSON-LD, Base-Path & Internal Link Audit');

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const fileCfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));
const rawBase =
  process.env.SITE_BASE_PATH !== undefined && String(process.env.SITE_BASE_PATH).trim() !== ''
    ? String(process.env.SITE_BASE_PATH).trim()
    : String(fileCfg.basePath || '/marginledger').trim();
const basePath = !rawBase || rawBase === '/' ? '' : `/${String(rawBase).replace(/^\/+|\/+$/g, '')}`;
const origin = String(
  process.env.SITE_ORIGIN !== undefined && String(process.env.SITE_ORIGIN).trim() !== ''
    ? process.env.SITE_ORIGIN
    : fileCfg.origin,
).replace(/\/+$/, '');

test('dist/ exists with all 19 HTML pages and core static, GEO & PWA files', () => {
  assert.ok(fs.existsSync(DIST), 'dist/ missing — run node scripts/build.mjs first');
  const htmlFiles = walkHtml(DIST);
  assert.equal(htmlFiles.length, 19, `Expected 19 HTML files (1 home + 11 calcs + 5 legal + tracking + 404), got ${htmlFiles.length}`);

  for (const calc of CALCULATORS) {
    assert.ok(fs.existsSync(path.join(DIST, 'calculators', calc.slug, 'index.html')), `Missing calculator page ${calc.slug}`);
  }
  for (const reqFile of [
    'sitemap.xml',
    'robots.txt',
    'ads.txt',
    '.nojekyll',
    '404.html',
    'llms.txt',
    'llms-full.txt',
    'data/fees-2026.json',
    'manifest.webmanifest',
    'assets/main.css',
    'assets/app.js',
    'assets/monetization.js',
    'assets/stl-parser.js',
    'assets/formulas.js',
    'assets/favicon.svg',
    'assets/og-image.png',
  ]) {
    const full = path.join(DIST, reqFile);
    assert.ok(fs.existsSync(full), `Missing ${reqFile}`);
    if (reqFile !== '.nojekyll') {
      assert.ok(fs.statSync(full).size > 0, `Empty artifact ${reqFile}`);
    }
  }
});

test('Every HTML page has SEO, OG/Twitter, PWA meta, mobile nav, valid JSON-LD & zero broken internal links', () => {
  const htmlFiles = walkHtml(DIST);
  const seenTitles = new Map();
  const expectedOgImg = `${origin}${basePath}/assets/og-image.png`;

  for (const file of htmlFiles) {
    const rel = path.relative(DIST, file);
    const html = fs.readFileSync(file, 'utf8');

    // Unique <title>
    const titleMatch = html.match(/<title>([^<]+)<\/title>/);
    assert.ok(titleMatch && titleMatch[1].trim().length > 10, `Missing/short <title> in ${rel}`);
    const title = titleMatch[1].trim();
    assert.ok(!seenTitles.has(title), `Duplicate <title> "${title}" in ${rel} and ${seenTitles.get(title)}`);
    seenTitles.set(title, rel);

    // <meta name="description">
    const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/);
    assert.ok(descMatch && descMatch[1].trim().length >= 30, `Missing/short meta description in ${rel}`);

    // Exactly one <h1>
    const h1Matches = html.match(/<h1[\s>]/g) || [];
    assert.equal(h1Matches.length, 1, `Expected exactly 1 <h1> in ${rel}, found ${h1Matches.length}`);

    // Canonical URL respects origin + basePath
    const canonMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/);
    assert.ok(canonMatch && canonMatch[1].startsWith(`${origin}${basePath}/`), `Invalid canonical URL in ${rel}: ${canonMatch?.[1]}`);

    // OpenGraph, Twitter Card, Favicon, Manifest & Theme Color
    assert.ok(html.includes(`<meta property="og:image" content="${expectedOgImg}">`), `Missing og:image in ${rel}`);
    assert.ok(html.includes('<meta property="og:image:width" content="1200">'), `Missing og:image:width in ${rel}`);
    assert.ok(html.includes('<meta property="og:image:height" content="630">'), `Missing og:image:height in ${rel}`);
    assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image">'), `Missing summary_large_image in ${rel}`);
    assert.ok(html.includes(`<meta name="twitter:image" content="${expectedOgImg}">`), `Missing twitter:image in ${rel}`);
    assert.ok(html.includes(`href="${basePath}/assets/favicon.svg"`), `Missing favicon link in ${rel}`);
    assert.ok(html.includes(`href="${basePath}/manifest.webmanifest"`), `Missing manifest link in ${rel}`);
    assert.ok(html.includes('<meta name="theme-color" content="#14362B">'), `Missing theme-color in ${rel}`);

    // Accessible mobile hamburger nav toggle
    assert.ok(html.includes('id="mobile-nav-toggle"') && html.includes('aria-expanded="false"') && html.includes('aria-controls="site-nav"'), `Missing accessible mobile nav toggle in ${rel}`);

    // Tracking status page must be noindex, nofollow
    if (rel === path.join('tracking-status', 'index.html')) {
      assert.ok(html.includes('content="noindex, nofollow"'), 'tracking-status must be noindex, nofollow');
    }

    // Valid JSON-LD scripts
    const ldMatches = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    const parsedLd = ldMatches.map((m) => JSON.parse(m[1]));
    const types = parsedLd.map((p) => p['@type']);

    if (rel === 'index.html') {
      assert.ok(types.includes('Organization'), 'Missing Organization JSON-LD on Home');
      assert.ok(types.includes('WebSite'), 'Missing WebSite JSON-LD on Home');
      assert.ok(types.includes('Dataset'), 'Missing Dataset JSON-LD on Home');
      assert.ok(types.includes('SoftwareApplication'), 'Missing SoftwareApplication JSON-LD on Home');
      assert.ok(types.includes('FAQPage'), 'Missing FAQPage JSON-LD on Home');
      const sw = parsedLd.find((p) => p['@type'] === 'SoftwareApplication');
      assert.ok(sw?.dateModified, 'Missing dateModified on Home SoftwareApplication');
      assert.ok(html.includes('id="share-embed-card"'), 'Missing Share & Embed card on Home');
      assert.ok(html.includes('class="quick-facts-box"'), 'Missing 2026 Quick Facts callout on Home');
      assert.ok(html.includes('class="embed-attribution-bar"'), 'Missing embed attribution bar on Home');
    }

    if (rel.startsWith(`calculators${path.sep}`)) {
      assert.ok(types.includes('Organization'), `Missing Organization JSON-LD in ${rel}`);
      assert.ok(types.includes('SoftwareApplication'), `Missing SoftwareApplication JSON-LD in ${rel}`);
      assert.ok(types.includes('HowTo'), `Missing HowTo JSON-LD in ${rel}`);
      assert.ok(types.includes('FAQPage'), `Missing FAQPage JSON-LD in ${rel}`);
      assert.ok(types.includes('BreadcrumbList'), `Missing BreadcrumbList JSON-LD in ${rel}`);
      const sw = parsedLd.find((p) => p['@type'] === 'SoftwareApplication');
      assert.ok(sw?.dateModified, `Missing dateModified on SoftwareApplication in ${rel}`);
      assert.ok(html.includes('id="share-embed-card"'), `Missing Share & Embed card in ${rel}`);
      assert.ok(html.includes('class="quick-facts-box"'), `Missing 2026 Quick Facts callout in ${rel}`);
      assert.ok(html.includes('class="embed-attribution-bar"'), `Missing embed attribution bar in ${rel}`);
    }

    // Check internal links & assets resolve to dist/
    const attrMatches = [...html.matchAll(/\b(?:href|src)="([^"]+)"/g)];
    for (const m of attrMatches) {
      const target = m[1];
      if (
        target.startsWith('http://') ||
        target.startsWith('https://') ||
        target.startsWith('mailto:') ||
        target.startsWith('#')
      ) {
        continue;
      }
      // Strip hash and query
      const clean = target.split('#')[0].split('?')[0];
      if (!clean) continue;

      if (basePath) {
        assert.ok(
          clean.startsWith(`${basePath}/`) || clean === basePath,
          `Internal link "${target}" in ${rel} does not respect basePath "${basePath}"`,
        );
      }
      const distRel = basePath ? clean.slice(basePath.length) : clean;
      const normalizedRel = distRel.replace(/^\/+/, '');
      const candidateFile = normalizedRel.endsWith('/') || normalizedRel === ''
        ? path.join(DIST, normalizedRel, 'index.html')
        : path.join(DIST, normalizedRel);
      const exists = fs.existsSync(candidateFile) || fs.existsSync(path.join(candidateFile, 'index.html'));
      assert.ok(exists, `Broken internal link "${target}" in ${rel} -> checked ${candidateFile}`);
    }
  }
});

test('GEO/AEO artifacts (llms.txt, llms-full.txt, data/fees-2026.json, manifest.webmanifest, og-image.png) are valid', () => {
  const llms = fs.readFileSync(path.join(DIST, 'llms.txt'), 'utf8');
  assert.ok(llms.includes(`${origin}${basePath}/llms-full.txt`), 'llms.txt must link to llms-full.txt');
  assert.ok(llms.includes(`${origin}${basePath}/data/fees-2026.json`), 'llms.txt must link to data/fees-2026.json');
  for (const calc of CALCULATORS) {
    assert.ok(llms.includes(`/calculators/${calc.slug}/`), `llms.txt missing calculator ${calc.slug}`);
  }

  const llmsFull = fs.readFileSync(path.join(DIST, 'llms-full.txt'), 'utf8');
  assert.ok(llmsFull.length > 5000, 'llms-full.txt should contain comprehensive formulas & fee tables');
  for (const mp of ['Shopify', 'Depop', 'TikTok Shop', 'Etsy', 'Mercari', 'Whatnot', 'eBay', 'Amazon FBA', 'Poshmark']) {
    assert.ok(llmsFull.includes(mp), `llms-full.txt missing marketplace ${mp}`);
  }

  const feesData = JSON.parse(fs.readFileSync(path.join(DIST, 'data', 'fees-2026.json'), 'utf8'));
  assert.equal(feesData.marketplaces.length, 9, 'fees-2026.json must include all 9 marketplaces');
  assert.ok(feesData.dateModified, 'fees-2026.json must include dateModified');
  assert.equal(feesData.canonicalUrl, `${origin}${basePath}/data/fees-2026.json`);
  for (const m of feesData.marketplaces) {
    assert.ok(m.sourceAttribution && m.calculatorUrl.startsWith(`${origin}${basePath}/`), `Incomplete entry in fees-2026.json for ${m.marketplace}`);
  }

  const manifest = JSON.parse(fs.readFileSync(path.join(DIST, 'manifest.webmanifest'), 'utf8'));
  assert.equal(manifest.theme_color, '#14362B');
  assert.equal(manifest.start_url, `${basePath}/`);
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 1, 'manifest.webmanifest must define icons');

  const pngHeader = fs.readFileSync(path.join(DIST, 'assets', 'og-image.png')).subarray(0, 8);
  assert.deepEqual([...pngHeader], [137, 80, 78, 71, 13, 10, 26, 10], 'og-image.png must be a valid PNG');
});

test('sitemap.xml, AI-friendly robots.txt and ads.txt are well-formed', () => {
  const sitemap = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
  assert.ok(sitemap.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, 17, `Expected 17 public URLs in sitemap.xml, got ${locs.length}`);
  assert.ok(!sitemap.includes('/tracking-status/'), 'tracking-status must NOT be in sitemap.xml');
  assert.ok(!sitemap.includes('404.html'), '404.html must NOT be in sitemap.xml');
  for (const loc of locs) {
    assert.ok(loc.startsWith(`${origin}${basePath}/`), `Sitemap URL missing origin/basePath: ${loc}`);
  }

  const robots = fs.readFileSync(path.join(DIST, 'robots.txt'), 'utf8');
  for (const bot of ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Claude-SearchBot', 'Applebot']) {
    assert.ok(robots.includes(`User-agent: ${bot}`), `robots.txt missing explicit rule for ${bot}`);
  }
  assert.ok(robots.includes(`Disallow: ${basePath}/tracking-status/`), 'robots.txt must disallow tracking-status');
  assert.ok(robots.includes(`Sitemap: ${origin}${basePath}/sitemap.xml`), 'robots.txt must point to sitemap.xml');
  assert.ok(robots.includes(`${origin}${basePath}/llms.txt`), 'robots.txt must reference llms.txt');

  const adsTxt = fs.readFileSync(path.join(DIST, 'ads.txt'), 'utf8');
  assert.ok(adsTxt.trim().length > 20, 'ads.txt must be non-empty');
  if (process.env.ADSENSE_PUBLISHER_ID) {
    assert.ok(adsTxt.includes('DIRECT, f08c47fec0942fa0'), 'ads.txt must include live Google AdSense publisher line');
  }
});

if (process.exitCode && process.exitCode !== 0) {
  console.error('\nVerification FAILED.');
} else {
  console.log(`\nAll ${passed} verification suites PASSED!`);
}

