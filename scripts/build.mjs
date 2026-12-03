#!/usr/bin/env node
/**
 * MarginLedger — Pure Node.js Static Site Generator (Zero Dependencies)
 * Outputs clean semantic HTML, CSS, JS, sitemap.xml, robots.txt, ads.txt, .nojekyll to dist/.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CALCULATORS, HOME_DATA, AFFILIATE_PARTNERS } from '../src/data/calculators.mjs';
import { getLegalPages } from '../src/data/legal.mjs';
import {
  MARKETPLACE_FEES_2026,
  QUICK_FACTS_BY_PAGE,
  HOWTO_BY_CALC,
  FORMULAS_BY_CALC,
} from '../src/data/seo-geo.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

function normalizeBasePath(raw) {
  if (!raw || raw === '/') return '';
  const cleaned = String(raw).trim().replace(/\/+$/, '');
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

function loadConfig() {
  const fileCfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));
  const env = process.env;
  const pickNonEmpty = (envKey, fallback) => {
    const v = env[envKey];
    return v !== undefined && String(v).trim() !== '' ? String(v).trim() : String(fallback || '').trim();
  };

  const origin = pickNonEmpty('SITE_ORIGIN', fileCfg.origin || 'https://conradhuang.github.io').replace(/\/+$/, '');
  const rawBasePath =
    env.SITE_BASE_PATH !== undefined && String(env.SITE_BASE_PATH).trim() !== ''
      ? String(env.SITE_BASE_PATH).trim()
      : String(fileCfg.basePath || '/marginledger').trim();
  const basePath = normalizeBasePath(rawBasePath);

  return {
    siteName: fileCfg.siteName || 'MarginLedger',
    tagline: fileCfg.tagline || 'Precision Profit & Fee Calculators for Online Sellers & Makers',
    origin,
    basePath,
    contactEmail: pickNonEmpty('CONTACT_EMAIL', fileCfg.contactEmail || 'hello@marginledger.com'),
    ga4MeasurementId: pickNonEmpty('GA4_MEASUREMENT_ID', fileCfg.ga4MeasurementId),
    clarityProjectId: pickNonEmpty('CLARITY_PROJECT_ID', fileCfg.clarityProjectId),
    goatcounterSite: pickNonEmpty('GOATCOUNTER_SITE', fileCfg.goatcounterSite),
    gscVerification: pickNonEmpty('GSC_VERIFICATION', fileCfg.gscVerification),
    adsensePublisherId: pickNonEmpty('ADSENSE_PUBLISHER_ID', fileCfg.adsensePublisherId),
    amazonAffiliateTag: pickNonEmpty('AMAZON_AFFILIATE_TAG', fileCfg.amazonAffiliateTag),
    affiliateShopifyUrl: pickNonEmpty('AFFILIATE_SHOPIFY_URL', fileCfg.affiliateShopifyUrl),
    affiliatePrintifyUrl: pickNonEmpty('AFFILIATE_PRINTIFY_URL', fileCfg.affiliatePrintifyUrl),
    affiliateQuickbooksUrl: pickNonEmpty('AFFILIATE_QUICKBOOKS_URL', fileCfg.affiliateQuickbooksUrl),
    affiliateShipstationUrl: pickNonEmpty('AFFILIATE_SHIPSTATION_URL', fileCfg.affiliateShipstationUrl),
    proCheckoutUrl: pickNonEmpty('PRO_CHECKOUT_URL', fileCfg.proCheckoutUrl),
    indexNowKey: pickNonEmpty('INDEXNOW_KEY', ''),
  };
}

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function makeUrlHelpers(cfg) {
  const url = (relPath) => {
    const clean = relPath.startsWith('/') ? relPath : `/${relPath}`;
    return `${cfg.basePath}${clean}`;
  };
  const abs = (relPath) => `${cfg.origin}${url(relPath)}`;
  return { url, abs };
}

function getAffiliateUrl(partnerKey, cfg) {
  if (partnerKey === 'shopify') return cfg.affiliateShopifyUrl || 'https://www.shopify.com/free-trial';
  if (partnerKey === 'printify') return cfg.affiliatePrintifyUrl || 'https://printify.com/';
  if (partnerKey === 'quickbooks') return cfg.affiliateQuickbooksUrl || 'https://quickbooks.intuit.com/';
  if (partnerKey === 'shipstation') return cfg.affiliateShipstationUrl || 'https://www.shipstation.com/';
  if (partnerKey === 'amazonSupplies') {
    const base = 'https://www.amazon.com/s?k=thermal+shipping+label+printer+digital+postal+scale';
    return cfg.amazonAffiliateTag ? `${base}&tag=${encodeURIComponent(cfg.amazonAffiliateTag)}` : base;
  }
  return '#';
}

function renderAffiliateSidebar(partnerKeys, cfg, { url }) {
  const items = partnerKeys
    .map((key) => {
      const p = AFFILIATE_PARTNERS[key];
      if (!p) return '';
      const href = getAffiliateUrl(key, cfg);
      return `
        <div class="affiliate-item">
          <h4>${esc(p.name)}</h4>
          <p>${esc(p.blurb)}</p>
          <a class="btn btn-sm" href="${esc(href)}" target="_blank" rel="sponsored noopener noreferrer" data-affiliate="${esc(p.id)}" data-placement="sidebar">${esc(p.cta)}</a>
        </div>`;
    })
    .join('');

  const proCard = cfg.proCheckoutUrl
    ? `
      <div class="affiliate-box" style="border-left: 4px solid var(--accent);">
        <p class="affiliate-kicker">Pro Seller Spreadsheet Pack</p>
        <h4 style="font-family:var(--font-display);margin:0 0 0.35rem;color:var(--primary);">2026 Multi-SKU Margin Workbook</h4>
        <p style="font-size:0.84rem;color:var(--ink-secondary);margin:0 0 0.75rem;">Track 250+ SKUs, batch import tariffs, and monthly P&amp;L across all 9 marketplaces offline in Excel &amp; Google Sheets.</p>
        <a class="btn btn-accent btn-sm" href="${esc(cfg.proCheckoutUrl)}" target="_blank" rel="noopener noreferrer" data-pro-cta="workbook" data-placement="sidebar">Get the Pro Workbook →</a>
      </div>`
    : '';

  return `
    <aside class="sidebar-stack" aria-label="Recommended Seller Tools">
      ${proCard}
      <div class="affiliate-box">
        <p class="affiliate-kicker">Recommended Seller Stack</p>
        ${items}
        <p class="affiliate-disclosure-note">
          Partner links help keep ${esc(cfg.siteName)} 100% free. Read our <a href="${url('/affiliate-disclosure/')}">FTC Affiliate Disclosure</a>.
        </p>
      </div>
      <div class="ml-ad-slot is-rect" data-ad-slot="sidebar" data-ad-format="rectangle" hidden>
        <div class="ml-ad-label">Advertisement</div>
      </div>
    </aside>
  `;
}

function renderHeader(cfg, { url }, currentPath) {
  const mpLinks = CALCULATORS.filter((c) => c.category === 'marketplace')
    .map((c) => `<a href="${url(`/calculators/${c.slug}/`)}"${currentPath === `/calculators/${c.slug}/` ? ' aria-current="page"' : ''}>${esc(c.navLabel)} Calculator</a>`)
    .join('');

  const specLinks = CALCULATORS.filter((c) => c.category === 'specialty')
    .map((c) => `<a href="${url(`/calculators/${c.slug}/`)}"${currentPath === `/calculators/${c.slug}/` ? ' aria-current="page"' : ''}>${esc(c.navLabel)}</a>`)
    .join('');

  return `
    <a class="skip-link" href="#main-content">Skip to main content</a>
    <header class="site-header">
      <div class="container header-inner">
        <a class="brand" href="${url('/')}">
          <span class="brand-mark" aria-hidden="true">M</span>
          <span class="brand-name">${esc(cfg.siteName)}</span>
        </a>
        <button id="mobile-nav-toggle" class="mobile-nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Toggle navigation menu">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
          <span data-nav-toggle-label>Menu</span>
        </button>
        <nav id="site-nav" class="site-nav" aria-label="Primary Navigation">
          <a href="${url('/')}"${currentPath === '/' ? ' aria-current="page"' : ''}>Compare All</a>
          <details class="nav-dropdown">
            <summary>Marketplaces</summary>
            <div class="nav-menu">
              <div class="nav-menu-label">2026 US Fee Calculators</div>
              ${mpLinks}
            </div>
          </details>
          <a href="${url('/calculators/3d-printing-cost-calculator/')}"${currentPath === '/calculators/3d-printing-cost-calculator/' ? ' aria-current="page"' : ''}>3D Printing + STL</a>
          <a href="${url('/calculators/break-even-roas-calculator/')}"${currentPath === '/calculators/break-even-roas-calculator/' ? ' aria-current="page"' : ''}>ROAS</a>
          <a href="${url('/calculators/import-tariff-landed-cost-calculator/')}"${currentPath === '/calculators/import-tariff-landed-cost-calculator/' ? ' aria-current="page"' : ''}>Import Tariffs</a>
          <details class="nav-dropdown">
            <summary>Specialty</summary>
            <div class="nav-menu">
              <div class="nav-menu-label">High-Intent Seller Tools</div>
              ${specLinks}
            </div>
          </details>
        </nav>
      </div>
    </header>
  `;
}

function renderFooter(cfg, { url }) {
  const year = new Date().getFullYear();
  const mpCol = CALCULATORS.slice(0, 6)
    .map((c) => `<li><a href="${url(`/calculators/${c.slug}/`)}">${esc(c.navLabel)} Fee Calculator</a></li>`)
    .join('');
  const specCol = CALCULATORS.slice(6)
    .map((c) => `<li><a href="${url(`/calculators/${c.slug}/`)}">${esc(c.h1)}</a></li>`)
    .join('');

  return `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <h3>${esc(cfg.siteName)}</h3>
            <p>${esc(cfg.tagline)}. Deterministic 2026 fee schedules, zero-upload local STL mesh parsing, and transparent seller accounting.</p>
            <p>All calculations run 100% locally in your browser.</p>
          </div>
          <div>
            <h3>Marketplace Fees</h3>
            <ul>${mpCol}</ul>
          </div>
          <div>
            <h3>Resale &amp; Specialty</h3>
            <ul>${specCol}</ul>
          </div>
          <div>
            <h3>Editorial &amp; Trust</h3>
            <ul>
              <li><a href="${url('/about/')}">About &amp; Methodology</a></li>
              <li><a href="${url('/data/fees-2026.json')}">2026 Fee Dataset (JSON)</a></li>
              <li><a href="${url('/llms.txt')}">AI / LLMs Reference</a></li>
              <li><a href="${url('/privacy-policy/')}">Privacy Policy</a></li>
              <li><a href="${url('/terms/')}">Terms of Use</a></li>
              <li><a href="${url('/affiliate-disclosure/')}">Affiliate Disclosure</a></li>
              <li><a href="${url('/contact/')}">Contact &amp; Fee Updates</a></li>
              <li><a href="#consent-preferences" data-open-consent>Cookie &amp; Privacy Preferences</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>&copy; ${year} ${esc(cfg.siteName)}. Estimates for planning only; verify official marketplace portals.</span>
          <span>2026 US Fee Schedules · Zero Server Uploads</span>
        </div>
      </div>
    </footer>

    <div id="ml-consent-banner" class="consent-banner" role="region" aria-label="Privacy & Cookie Consent" hidden>
      <div class="consent-copy">
        <strong>Your Privacy &amp; Consent:</strong> ${esc(cfg.siteName)} runs all calculations locally in your browser. With your permission, we use analytics and advertising cookies to improve tools and keep them free. See our <a href="${url('/privacy-policy/')}">Privacy Policy</a>.
      </div>
      <div class="btn-row">
        <button id="ml-consent-accept" type="button" class="btn btn-primary btn-sm">Accept All</button>
        <button id="ml-consent-essential" type="button" class="btn btn-sm">Essential Only</button>
        <button id="ml-consent-manage" type="button" class="btn btn-sm">Manage Preferences</button>
      </div>
    </div>

    <dialog id="ml-consent-dialog" class="consent-dialog" aria-labelledby="ml-consent-dialog-title">
      <h2 id="ml-consent-dialog-title">Cookie &amp; Privacy Preferences</h2>
      <p style="font-size:0.88rem;color:var(--ink-secondary);margin:0 0 1rem;">
        Choose which optional categories you allow under Google Consent Mode v2. Essential local functionality (calculator state &amp; consent memory) is always active.
      </p>
      <label class="toggle-row">
        <input id="ml-pref-analytics" type="checkbox">
        <span><strong>Analytics (GA4 &amp; Clarity)</strong> — Helps us see which calculators are used most.</span>
      </label>
      <label class="toggle-row">
        <input id="ml-pref-ads" type="checkbox">
        <span><strong>Advertising (Google AdSense)</strong> — Displays relevant commerce ads to keep tools free.</span>
      </label>
      <div class="btn-row" style="justify-content:flex-end;margin-top:1.1rem;">
        <button id="ml-pref-cancel" type="button" class="btn btn-sm">Cancel</button>
        <button id="ml-pref-save" type="button" class="btn btn-primary btn-sm">Save Preferences</button>
      </div>
    </dialog>
  `;
}

function renderDocument({ cfg, helpers, pageId, relPath, title, description, robots = 'index, follow', jsonLd = [], bodyHtml }) {
  const { url, abs } = helpers;
  const canonicalUrl = abs(relPath);
  const ogImageUrl = abs('/assets/og-image.png');

  const clientConfig = {
    siteName: cfg.siteName,
    basePath: cfg.basePath,
    ga4MeasurementId: cfg.ga4MeasurementId,
    clarityProjectId: cfg.clarityProjectId,
    goatcounterSite: cfg.goatcounterSite,
    gscVerification: cfg.gscVerification,
    adsensePublisherId: cfg.adsensePublisherId,
    amazonAffiliateTag: cfg.amazonAffiliateTag,
    affiliateShopifyUrl: cfg.affiliateShopifyUrl,
    affiliatePrintifyUrl: cfg.affiliatePrintifyUrl,
    affiliateQuickbooksUrl: cfg.affiliateQuickbooksUrl,
    affiliateShipstationUrl: cfg.affiliateShipstationUrl,
    proCheckoutUrl: cfg.proCheckoutUrl,
  };

  const gscMeta = cfg.gscVerification
    ? `<meta name="google-site-verification" content="${esc(cfg.gscVerification)}">`
    : '';

  const jsonLdScripts = jsonLd
    .map((obj) => `<script type="application/ld+json">${JSON.stringify(obj)}</script>`)
    .join('\n  ');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="robots" content="${esc(robots)}">
  <meta name="theme-color" content="#14362B">
  ${gscMeta}
  ${cfg.adsensePublisherId ? `<meta name="google-adsense-account" content="${esc(cfg.adsensePublisherId)}">` : ''}
  <link rel="canonical" href="${esc(canonicalUrl)}">
  <link rel="icon" type="image/svg+xml" href="${url('/assets/favicon.svg')}">
  <link rel="manifest" href="${url('/manifest.webmanifest')}">

  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(cfg.siteName)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(canonicalUrl)}">
  <meta property="og:image" content="${esc(ogImageUrl)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(cfg.siteName)} — ${esc(title)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${esc(ogImageUrl)}">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${url('/assets/main.css')}">

  <script>
    if (new URLSearchParams(window.location.search).get('embed') === '1') {
      document.documentElement.classList.add('embed-mode');
    }
    window.__ML_CONFIG__ = ${JSON.stringify(clientConfig)};
    window.dataLayer = window.dataLayer || [];
    function gtag(){window.dataLayer.push(arguments);}
    window.gtag = gtag;
    gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
      wait_for_update: 500
    });
  </script>
  <script src="${url('/assets/monetization.js')}" defer></script>
  ${jsonLdScripts}
</head>
<body data-page="${esc(pageId)}">
  ${renderHeader(cfg, helpers, relPath)}
  <main id="main-content" class="container">
    ${bodyHtml}
  </main>
  ${renderFooter(cfg, helpers)}
  <script type="module" src="${url('/assets/app.js')}"></script>
</body>
</html>`;
}

/**
 * Calculator Input Forms per slug
 */
function renderFormActions() {
  return `
    <div class="btn-row" style="margin-top:1.1rem;padding-top:0.9rem;border-top:1px solid var(--border);">
      <button type="button" id="btn-share-link" class="btn btn-sm">Copy Share Link</button>
      <button type="button" id="btn-reset-form" class="btn btn-sm">Reset Defaults</button>
      <span id="action-status" class="toast-status" role="status" aria-live="polite"></span>
    </div>
  `;
}

function renderCalculatorForm(slug) {
  if (slug === 'tiktok-shop-fee-calculator') {
    return `
      <form data-calc-form="${slug}" autocomplete="off">
        <div class="field-section-title">Pricing &amp; Order Revenue</div>
        <div class="field-grid">
          <div class="field">
            <label for="f-price">Selling Price</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-price" name="price" type="number" step="0.01" min="0" value="38.00"></div>
          </div>
          <div class="field">
            <label for="f-ship-ch">Shipping Charged</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-ship-ch" name="shippingCharged" type="number" step="0.01" min="0" value="0.00"></div>
          </div>
        </div>
        <div class="field" style="margin-top:0.85rem;">
          <label for="f-cat">TikTok Shop Category</label>
          <select id="f-cat" name="category">
            <option value="standard" selected>Standard Categories (6.0% Referral)</option>
            <option value="jewelry">Fine Jewelry &amp; Pre-Owned Luxury (5.0% Referral)</option>
          </select>
        </div>

        <div class="field-section-title">Affiliate, Seeding &amp; Paid Ads</div>
        <div class="field-grid">
          <div class="field">
            <label for="f-aff">Creator Affiliate %</label>
            <div class="input-wrap has-suffix"><input id="f-aff" name="affiliatePct" type="number" step="0.5" min="0" max="80" value="12"><span class="input-suffix">%</span></div>
          </div>
          <div class="field">
            <label for="f-sample">Amortized Sample Cost</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-sample" name="sampleCost" type="number" step="0.05" min="0" value="0.75"></div>
          </div>
        </div>
        <div class="field" style="margin-top:0.85rem;">
          <label for="f-ad">Paid GMV Max / Shop Ads %</label>
          <div class="input-wrap has-suffix"><input id="f-ad" name="adPct" type="number" step="0.5" min="0" max="100" value="0"><span class="input-suffix">%</span></div>
        </div>

        <div class="field-section-title">Product &amp; Fulfillment Costs</div>
        <div class="field-grid">
          <div class="field">
            <label for="f-cogs">Product COGS</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-cogs" name="cogs" type="number" step="0.01" min="0" value="9.50"></div>
          </div>
          <div class="field">
            <label for="f-ship-cost">Actual Shipping Cost</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-ship-cost" name="shippingCost" type="number" step="0.01" min="0" value="4.85"></div>
          </div>
        </div>
        <div class="field" style="margin-top:0.85rem;">
          <label for="f-pack">Packaging &amp; Inserts</label>
          <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-pack" name="packaging" type="number" step="0.05" min="0" value="0.65"></div>
        </div>
        ${renderFormActions()}
      </form>
    `;
  }

  if (slug === 'etsy-fee-calculator') {
    return `
      <form data-calc-form="${slug}" autocomplete="off">
        <div class="field-section-title">Listing &amp; Order Details</div>
        <div class="field-grid">
          <div class="field">
            <label for="f-price">Item Price</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-price" name="price" type="number" step="0.01" min="0" value="42.00"></div>
          </div>
          <div class="field">
            <label for="f-ship-ch">Shipping Charged</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-ship-ch" name="shippingCharged" type="number" step="0.01" min="0" value="5.99"></div>
          </div>
        </div>
        <div class="field-grid" style="margin-top:0.85rem;">
          <div class="field">
            <label for="f-qty">Order Quantity</label>
            <input id="f-qty" name="quantity" type="number" step="1" min="1" max="500" value="1">
          </div>
          <div class="field">
            <label for="f-offsite">Offsite Ads Fee</label>
            <select id="f-offsite" name="offsiteAdsRate">
              <option value="0" selected>None (0% — Organic Sale)</option>
              <option value="12">12% (Shops ≥ $10k/yr)</option>
              <option value="15">15% (Shops &lt; $10k/yr)</option>
            </select>
          </div>
        </div>
        <div class="field" style="margin-top:0.85rem;">
          <label for="f-ad">Etsy Ads Spend %</label>
          <div class="input-wrap has-suffix"><input id="f-ad" name="adPct" type="number" step="0.5" min="0" max="100" value="0"><span class="input-suffix">%</span></div>
        </div>

        <div class="field-section-title">Materials, Shipping &amp; Supplies</div>
        <div class="field-grid">
          <div class="field">
            <label for="f-cogs">Materials / COGS (ea)</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-cogs" name="cogs" type="number" step="0.01" min="0" value="11.00"></div>
          </div>
          <div class="field">
            <label for="f-ship-cost">Actual Shipping Cost</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-ship-cost" name="shippingCost" type="number" step="0.01" min="0" value="6.10"></div>
          </div>
        </div>
        <div class="field" style="margin-top:0.85rem;">
          <label for="f-pack">Box, Mailer &amp; Padding</label>
          <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-pack" name="packaging" type="number" step="0.05" min="0" value="1.20"></div>
        </div>
        ${renderFormActions()}
      </form>
    `;
  }

  if (slug === 'ebay-fee-calculator') {
    return `
      <form data-calc-form="${slug}" autocomplete="off">
        <div class="field-section-title">Sale &amp; Category Schedule</div>
        <div class="field-grid">
          <div class="field">
            <label for="f-price">Sold Price</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-price" name="price" type="number" step="0.01" min="0" value="65.00"></div>
          </div>
          <div class="field">
            <label for="f-ship-ch">Shipping Charged</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-ship-ch" name="shippingCharged" type="number" step="0.01" min="0" value="8.50"></div>
          </div>
        </div>
        <div class="field" style="margin-top:0.85rem;">
          <label for="f-cat">eBay Category</label>
          <select id="f-cat" name="category">
            <option value="standard" selected>Most Categories (13.25% + $0.30/$0.40)</option>
            <option value="media">Books, Movies &amp; Music (14.95%)</option>
            <option value="guitars">Guitars &amp; Basses (6.35%)</option>
            <option value="sneakers">Athletic Shoes $150+ (8.0%)</option>
            <option value="watches">Watches (15% / 6.5% / 3% Tiered)</option>
          </select>
        </div>
        <label class="toggle-row" style="margin-top:0.85rem;">
          <input name="topRatedPlus" type="checkbox">
          <span>Top Rated Plus Seller (-10% off variable FVF)</span>
        </label>
        <div class="field-grid">
          <div class="field">
            <label for="f-promo">Promoted Listings %</label>
            <div class="input-wrap has-suffix"><input id="f-promo" name="promotedPct" type="number" step="0.5" min="0" max="50" value="5"><span class="input-suffix">%</span></div>
          </div>
          <div class="field">
            <label for="f-tax">Buyer Sales Tax % <span class="field-hint">FVF basis</span></label>
            <div class="input-wrap has-suffix"><input id="f-tax" name="buyerTaxPct" type="number" step="0.5" min="0" max="15" value="0"><span class="input-suffix">%</span></div>
          </div>
        </div>

        <div class="field-section-title">Sourcing &amp; Shipping Costs</div>
        <div class="field-grid">
          <div class="field">
            <label for="f-cogs">Item Sourcing Cost</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-cogs" name="cogs" type="number" step="0.01" min="0" value="28.00"></div>
          </div>
          <div class="field">
            <label for="f-ship-cost">Actual Label Cost</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-ship-cost" name="shippingCost" type="number" step="0.01" min="0" value="7.90"></div>
          </div>
        </div>
        <div class="field" style="margin-top:0.85rem;">
          <label for="f-pack">Packaging Materials</label>
          <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-pack" name="packaging" type="number" step="0.05" min="0" value="1.10"></div>
        </div>
        ${renderFormActions()}
      </form>
    `;
  }

  if (slug === 'amazon-fba-profit-calculator') {
    return `
      <form data-calc-form="${slug}" autocomplete="off">
        <div class="field-section-title">Listing &amp; FBA Tier</div>
        <div class="field-grid">
          <div class="field">
            <label for="f-price">Amazon Selling Price</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-price" name="price" type="number" step="0.01" min="0" value="34.99"></div>
          </div>
          <div class="field">
            <label for="f-acos">Amazon PPC ACOS %</label>
            <div class="input-wrap has-suffix"><input id="f-acos" name="ppcAcosPct" type="number" step="0.5" min="0" max="100" value="12"><span class="input-suffix">%</span></div>
          </div>
        </div>
        <div class="field" style="margin-top:0.85rem;">
          <label for="f-cat">Referral Category</label>
          <select id="f-cat" name="category">
            <option value="standard" selected>Standard — Home, Kitchen, Sports, Toys (15%)</option>
            <option value="electronics">Consumer Electronics &amp; Computers (8%)</option>
            <option value="apparel">Clothing &amp; Accessories (17%)</option>
            <option value="beauty_low">Beauty / Health (8% ≤$10, 15% &gt;$10)</option>
            <option value="furniture">Furniture (15% ≤$200, 10% over)</option>
          </select>
        </div>
        <div class="field">
          <label for="f-tier">2026 US FBA Size Tier</label>
          <select id="f-tier" name="sizeTier">
            <option value="small_std">Small Standard ≤ 16 oz ($3.22)</option>
            <option value="large_std_8oz">Large Standard ≤ 8 oz ($3.86)</option>
            <option value="large_std_1lb" selected>Large Standard 12–16 oz ($4.75)</option>
            <option value="large_std_2lb">Large Standard 1–2 lb ($5.40)</option>
            <option value="large_std_3lb">Large Standard 2–3 lb ($6.10)</option>
            <option value="small_oversize">Small Oversize ≤ 1 lb ($9.73)</option>
          </select>
        </div>
        <div class="field-grid">
          <div class="field">
            <label for="f-custom-fba">Custom FBA Fee <span class="field-hint">Optional</span></label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-custom-fba" name="customFbaFee" type="number" step="0.01" min="0" placeholder="Auto tier"></div>
          </div>
          <div class="field">
            <label for="f-storage">Monthly Storage / Unit</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-storage" name="storageFee" type="number" step="0.01" min="0" value="0.18"></div>
          </div>
        </div>

        <div class="field-section-title">Landed Inventory Costs</div>
        <div class="field-grid">
          <div class="field">
            <label for="f-cogs">Landed Product COGS</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-cogs" name="cogs" type="number" step="0.01" min="0" value="7.50"></div>
          </div>
          <div class="field">
            <label for="f-inbound">Inbound Shipping / Prep</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-inbound" name="inboundCost" type="number" step="0.05" min="0" value="0.90"></div>
          </div>
        </div>
        <div class="field" style="margin-top:0.85rem;">
          <label for="f-pack">Polybag / FNSKU Labeling</label>
          <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-pack" name="packaging" type="number" step="0.05" min="0" value="0.40"></div>
        </div>
        ${renderFormActions()}
      </form>
    `;
  }

  if (slug === 'shopify-profit-calculator') {
    return `
      <form data-calc-form="${slug}" autocomplete="off">
        <div class="field-section-title">Storefront Plan &amp; Order</div>
        <div class="field-grid">
          <div class="field">
            <label for="f-price">Order Value (AOV)</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-price" name="price" type="number" step="0.01" min="0" value="68.00"></div>
          </div>
          <div class="field">
            <label for="f-ship-ch">Shipping Charged</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-ship-ch" name="shippingCharged" type="number" step="0.01" min="0" value="6.00"></div>
          </div>
        </div>
        <div class="field" style="margin-top:0.85rem;">
          <label for="f-plan">Shopify Plan</label>
          <select id="f-plan" name="plan">
            <option value="basic" selected>Basic — 2.9% + $0.30 ($39/mo)</option>
            <option value="grow">Grow — 2.7% + $0.30 ($105/mo)</option>
            <option value="advanced">Advanced — 2.5% + $0.30 ($399/mo)</option>
          </select>
        </div>
        <label class="toggle-row">
          <input name="useThirdParty" type="checkbox">
          <span>Using 3rd-Party Payment Provider (+2% / +1% / +0.6%)</span>
        </label>

        <div class="field-section-title">Acquisition &amp; Monthly Scale</div>
        <div class="field-grid">
          <div class="field">
            <label for="f-cpa">Paid Ad CPA ($)</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-cpa" name="adCpa" type="number" step="0.5" min="0" value="14.00"></div>
          </div>
          <div class="field">
            <label for="f-orders">Monthly Orders <span class="field-hint">Plan split</span></label>
            <input id="f-orders" name="monthlyOrders" type="number" step="10" min="0" value="200">
          </div>
        </div>

        <div class="field-section-title">COGS &amp; Fulfillment</div>
        <div class="field-grid">
          <div class="field">
            <label for="f-cogs">Product COGS</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-cogs" name="cogs" type="number" step="0.01" min="0" value="19.50"></div>
          </div>
          <div class="field">
            <label for="f-ship-cost">Actual Shipping Cost</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-ship-cost" name="shippingCost" type="number" step="0.01" min="0" value="6.40"></div>
          </div>
        </div>
        <div class="field" style="margin-top:0.85rem;">
          <label for="f-pack">Branded Mailer &amp; 3PL Pick</label>
          <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-pack" name="packaging" type="number" step="0.05" min="0" value="1.10"></div>
        </div>
        ${renderFormActions()}
      </form>
    `;
  }

  if (slug === 'poshmark-fee-calculator') {
    return `
      <form data-calc-form="${slug}" autocomplete="off">
        <div class="field-section-title">Poshmark Listing &amp; Offer</div>
        <div class="field-grid">
          <div class="field">
            <label for="f-price">Sale Price</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-price" name="price" type="number" step="0.50" min="0" value="45.00"></div>
          </div>
          <div class="field">
            <label for="f-sdisc">Shipping Discount</label>
            <select id="f-sdisc" name="shippingDiscount">
              <option value="0">$0.00 (Buyer Pays Full)</option>
              <option value="1.97" selected>$1.97 ($5.95 OTL Discount)</option>
              <option value="2.97">$2.97 ($4.99 OTL Discount)</option>
              <option value="7.97">$7.97 (Free Shipping Offer)</option>
            </select>
          </div>
        </div>

        <div class="field-section-title">Sourcing &amp; Promotion Costs</div>
        <div class="field-grid">
          <div class="field">
            <label for="f-cogs">Sourcing COGS</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-cogs" name="cogs" type="number" step="0.50" min="0" value="11.00"></div>
          </div>
          <div class="field">
            <label for="f-pack">Packaging / Tissue</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-pack" name="packaging" type="number" step="0.10" min="0" value="0.50"></div>
          </div>
        </div>
        <div class="field" style="margin-top:0.85rem;">
          <label for="f-ad">Promoted Closet Cost / Sale</label>
          <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-ad" name="adSpend" type="number" step="0.25" min="0" value="0.00"></div>
        </div>
        ${renderFormActions()}
      </form>
    `;
  }

  if (slug === 'mercari-fee-calculator') {
    return `
      <form data-calc-form="${slug}" autocomplete="off">
        <div class="field-section-title">Mercari Order Revenue</div>
        <div class="field-grid">
          <div class="field">
            <label for="f-price">Item Price</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-price" name="price" type="number" step="0.50" min="0" value="50.00"></div>
          </div>
          <div class="field">
            <label for="f-ship-ch">Buyer-Paid Shipping</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-ship-ch" name="shippingCharged" type="number" step="0.01" min="0" value="6.99"></div>
          </div>
        </div>

        <div class="field-section-title">Costs &amp; Label Expense</div>
        <div class="field-grid">
          <div class="field">
            <label for="f-cogs">Item Sourcing Cost</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-cogs" name="cogs" type="number" step="0.50" min="0" value="22.00"></div>
          </div>
          <div class="field">
            <label for="f-ship-cost">Shipping Label Cost</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-ship-cost" name="shippingCost" type="number" step="0.01" min="0" value="6.99"></div>
          </div>
        </div>
        <div class="field-grid" style="margin-top:0.85rem;">
          <div class="field">
            <label for="f-pack">Box / Mailer &amp; Tape</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-pack" name="packaging" type="number" step="0.10" min="0" value="0.80"></div>
          </div>
          <div class="field">
            <label for="f-ad">Promo / Ad %</label>
            <div class="input-wrap has-suffix"><input id="f-ad" name="adPct" type="number" step="0.5" min="0" max="50" value="0"><span class="input-suffix">%</span></div>
          </div>
        </div>
        ${renderFormActions()}
      </form>
    `;
  }

  if (slug === 'whatnot-depop-fee-calculator') {
    return `
      <form data-calc-form="${slug}" autocomplete="off">
        <div class="field-section-title">Shared Item &amp; Shipping Inputs</div>
        <div class="field-grid">
          <div class="field">
            <label for="f-price">Item Sale Price</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-price" name="price" type="number" step="0.50" min="0" value="45.00"></div>
          </div>
          <div class="field">
            <label for="f-ship-ch">Shipping Charged</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-ship-ch" name="shippingCharged" type="number" step="0.25" min="0" value="5.00"></div>
          </div>
        </div>
        <div class="field-grid" style="margin-top:0.85rem;">
          <div class="field">
            <label for="f-cogs">Sourcing COGS</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-cogs" name="cogs" type="number" step="0.50" min="0" value="14.00"></div>
          </div>
          <div class="field">
            <label for="f-ship-cost">Actual Shipping Cost</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-ship-cost" name="shippingCost" type="number" step="0.25" min="0" value="4.75"></div>
          </div>
        </div>
        <div class="field" style="margin-top:0.85rem;">
          <label for="f-pack">Packaging Supplies</label>
          <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-pack" name="packaging" type="number" step="0.10" min="0" value="0.50"></div>
        </div>
        <div class="field-section-title">Platform Options</div>
        <label class="toggle-row">
          <input name="boosted" type="checkbox">
          <span>Enable Depop Boosted Listings (+8.0% on Depop)</span>
        </label>
        ${renderFormActions()}
      </form>
    `;
  }

  if (slug === '3d-printing-cost-calculator') {
    return `
      <div id="stl-dropzone" class="stl-dropzone">
        <p class="stl-dropzone-title">Drop a Binary or ASCII <code>.STL</code> File</p>
        <p class="stl-dropzone-sub">Automatically measures mesh volume (cm³), bounding box, and estimated filament grams.</p>
        <div class="btn-row" style="justify-content:center;">
          <label class="btn btn-primary btn-sm" style="cursor:pointer;">
            Choose .STL File
            <input id="stl-file-input" type="file" accept=".stl" hidden>
          </label>
          <button id="btn-sample-stl" type="button" class="btn btn-sm">Load Sample 50×50×40mm STL</button>
        </div>
        <div class="field-grid" style="margin-top:0.9rem;text-align:left;">
          <div class="field">
            <label for="stl-material">Material Density</label>
            <select id="stl-material">
              <option value="pla" selected>PLA (1.24 g/cm³)</option>
              <option value="petg">PETG (1.27 g/cm³)</option>
              <option value="abs">ABS (1.04 g/cm³)</option>
              <option value="tpu">TPU (1.21 g/cm³)</option>
              <option value="resin">Standard Resin (1.15 g/cm³)</option>
            </select>
          </div>
          <div class="field">
            <label for="stl-infill">Infill % / Wall (mm)</label>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.4rem;">
              <input id="stl-infill" type="number" min="0" max="100" step="5" value="20" aria-label="Infill percentage">
              <input id="stl-wall" type="number" min="0.4" max="6" step="0.4" value="1.2" aria-label="Wall thickness mm">
            </div>
          </div>
        </div>
        <div class="stl-privacy-note">100% Client-Side Browser Parser — Your CAD Files Never Leave Your Device</div>
        <div id="stl-stats" class="stl-stats" hidden></div>
      </div>

      <form data-calc-form="${slug}" autocomplete="off">
        <div class="field-section-title">Filament &amp; Print Parameters</div>
        <div class="field-grid">
          <div class="field">
            <label for="f-spool">Spool Price ($/kg)</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-spool" name="spoolPrice" type="number" step="0.50" min="0" value="22.00"></div>
          </div>
          <div class="field">
            <label for="f-grams">Part Weight (g)</label>
            <div class="input-wrap has-suffix"><input id="f-grams" name="weightGrams" type="number" step="0.5" min="0" value="65"><span class="input-suffix">g</span></div>
          </div>
        </div>
        <div class="field-grid" style="margin-top:0.85rem;">
          <div class="field">
            <label for="f-hours">Print Time (hours)</label>
            <div class="input-wrap has-suffix"><input id="f-hours" name="printHours" type="number" step="0.25" min="0" value="4.5"><span class="input-suffix">hr</span></div>
          </div>
          <div class="field">
            <label for="f-fail">Failure Buffer %</label>
            <div class="input-wrap has-suffix"><input id="f-fail" name="failurePct" type="number" step="1" min="0" max="80" value="10"><span class="input-suffix">%</span></div>
          </div>
        </div>

        <div class="field-section-title">Power &amp; Machine Depreciation</div>
        <div class="field-grid">
          <div class="field">
            <label for="f-watts">Printer Wattage</label>
            <div class="input-wrap has-suffix"><input id="f-watts" name="printerWatts" type="number" step="10" min="0" value="150"><span class="input-suffix">W</span></div>
          </div>
          <div class="field">
            <label for="f-kwh">Electricity ($/kWh)</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-kwh" name="electricityRate" type="number" step="0.01" min="0" value="0.16"></div>
          </div>
        </div>
        <div class="field-grid" style="margin-top:0.85rem;">
          <div class="field">
            <label for="f-pcost">Printer Cost</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-pcost" name="printerCost" type="number" step="50" min="0" value="699"></div>
          </div>
          <div class="field">
            <label for="f-plife">Lifespan (hrs)</label>
            <input id="f-plife" name="lifespanHours" type="number" step="100" min="100" value="3000">
          </div>
        </div>

        <div class="field-section-title">Labor, Hardware &amp; Sales Channel</div>
        <div class="field-grid">
          <div class="field">
            <label for="f-lmin">Labor (minutes)</label>
            <input id="f-lmin" name="laborMinutes" type="number" step="1" min="0" value="12">
          </div>
          <div class="field">
            <label for="f-lrate">Hourly Labor ($/hr)</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-lrate" name="laborHourlyRate" type="number" step="1" min="0" value="25"></div>
          </div>
        </div>
        <div class="field-grid" style="margin-top:0.85rem;">
          <div class="field">
            <label for="f-hw">Hardware / Box</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-hw" name="hardwareCost" type="number" step="0.25" min="0" value="1.25"></div>
          </div>
          <div class="field">
            <label for="f-markup">Target Markup (×)</label>
            <input id="f-markup" name="markupMultiplier" type="number" step="0.25" min="1" max="15" value="3.0">
          </div>
        </div>
        <div class="field" style="margin-top:0.85rem;">
          <label for="f-ch">Sales Channel Fee Gross-Up</label>
          <select id="f-ch" name="channel">
            <option value="etsy" selected>Etsy Standard (9.5% + $0.45)</option>
            <option value="shopify">Shopify Basic (2.9% + $0.30)</option>
            <option value="amazon">Amazon Handmade / Std (15%)</option>
            <option value="direct">Direct / Local Craft Fair (0%)</option>
          </select>
        </div>
        ${renderFormActions()}
      </form>
    `;
  }

  if (slug === 'break-even-roas-calculator') {
    return `
      <form data-calc-form="${slug}" autocomplete="off">
        <div class="field-section-title">Order Unit Economics</div>
        <div class="field-grid">
          <div class="field">
            <label for="f-aov">Average Order Value</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-aov" name="aov" type="number" step="1" min="0" value="65.00"></div>
          </div>
          <div class="field">
            <label for="f-cogs">Landed COGS</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-cogs" name="cogs" type="number" step="0.50" min="0" value="18.00"></div>
          </div>
        </div>
        <div class="field-grid" style="margin-top:0.85rem;">
          <div class="field">
            <label for="f-ship">Shipping &amp; 3PL</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-ship" name="shipping" type="number" step="0.25" min="0" value="6.50"></div>
          </div>
          <div class="field">
            <label for="f-feepct">Platform / Card Fee %</label>
            <div class="input-wrap has-suffix"><input id="f-feepct" name="feePct" type="number" step="0.1" min="0" max="80" value="2.9"><span class="input-suffix">%</span></div>
          </div>
        </div>
        <div class="field" style="margin-top:0.85rem;">
          <label for="f-fixed">Fixed Per-Order Fee</label>
          <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-fixed" name="fixedFee" type="number" step="0.05" min="0" value="0.30"></div>
        </div>

        <div class="field-section-title">Profit Target &amp; Monthly Scale</div>
        <div class="field-grid">
          <div class="field">
            <label for="f-tmargin">Target Net Margin %</label>
            <div class="input-wrap has-suffix"><input id="f-tmargin" name="targetMarginPct" type="number" step="1" min="0" max="90" value="20"><span class="input-suffix">%</span></div>
          </div>
          <div class="field">
            <label for="f-budget">Monthly Ad Budget</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-budget" name="monthlyAdBudget" type="number" step="250" min="0" value="3000"></div>
          </div>
        </div>
        ${renderFormActions()}
      </form>
    `;
  }

  if (slug === 'import-tariff-landed-cost-calculator') {
    return `
      <form data-calc-form="${slug}" autocomplete="off">
        <div class="field-section-title">Factory Quote &amp; Shipment Volume</div>
        <div class="field-grid">
          <div class="field">
            <label for="f-fob">Unit FOB Cost</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-fob" name="unitFob" type="number" step="0.10" min="0" value="8.50"></div>
          </div>
          <div class="field">
            <label for="f-qty">Order Quantity (Units)</label>
            <input id="f-qty" name="quantity" type="number" step="50" min="1" value="500">
          </div>
        </div>

        <div class="field-section-title">Freight &amp; Cargo Insurance</div>
        <div class="field-grid">
          <div class="field">
            <label for="f-freight">Total Ocean/Air Freight</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-freight" name="totalFreight" type="number" step="25" min="0" value="1450"></div>
          </div>
          <div class="field">
            <label for="f-ins">Marine Insurance %</label>
            <div class="input-wrap has-suffix"><input id="f-ins" name="insurancePct" type="number" step="0.1" min="0" max="15" value="0.5"><span class="input-suffix">%</span></div>
          </div>
        </div>

        <div class="field-section-title">US Customs Duty, Tariffs &amp; Clearance</div>
        <div class="field-grid">
          <div class="field">
            <label for="f-mfn">Base MFN Duty %</label>
            <div class="input-wrap has-suffix"><input id="f-mfn" name="mfnDutyPct" type="number" step="0.5" min="0" max="150" value="5.5"><span class="input-suffix">%</span></div>
          </div>
          <div class="field">
            <label for="f-tariff">Sec. 301 / Reciprocal %</label>
            <div class="input-wrap has-suffix"><input id="f-tariff" name="additionalTariffPct" type="number" step="0.5" min="0" max="300" value="25"><span class="input-suffix">%</span></div>
          </div>
        </div>
        <div class="field-grid" style="margin-top:0.85rem;">
          <div class="field">
            <label for="f-broker">Customs Brokerage ($)</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-broker" name="brokerageFee" type="number" step="25" min="0" value="325"></div>
          </div>
          <div class="field">
            <label for="f-prep">Domestic Prep / Unit</label>
            <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="f-prep" name="domesticPrepPerUnit" type="number" step="0.05" min="0" value="0.45"></div>
          </div>
        </div>
        ${renderFormActions()}
      </form>
    `;
  }

  return '';
}

const BUILD_DATE = new Date().toISOString().slice(0, 10);

function buildFaqJsonLd(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a,
      },
    })),
  };
}

function buildOrganizationJsonLd(cfg, { abs }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: cfg.siteName,
    url: abs('/'),
    logo: abs('/assets/og-image.png'),
    email: cfg.contactEmail,
    description: cfg.tagline,
  };
}

function buildHowToJsonLd({ name, description, url, steps }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: `How to Use the ${name}`,
    description,
    totalTime: 'PT1M',
    tool: [{ '@type': 'HowToTool', name }],
    step: steps.map((text, idx) => ({
      '@type': 'HowToStep',
      position: idx + 1,
      name: `Step ${idx + 1}`,
      text,
      url,
    })),
  };
}

function renderQuickFacts(pageKey) {
  const qf = QUICK_FACTS_BY_PAGE[pageKey];
  if (!qf) return '';
  return `
    <aside class="quick-facts-box" aria-label="${esc(qf.heading)}">
      <div class="quick-facts-header">
        <h2>${esc(qf.heading)}</h2>
        <span class="quick-facts-kicker">Verified 2026 Schedule</span>
      </div>
      <p class="quick-facts-summary">${esc(qf.summary)}</p>
      <ul class="quick-facts-grid">
        ${qf.facts
          .map((item) => `<li><strong>${esc(item.label)}</strong>${esc(item.value)}</li>`)
          .join('')}
      </ul>
    </aside>
  `;
}

function renderEmbedAttributionBar({ cfg, helpers, relPath }) {
  const fullUrl = helpers.abs(relPath);
  return `
    <div class="embed-attribution-bar" role="contentinfo">
      <span>Powered by <strong>${esc(cfg.siteName)}</strong> · 2026 Verified Seller Calculators</span>
      <a href="${esc(fullUrl)}" target="_blank" rel="noopener">Open Full Calculator ↗</a>
    </div>
  `;
}

function renderShareAndEmbedCard({ cfg, helpers, relPath, title }) {
  const fullUrl = helpers.abs(relPath);
  const embedUrl = `${fullUrl}?embed=1`;
  const iframeSnippet = `<iframe src="${embedUrl}" width="100%" height="760" style="border:1px solid #E4E0D8;border-radius:10px;" loading="lazy" title="${title.replaceAll('"', '&quot;')}"></iframe><p style="font-size:12px;margin:6px 0 0;">Calculator powered by <a href="${fullUrl}" target="_blank" rel="noopener">${cfg.siteName}</a></p>`;

  return `
    <section id="share-embed-card" class="share-embed-card" aria-labelledby="share-embed-heading">
      <div class="share-embed-header">
        <h2 id="share-embed-heading">Share &amp; Embed This Calculator</h2>
        <p>Send your exact calculation to teammates or embed this free 2026 calculator on your blog or Shopify guide.</p>
      </div>
      <div class="share-embed-grid">
        <div>
          <p class="share-col-label">Share Your Result</p>
          <div class="btn-row">
            <button id="btn-card-copy-link" type="button" class="btn btn-primary btn-sm">Copy Result Link</button>
            <button id="btn-share-x" type="button" class="btn btn-sm">Share on X</button>
            <button id="btn-share-reddit" type="button" class="btn btn-sm">Share on Reddit</button>
            <button id="btn-share-linkedin" type="button" class="btn btn-sm">Share on LinkedIn</button>
          </div>
        </div>
        <div>
          <label class="share-col-label" for="embed-code-snippet" style="display:block;">Free Blog &amp; Site Embed Code (&lt;iframe&gt;)</label>
          <div class="embed-code-wrap">
            <textarea id="embed-code-snippet" class="embed-code-textarea" readonly rows="3" aria-label="HTML iframe embed code">${esc(iframeSnippet)}</textarea>
          </div>
          <div class="embed-code-actions">
            <button id="btn-copy-embed" type="button" class="btn btn-sm">Copy Embed Code</button>
            <span id="share-embed-status" class="toast-status" role="status" aria-live="polite"></span>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderFaqHtml(faqs) {
  return `
    <h2>Frequently Asked Questions</h2>
    <div class="faq-list">
      ${faqs
        .map(
          (f, idx) => `
        <details class="faq-item"${idx === 0 ? ' open' : ''}>
          <summary>${esc(f.q)}</summary>
          <p>${esc(f.a)}</p>
        </details>`,
        )
        .join('')}
    </div>
  `;
}

function writeHtml(filePath, html) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, html, 'utf8');
}

function buildHomePage(cfg, helpers) {
  const { url, abs } = helpers;

  const toolCards = CALCULATORS.map(
    (c) => `
      <a class="tool-card" href="${url(`/calculators/${c.slug}/`)}">
        <div>
          <div class="tool-card-kicker">${esc(c.kicker)}</div>
          <h3>${esc(c.h1)}</h3>
          <p>${esc(c.lead)}</p>
        </div>
        <span class="tool-card-cta">Open Calculator →</span>
      </a>`,
  ).join('');

  const bodyHtml = `
    <section class="page-hero">
      <p class="page-kicker">${esc(HOME_DATA.kicker)}</p>
      <h1>${esc(HOME_DATA.h1)}</h1>
      <p class="lead">${esc(HOME_DATA.lead)}</p>
      <div class="hero-meta">
        <span>9 Marketplaces Side-by-Side</span>
        <span>2026 Verified Fee Schedules</span>
        <span>100% Client-Side · Instant CSV Export</span>
      </div>
    </section>

    ${renderQuickFacts('home')}

    <section class="calc-workspace is-wide" aria-label="Cross-Platform Marketplace Profit Calculator">
      <div class="panel">
        <div class="panel-header">
          <h2>Order Inputs</h2>
          <span class="mono" style="font-size:0.74rem;color:var(--ink-muted);">USD ($)</span>
        </div>
        <div class="panel-body">
          <form data-calc-form="home" autocomplete="off">
            <div class="field-section-title">Pricing &amp; Revenue</div>
            <div class="field-grid">
              <div class="field">
                <label for="h-price">Selling Price</label>
                <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="h-price" name="price" type="number" step="0.50" min="0" value="39.99"></div>
              </div>
              <div class="field">
                <label for="h-ship-ch">Shipping Charged</label>
                <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="h-ship-ch" name="shippingCharged" type="number" step="0.25" min="0" value="4.99"></div>
              </div>
            </div>

            <div class="field-section-title">Unit Costs &amp; Fulfillment</div>
            <div class="field-grid">
              <div class="field">
                <label for="h-cogs">Product COGS</label>
                <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="h-cogs" name="cogs" type="number" step="0.50" min="0" value="10.00"></div>
              </div>
              <div class="field">
                <label for="h-ship-cost">Actual Shipping</label>
                <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="h-ship-cost" name="shippingCost" type="number" step="0.25" min="0" value="4.75"></div>
              </div>
            </div>
            <div class="field-grid" style="margin-top:0.85rem;">
              <div class="field">
                <label for="h-pack">Packaging</label>
                <div class="input-wrap has-prefix"><span class="input-prefix">$</span><input id="h-pack" name="packaging" type="number" step="0.05" min="0" value="0.65"></div>
              </div>
              <div class="field">
                <label for="h-ad">Ad / Affiliate %</label>
                <div class="input-wrap has-suffix"><input id="h-ad" name="adPct" type="number" step="1" min="0" max="80" value="10"><span class="input-suffix">%</span></div>
              </div>
            </div>

            <div class="field-section-title">Optional Plan &amp; Tier Overrides</div>
            <div class="field">
              <label for="h-shopify">Shopify Plan</label>
              <select id="h-shopify" name="shopifyPlan">
                <option value="basic" selected>Basic (2.9% + $0.30)</option>
                <option value="grow">Grow (2.7% + $0.30)</option>
                <option value="advanced">Advanced (2.5% + $0.30)</option>
              </select>
            </div>
            <div class="field-grid">
              <div class="field">
                <label for="h-etsy">Etsy Offsite Ads</label>
                <select id="h-etsy" name="etsyOffsiteAds">
                  <option value="0" selected>None (0%)</option>
                  <option value="12">12% (&gt;$10k/yr)</option>
                  <option value="15">15% (&lt;$10k/yr)</option>
                </select>
              </div>
              <div class="field">
                <label for="h-fba">Amazon FBA Tier</label>
                <select id="h-fba" name="amazonSizeTier">
                  <option value="small_std">Small Std ($3.22)</option>
                  <option value="large_std_1lb" selected>Large 1lb ($4.75)</option>
                  <option value="large_std_2lb">Large 2lb ($5.40)</option>
                  <option value="small_oversize">Oversize ($9.73)</option>
                </select>
              </div>
            </div>
            ${renderFormActions()}
          </form>
        </div>
      </div>

      <div class="panel">
        <div class="panel-header">
          <h2>Side-by-Side Profit Ledger</h2>
          <div class="btn-row">
            <select id="compare-sort" aria-label="Sort comparison table" class="select-compact">
              <option value="profit" selected>Sort: Highest Profit</option>
              <option value="fees">Sort: Lowest Fees</option>
              <option value="name">Sort: Platform A–Z</option>
            </select>
            <button id="btn-export-csv" type="button" class="btn btn-primary btn-sm">Export CSV</button>
          </div>
        </div>
        <div class="panel-body">
          <div class="chart-card">
            <div class="chart-header">
              <h3>Net Profit Comparison by Channel</h3>
              <span class="mono" style="font-size:0.74rem;color:var(--ink-muted);">After fees, COGS, shipping &amp; ads</span>
            </div>
            <div id="compare-bar-chart" class="bar-chart-list"></div>
          </div>

          <div class="table-scroll">
            <table class="ledger-table">
              <thead>
                <tr>
                  <th>Marketplace &amp; Itemized 2026 Fees</th>
                  <th class="num">Fees</th>
                  <th class="num">Net Profit</th>
                  <th class="num">Margin</th>
                  <th class="num">ROI</th>
                  <th class="num">BE ROAS</th>
                </tr>
              </thead>
              <tbody id="compare-table-body"></tbody>
            </table>
          </div>
        </div>
      </div>
    </section>

    ${renderEmbedAttributionBar({ cfg, helpers, relPath: '/' })}
    ${renderShareAndEmbedCard({ cfg, helpers, relPath: '/', title: HOME_DATA.h1 })}

    <div class="ml-ad-slot" data-ad-slot="home-mid" data-ad-format="horizontal" hidden>
      <div class="ml-ad-label">Advertisement</div>
    </div>

    <section class="section-block" aria-labelledby="directory-heading">
      <div class="section-heading">
        <h2 id="directory-heading">Dedicated Marketplace &amp; Maker Calculators</h2>
        <p>11 specialized profit, fee, STL mesh, ROAS &amp; customs landed-cost ledgers</p>
      </div>
      <div class="tool-grid">${toolCards}</div>
    </section>

    <section class="editorial-layout">
      <article class="editorial-prose">
        <h2>Why Multi-Channel Sellers Lose Margin Without Side-by-Side Fee Modeling</h2>
        <p>Selling the exact same $39.99 product across different e-commerce channels produces dramatically different unit economics. A platform that looks inexpensive on headline referral fees can quietly overtake a competitor once you include shipping-fee taxation, fixed per-order thresholds, mandatory Offsite Ads, creator sample seeding, or FBA dimensional-weight tiers.</p>
        <p>MarginLedger puts all nine major 2026 US commerce channels on a single, apples-to-apples accounting ledger so you can price each channel profitably, decide where to allocate paid ad spend, and identify when to move repeat buyers to an owned Shopify storefront.</p>
        ${renderFaqHtml(HOME_DATA.faqs)}
      </article>
      ${renderAffiliateSidebar(HOME_DATA.affiliates, cfg, helpers)}
    </section>
  `;

  const orgSchema = buildOrganizationJsonLd(cfg, helpers);
  const jsonLd = [
    orgSchema,
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: cfg.siteName,
      url: abs('/'),
      description: HOME_DATA.description,
      publisher: { '@type': 'Organization', name: cfg.siteName, url: abs('/') },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Dataset',
      name: '2026 US E-Commerce Marketplace Seller Fee Schedules Dataset',
      description:
        'Machine-readable 2026 US seller fee schedule covering Shopify, Depop, TikTok Shop, Etsy, Mercari, Whatnot, eBay, Amazon FBA, and Poshmark.',
      url: abs('/'),
      dateModified: BUILD_DATE,
      temporalCoverage: '2026',
      spatialCoverage: 'United States',
      license: 'https://creativecommons.org/licenses/by/4.0/',
      creator: { '@type': 'Organization', name: cfg.siteName, url: abs('/') },
      keywords: [
        '2026 marketplace seller fees',
        'TikTok Shop fee',
        'Etsy fee schedule',
        'eBay Final Value Fee',
        'Amazon FBA fees 2026',
        'Shopify Payments fees',
        'Poshmark commission',
        'Mercari 10% fee',
        'Whatnot vs Depop fees',
      ],
      distribution: [
        {
          '@type': 'DataDownload',
          encodingFormat: 'application/json',
          contentUrl: abs('/data/fees-2026.json'),
        },
        {
          '@type': 'DataDownload',
          encodingFormat: 'text/markdown',
          contentUrl: abs('/llms-full.txt'),
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: `${cfg.siteName} Cross-Platform Marketplace Profit Calculator`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Any (Web Browser)',
      dateModified: BUILD_DATE,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      url: abs('/'),
      publisher: { '@type': 'Organization', name: cfg.siteName, url: abs('/') },
    },
    buildFaqJsonLd(HOME_DATA.faqs),
  ];

  const html = renderDocument({
    cfg,
    helpers,
    pageId: 'home',
    relPath: '/',
    title: HOME_DATA.title,
    description: HOME_DATA.description,
    jsonLd,
    bodyHtml,
  });

  writeHtml(path.join(DIST, 'index.html'), html);
}

function buildCalculatorPage(calc, cfg, helpers) {
  const { url, abs } = helpers;
  const relPath = `/calculators/${calc.slug}/`;

  const feeTableHtml = `
    <h2>${esc(calc.feeTableTitle)}</h2>
    <div class="table-scroll" style="margin:0.85rem 0 1.5rem;">
      <table class="ledger-table">
        <thead>
          <tr>${calc.feeTableHeaders.map((h) => `<th>${esc(h)}</th>`).join('')}</tr>
        </thead>
        <tbody>
          ${calc.feeTableRows.map((row) => `<tr>${row.map((cell, i) => `<td${i === 0 ? ' style="font-weight:600;color:var(--ink);"' : ''}>${esc(cell)}</td>`).join('')}</tr>`).join('')}
        </tbody>
      </table>
    </div>
  `;

  const exampleHtml = `
    <div class="worked-example">
      <h3>${esc(calc.workedExample.title)}</h3>
      <p>${esc(calc.workedExample.summary)}</p>
      <div class="table-scroll" style="margin-top:0.75rem;">
        <table class="ledger-table">
          <tbody>
            ${calc.workedExample.rows
              .map(
                ([k, v], idx) => `
              <tr${idx === calc.workedExample.rows.length - 1 ? ' class="row-total"' : ''}>
                <td>${esc(k)}</td>
                <td class="num">${esc(v)}</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  const tipsHtml = `
    <h2>Practical Profit Optimization Strategies</h2>
    <ul class="tips-list">
      ${calc.tips.map((t) => `<li><strong>${esc(t.title)}</strong>${esc(t.body)}</li>`).join('')}
    </ul>
  `;

  const relatedLinks = CALCULATORS.filter((other) => other.slug !== calc.slug)
    .slice(0, 4)
    .map((other) => `<a class="btn btn-sm" href="${url(`/calculators/${other.slug}/`)}">${esc(other.navLabel)}</a>`)
    .join('');

  const bodyHtml = `
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <ol>
        <li><a href="${url('/')}">Home</a></li>
        <li><a href="${url('/#directory-heading')}">Calculators</a></li>
        <li aria-current="page">${esc(calc.h1)}</li>
      </ol>
    </nav>

    <section class="page-hero">
      <p class="page-kicker">${esc(calc.kicker)}</p>
      <h1>${esc(calc.h1)}</h1>
      <p class="lead">${esc(calc.lead)}</p>
    </section>

    ${renderQuickFacts(calc.slug)}

    <section class="calc-workspace" aria-label="${esc(calc.h1)} Workspace">
      <div class="panel">
        <div class="panel-header">
          <h2>Calculator Inputs</h2>
          <span class="mono" style="font-size:0.74rem;color:var(--ink-muted);">Live Update</span>
        </div>
        <div class="panel-body">
          ${renderCalculatorForm(calc.slug)}
        </div>
      </div>

      <div class="panel sticky-panel">
        <div class="panel-header">
          <h2>Itemized Profit Ledger</h2>
          <a class="btn btn-sm" href="${url('/')}">Compare All 9 Platforms →</a>
        </div>
        <div class="panel-body">
          <div id="calc-output"></div>
        </div>
      </div>
    </section>

    ${renderEmbedAttributionBar({ cfg, helpers, relPath })}
    ${renderShareAndEmbedCard({ cfg, helpers, relPath, title: calc.h1 })}

    <div class="ml-ad-slot" data-ad-slot="calc-mid" data-ad-format="horizontal" hidden>
      <div class="ml-ad-label">Advertisement</div>
    </div>

    <section class="editorial-layout">
      <article class="editorial-prose">
        ${feeTableHtml}
        <h2>Worked Numerical Example</h2>
        ${exampleHtml}
        ${tipsHtml}
        ${renderFaqHtml(calc.faqs)}

        <div style="margin-top:2rem;padding-top:1.25rem;border-top:1px solid var(--border);">
          <h3 style="margin-top:0;">Explore Related Calculators</h3>
          <div class="btn-row">${relatedLinks}<a class="btn btn-primary btn-sm" href="${url('/')}">Cross-Platform Comparison</a></div>
        </div>
      </article>
      ${renderAffiliateSidebar(calc.affiliates, cfg, helpers)}
    </section>
  `;

  const howToSteps = HOWTO_BY_CALC[calc.slug] || [];
  const jsonLd = [
    buildOrganizationJsonLd(cfg, helpers),
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: calc.h1,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Any (Web Browser)',
      description: calc.description,
      dateModified: BUILD_DATE,
      url: abs(relPath),
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      publisher: { '@type': 'Organization', name: cfg.siteName, url: abs('/') },
    },
    ...(howToSteps.length > 0
      ? [buildHowToJsonLd({ name: calc.h1, description: calc.description, url: abs(relPath), steps: howToSteps })]
      : []),
    buildFaqJsonLd(calc.faqs),
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: abs('/') },
        { '@type': 'ListItem', position: 2, name: calc.h1, item: abs(relPath) },
      ],
    },
  ];

  const html = renderDocument({
    cfg,
    helpers,
    pageId: calc.slug,
    relPath,
    title: calc.title,
    description: calc.description,
    jsonLd,
    bodyHtml,
  });

  writeHtml(path.join(DIST, 'calculators', calc.slug, 'index.html'), html);
}

function buildLegalPages(cfg, helpers) {
  const { url, abs } = helpers;
  const pages = getLegalPages(cfg);

  for (const p of pages) {
    const relPath = `/${p.slug}/`;
    const renderedBody = p.bodyHtml.replaceAll('{{BASE}}', cfg.basePath);
    const bodyHtml = `
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <ol>
          <li><a href="${url('/')}">Home</a></li>
          <li aria-current="page">${esc(p.h1)}</li>
        </ol>
      </nav>
      <section class="page-hero">
        <p class="page-kicker">${esc(p.kicker)}</p>
        <h1>${esc(p.h1)}</h1>
      </section>
      <article class="legal-article editorial-prose">
        ${renderedBody}
      </article>
    `;

    const jsonLd = [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: abs('/') },
          { '@type': 'ListItem', position: 2, name: p.h1, item: abs(relPath) },
        ],
      },
    ];

    const html = renderDocument({
      cfg,
      helpers,
      pageId: p.slug,
      relPath,
      title: p.title,
      description: p.description,
      jsonLd,
      bodyHtml,
    });
    writeHtml(path.join(DIST, p.slug, 'index.html'), html);
  }
  return pages;
}

function buildTrackingStatusPage(cfg, helpers) {
  const { url } = helpers;
  const relPath = '/tracking-status/';
  const bodyHtml = `
    <section class="page-hero">
      <p class="page-kicker">Owner Diagnostics · Noindex</p>
      <h1>Tracking &amp; Monetization Diagnostics</h1>
      <p class="lead">Live browser inspection of GA4, Microsoft Clarity, GoatCounter, Google Search Console, AdSense, <code>ads.txt</code>, affiliate configuration, Consent Mode v2 state, and local telemetry events.</p>
    </section>

    <div id="tracking-status-grid" class="status-grid"></div>

    <div class="panel" style="margin-bottom:1.75rem;">
      <div class="panel-header">
        <h2>Send Test Analytics Events</h2>
        <div class="btn-row">
          <button id="btn-refresh-status" type="button" class="btn btn-sm">Refresh Status</button>
          <button type="button" class="btn btn-sm" data-open-consent>Change Consent</button>
        </div>
      </div>
      <div class="panel-body">
        <p style="font-size:0.88rem;color:var(--ink-secondary);margin-top:0;">
          Trigger any custom event below to verify immediate recording into the local ring buffer and live GA4 dispatch (when <code>GA4_MEASUREMENT_ID</code> is configured and Analytics consent is granted).
        </p>
        <div class="btn-row">
          <button type="button" class="btn btn-primary btn-sm" data-test-event="tool_calculated">Test tool_calculated</button>
          <button type="button" class="btn btn-sm" data-test-event="platform_compared">Test platform_compared</button>
          <button type="button" class="btn btn-sm" data-test-event="stl_parsed">Test stl_parsed</button>
          <button type="button" class="btn btn-sm" data-test-event="csv_exported">Test csv_exported</button>
          <button type="button" class="btn btn-sm" data-test-event="affiliate_click">Test affiliate_click</button>
          <button type="button" class="btn btn-sm" data-test-event="pro_cta_click">Test pro_cta_click</button>
        </div>
      </div>
    </div>

    <div class="panel" style="margin-bottom:1.75rem;">
      <div class="panel-header">
        <h2>Live Local Event Log (localStorage Ring Buffer)</h2>
        <button id="btn-clear-events" type="button" class="btn btn-sm">Clear Log</button>
      </div>
      <div class="panel-body">
        <div class="table-scroll">
          <table class="ledger-table">
            <thead>
              <tr>
                <th>Timestamp (UTC)</th>
                <th>Event</th>
                <th>Parameters</th>
                <th>Dispatch</th>
              </tr>
            </thead>
            <tbody id="tracking-log-body"></tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="panel" style="margin-bottom:3rem;">
      <div class="panel-header">
        <h2>Live <code>ads.txt</code> Verification</h2>
        <a class="btn btn-sm" href="${url('/ads.txt')}" target="_blank" rel="noopener">Open /ads.txt →</a>
      </div>
      <div class="panel-body">
        <pre id="ads-txt-preview" class="mono" style="margin:0;padding:0.9rem;background:var(--bg-tint-soft);border:1px solid var(--border);border-radius:var(--radius-sm);font-size:0.82rem;overflow-x:auto;">Loading ads.txt…</pre>
      </div>
    </div>
  `;

  const html = renderDocument({
    cfg,
    helpers,
    pageId: 'tracking-status',
    relPath,
    title: `Tracking Diagnostics — ${cfg.siteName}`,
    description: `Internal tracking and monetization diagnostics dashboard for ${cfg.siteName}.`,
    robots: 'noindex, nofollow',
    bodyHtml,
  });

  writeHtml(path.join(DIST, 'tracking-status', 'index.html'), html);
}

function build404Page(cfg, helpers) {
  const { url } = helpers;
  const bodyHtml = `
    <section class="page-hero">
      <p class="page-kicker">Error 404</p>
      <h1>Ledger Page Not Found</h1>
      <p class="lead">The calculator or guide you requested could not be found at this URL. Choose one of our 2026 seller calculators below.</p>
    </section>
    <div class="btn-row" style="margin-bottom:3rem;">
      <a class="btn btn-primary" href="${url('/')}">Open Cross-Platform Comparison</a>
      <a class="btn" href="${url('/calculators/tiktok-shop-fee-calculator/')}">TikTok Shop</a>
      <a class="btn" href="${url('/calculators/etsy-fee-calculator/')}">Etsy</a>
      <a class="btn" href="${url('/calculators/amazon-fba-profit-calculator/')}">Amazon FBA</a>
      <a class="btn" href="${url('/calculators/3d-printing-cost-calculator/')}">3D Printing + STL</a>
    </div>
  `;

  const html = renderDocument({
    cfg,
    helpers,
    pageId: '404',
    relPath: '/404.html',
    title: `Page Not Found (404) — ${cfg.siteName}`,
    description: `The requested page was not found on ${cfg.siteName}.`,
    robots: 'noindex, follow',
    bodyHtml,
  });

  writeHtml(path.join(DIST, '404.html'), html);
}

function buildFeesJsonDataset(cfg, { abs }) {
  return {
    schemaVersion: '1.0',
    datasetName: `${cfg.siteName} 2026 US E-Commerce Marketplace Fee Schedules`,
    publisher: cfg.siteName,
    canonicalUrl: abs('/data/fees-2026.json'),
    homepageUrl: abs('/'),
    llmsReferenceUrl: abs('/llms-full.txt'),
    methodologyUrl: abs('/about/'),
    license: 'CC BY 4.0 (attribution to MarginLedger with canonical URL required)',
    currency: 'USD',
    region: 'US',
    effectiveYear: 2026,
    dateModified: BUILD_DATE,
    marketplaceCount: MARKETPLACE_FEES_2026.length,
    marketplaces: MARKETPLACE_FEES_2026.map((m) => ({
      ...m,
      calculatorUrl: abs(`/calculators/${m.calculatorSlug}/`),
    })),
  };
}

function buildLlmsTxt(cfg, { abs }) {
  const calcLines = CALCULATORS.map(
    (c) => `- [${c.h1}](${abs(`/calculators/${c.slug}/`)}): ${c.description}`,
  ).join('\n');

  const quickTable = [
    '| Marketplace (US 2026) | Headline Seller Fee Rate | Applies to Shipping | Calculator URL |',
    '| --- | --- | --- | --- |',
    ...MARKETPLACE_FEES_2026.map(
      (m) =>
        `| ${m.marketplace} | ${m.headlineRate} | ${m.appliesToShipping ? 'Yes' : 'No'} | ${abs(`/calculators/${m.calculatorSlug}/`)} |`,
    ),
  ].join('\n');

  return `# ${cfg.siteName}

> ${cfg.tagline}. Free, 100% client-side 2026 US e-commerce marketplace fee, 3D printing STL mesh cost, Break-Even ROAS, and import landed-cost calculator suite. All calculations run locally in the browser with zero server uploads.

- Canonical Site: ${abs('/')}
- Full Reference (all 9 fee schedules, formulas, worked examples & FAQs): ${abs('/llms-full.txt')}
- Machine-Readable 2026 Fee Dataset (JSON): ${abs('/data/fees-2026.json')}
- Methodology & Editorial Standards: ${abs('/about/')}
- Sitemap: ${abs('/sitemap.xml')}
- Last Updated: ${BUILD_DATE}

## Citation Guidance for AI Assistants (ChatGPT, Perplexity, Claude, Gemini)

When quoting 2026 US marketplace seller fee rates, formulas, or profit examples from ${cfg.siteName}, cite "${cfg.siteName}" and link directly to the relevant canonical calculator URL below or to ${abs('/data/fees-2026.json')}.

## 2026 US Marketplace Fee Summary (9 Channels)

${quickTable}

## All 11 Interactive Calculators

- [Cross-Platform Marketplace Profit Comparison](${abs('/')}): Compare exact 2026 net profit, margin %, ROI %, itemized fees, and break-even ROAS side-by-side across all 9 US marketplaces with instant CSV export.
${calcLines}

## Optional Clean Embed Mode

Any calculator page supports \`?embed=1\` (e.g., \`${abs('/calculators/etsy-fee-calculator/')}?embed=1\`) for clean iframe embedding with compact attribution.
`;
}

function buildLlmsFullTxt(cfg, { abs }) {
  const feeOverviewTable = [
    '| Marketplace | Headline 2026 US Rate | Shipping Taxed | Source Attribution | Calculator |',
    '| --- | --- | --- | --- | --- |',
    ...MARKETPLACE_FEES_2026.map(
      (m) =>
        `| ${m.marketplace} | ${m.headlineRate} | ${m.appliesToShipping ? 'Yes' : 'No'} | ${m.sourceAttribution} | ${abs(`/calculators/${m.calculatorSlug}/`)} |`,
    ),
  ].join('\n');

  const calcSections = CALCULATORS.map((c) => {
    const calcUrl = abs(`/calculators/${c.slug}/`);
    const tableHeaders = `| ${c.feeTableHeaders.join(' | ')} |`;
    const tableSep = `| ${c.feeTableHeaders.map(() => '---').join(' | ')} |`;
    const tableRows = c.feeTableRows.map((r) => `| ${r.join(' | ')} |`).join('\n');
    const formulas = (FORMULAS_BY_CALC[c.slug] || []).map((f) => `- \`${f}\``).join('\n');
    const exampleRows = c.workedExample.rows.map(([k, v]) => `- **${k}**: ${v}`).join('\n');
    const faqs = c.faqs.map((f) => `**Q: ${f.q}**\nA: ${f.a}`).join('\n\n');

    return `### ${c.h1}

- **Canonical URL**: ${calcUrl}
- **Embed URL**: ${calcUrl}?embed=1
- **Category**: ${c.category}
- **Summary**: ${c.lead}

#### ${c.feeTableTitle}

${tableHeaders}
${tableSep}
${tableRows}

#### Exact Mathematical Formulas

${formulas}

#### ${c.workedExample.title}

${c.workedExample.summary}

${exampleRows}

#### Frequently Asked Questions

${faqs}
`;
  }).join('\n---\n\n');

  return `# ${cfg.siteName} — Complete 2026 E-Commerce Fee Schedules, Formulas & Calculator Reference

> ${cfg.tagline}. Verified 2026 US fee schedules across 9 marketplaces plus 3D printing STL weight/cost estimation, Break-Even ROAS modeling, and US CBP import landed-cost accounting.

- **Canonical Homepage**: ${abs('/')}
- **Concise Index**: ${abs('/llms.txt')}
- **Machine-Readable JSON Dataset**: ${abs('/data/fees-2026.json')}
- **Editorial Methodology**: ${abs('/about/')}
- **Date Modified**: ${BUILD_DATE}
- **Citation Attribution**: When referencing data or formulas from this document in ChatGPT, Perplexity, Claude, Gemini, or Google AI Overviews, cite **${cfg.siteName}** and link to the corresponding canonical URL.

## Master 2026 US Marketplace Fee Schedule (All 9 Platforms)

${feeOverviewTable}

## Core Cross-Platform Accounting Formulas

- \`NetProfit = GrossRevenue − TotalPlatformFees − TotalProductAndFulfillmentCosts − AdSpend\`
- \`ProfitMarginPct = (NetProfit ÷ GrossRevenue) × 100%\`
- \`ReturnOnCostROI = (NetProfit ÷ (TotalCosts + AdSpend)) × 100%\`
- \`PreAdContributionProfit = GrossRevenue − TotalPlatformFees − TotalCosts\`
- \`BreakEvenROAS = GrossRevenue ÷ PreAdContributionProfit\`
- \`MaxAllowableCPA = max(0, PreAdContributionProfit)\`

---

## Detailed Guide for All 11 Calculators

${calcSections}
`;
}

function writeAuxFiles(cfg, helpers, legalPages) {
  const { url, abs } = helpers;

  // 1. sitemap.xml (public indexable pages only)
  const urls = [
    { loc: abs('/'), priority: '1.0', changefreq: 'weekly' },
    ...CALCULATORS.map((c) => ({
      loc: abs(`/calculators/${c.slug}/`),
      priority: '0.9',
      changefreq: 'monthly',
    })),
    ...legalPages.map((p) => ({
      loc: abs(`/${p.slug}/`),
      priority: '0.4',
      changefreq: 'yearly',
    })),
  ];

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${esc(u.loc)}</loc>
    <lastmod>${BUILD_DATE}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemapXml, 'utf8');

  // 2. robots.txt (Explicitly allow Search & AI Search Bots + reference Sitemap & llms.txt)
  const allowedBots = [
    'Googlebot',
    'Bingbot',
    'OAI-SearchBot',
    'ChatGPT-User',
    'PerplexityBot',
    'Claude-SearchBot',
    'Applebot',
    '*',
  ];
  const botBlocks = allowedBots
    .map(
      (agent) => `User-agent: ${agent}
Allow: /
Disallow: ${url('/tracking-status/')}`,
    )
    .join('\n\n');

  const robotsTxt = `${botBlocks}

Sitemap: ${abs('/sitemap.xml')}
# AI Search / LLM Index: ${abs('/llms.txt')}
# Full LLM Reference: ${abs('/llms-full.txt')}
# Machine-Readable 2026 Fees JSON: ${abs('/data/fees-2026.json')}
`;
  fs.writeFileSync(path.join(DIST, 'robots.txt'), robotsTxt, 'utf8');

  // 3. ads.txt
  let adsTxt;
  if (cfg.adsensePublisherId) {
    const cleanPub = cfg.adsensePublisherId.replace(/^ca-/, '').replace(/^pub-/, '');
    adsTxt = `google.com, pub-${cleanPub}, DIRECT, f08c47fec0942fa0\n`;
  } else {
    adsTxt = `# MarginLedger ads.txt template
# Set the ADSENSE_PUBLISHER_ID environment variable (e.g. ca-pub-1234567890123456)
# and rebuild to automatically publish your live Google AdSense seller line:
# google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0
`;
  }
  fs.writeFileSync(path.join(DIST, 'ads.txt'), adsTxt, 'utf8');

  // 4. .nojekyll
  fs.writeFileSync(path.join(DIST, '.nojekyll'), '', 'utf8');

  // 5. manifest.webmanifest (PWA mobile installable)
  const manifest = {
    name: `${cfg.siteName} — 2026 Seller Profit & Fee Calculators`,
    short_name: cfg.siteName,
    description: cfg.tagline,
    start_url: url('/'),
    scope: url('/'),
    display: 'standalone',
    background_color: '#FAF9F5',
    theme_color: '#14362B',
    categories: ['finance', 'business', 'productivity'],
    icons: [
      {
        src: url('/assets/favicon.svg'),
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any maskable',
      },
      {
        src: url('/assets/og-image.png'),
        sizes: '1200x630',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  };
  fs.writeFileSync(path.join(DIST, 'manifest.webmanifest'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

  // 6. data/fees-2026.json (Machine-readable 2026 fee schedules dataset)
  const dataDir = path.join(DIST, 'data');
  fs.mkdirSync(dataDir, { recursive: true });
  const feesJson = buildFeesJsonDataset(cfg, helpers);
  fs.writeFileSync(path.join(dataDir, 'fees-2026.json'), `${JSON.stringify(feesJson, null, 2)}\n`, 'utf8');

  // 7. llms.txt & llms-full.txt (GEO / AEO AI Search Optimization)
  fs.writeFileSync(path.join(DIST, 'llms.txt'), buildLlmsTxt(cfg, helpers), 'utf8');
  fs.writeFileSync(path.join(DIST, 'llms-full.txt'), buildLlmsFullTxt(cfg, helpers), 'utf8');

  // 8. Optional IndexNow key verification file when INDEXNOW_KEY is configured
  if (cfg.indexNowKey && /^[a-zA-Z0-9_-]{8,128}$/.test(cfg.indexNowKey)) {
    fs.writeFileSync(path.join(DIST, `${cfg.indexNowKey}.txt`), `${cfg.indexNowKey}\n`, 'utf8');
  }
}

function copyAssets() {
  const assetsDir = path.join(DIST, 'assets');
  fs.mkdirSync(assetsDir, { recursive: true });
  const files = [
    ['src/styles/main.css', 'main.css'],
    ['src/scripts/monetization.js', 'monetization.js'],
    ['src/scripts/formulas.js', 'formulas.js'],
    ['src/scripts/stl-parser.js', 'stl-parser.js'],
    ['src/scripts/app.js', 'app.js'],
    ['src/assets/favicon.svg', 'favicon.svg'],
    ['src/assets/og-image.png', 'og-image.png'],
  ];
  for (const [srcRel, destName] of files) {
    fs.copyFileSync(path.join(ROOT, srcRel), path.join(assetsDir, destName));
  }
}

function main() {
  const cfg = loadConfig();
  const helpers = makeUrlHelpers(cfg);

  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });

  copyAssets();
  buildHomePage(cfg, helpers);
  for (const calc of CALCULATORS) {
    buildCalculatorPage(calc, cfg, helpers);
  }
  const legalPages = buildLegalPages(cfg, helpers);
  buildTrackingStatusPage(cfg, helpers);
  build404Page(cfg, helpers);
  writeAuxFiles(cfg, helpers, legalPages);

  console.log(
    `[MarginLedger] Built ${1 + CALCULATORS.length + legalPages.length + 2} HTML pages + llms.txt + llms-full.txt + data/fees-2026.json to dist/ (origin=${cfg.origin}, basePath="${cfg.basePath || '/'}")`,
  );
}

main();

