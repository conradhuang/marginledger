/**
 * MarginLedger — Programmatic SEO Content, 2026 Fee Schedules, Worked Examples & FAQs
 * Every page has unique title, description, H1, fee table, worked example, tips, and 4–5 FAQs.
 */

export const AFFILIATE_PARTNERS = {
  shopify: {
    id: 'shopify',
    name: 'Shopify Direct Storefront',
    cta: 'Start Shopify Free Trial →',
    blurb: 'Keep 97%+ of every repeat order by migrating repeat marketplace buyers to your own zero-commission storefront.',
  },
  shipstation: {
    id: 'shipstation',
    name: 'ShipStation Multi-Channel Shipping',
    cta: 'Compare Carrier Rates →',
    blurb: 'Unlock up to 84% off USPS, UPS, and DHL labels while syncing TikTok Shop, Etsy, eBay, and Shopify orders automatically.',
  },
  quickbooks: {
    id: 'quickbooks',
    name: 'QuickBooks Online for Sellers',
    cta: 'Automate Seller Bookkeeping →',
    blurb: 'Reconcile marketplace payouts, COGS, sales tax, and deductible ad spend automatically before tax season.',
  },
  printify: {
    id: 'printify',
    name: 'Printify On-Demand Fulfillment',
    cta: 'Explore Zero-Inventory Catalog →',
    blurb: 'Test new apparel, mugs, and home-goods niches on Etsy, TikTok Shop, and Shopify without upfront inventory risk.',
  },
  amazonSupplies: {
    id: 'amazon-supplies',
    name: 'Essential Seller Packing Gear',
    cta: 'Shop Shipping Scales & Labels →',
    blurb: 'Accurate 0.1 oz postal scales, 4×6 thermal label printers, and poly mailers cut carrier adjustment fees and packing time.',
  },
};

export const CALCULATORS = [
  {
    slug: 'tiktok-shop-fee-calculator',
    navLabel: 'TikTok Shop',
    kicker: '2026 US Marketplace Schedule',
    h1: 'TikTok Shop Fee & Profit Calculator',
    title: 'TikTok Shop Fee Calculator (2026 US 6% Referral & Affiliate) — MarginLedger',
    description:
      'Calculate 2026 US TikTok Shop 6% referral fees, 5% fine jewelry rates, creator affiliate commissions, amortized sample costs, and exact break-even ROAS.',
    lead: 'Model your true unit economics on TikTok Shop US including the 6% standard referral fee, open/target creator affiliate commissions, free sample seeding overhead, and paid GMV Max ad spend.',
    category: 'marketplace',
    affiliates: ['shipstation', 'shopify', 'quickbooks'],
    feeTableTitle: '2026 TikTok Shop US Seller Fee Schedule',
    feeTableHeaders: ['Fee Component', '2026 US Rate', 'Calculation Basis'],
    feeTableRows: [
      ['Standard Referral Fee', '6.0%', 'Item price + buyer-paid shipping (minus platform discounts)'],
      ['Fine Jewelry & Pre-Owned Luxury', '5.0%', 'Eligible jewelry, watches, and authenticated collectibles'],
      ['Creator Affiliate Commission', '5% – 25% (Seller Set)', 'Item price after seller discounts (open & target collaborations)'],
      ['Sample / Seeding Cost', 'Variable ($/unit)', 'COGS + outbound shipping of free creator samples amortized across sales'],
      ['GMV Max / Paid Shop Ads', 'Variable (% ROAS)', 'Paid traffic spend attributed to Shop Ads campaigns'],
    ],
    workedExample: {
      title: 'Worked Example: $38.00 Skincare Bundle with 12% Creator Commission',
      summary:
        'Suppose you sell a $38.00 bundle with free shipping ($0 charged), $9.50 landed COGS, $4.85 USPS Ground Advantage shipping, $0.65 packaging, a 12% creator affiliate commission, and $0.75/order in amortized sample seeding.',
      rows: [
        ['Gross Order Revenue', '$38.00'],
        ['TikTok Shop Referral Fee (6.0%)', '-$2.28'],
        ['Creator Affiliate Commission (12.0%)', '-$4.56'],
        ['COGS + Shipping + Packaging + Samples', '-$15.75'],
        ['Net Profit (40.6% Margin | 97.8% ROI)', '$15.41'],
      ],
    },
    tips: [
      {
        title: 'Amortize free sample costs into unit COGS',
        body: 'Sending 50 free samples at $14 each costs $700. If that wave generates 700 orders, your real sample cost is $1.00 per unit—always include it before setting affiliate tiers.',
      },
      {
        title: 'Use tiered target collaborations',
        body: 'Keep your Open Collaboration at 8%–10% and reserve 15%–20% commissions for proven creators via Target Collaborations so high-volume clips stay profitable.',
      },
      {
        title: 'Watch the Break-Even ROAS before scaling GMV Max',
        body: 'If your pre-ad contribution margin is 40%, your break-even ROAS is 2.50x. Set GMV Max ROI targets at least 25% above break-even to retain cash flow.',
      },
      {
        title: 'Bundle items to dilute fixed shipping',
        body: 'A 2-pack raises AOV from $24 to $42 while shipping rises by less than $0.80, often expanding net profit margin by 8–12 percentage points.',
      },
    ],
    faqs: [
      {
        q: 'What is the TikTok Shop referral fee in the US for 2026?',
        a: 'TikTok Shop US charges a standard 6.0% referral fee across most product categories, with a reduced 5.0% rate for eligible fine jewelry and pre-owned luxury items. There is no separate credit card processing fee on top of the referral fee.',
      },
      {
        q: 'Does TikTok Shop charge its 6% referral fee on shipping?',
        a: 'Yes. TikTok Shop calculates the referral fee on the customer payment total including item price and buyer-paid shipping, minus platform-funded coupons or subsidies.',
      },
      {
        q: 'How should I factor free creator samples into my profit margin?',
        a: 'Divide total monthly sample expenditure (product COGS plus shipping for all approved sample requests) by your monthly affiliate unit volume. Enter that per-order figure in the Amortized Sample Cost field.',
      },
      {
        q: 'What is a healthy Break-Even ROAS for TikTok Shop ads?',
        a: 'Most consumer brands on TikTok Shop aim for a break-even ROAS under 2.50x (meaning at least a 40% contribution margin before ads). Products under $20 with high shipping weights often exceed 3.5x break-even ROAS and struggle to scale on paid ads.',
      },
    ],
  },
  {
    slug: 'etsy-fee-calculator',
    navLabel: 'Etsy',
    kicker: '2026 US Handmade & Vintage Schedule',
    h1: 'Etsy Fee & Profit Calculator',
    title: 'Etsy Fee Calculator (2026 Listing, 6.5% Transaction & Offsite Ads) — MarginLedger',
    description:
      'Exact 2026 US Etsy fee calculator: $0.20 listing fee, 6.5% transaction fee on item + shipping, 3% + $0.25 Etsy Payments, and 12%/15% Offsite Ads ($100 cap).',
    lead: 'Calculate exact Etsy payouts after listing renewals, the 6.5% transaction fee on item plus shipping, 3% + $0.25 Etsy Payments processing, and mandatory or optional Offsite Ads.',
    category: 'marketplace',
    affiliates: ['printify', 'shipstation', 'shopify'],
    feeTableTitle: '2026 Etsy US Seller Fee Breakdown',
    feeTableHeaders: ['Etsy Fee Type', '2026 US Rate', 'Applies To'],
    feeTableRows: [
      ['Listing / Renewal Fee', '$0.20 per unit', 'Every published listing (4 months) and each auto-renewed quantity sold'],
      ['Transaction Fee', '6.5%', 'Item price + buyer-paid shipping + gift wrap'],
      ['Etsy Payments Processing (US)', '3.0% + $0.25', 'Total order amount paid by buyer (including shipping & tax)'],
      ['Offsite Ads (< $10,000/yr)', '15.0% (Optional)', 'Only orders attributed to Etsy Offsite Ads; capped at $100/order'],
      ['Offsite Ads (≥ $10,000/yr)', '12.0% (Mandatory)', 'Orders attributed to Offsite Ads; capped at $100/order'],
    ],
    workedExample: {
      title: 'Worked Example: $42.00 Custom Ceramic Mug (+ $5.99 Shipping)',
      summary:
        'Selling one $42.00 mug with $5.99 buyer-paid shipping ($47.99 revenue), $11.00 materials/COGS, $6.10 actual USPS shipping, $1.20 box & bubble wrap, without Offsite Ads:',
      rows: [
        ['Total Buyer Payment ($42.00 + $5.99)', '$47.99'],
        ['Listing Fee (1 unit)', '-$0.20'],
        ['Transaction Fee (6.5% of $47.99)', '-$3.12'],
        ['Etsy Payments (3.0% + $0.25)', '-$1.69'],
        ['COGS + Shipping + Packaging', '-$18.30'],
        ['Net Profit (51.4% Margin | 134.9% ROI)', '$24.68'],
      ],
    },
    tips: [
      {
        title: 'Price with a 12% Offsite Ads stress-test',
        body: 'Once your shop crosses $10,000 in trailing 12-month revenue, Offsite Ads become mandatory at 12% on attributed orders. Ensure your margin stays positive even on an Offsite Ads order.',
      },
      {
        title: 'Never under-price "Free Shipping" listings',
        body: 'Because Etsy charges 6.5% + 3% on both item price and shipping, rolling $6 shipping into item price leaves fees identical—just make sure your item price covers the highest US shipping zone.',
      },
      {
        title: 'Offer multi-pack variations',
        body: 'Selling a set of 4 in one listing saves $0.60 in listing renewals and spreads the $0.25 fixed payment fee plus shipping box cost over a larger order.',
      },
      {
        title: 'Build an email insert for repeat buyers',
        body: 'Include a branded care card inviting repeat customers to your own Shopify store for custom reorders—keeping 97% of repeat revenue instead of 78%–90%.',
      },
    ],
    faqs: [
      {
        q: 'What percentage does Etsy take in total per US sale in 2026?',
        a: 'Without Offsite Ads, standard US Etsy sellers pay 9.5% of the total order (6.5% transaction + 3.0% payment processing) plus $0.45 in fixed fees ($0.20 listing + $0.25 payment processing).',
      },
      {
        q: 'Does Etsy charge fees on shipping charges?',
        a: 'Yes. Both the 6.5% transaction fee and the 3.0% Etsy Payments fee apply to buyer-paid shipping charges to prevent sellers from shifting item price into shipping.',
      },
      {
        q: 'When are Etsy Offsite Ads mandatory and what is the maximum fee?',
        a: 'Shops that have earned at least $10,000 USD on Etsy in a 365-day period are automatically enrolled at a discounted 12% rate on attributed sales. Offsite Ads fees are strictly capped at $100 per order.',
      },
      {
        q: 'Do multi-quantity orders trigger multiple $0.20 listing fees?',
        a: 'Yes. Etsy charges an auto-renewal listing fee of $0.20 for each additional unit purchased in a multi-quantity transaction, which this calculator accounts for via the Quantity input.',
      },
    ],
  },
  {
    slug: 'ebay-fee-calculator',
    navLabel: 'eBay',
    kicker: '2026 US Final Value Fee Schedule',
    h1: 'eBay Fee & Profit Calculator',
    title: 'eBay Fee Calculator (2026 13.25% FVF, $0.40 Order Fee & Promoted) — MarginLedger',
    description:
      'Accurate 2026 US eBay fee calculator with category Final Value Fees (13.25% standard, 14.95% media, 8% sneakers), $0.30/$0.40 per-order fee, Top Rated Plus 10% discount, and Promoted Listings.',
    lead: 'Calculate exact eBay seller payouts across standard and specialty categories, including the $0.30/$0.40 per-order threshold, Top Rated Plus discounts, buyer sales tax fee basis, and Promoted Listings.',
    category: 'marketplace',
    affiliates: ['shipstation', 'amazonSupplies', 'quickbooks'],
    feeTableTitle: '2026 eBay US Final Value Fee Schedule (Non-Store Standard)',
    feeTableHeaders: ['Category', 'Final Value Fee', 'Per-Order Fixed Fee'],
    feeTableRows: [
      ['Most Categories (Standard)', '13.25% up to $7,500 (2.35% over)', '$0.30 (≤ $10) / $0.40 (> $10)'],
      ['Books, Movies & Music', '14.95% up to $7,500 (2.35% over)', '$0.30 (≤ $10) / $0.40 (> $10)'],
      ['Guitars & Basses', '6.35% up to $7,500 (2.35% over)', '$0.30 (≤ $10) / $0.40 (> $10)'],
      ['Athletic Shoes ($150+)', '8.0% flat (13.25% under $150)', '$0.40'],
      ['Watches (Tiered)', '15% ≤$1k, 6.5% $1k–$7.5k, 3% >$7.5k', '$0.40'],
    ],
    workedExample: {
      title: 'Worked Example: $65.00 Vintage Camera Lens (+ $8.50 Shipping, 5% Promoted)',
      summary:
        'Selling a $65.00 lens with $8.50 shipping charged ($73.50 revenue), $28.00 sourcing cost, $7.90 actual shipping, $1.10 packing materials, 5% Promoted Listings, and 0% buyer tax estimate:',
      rows: [
        ['Gross Sale ($65.00 + $8.50)', '$73.50'],
        ['Final Value Fee (13.25%)', '-$9.74'],
        ['Per-Order Fixed Fee (> $10)', '-$0.40'],
        ['Promoted Listings (5.0%)', '-$3.68'],
        ['COGS + Actual Shipping + Packaging', '-$37.00'],
        ['Net Profit (30.9% Margin | 55.8% ROI)', '$22.69'],
      ],
    },
    tips: [
      {
        title: 'Account for sales tax in your FVF estimate',
        body: 'eBay assesses Final Value Fees on the total buyer payment INCLUDING state sales tax. Adding a 7% buyer tax estimate reveals an extra ~1% hidden fee drag.',
      },
      {
        title: 'Qualify for Top Rated Plus to save 10% on FVF',
        body: 'Offering 1-day handling and 30-day free returns unlocks a 10% discount on the variable Final Value Fee—reducing 13.25% down to 11.925% effectively.',
      },
      {
        title: 'Watch the $10 order fee cliff',
        body: 'Orders of $10.00 or less pay $0.30 per order, while $10.01+ orders pay $0.40. Low-priced items under $12 lose a disproportionate share to fixed fees and shipping.',
      },
      {
        title: 'Audit Promoted Listings ad rates monthly',
        body: 'eBay suggested ad rates often exceed 9%–12%. Test 2%–4% dynamic caps first—frequently maintaining 85% of impressions at half the fee cost.',
      },
    ],
    faqs: [
      {
        q: 'Why does eBay charge $0.40 instead of $0.30 on most orders?',
        a: 'eBay updated its US per-order fixed fee to $0.40 for orders exceeding $10.00 total, while keeping $0.30 for orders of $10.00 or less.',
      },
      {
        q: 'Does eBay charge Final Value Fees on sales tax and shipping?',
        a: 'Yes. eBay calculates Final Value Fees and Promoted Listings Standard fees on the full transaction total including item price, buyer-paid shipping, handling, and state sales tax.',
      },
      {
        q: 'How does the Top Rated Plus 10% discount work?',
        a: 'Top Rated Plus discounts apply 10% off the variable percentage Final Value Fee only—not the $0.30/$0.40 per-order fee and not Promoted Listings ad fees.',
      },
      {
        q: 'When is an eBay Store subscription worth upgrading to?',
        a: 'A Basic Store lowers Final Value Fees by roughly 0.9%–1.25% in many categories. Once your monthly gross sales exceed roughly $2,500–$3,000, the FVF reduction typically covers the monthly store fee.',
      },
    ],
  },
  {
    slug: 'amazon-fba-profit-calculator',
    navLabel: 'Amazon FBA',
    kicker: '2026 US FBA Fulfillment & Referral',
    h1: 'Amazon FBA Profit & ACOS Calculator',
    title: 'Amazon FBA Profit Calculator (2026 Referral, Size Tiers & Break-Even ACOS) — MarginLedger',
    description:
      'Calculate 2026 Amazon FBA profit margins, category referral fees, size-tier fulfillment fees, monthly storage, PPC spend, and exact Break-Even ACOS.',
    lead: 'Model your Amazon FBA unit economics across 2026 US size tiers, category referral schedules, inbound prep, storage, and Sponsored Products PPC ACOS.',
    category: 'marketplace',
    affiliates: ['quickbooks', 'amazonSupplies', 'shopify'],
    feeTableTitle: '2026 Amazon US FBA Size Tiers & Referral Benchmarks',
    feeTableHeaders: ['FBA Tier / Category', 'Typical 2026 Rate', 'Notes'],
    feeTableRows: [
      ['Standard Referral Fee', '15.0% ($0.30 min)', 'Home, Kitchen, Sports, Toys, Pet Supplies'],
      ['Consumer Electronics / Computers', '8.0% ($0.30 min)', 'Lower referral percentage for tech categories'],
      ['Clothing & Accessories', '17.0% ($0.30 min)', 'Higher return-prone apparel referral schedule'],
      ['Small Standard (≤ 16 oz)', '$3.22 / unit', 'Compact lightweight products under 15" × 12" × 0.75"'],
      ['Large Standard (12–16 oz / 1–2 lb)', '$4.75 – $5.40 / unit', 'Most private-label FBA consumer SKUs'],
      ['Small Oversize (≤ 1 lb)', '$9.73+ / unit', 'Bulky goods exceeding 18" × 14" × 8"'],
    ],
    workedExample: {
      title: 'Worked Example: $34.99 Kitchen Gadget (Large Standard 12–16 oz, 12% PPC ACOS)',
      summary:
        'Selling a $34.99 private-label unit with $7.50 landed COGS, $0.90 inbound FBA freight/prep, $0.40 polybag/label, $4.75 FBA fee, $0.18 storage, and 12% TACOS/ACOS:',
      rows: [
        ['Amazon Selling Price', '$34.99'],
        ['Referral Fee (15.0%)', '-$5.25'],
        ['FBA Fulfillment + Storage ($4.75 + $0.18)', '-$4.93'],
        ['COGS + Inbound + Prep ($7.50 + $0.90 + $0.40)', '-$8.80'],
        ['Amazon PPC Spend (12.0% ACOS)', '-$4.20'],
        ['Net Profit (33.8% Margin | Break-Even ACOS 45.8%)', '$11.81'],
      ],
    },
    tips: [
      {
        title: 'Shrink packaging by 0.2 inches to drop an FBA tier',
        body: 'Reducing package thickness below 0.75" or dimensional weight below 1 lb can save $0.85–$1.53 per unit permanently—often more impactful than negotiating factory COGS.',
      },
      {
        title: 'Track Break-Even ACOS vs TACOS separately',
        body: 'Your Break-Even ACOS equals your pre-ad profit margin. During product launches you may bid at Break-Even ACOS on PPC while watching Total ACOS (TACOS) fall as organic rank climbs.',
      },
      {
        title: 'Budget for Q4 peak storage surcharges',
        body: 'October through December FBA storage rates triple compared to Jan–Sep. Keep inventory aged under 180 days to avoid aged-inventory surcharges.',
      },
      {
        title: 'Verify inbound placement service costs',
        body: 'Include your per-unit inbound shipping and placement split fees in the Inbound Cost field so your projected ROI matches Seller Central disbursements.',
      },
    ],
    faqs: [
      {
        q: 'What is Break-Even ACOS on Amazon FBA?',
        a: 'Break-Even ACOS (Advertising Cost of Sales) is the exact percentage of revenue you can spend on Amazon PPC before losing money on a unit. It equals your pre-advertising profit margin percentage.',
      },
      {
        q: 'What is the minimum Amazon referral fee?',
        a: 'Amazon applies a $0.30 minimum referral fee per item across most standard categories, even if the percentage calculation produces a lower amount.',
      },
      {
        q: 'How much profit margin should an Amazon FBA product target?',
        a: 'Experienced FBA sellers typically target at least 25%–35% net margin before PPC (and 15%–25% net margin after PPC) plus 100%+ ROI on landed inventory cost.',
      },
      {
        q: 'Does this calculator work for FBM (Fulfilled by Merchant) too?',
        a: 'Yes. Enter your own merchant postage and pick/pack cost into the Custom FBA Fee field and set Storage to $0.00 to model Fulfilled by Merchant margins accurately.',
      },
    ],
  },
  {
    slug: 'shopify-profit-calculator',
    navLabel: 'Shopify',
    kicker: '2026 Direct-to-Consumer Economics',
    h1: 'Shopify Profit & Payment Fee Calculator',
    title: 'Shopify Profit Calculator (2026 Basic, Grow, Advanced Fees & Ad CPA) — MarginLedger',
    description:
      'Compare 2026 Shopify Basic (2.9%+30¢), Grow (2.7%+30¢), and Advanced (2.5%+30¢) processing fees, third-party gateway charges, subscription amortization, and Meta/Google Ad CPA.',
    lead: 'Calculate exact DTC unit profit on Shopify across Basic, Grow, and Advanced plans—including third-party payment surcharges, monthly plan amortization, and paid customer acquisition cost (CPA).',
    category: 'marketplace',
    affiliates: ['shopify', 'shipstation', 'quickbooks'],
    feeTableTitle: '2026 Shopify Plan Processing & Third-Party Fee Schedule',
    feeTableHeaders: ['Shopify Plan', 'Shopify Payments (Online)', '3rd-Party Gateway Fee', 'Monthly Rate'],
    feeTableRows: [
      ['Basic', '2.9% + $0.30', '+2.0% per order', '$39 / month'],
      ['Grow (formerly Shopify)', '2.7% + $0.30', '+1.0% per order', '$105 / month'],
      ['Advanced', '2.5% + $0.30', '+0.6% per order', '$399 / month'],
    ],
    workedExample: {
      title: 'Worked Example: $68.00 DTC Apparel Order on Shopify Basic ($14 Ad CPA)',
      summary:
        'Selling a $68.00 hoodie with $6.00 shipping charged ($74.00 revenue), $19.50 COGS, $6.40 actual shipping, $1.10 branded mailer, Shopify Payments Basic (2.9% + $0.30), and $14.00 Meta Ad CPA across 200 monthly orders:',
      rows: [
        ['Gross Order Revenue ($68 + $6)', '$74.00'],
        ['Shopify Payments (2.9% + $0.30)', '-$2.45'],
        ['Amortized Basic Plan ($39 / 200 orders)', '-$0.20'],
        ['COGS + Shipping + Mailer', '-$27.00'],
        ['Paid Ad CPA', '-$14.00'],
        ['Net Profit per Order (41.0% Margin | $6,072/mo)', '$30.36'],
      ],
    },
    tips: [
      {
        title: 'Calculate the exact upgrade break-even point',
        body: 'Upgrading from Basic ($39, 2.9%) to Grow ($105, 2.7%) costs $66/month and saves 0.2% per transaction. It pays for itself purely on card fees once you exceed $33,000/month in gross sales.',
      },
      {
        title: 'Avoid third-party gateway fees whenever possible',
        body: 'Enabling Shopify Payments eliminates the 2.0% Basic third-party surcharge—saving $200 on every $10,000 in store revenue immediately.',
      },
      {
        title: 'Raise AOV with free-shipping thresholds',
        body: 'Setting free shipping 20% above your current AOV encourages bundle add-ons that absorb both the $0.30 fixed fee and your paid Meta/Google CPA.',
      },
      {
        title: 'Track first-order vs repeat-order LTV margin',
        body: 'Many DTC brands break even on the first order after a $25 CPA, then earn 50%+ net margin on zero-CPA email/SMS reorders.',
      },
    ],
    faqs: [
      {
        q: 'What are Shopify’s credit card fees in 2026?',
        a: 'Using Shopify Payments online in the US, Basic charges 2.9% + $0.30, Grow charges 2.7% + $0.30, and Advanced charges 2.5% + $0.30 per transaction.',
      },
      {
        q: 'When does Shopify charge an extra transaction fee?',
        a: 'Shopify only charges extra transaction fees (2.0% Basic, 1.0% Grow, 0.6% Advanced) if you disable Shopify Payments and route credit cards through a third-party gateway.',
      },
      {
        q: 'When should I upgrade from Shopify Basic to Grow or Advanced?',
        a: 'Purely on card rate savings, Basic to Grow breaks even at $33,000/month in online sales ($66 ÷ 0.002), and Grow to Advanced breaks even at $147,000/month ($294 ÷ 0.002).',
      },
      {
        q: 'Does Shopify take a marketplace referral commission like Etsy or Amazon?',
        a: 'No. Shopify charges 0% sales commission when using Shopify Payments—making it dramatically more profitable than 10%–20% marketplaces once you own your traffic or repeat customers.',
      },
    ],
  },
  {
    slug: 'poshmark-fee-calculator',
    navLabel: 'Poshmark',
    kicker: '2026 Resale Commission Schedule',
    h1: 'Poshmark Fee & Earnings Calculator',
    title: 'Poshmark Fee Calculator ($2.95 Flat vs 20% Commission & Shipping Discounts) — MarginLedger',
    description:
      'Calculate exact 2026 Poshmark seller earnings with the $2.95 flat fee under $15, 20% commission at $15+, Offer-to-Likers shipping discounts, and COGS ROI.',
    lead: 'Instantly calculate your exact Poshmark take-home payout, including the $15 fee cliff ($2.95 flat vs 20% commission) and Offer-to-Likers shipping discount deductions.',
    category: 'marketplace',
    affiliates: ['amazonSupplies', 'shipstation', 'quickbooks'],
    feeTableTitle: '2026 Poshmark US Fee Schedule',
    feeTableHeaders: ['Sale Price Tier', 'Poshmark Fee', 'Effective Fee Rate'],
    feeTableRows: [
      ['Sales Under $15.00', '$2.95 flat', '19.7% at $14.99 — up to 59% at $5.00'],
      ['Sales $15.00 and Above', '20.0% of sale price', 'Flat 20.0% across all price points'],
      ['Offer-to-Likers Shipping Discount', '$1.97, $2.97, or $7.97', 'Deducted directly from seller earnings when offered'],
      ['Prepaid Priority Shipping Label', '$0.00 to seller (up to 5 lb)', 'Buyer pays standard shipping unless seller discounts it'],
    ],
    workedExample: {
      title: 'Worked Example: $45.00 Denim Jacket with $1.97 Shipping Discount',
      summary:
        'Reselling a thrifted jacket purchased for $11.00 COGS with $0.50 tissue/thank-you card at $45.00 using a $1.97 Offer-to-Likers shipping discount:',
      rows: [
        ['Listing Sale Price', '$45.00'],
        ['Poshmark Commission (20.0%)', '-$9.00'],
        ['Seller Shipping Discount', '-$1.97'],
        ['Sourcing COGS + Packaging', '-$11.50'],
        ['Net Profit (50.1% Margin | 195.9% ROI)', '$22.53'],
      ],
    },
    tips: [
      {
        title: 'Respect the $15 Poshmark fee cliff',
        body: 'At $14.00 you pay $2.95 (net $11.05 before COGS); at $15.00 you pay $3.00 (net $12.00). Below $10, the $2.95 flat fee exceeds 30%—bundle low-value items instead.',
      },
      {
        title: 'Price 15%–20% above your target for Offer to Likers',
        body: 'Poshmark buyers expect discounted offers plus a $1.97–$2.97 shipping discount. Build that room into your initial listing price so accepted offers hit your ROI floor.',
      },
      {
        title: 'Leverage free USPS Priority supplies',
        body: 'Poshmark labels cover USPS Priority Mail up to 5 lbs, allowing you to use free USPS Priority boxes and envelopes to keep packaging costs near $0.',
      },
      {
        title: 'Cross-list high-margin items to Depop or eBay',
        body: 'On a $100 jacket, Poshmark takes $20.00 whereas Depop US takes ~$3.75 and eBay takes ~$13.65. Cross-listing higher-ticket items dramatically improves annual net profit.',
      },
    ],
    faqs: [
      {
        q: 'How much does Poshmark take from a sale in 2026?',
        a: 'Poshmark charges a flat $2.95 fee for any sale under $15.00, and a flat 20% commission on sales of $15.00 or more.',
      },
      {
        q: 'Does Poshmark charge payment processing fees on top of 20%?',
        a: 'No. Credit card processing and buyer protection are bundled into the single $2.95 or 20% Poshmark fee.',
      },
      {
        q: 'Who pays for shipping on Poshmark?',
        a: 'The buyer pays the standard USPS Priority Mail shipping rate (up to 5 lbs) unless you voluntarily send an Offer to Likers with a discounted or free shipping incentive.',
      },
      {
        q: 'What is the worst price point to sell an item on Poshmark?',
        a: 'Items sold between $5 and $9 suffer effective fee rates of 33% to 59% due to the $2.95 minimum fee. Grouping lower-cost clothing into 2-for-$25 bundles protects your profit.',
      },
    ],
  },
  {
    slug: 'mercari-fee-calculator',
    navLabel: 'Mercari',
    kicker: '2026 US 10% Seller Fee Schedule',
    h1: 'Mercari Fee & Profit Calculator',
    title: 'Mercari Fee Calculator (2026 10% Seller Fee & Break-Even Price) — MarginLedger',
    description:
      'Calculate 2026 Mercari US 10% seller fees, shipping & packaging costs, net profit margin, ROI, and exact break-even listing price.',
    lead: 'Compute your exact 2026 Mercari US net payout under the simplified 10% flat seller fee structure, compare buyer-paid vs free shipping, and find your exact break-even price.',
    category: 'marketplace',
    affiliates: ['shipstation', 'amazonSupplies', 'quickbooks'],
    feeTableTitle: '2026 Mercari US Fee Structure',
    feeTableHeaders: ['Fee Component', '2026 Rate', 'Notes'],
    feeTableRows: [
      ['Mercari Selling Fee', '10.0% flat', 'Applies to item price + buyer-paid shipping on completed sales'],
      ['Payment Processing Fee', '0% separate', 'Included within the 10% seller fee structure'],
      ['Standard Direct Deposit', '$0 (ACH)', 'Free bank transfer payout; Instant Pay incurs a small flat fee'],
      ['Shipping Label', 'Buyer-Paid or Free', 'Pirate Ship / ShipStation often beats Mercari prepaid rates on >1 lb items'],
    ],
    workedExample: {
      title: 'Worked Example: $50.00 Collectible Figure (Buyer Pays $6.99 Shipping)',
      summary:
        'Selling a $50.00 collectible with $6.99 buyer-paid shipping ($56.99 basis, $6.99 label pass-through), $22.00 sourcing cost, and $0.80 box & tape:',
      rows: [
        ['Total Sale Basis ($50.00 + $6.99)', '$56.99'],
        ['Mercari Seller Fee (10.0%)', '-$5.70'],
        ['Shipping Label Cost', '-$6.99'],
        ['Sourcing COGS + Packaging', '-$22.80'],
        ['Net Profit (37.7% Margin | 72.1% ROI)', '$21.50'],
      ],
    },
    tips: [
      {
        title: 'Compare "Ship on Your Own" rates for packages over 1 lb',
        body: 'Mercari prepaid labels are convenient for under 8 oz, but third-party commercial rates through ShipStation frequently save $2–$5 on 1–4 lb boxes.',
      },
      {
        title: 'Leave a 10%–15% Promote buffer in your list price',
        body: 'Mercari’s Promote button drops your price by 5% each time to bump visibility. Starting slightly higher lets you promote twice without eroding target margin.',
      },
      {
        title: 'Weigh packages accurately with packing materials',
        body: 'Carrier weight adjustments are deducted directly from your Mercari balance—always weigh the sealed box on a digital postal scale before selecting a label tier.',
      },
      {
        title: 'Use Direct Deposit instead of Instant Pay',
        body: 'Batching payouts via free ACH direct deposit instead of $3 Instant Pay transfers saves $150+ per year for active part-time resellers.',
      },
    ],
    faqs: [
      {
        q: 'What is Mercari’s seller fee in 2026?',
        a: 'Mercari US charges a flat 10% seller fee on completed orders (replacing the brief 2024 zero-seller-fee experiment), with no separate payment processing fee stacked on top.',
      },
      {
        q: 'Is Mercari cheaper for sellers than eBay and Poshmark?',
        a: 'Yes for most categories. Mercari’s 10% flat fee beats eBay’s standard 13.25% + $0.40 and is half of Poshmark’s 20% commission on items $15 and above.',
      },
      {
        q: 'How is my Mercari break-even price calculated?',
        a: 'Divide your total costs (COGS + seller-paid shipping + packaging) by 0.90. For example, if your costs total $27.00, your break-even selling price is $30.00.',
      },
      {
        q: 'Does offering Free Shipping increase Mercari fees?',
        a: 'When you roll shipping into the item price as Free Shipping, the 10% fee applies to the combined price—identical to when buyer-paid shipping is included in the fee basis. Choose whichever converts faster in your niche.',
      },
    ],
  },
  {
    slug: 'whatnot-depop-fee-calculator',
    navLabel: 'Whatnot vs Depop',
    kicker: '2026 Side-by-Side Platform Comparison',
    h1: 'Whatnot vs. Depop Fee Calculator',
    title: 'Whatnot vs Depop Fee Calculator (2026 8%+2.9% vs 3.3%+45¢) — MarginLedger',
    description:
      'Compare 2026 Whatnot fees (8% commission + 2.9%+$0.30) side-by-side against Depop US (0% selling fee + 3.3%+$0.45 + optional 8% Boosted Listings).',
    lead: 'Compare live-selling Whatnot fees directly against Depop’s US zero-selling-fee model on the exact same item—and see how much profit you save per order and per 100 orders.',
    category: 'marketplace',
    affiliates: ['shipstation', 'amazonSupplies', 'shopify'],
    feeTableTitle: '2026 Whatnot vs. Depop US Fee Comparison',
    feeTableHeaders: ['Fee Line Item', 'Whatnot (US)', 'Depop (US)'],
    feeTableRows: [
      ['Marketplace Commission', '8.0% of item price', '0.0% selling fee (US)'],
      ['Payment Processing Fee', '2.9% + $0.30 (item + shipping)', '3.3% + $0.45 (item + shipping)'],
      ['Optional Boost / Ads', 'Show promotions (variable)', '8.0% Boosted Listings (optional)'],
      ['Combined Base Rate (on $40 + $5 ship)', '$4.81 total fees (~10.7%)', '$1.94 total fees (~4.3%)'],
    ],
    workedExample: {
      title: 'Worked Example: $45.00 Vintage Streetwear Tee (+ $5.00 Shipping)',
      summary:
        'Selling a $45.00 vintage tee with $5.00 buyer shipping ($50.00 gross), $14.00 sourcing cost, $4.75 actual shipping, and $0.50 poly mailer (Depop unboosted):',
      rows: [
        ['Whatnot Fees (8% of $45 + 2.9%+$0.30 of $50)', '-$5.35 → Net $25.40'],
        ['Depop US Fees (0% + 3.3%+$0.45 of $50)', '-$2.10 → Net $28.65'],
        ['Per-Order Advantage (Depop Unboosted)', '+$3.25 saved per order'],
        ['100-Order Profit Difference', '+$325.00 more net profit'],
      ],
    },
    tips: [
      {
        title: 'Weigh sell-through velocity against Whatnot’s 8% commission',
        body: 'Depop saves 6%–7% in fees per item, but a strong Whatnot live show can clear 60 items in 2 hours—use Whatnot for high-volume inventory turns and Depop for patient top-dollar grails.',
      },
      {
        title: 'Toggle Depop Boosted Listings carefully',
        body: 'Adding Depop’s 8% Boosted Listings fee raises total Depop fees to 11.3% + $0.45—actually slightly higher than Whatnot’s 10.9% + $0.30!',
      },
      {
        title: 'Use bundled shipping on Whatnot shows',
        body: 'Whatnot’s automatic buyer shipping bundling encourages multi-item wins per customer, reducing per-item packaging labor and boosting average basket value.',
      },
      {
        title: 'Track per-hour profit, not just per-unit margin',
        body: 'Include prep, steaming, photography, and live show hosting hours when deciding which channel earns the highest return on your time.',
      },
    ],
    faqs: [
      {
        q: 'What are Whatnot’s seller fees in 2026?',
        a: 'Whatnot charges an 8% commission on the item selling price plus a 2.9% + $0.30 payment processing fee applied to the total order including shipping and tax.',
      },
      {
        q: 'Does Depop really charge 0% selling fees in the US?',
        a: 'Yes. Depop removed its 10% selling fee for US listings; US sellers now pay only the 3.3% + $0.45 payment processing fee unless they opt into 8% Boosted Listings.',
      },
      {
        q: 'Is Depop still cheaper than Whatnot if I use Boosted Listings?',
        a: 'No. With Depop’s optional 8% Boosted Listings enabled, total Depop fees reach 11.3% + $0.45—making Whatnot (8% item + 2.9% + $0.30) slightly lower in fee cost.',
      },
      {
        q: 'Which platform is better for trading cards vs vintage clothing?',
        a: 'Whatnot dominates live breaks, sports/TCG cards, sneakers, and rapid estate-sale clearances. Depop excels for curated Y2K, streetwear, and vintage apparel where buyers search specific styles.',
      },
    ],
  },
  {
    slug: '3d-printing-cost-calculator',
    navLabel: '3D Printing + STL',
    kicker: 'Maker Pricing & Local STL Analyzer',
    h1: '3D Printing Cost & STL Weight Calculator',
    title: '3D Printing Cost Calculator & Client-Side STL Volume/Gram Estimator — MarginLedger',
    description:
      'Free 3D printing pricing calculator with 100% browser-based binary & ASCII .STL volume/weight parser (PLA, PETG, ABS, TPU, Resin), electricity, depreciation, failure buffer, and Etsy/Shopify markup.',
    lead: 'Drop any binary or ASCII .STL file right in your browser (zero server upload) to compute exact mesh volume and filament weight—then calculate electricity, machine depreciation, failure buffer, labor, and profitable Etsy/Shopify retail pricing.',
    category: 'specialty',
    affiliates: ['shopify', 'amazonSupplies', 'quickbooks'],
    feeTableTitle: 'Common 3D Printing Filament & Resin Density Reference',
    feeTableHeaders: ['Material', 'Density (g/cm³)', 'Typical Spool Cost', 'Best Use Cases'],
    feeTableRows: [
      ['PLA / PLA+', '1.24 g/cm³', '$16 – $26 / kg', 'Desk organizers, miniatures, display props, Etsy decor'],
      ['PETG', '1.27 g/cm³', '$18 – $28 / kg', 'Functional brackets, planters, outdoor/heat-resistant parts'],
      ['ABS / ASA', '1.04 g/cm³', '$20 – $32 / kg', 'Automotive clips, enclosures, durable mechanical housings'],
      ['TPU (Flexible)', '1.21 g/cm³', '$26 – $42 / kg', 'Gaskets, drone bumpers, phone cases, vibration dampeners'],
      ['Standard Photopolymer Resin', '1.15 g/cm³', '$24 – $45 / kg', 'Tabletop miniatures, jewelry masters, high-detail prototypes'],
    ],
    workedExample: {
      title: 'Worked Example: 65g PLA Planter (4.5 hr Print Sold on Etsy at 3× Markup)',
      summary:
        'Using $22/kg PLA, 150W average draw at $0.16/kWh, a $699 printer over 3,000 hr lifespan, 10% print failure buffer, 12 min labor at $25/hr, and $1.25 box/insert sold on Etsy:',
      rows: [
        ['Filament Material (65g @ $22/kg)', '$1.43'],
        ['Electricity (150W × 4.5h @ $0.16/kWh)', '$0.11'],
        ['Machine Depreciation ($699 / 3,000h × 4.5h)', '$1.05'],
        ['Failure Buffer (10% of print cost)', '$0.26'],
        ['Labor (12m @ $25/hr) + Packaging ($1.25)', '$6.25'],
        ['Total Landed Cost → Recommended Etsy Retail (3× + fees)', '$9.10 → $30.66'],
      ],
    },
    tips: [
      {
        title: 'Price for hourly machine profit, not just filament cost',
        body: 'Filament is rarely your largest cost—print bed time is. Track Hourly Machine Profit ($/hr) and prioritize designs earning at least $2.50–$5.00 per printer hour.',
      },
      {
        title: 'Always include a 10%–15% failure & maintenance buffer',
        body: 'Nozzle clogs, bed adhesion failures, and filament purge towers silently eat 8%–15% of every spool. Baking a failure buffer into unit cost protects your margin.',
      },
      {
        title: 'Use STL shell + infill estimates before slicing',
        body: 'Our browser STL analyzer estimates shell volume from exact mesh surface area and wall thickness plus interior infill—giving instant quote estimates without opening a slicer.',
      },
      {
        title: 'Gross up your retail price for marketplace fees',
        body: 'If you want to keep a true 3× markup after Etsy’s 9.5% + $0.45 fees, divide (Target Net + $0.45) by 0.905 instead of simply adding 9.5% on top.',
      },
    ],
    faqs: [
      {
        q: 'Are my .STL files uploaded to a server?',
        a: 'Never. MarginLedger parses both binary and ASCII .STL files 100% locally inside your browser using JavaScript DataView and signed-tetrahedron geometry math. Your proprietary CAD designs never leave your device.',
      },
      {
        q: 'How accurately does the STL parser estimate filament weight?',
        a: 'It computes exact mathematical mesh volume (cm³) and surface area (cm²), then models wall shell volume (surface area × wall thickness) plus interior infill percentage and material density. Actual sliced grams typically fall within 5%–10% depending on support structures and infill pattern.',
      },
      {
        q: 'How much electricity does a 3D printer really cost per hour?',
        a: 'A modern FDM printer averages 100W–180W after initial bed warm-up. At $0.16/kWh, a 5-hour print uses roughly 0.75 kWh—just $0.12 in electricity. Labor and printer depreciation almost always dwarf power cost.',
      },
      {
        q: 'What markup multiplier should I use for 3D printed Etsy products?',
        a: 'Most profitable print farms price at 3× to 4× total landed cost (including labor and depreciation) for retail, and 2× for wholesale or local B2B batch runs.',
      },
    ],
  },
  {
    slug: 'break-even-roas-calculator',
    navLabel: 'Break-Even ROAS',
    kicker: 'Paid Acquisition Unit Economics',
    h1: 'Break-Even ROAS & Max CPA Calculator',
    title: 'Break-Even ROAS Calculator (Max CPA, Target Profit ROAS & Sensitivity Table) — MarginLedger',
    description:
      'Calculate exact Break-Even ROAS, maximum allowable CPA, Target Profit ROAS, and model monthly ad profit across ROAS scenarios for Meta, TikTok, and Google Ads.',
    lead: 'Determine the exact Return on Ad Spend (ROAS) required to break even on Meta, TikTok, and Google Ads—plus your target ROAS for desired net margin and a dynamic monthly profit sensitivity table.',
    category: 'specialty',
    affiliates: ['shopify', 'quickbooks', 'shipstation'],
    feeTableTitle: 'Contribution Margin to Break-Even ROAS Reference Table',
    feeTableHeaders: ['Pre-Ad Contribution Margin %', 'Break-Even ROAS', 'Target ROAS (for 15% Net Margin)'],
    feeTableRows: [
      ['25% Margin', '4.00×', '10.00× (Very difficult to scale on paid social)'],
      ['35% Margin', '2.86×', '5.00× (Requires high-intent search or strong LTV)'],
      ['50% Margin', '2.00×', '2.86× (Healthy DTC paid acquisition sweet spot)'],
      ['65% Margin', '1.54×', '2.00× (Strong scaling headroom on Meta & TikTok)'],
      ['75% Margin', '1.33×', '1.67× (Premium brand / digital / high-markup goods)'],
    ],
    workedExample: {
      title: 'Worked Example: $65.00 AOV Brand Targeting 20% Net Profit Margin',
      summary:
        'With $65.00 AOV, $18.00 landed COGS, $6.50 fulfillment, and 2.9% + $0.30 payment fee ($2.19), your pre-ad contribution margin is $38.31 (58.9%):',
      rows: [
        ['Pre-Ad Contribution Margin', '$38.31 (58.9%)'],
        ['Break-Even ROAS ($65.00 ÷ $38.31)', '1.70×'],
        ['Max Allowable CPA (Zero Profit)', '$38.31'],
        ['Target Profit (20% of $65.00)', '$13.00 / order'],
        ['Target ROAS ($65.00 ÷ $25.31) & Target CPA', '2.57× | $25.31 CPA'],
      ],
    },
    tips: [
      {
        title: 'Never optimize ad accounts using gross revenue ROAS alone',
        body: 'Two SKUs at 2.5× ROAS can behave completely differently: a 60% margin SKU prints cash while a 35% margin SKU loses money on every click.',
      },
      {
        title: 'Improve AOV to cut Break-Even ROAS effortlessly',
        body: 'Adding a $15 low-COGS upsell at checkout raises contribution dollars without increasing fixed shipping or payment fees—instantly dropping your required ROAS.',
      },
      {
        title: 'Separate blended MER from platform-reported ROAS',
        body: 'Ad platforms frequently double-count view-through conversions. Compare your Marketing Efficiency Ratio (Total Revenue ÷ Total Ad Spend) against your Break-Even ROAS weekly.',
      },
      {
        title: 'Factor in returns and refund rates',
        body: 'If your apparel store has a 12% return rate, add roughly 12% to effective COGS/shipping so your ad spend targets remain profitable after refunds.',
      },
    ],
    faqs: [
      {
        q: 'What is the exact formula for Break-Even ROAS?',
        a: 'Break-Even ROAS equals 1 divided by your Pre-Ad Contribution Margin Percentage (or Average Order Value divided by Pre-Ad Contribution Margin in dollars).',
      },
      {
        q: 'How is Target Profit ROAS different from Break-Even ROAS?',
        a: 'Break-Even ROAS leaves $0 net profit on the first order. Target Profit ROAS subtracts your desired net profit dollars per order from contribution margin first, showing the ROAS needed to actually pocket that margin.',
      },
      {
        q: 'What is Max Allowable CPA?',
        a: 'Max Allowable Cost Per Acquisition (CPA) is the dollar equivalent of Break-Even ROAS: it equals your exact pre-ad profit per order (AOV minus COGS, shipping, and transaction fees).',
      },
      {
        q: 'Why does the calculator show "Unprofitable" if my target margin exceeds contribution margin?',
        a: 'If your pre-ad margin is 35% and you request a 40% net profit margin after ads, there is no positive ad budget left to achieve it. You must either lower COGS, raise AOV, or reduce your target margin.',
      },
    ],
  },
  {
    slug: 'import-tariff-landed-cost-calculator',
    navLabel: 'Import Landed Cost',
    kicker: '2026 US Customs, Duty & Tariff Modeling',
    h1: 'Import Tariff & Landed Cost Calculator',
    title: 'Import Tariff & Landed Cost Calculator (FOB, Freight, Duty & Section 301) — MarginLedger',
    description:
      'Calculate exact US landed cost per unit from FOB price, ocean/air freight, marine insurance, MFN customs duty %, Section 301/reciprocal tariffs %, customs brokerage, and 2×/3×/4× retail pricing.',
    lead: 'Convert supplier FOB quotes into true warehouse-ready landed cost per unit—accounting for international freight, insurance, base MFN duty, Section 301/reciprocal tariffs, and customs brokerage.',
    category: 'specialty',
    affiliates: ['quickbooks', 'shipstation', 'shopify'],
    feeTableTitle: '2026 US Import Landed Cost Components (CBP FOB Valuation)',
    feeTableHeaders: ['Cost Layer', 'Typical Range', 'Valuation / Allocation Rule'],
    feeTableRows: [
      ['Supplier FOB Unit Price', 'Base (100%)', 'Factory invoice price delivered to origin port'],
      ['Ocean / Air Freight', '8% – 35% of FOB', 'Total shipment freight ÷ order quantity'],
      ['Marine Cargo Insurance', '0.3% – 0.8%', 'Applied to FOB + Freight value'],
      ['Base MFN Customs Duty', '0% – 16.5%', 'HTS code general rate assessed by US CBP on FOB value'],
      ['Section 301 / Reciprocal Tariffs', '7.5% – 25%+ (Varies)', 'Additional tariff surcharge assessed on FOB value'],
      ['Customs Brokerage, ISF & Drayage', '$250 – $650 / shipment', 'Fixed entry & port clearance fees ÷ order quantity'],
    ],
    workedExample: {
      title: 'Worked Example: 500 Units @ $8.50 FOB (5.5% MFN + 25% Section 301 Tariff)',
      summary:
        'Importing 500 units at $8.50 FOB ($4,250 factory invoice) with $1,450 ocean freight, 0.5% insurance, 5.5% MFN duty, 25% additional tariff, $325 customs brokerage, and $0.45 domestic prep:',
      rows: [
        ['Unit FOB Cost', '$8.50'],
        ['Unit Freight ($1,450 ÷ 500) + Insurance', '$2.96'],
        ['MFN Duty (5.5%) + Additional Tariff (25.0%)', '$2.60'],
        ['Customs Brokerage ($325 ÷ 500) + Prep ($0.45)', '$1.10'],
        ['Exact Landed Cost per Unit (1.78× FOB)', '$15.15'],
        ['Recommended 3× Keystone Retail Price', '$45.45'],
      ],
    },
    tips: [
      {
        title: 'Never confuse FOB quote with COGS in marketplace calculators',
        body: 'In the worked example above, an $8.50 FOB factory quote becomes $15.15 landed—78% higher! Always plug your true Landed Cost into Amazon FBA or Shopify margin calculators.',
      },
      {
        title: 'Verify your 10-digit HTSUS code before ordering',
        body: 'Small material or classification differences can shift base MFN duty by 10%+ or determine whether Section 301 exclusions apply. Ask a licensed US customs broker to confirm your HTS code.',
      },
      {
        title: 'Watch fixed brokerage drag on small trial runs',
        body: 'A $350 customs entry fee adds $3.50/unit on a 100-unit test order, but only $0.35/unit on a 1,000-unit container shipment.',
      },
      {
        title: 'Price for at least 3× landed cost on retail channels',
        body: 'A 3× keystone multiplier provides a 66.7% gross margin—leaving enough room for 15% marketplace fees, 15%–20% ad spend, and 25%+ net profit.',
      },
    ],
    faqs: [
      {
        q: 'Does US Customs assess tariffs on FOB value or CIF (FOB + Freight)?',
        a: 'Unlike the EU and UK (which assess duty on CIF), US Customs and Border Protection (CBP) generally assesses ad valorem duties and Section 301 tariffs on the FOB / transaction value of the merchandise, excluding international ocean/air freight and marine insurance.',
      },
      {
        q: 'What is included in true Landed Cost per unit?',
        a: 'True landed cost includes supplier unit FOB price, international freight, cargo insurance, base MFN customs duties, any additional Section 301 or reciprocal tariffs, customs brokerage/port fees, and domestic receiving or prep costs.',
      },
      {
        q: 'What is the Landed Cost Multiplier?',
        a: 'It is the ratio of your final warehouse-ready Landed Cost divided by your factory FOB quote. Most US consumer imports fall between 1.25× and 1.85× FOB depending on tariff exposure and carton volume.',
      },
      {
        q: 'How do I set a safe retail price from my landed cost?',
        a: 'For direct-to-consumer or marketplace sales, aim for at least 3× landed cost (Keystone) or use our Marketplace-Safe row, which solves the exact retail price required to earn a 30% net margin after a 15% referral fee.',
      },
    ],
  },
];

export const HOME_DATA = {
  title: 'MarginLedger — Cross-Platform Marketplace Fee & Profit Calculator (2026)',
  description:
    'Compare exact 2026 net profit, profit margins, ROI, itemized fees, and break-even ROAS side-by-side across TikTok Shop, Etsy, eBay, Amazon FBA, Shopify, Poshmark, Mercari, Whatnot & Depop.',
  kicker: '2026 Cross-Platform Seller Ledger',
  h1: 'Compare True Net Profit Across Every Major Marketplace',
  lead: 'Enter your selling price, landed COGS, shipping, and ad commission once to compare net profit, margin, ROI, itemized 2026 fees, and break-even ROAS side-by-side—with instant CSV export and shareable links.',
  affiliates: ['shopify', 'shipstation', 'quickbooks', 'printify'],
  faqs: [
    {
      q: 'Which marketplace has the lowest seller fees in 2026?',
      a: 'Among owned storefronts, Shopify Basic (2.9% + $0.30) charges the lowest transaction fees. Among discovery marketplaces with built-in buyer traffic, Depop US (3.3% + $0.45 unboosted) and TikTok Shop US (6.0% standard referral) carry the lowest base fees.',
    },
    {
      q: 'Are 2026 fee updates included in these calculations?',
      a: 'Yes. MarginLedger reflects 2026 US schedules including TikTok Shop’s 6% standard referral fee, Etsy’s 6.5% transaction + 3%+$0.25 payments, eBay’s 13.25% FVF + $0.40 per-order fee, Mercari’s 10% flat seller fee, Poshmark’s $2.95/20% split, and Depop US’s 0% selling fee.',
    },
    {
      q: 'Can I share a specific product scenario with my team or business partner?',
      a: 'Yes. Click "Copy Share Link" to copy a URL with all your calculator inputs encoded in query parameters, or click "Export CSV" to download the full itemized ledger for spreadsheets.',
    },
    {
      q: 'How is Break-Even ROAS calculated across platforms?',
      a: 'Break-Even ROAS divides total order revenue by your pre-advertising profit (revenue minus platform fees, COGS, shipping, and packaging). Any paid ad campaign delivering a higher ROAS generates positive net profit.',
    },
  ],
};
