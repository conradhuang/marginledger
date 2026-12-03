# MarginLedger

**Publication-grade e-commerce marketplace fee, 3D printing STL cost, Break-Even ROAS, and import landed-cost calculator suite.**

- **Zero external npm dependencies** — Pure Node.js static site generator (`scripts/build.mjs`) outputting semantic HTML, Vanilla CSS, and Vanilla ES Modules into `dist/`.
- **100% client-side execution** — Including binary & ASCII `.STL` 3D mesh volume/surface-area parsing directly in the browser with zero server uploads.
- **Monetization & Consent Mode v2 ready** — Built-in Google Consent Mode v2, GA4 custom events, Microsoft Clarity, GoatCounter, Google AdSense (`ads.txt` auto-generated), contextual B2B/commerce affiliates, and an internal `/tracking-status/` diagnostics dashboard.

## Included Tools & Pages

1. **Cross-Platform Marketplace Fee & Profit Calculator (`/`)** — Side-by-side net profit, margin %, ROI %, Break-Even ROAS, horizontal profit bar chart, CSV export, and shareable URL state across 9 platforms.
2. **8 Dedicated 2026 Marketplace Fee Calculators**:
   - `/calculators/tiktok-shop-fee-calculator/`
   - `/calculators/etsy-fee-calculator/`
   - `/calculators/ebay-fee-calculator/`
   - `/calculators/amazon-fba-profit-calculator/`
   - `/calculators/shopify-profit-calculator/`
   - `/calculators/poshmark-fee-calculator/`
   - `/calculators/mercari-fee-calculator/`
   - `/calculators/whatnot-depop-fee-calculator/`
3. **3 High-Intent Specialty Calculators**:
   - `/calculators/3d-printing-cost-calculator/` (with client-side Binary & ASCII `.STL` parser)
   - `/calculators/break-even-roas-calculator/` (with dynamic monthly ad-spend sensitivity table)
   - `/calculators/import-tariff-landed-cost-calculator/` (US CBP FOB valuation + Section 301/reciprocal tariffs)
4. **Trust, Legal & Diagnostics**: `/about/`, `/privacy-policy/`, `/terms/`, `/affiliate-disclosure/`, `/contact/`, `/tracking-status/` (`noindex, nofollow`), `404.html`, `sitemap.xml`, `robots.txt`, `ads.txt`, `.nojekyll`.

## Local Build & Verification

```bash
# Build dist/ (defaults to origin=https://conradhuang.github.io, basePath=/marginledger)
node scripts/build.mjs

# Run all formula unit tests, binary/ASCII STL parser tests & full dist/ SEO/link audit
node scripts/verify.mjs

# Build for a custom root domain (e.g. https://marginledger.com/)
SITE_ORIGIN=https://marginledger.com SITE_BASE_PATH=/ node scripts/build.mjs
SITE_ORIGIN=https://marginledger.com SITE_BASE_PATH=/ node scripts/verify.mjs
```

To preview locally at `http://localhost:8080/marginledger/`, you can serve a folder symlink or build with `SITE_BASE_PATH=/`:

```bash
SITE_BASE_PATH=/ node scripts/build.mjs
python3 -m http.server 8080 --directory dist
```

## GitHub Pages Deployment & Repository Variables

1. In your GitHub repository, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Push to `main` (or trigger **Actions → Build, Verify & Deploy MarginLedger to GitHub Pages** manually).
3. Configure any of the following optional **Settings → Secrets and variables → Actions → Variables** to activate tracking and monetization without modifying code:

| Repository Variable | Example Value | Effect |
| --- | --- | --- |
| `SITE_ORIGIN` | `https://conradhuang.github.io` | Canonical, OpenGraph, and sitemap origin |
| `SITE_BASE_PATH` | `/marginledger` (or `/` for custom domain) | Prefix for all internal links, assets, and sitemap URLs |
| `GA4_MEASUREMENT_ID` | `G-XXXXXXXXXX` | Enables Google Analytics 4 (Consent Mode v2 compliant) |
| `CLARITY_PROJECT_ID` | `abcd1234ef` | Enables Microsoft Clarity heatmaps & session replay |
| `GOATCOUNTER_SITE` | `marginledger` | Enables privacy-friendly cookieless GoatCounter stats |
| `GSC_VERIFICATION` | `google-verification-token` | Injects `<meta name="google-site-verification">` |
| `ADSENSE_PUBLISHER_ID` | `ca-pub-1234567890123456` | Reveals CLS-safe AdSense slots & writes live `dist/ads.txt` |
| `AMAZON_AFFILIATE_TAG` | `marginledger-20` | Appends Associates tag to seller packing-supply links |
| `AFFILIATE_SHOPIFY_URL` | `https://shopify.pxf.io/...` | Custom Shopify affiliate referral URL |
| `AFFILIATE_PRINTIFY_URL` | `https://try.printify.com/...` | Custom Printify affiliate referral URL |
| `AFFILIATE_QUICKBOOKS_URL` | `https://quickbooks.intuit.com/...` | Custom QuickBooks affiliate referral URL |
| `AFFILIATE_SHIPSTATION_URL` | `https://www.shipstation.com/...` | Custom ShipStation affiliate referral URL |
| `PRO_CHECKOUT_URL` | `https://gumroad.com/l/...` | Displays optional Pro Multi-SKU Workbook CTA card |
| `CONTACT_EMAIL` | `hello@marginledger.com` | Contact & legal policy email address |

## Verifying Analytics & Monetization Live

After deploying, visit `https://<your-domain><basePath>/tracking-status/` (excluded from search indexing via `noindex, nofollow` and `robots.txt`) to:
- Inspect live configuration status for GA4, Clarity, GoatCounter, GSC, AdSense, `ads.txt`, and affiliates.
- Click the **Send Test Event** buttons (`tool_calculated`, `platform_compared`, `stl_parsed`, `csv_exported`, `affiliate_click`, `pro_cta_click`) and verify events appear in the local ring buffer and GA4 Realtime view.
