/**
 * MarginLedger — Legal, Trust, Methodology & Contact Editorial Content
 */

export function getLegalPages(config) {
  const email = config.contactEmail || 'hello@marginledger.com';
  const siteName = config.siteName || 'MarginLedger';

  return [
    {
      slug: 'about',
      navLabel: 'About',
      kicker: 'Editorial Standards & Methodology',
      h1: `About ${siteName}`,
      title: `About ${siteName} — Fee Methodology & Editorial Standards`,
      description: `Learn how ${siteName} researches, verifies, and models 2026 e-commerce marketplace fees, 3D printing production costs, ROAS thresholds, and US import landed costs.`,
      bodyHtml: `
        <h2>Built for Real Seller Unit Economics</h2>
        <p>${siteName} is an independent financial utility suite built for online sellers, DTC operators, resellers, and 3D printing makers. Most online fee calculators hide critical cost layers—such as shipping fee taxation, creator sample seeding, Offsite Ads caps, machine depreciation, or Section 301 import tariffs—leading sellers to scale unprofitable SKUs.</p>
        <p>Every calculator in ${siteName} uses transparent, line-by-line accounting formulas verified against official 2026 US marketplace schedules and tested by an automated mathematical verification suite on every release.</p>

        <h2>Our Verification Methodology</h2>
        <ul>
          <li><strong>Primary Schedule Audits:</strong> We verify commission tiers, fixed per-order thresholds, payment processing fees, and FBA fulfillment tiers directly against official seller documentation for TikTok Shop, Etsy, eBay, Amazon Seller Central, Shopify, Poshmark, Mercari, Whatnot, and Depop.</li>
          <li><strong>100% Client-Side Computation:</strong> All calculations—including binary and ASCII <code>.STL</code> 3D mesh volume parsing—execute strictly inside your browser. Neither your pricing spreadsheets nor your CAD models are ever uploaded to a server.</li>
          <li><strong>Zero Hidden Biases:</strong> Fee formulas are strictly deterministic and never altered by commercial relationships. See our <a href="{{BASE}}/affiliate-disclosure/">Affiliate Disclosure</a> for full transparency on how we keep these tools free.</li>
        </ul>

        <h2>Open Machine-Readable Dataset &amp; Citation</h2>
        <p>Researchers, e-commerce analysts, spreadsheets, and AI search assistants can access our structured 2026 US marketplace fee dataset and full Markdown formula reference directly:</p>
        <ul>
          <li><a href="{{BASE}}/data/fees-2026.json"><code>/data/fees-2026.json</code></a> — Machine-readable JSON dataset covering all 9 major US marketplace fee schedules with source attribution and modification dates.</li>
          <li><a href="{{BASE}}/llms.txt"><code>/llms.txt</code></a> and <a href="{{BASE}}/llms-full.txt"><code>/llms-full.txt</code></a> — Concise and full Markdown references covering all 11 calculators, exact formulas, and 2026 fee tables.</li>
        </ul>

        <h2>Spot a Fee Schedule Change?</h2>
        <p>Marketplaces revise fee tiers periodically. If you notice a category rate change or want to request a new specialty calculator, email us at <a href="mailto:${email}">${email}</a> and we will audit and update the schedule promptly.</p>
      `,
    },
    {
      slug: 'privacy-policy',
      navLabel: 'Privacy Policy',
      kicker: 'GDPR, CCPA & Local Processing',
      h1: 'Privacy Policy',
      title: `Privacy Policy — ${siteName}`,
      description: `${siteName} privacy policy explaining zero-upload browser calculations, Google Consent Mode v2, analytics, advertising cookies, and your privacy controls.`,
      bodyHtml: `
        <p><strong>Effective Date:</strong> January 1, 2026</p>
        <p>${siteName} respects your privacy and is designed to function with minimal data collection. All profit, margin, ROAS, landed-cost, and <code>.STL</code> 3D mesh calculations run locally inside your web browser.</p>

        <h2>1. Zero File Uploads</h2>
        <p>When you drag and drop an <code>.STL</code> file into our 3D Printing Cost Calculator, the file is read locally via the browser FileReader/ArrayBuffer API. Your files are never transmitted over the network or stored on any server.</p>

        <h2>2. Local Browser Storage</h2>
        <p>We use browser <code>localStorage</code> strictly to remember your privacy consent choices (<code>ml_consent_v1</code>) and a local diagnostic event log (<code>ml_event_log_v1</code>). You can clear this data at any time through your browser settings.</p>

        <h2>3. Consent Mode v2, Analytics & Advertising</h2>
        <p>${siteName} implements <strong>Google Consent Mode v2</strong> with analytics and advertising storage set to <code>denied</code> by default until you make a choice in our consent bar.</p>
        <ul>
          <li><strong>Analytics (Opt-In):</strong> When enabled and consented, we may use Google Analytics 4 (with IP anonymization) and Microsoft Clarity to understand which calculators are most useful and improve usability.</li>
          <li><strong>Cookieless Aggregate Metrics:</strong> We may also use privacy-friendly, cookieless pageview counting (GoatCounter) that does not track individuals across sites.</li>
          <li><strong>Advertising (Opt-In):</strong> When configured and consented, Google AdSense may display relevant advertisements. You can manage or revoke your preferences at any time via the <em>Cookie &amp; Privacy Preferences</em> link in the site footer.</li>
        </ul>

        <h2>4. Your Rights (GDPR &amp; CCPA/CPRA)</h2>
        <p>Depending on your jurisdiction, you have the right to opt out of non-essential cookies, request deletion of any personal data you emailed to us, and control advertising personalization. To exercise these rights, contact <a href="mailto:${email}">${email}</a>.</p>
      `,
    },
    {
      slug: 'terms',
      navLabel: 'Terms of Use',
      kicker: 'Disclaimers & Usage Terms',
      h1: 'Terms of Use',
      title: `Terms of Use — ${siteName}`,
      description: `Terms of use, financial calculation disclaimers, and intellectual property notice for ${siteName}.`,
      bodyHtml: `
        <p><strong>Last Updated:</strong> January 1, 2026</p>
        <p>By accessing or using ${siteName}, you agree to these Terms of Use. If you do not agree, please discontinue use of the site.</p>

        <h2>1. Informational Estimates Only</h2>
        <p>All calculators, fee tables, tariff estimates, and worked examples on ${siteName} are provided strictly for informational and planning purposes. Marketplace fee policies, shipping carrier surcharges, sales tax rules, and US customs tariff schedules (including HTSUS and Section 301 rates) change frequently and vary by account tier, product category, and jurisdiction.</p>
        <p><strong>No Professional Advice:</strong> Nothing on ${siteName} constitutes accounting, tax, legal, or licensed customs brokerage advice. Always verify final disbursements inside your official seller portal and consult a qualified CPA or licensed customs broker for binding decisions.</p>

        <h2>2. Limitation of Liability</h2>
        <p>${siteName} is provided on an "as is" and "as available" basis without warranties of any kind. We are not liable for any lost profits, pricing errors, carrier adjustments, or customs penalties resulting from reliance on calculator outputs.</p>

        <h2>3. Intellectual Property</h2>
        <p>All original editorial guides, calculators, layout design, and branding belong to ${siteName}. You may freely export CSV tables and share calculator links for your internal business operations.</p>
      `,
    },
    {
      slug: 'affiliate-disclosure',
      navLabel: 'Affiliate Disclosure',
      kicker: 'FTC Transparency Statement',
      h1: 'Affiliate & Advertising Disclosure',
      title: `Affiliate Disclosure — ${siteName}`,
      description: `FTC-compliant disclosure of affiliate partnerships and advertising that fund ${siteName}'s free seller calculators.`,
      bodyHtml: `
        <h2>How ${siteName} Stays 100% Free</h2>
        <p>In accordance with Federal Trade Commission (FTC) guidelines (16 CFR Part 255), ${siteName} discloses that we participate in affiliate marketing programs and contextual display advertising.</p>
        <p>When you click certain outbound links to commerce software or seller supplies—such as <strong>Shopify</strong>, <strong>Printify</strong>, <strong>QuickBooks</strong>, <strong>ShipStation</strong>, or <strong>Amazon</strong>—and start a paid subscription or complete a qualifying purchase, ${siteName} may earn a referral commission at <strong>no additional cost to you</strong>.</p>

        <h2>Amazon Associates Statement</h2>
        <p>As an Amazon Associate, ${siteName} may earn from qualifying purchases made through tagged product supply links.</p>

        <h2>Editorial Independence</h2>
        <p>Affiliate relationships never influence our marketplace fee formulas, comparison rankings, or editorial guides. All marketplace profit comparisons are calculated strictly from published 2026 fee rates and the exact inputs you enter.</p>
      `,
    },
    {
      slug: 'contact',
      navLabel: 'Contact',
      kicker: 'Fee Corrections & Partnerships',
      h1: `Contact ${siteName}`,
      title: `Contact ${siteName} — Fee Updates & Support`,
      description: `Contact ${siteName} to report a marketplace fee schedule update, suggest a new seller calculator, or inquire about partnerships.`,
      bodyHtml: `
        <h2>Get in Touch</h2>
        <p>We welcome fee-schedule corrections, new calculator requests, bug reports, and commercial inquiries from e-commerce operators and maker communities.</p>
        <div class="worked-example">
          <h3>Direct Editorial &amp; Support Desk</h3>
          <p>Email: <a href="mailto:${email}"><strong>${email}</strong></a></p>
          <p>Typical response time: 1–2 business days.</p>
        </div>

        <h2>Reporting a Fee Update</h2>
        <p>To help us verify and ship a fee update quickly, please include:</p>
        <ul>
          <li>The marketplace name and product category affected</li>
          <li>A link to the official 2026 seller announcement or fee policy page</li>
          <li>The calculator URL on ${siteName} where you noticed the discrepancy</li>
        </ul>
      `,
    },
  ];
}
