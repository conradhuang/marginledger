/**
 * MarginLedger — Pure Financial & Marketplace Fee Formulas (2026 US Schedules)
 * Zero dependencies. Shared identically between browser UI and Node.js verification suite.
 */

export function clampNum(val, min = 0, max = Number.POSITIVE_INFINITY) {
  const n = Number(val);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

export function round2(val) {
  return Math.round((Number(val) + Number.EPSILON) * 100) / 100;
}

export function calcCoreMetrics({ revenue, totalFees, totalCosts, adSpend = 0 }) {
  const netProfit = revenue - totalFees - totalCosts - adSpend;
  const profitMarginPct = revenue > 0 ? (netProfit / revenue) * 100 : 0;
  const investedCapital = totalCosts + adSpend;
  const roiPct = investedCapital > 0 ? (netProfit / investedCapital) * 100 : 0;

  // Contribution margin BEFORE ad spend determines Break-Even ROAS
  const preAdProfit = revenue - totalFees - totalCosts;
  const breakEvenRoas = preAdProfit > 0 && revenue > 0 ? revenue / preAdProfit : null;
  const maxAllowableCpa = Math.max(0, preAdProfit);

  return {
    revenue: round2(revenue),
    totalFees: round2(totalFees),
    totalCosts: round2(totalCosts),
    adSpend: round2(adSpend),
    preAdProfit: round2(preAdProfit),
    netProfit: round2(netProfit),
    profitMarginPct: round2(profitMarginPct),
    roiPct: round2(roiPct),
    breakEvenRoas: breakEvenRoas !== null ? round2(breakEvenRoas) : null,
    maxAllowableCpa: round2(maxAllowableCpa),
  };
}

/**
 * 1. TikTok Shop (US 2026)
 * Standard referral: 6% on (itemPrice + shippingCharged)
 * Fine jewelry / pre-owned luxury: 5%
 */
export function calcTikTokShop(input = {}) {
  const price = clampNum(input.price ?? 35);
  const shippingCharged = clampNum(input.shippingCharged ?? 0);
  const cogs = clampNum(input.cogs ?? 9);
  const shippingCost = clampNum(input.shippingCost ?? 4.75);
  const packaging = clampNum(input.packaging ?? 0.65);
  const category = input.category || 'standard';
  const affiliatePct = clampNum(input.affiliatePct ?? 10, 0, 80);
  const sampleCost = clampNum(input.sampleCost ?? 0.5);
  const adPct = clampNum(input.adPct ?? 0, 0, 100);

  const revenue = price + shippingCharged;
  const referralRate = category === 'jewelry' ? 0.05 : 0.06;
  const referralFee = revenue * referralRate;
  const affiliateFee = price * (affiliatePct / 100);
  const adSpend = revenue * (adPct / 100);

  const totalFees = referralFee + affiliateFee;
  const totalCosts = cogs + shippingCost + packaging + sampleCost;

  return {
    platform: 'TikTok Shop',
    slug: 'tiktok-shop-fee-calculator',
    ...calcCoreMetrics({ revenue, totalFees, totalCosts, adSpend }),
    itemized: [
      { label: `Referral Fee (${(referralRate * 100).toFixed(0)}%)`, amount: round2(referralFee) },
      { label: `Creator Affiliate (${affiliatePct.toFixed(1)}%)`, amount: round2(affiliateFee) },
      ...(sampleCost > 0 ? [{ label: 'Amortized Sample Cost', amount: round2(sampleCost) }] : []),
      ...(adSpend > 0 ? [{ label: `Paid Ads (${adPct.toFixed(1)}%)`, amount: round2(adSpend) }] : []),
    ],
  };
}

/**
 * 2. Etsy (US 2026)
 * $0.20 listing + 6.5% transaction on (price + shipping) + 3% + $0.25 payment processing
 * Optional Offsite Ads: 0%, 12% (> $10k/yr), or 15% (< $10k/yr), capped at $100/order
 */
export function calcEtsy(input = {}) {
  const price = clampNum(input.price ?? 35);
  const shippingCharged = clampNum(input.shippingCharged ?? 4.99);
  const cogs = clampNum(input.cogs ?? 9);
  const shippingCost = clampNum(input.shippingCost ?? 4.75);
  const packaging = clampNum(input.packaging ?? 0.65);
  const quantity = Math.max(1, Math.floor(clampNum(input.quantity ?? 1, 1, 1000)));
  const offsiteAdsRate = clampNum(input.offsiteAdsRate ?? 0, 0, 15);
  const adPct = clampNum(input.adPct ?? 0, 0, 100);

  const revenue = price * quantity + shippingCharged;
  const listingFee = 0.2 * quantity;
  const transactionFee = revenue * 0.065;
  const processingFee = revenue > 0 ? revenue * 0.03 + 0.25 : 0;
  const offsiteAdsFee = offsiteAdsRate > 0 ? Math.min(100, revenue * (offsiteAdsRate / 100)) : 0;
  const adSpend = revenue * (adPct / 100);

  const totalFees = listingFee + transactionFee + processingFee + offsiteAdsFee;
  const totalCosts = cogs * quantity + shippingCost + packaging;

  return {
    platform: 'Etsy',
    slug: 'etsy-fee-calculator',
    ...calcCoreMetrics({ revenue, totalFees, totalCosts, adSpend }),
    itemized: [
      { label: `Listing Fee (${quantity} × $0.20)`, amount: round2(listingFee) },
      { label: 'Transaction Fee (6.5%)', amount: round2(transactionFee) },
      { label: 'Etsy Payments (3% + $0.25)', amount: round2(processingFee) },
      ...(offsiteAdsFee > 0
        ? [{ label: `Offsite Ads (${offsiteAdsRate}%, $100 cap)`, amount: round2(offsiteAdsFee) }]
        : []),
      ...(adSpend > 0 ? [{ label: `Etsy Ads (${adPct.toFixed(1)}%)`, amount: round2(adSpend) }] : []),
    ],
  };
}

/**
 * 3. eBay (US 2026)
 * Category FVF + $0.30 (<= $10) or $0.40 (> $10) per order
 * Optional Top Rated Plus (10% discount on variable FVF), buyer sales tax %, Promoted Listings %
 */
export function calcEbay(input = {}) {
  const price = clampNum(input.price ?? 35);
  const shippingCharged = clampNum(input.shippingCharged ?? 5.99);
  const cogs = clampNum(input.cogs ?? 9);
  const shippingCost = clampNum(input.shippingCost ?? 5.25);
  const packaging = clampNum(input.packaging ?? 0.65);
  const category = input.category || 'standard';
  const topRatedPlus = Boolean(input.topRatedPlus);
  const buyerTaxPct = clampNum(input.buyerTaxPct ?? 0, 0, 20);
  const promotedPct = clampNum(input.promotedPct ?? 0, 0, 50);

  const revenue = price + shippingCharged;
  const buyerTax = revenue * (buyerTaxPct / 100);
  const feeBasis = revenue + buyerTax;

  let variableFvf = 0;
  let rateLabel = '13.25%';
  if (category === 'media') {
    variableFvf = Math.min(feeBasis, 7500) * 0.1495 + Math.max(0, feeBasis - 7500) * 0.0235;
    rateLabel = '14.95%';
  } else if (category === 'guitars') {
    variableFvf = Math.min(feeBasis, 7500) * 0.0635 + Math.max(0, feeBasis - 7500) * 0.0235;
    rateLabel = '6.35%';
  } else if (category === 'sneakers') {
    if (price >= 150) {
      variableFvf = feeBasis * 0.08;
      rateLabel = '8.0%';
    } else {
      variableFvf = feeBasis * 0.1325;
      rateLabel = '13.25% (<$150)';
    }
  } else if (category === 'watches') {
    const tier1 = Math.min(feeBasis, 1000) * 0.15;
    const tier2 = Math.min(Math.max(0, feeBasis - 1000), 6500) * 0.065;
    const tier3 = Math.max(0, feeBasis - 7500) * 0.03;
    variableFvf = tier1 + tier2 + tier3;
    rateLabel = '15%/6.5%/3%';
  } else {
    variableFvf = Math.min(feeBasis, 7500) * 0.1325 + Math.max(0, feeBasis - 7500) * 0.0235;
    rateLabel = '13.25%';
  }

  const trpDiscount = topRatedPlus ? variableFvf * 0.1 : 0;
  const finalVariableFvf = variableFvf - trpDiscount;
  const perOrderFee = revenue > 0 ? (feeBasis <= 10 ? 0.3 : 0.4) : 0;
  const promotedFee = feeBasis * (promotedPct / 100);

  const totalFees = finalVariableFvf + perOrderFee;
  const totalCosts = cogs + shippingCost + packaging;

  return {
    platform: 'eBay',
    slug: 'ebay-fee-calculator',
    ...calcCoreMetrics({ revenue, totalFees, totalCosts, adSpend: promotedFee }),
    itemized: [
      { label: `Final Value Fee (${rateLabel})`, amount: round2(variableFvf) },
      ...(trpDiscount > 0 ? [{ label: 'Top Rated Plus (-10% FVF)', amount: round2(-trpDiscount) }] : []),
      { label: `Per-Order Fee (${feeBasis <= 10 ? '≤$10' : '>$10'})`, amount: round2(perOrderFee) },
      ...(promotedFee > 0 ? [{ label: `Promoted Listings (${promotedPct.toFixed(1)}%)`, amount: round2(promotedFee) }] : []),
    ],
  };
}

/**
 * 4. Amazon FBA (US 2026)
 * Category referral % ($0.30 min) + FBA size-tier fulfillment + monthly storage + PPC ACOS
 */
export const AMAZON_FBA_TIERS = {
  small_std: { label: 'Small Standard (≤ 16 oz)', fee: 3.22 },
  large_std_8oz: { label: 'Large Standard (≤ 8 oz)', fee: 3.86 },
  large_std_1lb: { label: 'Large Standard (12–16 oz)', fee: 4.75 },
  large_std_2lb: { label: 'Large Standard (1–2 lb)', fee: 5.4 },
  large_std_3lb: { label: 'Large Standard (2–3 lb)', fee: 6.1 },
  small_oversize: { label: 'Small Oversize (≤ 1 lb)', fee: 9.73 },
};

export function calcAmazonFba(input = {}) {
  const price = clampNum(input.price ?? 35);
  const cogs = clampNum(input.cogs ?? 9);
  const inboundCost = clampNum(input.inboundCost ?? 0.85);
  const packaging = clampNum(input.packaging ?? 0.45);
  const category = input.category || 'standard';
  const sizeTier = input.sizeTier || 'large_std_1lb';
  const customFbaFee = input.customFbaFee !== undefined && input.customFbaFee !== '' ? clampNum(input.customFbaFee) : null;
  const storageFee = clampNum(input.storageFee ?? 0.18);
  const ppcAcosPct = clampNum(input.ppcAcosPct ?? 0, 0, 100);

  const revenue = price;

  let referralFee = 0;
  let refLabel = '15%';
  if (category === 'electronics') {
    referralFee = price * 0.08;
    refLabel = '8%';
  } else if (category === 'apparel') {
    referralFee = price * 0.17;
    refLabel = '17%';
  } else if (category === 'beauty_low') {
    referralFee = price <= 10 ? price * 0.08 : price * 0.15;
    refLabel = price <= 10 ? '8% (≤$10)' : '15%';
  } else if (category === 'furniture') {
    referralFee = Math.min(price, 200) * 0.15 + Math.max(0, price - 200) * 0.1;
    refLabel = '15%/10%';
  } else {
    referralFee = price * 0.15;
    refLabel = '15%';
  }
  if (revenue > 0) referralFee = Math.max(0.3, referralFee);

  const fbaFee = customFbaFee !== null ? customFbaFee : (AMAZON_FBA_TIERS[sizeTier]?.fee ?? 4.75);
  const adSpend = revenue * (ppcAcosPct / 100);

  const totalFees = referralFee + fbaFee + storageFee;
  const totalCosts = cogs + inboundCost + packaging;
  const core = calcCoreMetrics({ revenue, totalFees, totalCosts, adSpend });
  const breakEvenAcosPct = revenue > 0 ? round2((core.preAdProfit / revenue) * 100) : 0;

  return {
    platform: 'Amazon FBA',
    slug: 'amazon-fba-profit-calculator',
    ...core,
    breakEvenAcosPct,
    itemized: [
      { label: `Referral Fee (${refLabel})`, amount: round2(referralFee) },
      { label: 'FBA Fulfillment Fee', amount: round2(fbaFee) },
      { label: 'Monthly Storage / Unit', amount: round2(storageFee) },
      ...(adSpend > 0 ? [{ label: `Amazon PPC (${ppcAcosPct.toFixed(1)}% ACOS)`, amount: round2(adSpend) }] : []),
    ],
  };
}

/**
 * 5. Shopify (US 2026)
 * Basic: 2.9% + $0.30 (+2.0% 3rd party, $39/mo)
 * Grow:  2.7% + $0.30 (+1.0% 3rd party, $105/mo)
 * Adv:   2.5% + $0.30 (+0.6% 3rd party, $399/mo)
 */
export const SHOPIFY_PLANS = {
  basic: { label: 'Basic (2.9% + $0.30)', rate: 0.029, fixed: 0.3, thirdParty: 0.02, monthly: 39 },
  grow: { label: 'Grow (2.7% + $0.30)', rate: 0.027, fixed: 0.3, thirdParty: 0.01, monthly: 105 },
  advanced: { label: 'Advanced (2.5% + $0.30)', rate: 0.025, fixed: 0.3, thirdParty: 0.006, monthly: 399 },
};

export function calcShopify(input = {}) {
  const price = clampNum(input.price ?? 35);
  const shippingCharged = clampNum(input.shippingCharged ?? 4.99);
  const cogs = clampNum(input.cogs ?? 9);
  const shippingCost = clampNum(input.shippingCost ?? 4.75);
  const packaging = clampNum(input.packaging ?? 0.65);
  const planKey = input.plan || 'basic';
  const useThirdParty = Boolean(input.useThirdParty);
  const adCpa = clampNum(input.adCpa ?? 0);
  const adPct = clampNum(input.adPct ?? 0, 0, 100);
  const monthlyOrders = clampNum(input.monthlyOrders ?? 0);

  const plan = SHOPIFY_PLANS[planKey] || SHOPIFY_PLANS.basic;
  const revenue = price + shippingCharged;
  const paymentFee = revenue > 0 ? revenue * plan.rate + plan.fixed : 0;
  const thirdPartyFee = useThirdParty ? revenue * plan.thirdParty : 0;
  const planAmortized = monthlyOrders > 0 ? plan.monthly / monthlyOrders : 0;
  const adSpend = adCpa + revenue * (adPct / 100);

  const totalFees = paymentFee + thirdPartyFee + planAmortized;
  const totalCosts = cogs + shippingCost + packaging;
  const core = calcCoreMetrics({ revenue, totalFees, totalCosts, adSpend });

  return {
    platform: 'Shopify',
    slug: 'shopify-profit-calculator',
    ...core,
    monthlyNetProfit: monthlyOrders > 0 ? round2(core.netProfit * monthlyOrders) : null,
    itemized: [
      { label: `Shopify Payments (${(plan.rate * 100).toFixed(1)}% + $0.30)`, amount: round2(paymentFee) },
      ...(thirdPartyFee > 0
        ? [{ label: `3rd-Party Provider Fee (${(plan.thirdParty * 100).toFixed(1)}%)`, amount: round2(thirdPartyFee) }]
        : []),
      ...(planAmortized > 0
        ? [{ label: `Plan Amortization ($${plan.monthly}/${monthlyOrders} ord)`, amount: round2(planAmortized) }]
        : []),
      ...(adSpend > 0 ? [{ label: 'Ad Spend / CPA', amount: round2(adSpend) }] : []),
    ],
  };
}

/**
 * 6. Poshmark (US 2026)
 * $2.95 flat for sales < $15.00; 20% for sales >= $15.00
 */
export function calcPoshmark(input = {}) {
  const price = clampNum(input.price ?? 35);
  const cogs = clampNum(input.cogs ?? 9);
  const shippingDiscount = clampNum(input.shippingDiscount ?? 0);
  const packaging = clampNum(input.packaging ?? 0.5);
  const adSpend = clampNum(input.adSpend ?? 0);

  const revenue = price;
  const commission = price === 0 ? 0 : price < 15 ? 2.95 : price * 0.2;
  const totalFees = commission + shippingDiscount;
  const totalCosts = cogs + packaging;

  return {
    platform: 'Poshmark',
    slug: 'poshmark-fee-calculator',
    ...calcCoreMetrics({ revenue, totalFees, totalCosts, adSpend }),
    effectiveFeePct: revenue > 0 ? round2((commission / revenue) * 100) : 0,
    feeTierLabel: price < 15 ? '$2.95 flat (<$15)' : '20% standard ($15+)',
    itemized: [
      { label: `Poshmark Fee (${price < 15 ? '$2.95 flat' : '20%'})`, amount: round2(commission) },
      ...(shippingDiscount > 0 ? [{ label: 'Seller Shipping Discount', amount: round2(shippingDiscount) }] : []),
      ...(adSpend > 0 ? [{ label: 'Promoted Closet Spend', amount: round2(adSpend) }] : []),
    ],
  };
}

/**
 * 7. Mercari (US 2026)
 * 10% flat seller fee on completed sale (item price + buyer-paid shipping)
 */
export function calcMercari(input = {}) {
  const price = clampNum(input.price ?? 35);
  const shippingCharged = clampNum(input.shippingCharged ?? 0);
  const cogs = clampNum(input.cogs ?? 9);
  const shippingCost = clampNum(input.shippingCost ?? 4.75);
  const packaging = clampNum(input.packaging ?? 0.5);
  const adPct = clampNum(input.adPct ?? 0, 0, 100);

  const revenue = price + shippingCharged;
  const sellerFee = revenue * 0.1;
  const adSpend = revenue * (adPct / 100);
  const totalFees = sellerFee;
  const totalCosts = cogs + shippingCost + packaging;

  // Break-even item price when shippingCharged = 0
  const breakEvenPrice = round2(totalCosts / 0.9);

  return {
    platform: 'Mercari',
    slug: 'mercari-fee-calculator',
    ...calcCoreMetrics({ revenue, totalFees, totalCosts, adSpend }),
    breakEvenPrice,
    itemized: [
      { label: 'Mercari Seller Fee (10%)', amount: round2(sellerFee) },
      ...(adSpend > 0 ? [{ label: `Promo / Ads (${adPct.toFixed(1)}%)`, amount: round2(adSpend) }] : []),
    ],
  };
}

/**
 * 8A. Whatnot (US 2026)
 * 8% commission on item price + 2.9% + $0.30 payment processing on (item + shipping)
 */
export function calcWhatnot(input = {}) {
  const price = clampNum(input.price ?? 35);
  const shippingCharged = clampNum(input.shippingCharged ?? 4.5);
  const cogs = clampNum(input.cogs ?? 9);
  const shippingCost = clampNum(input.shippingCost ?? 4.5);
  const packaging = clampNum(input.packaging ?? 0.5);
  const adPct = clampNum(input.adPct ?? 0, 0, 100);

  const revenue = price + shippingCharged;
  const commission = price * 0.08;
  const processingFee = revenue > 0 ? revenue * 0.029 + 0.3 : 0;
  const adSpend = revenue * (adPct / 100);

  const totalFees = commission + processingFee;
  const totalCosts = cogs + shippingCost + packaging;

  return {
    platform: 'Whatnot',
    slug: 'whatnot-depop-fee-calculator',
    ...calcCoreMetrics({ revenue, totalFees, totalCosts, adSpend }),
    itemized: [
      { label: 'Whatnot Commission (8%)', amount: round2(commission) },
      { label: 'Payment Processing (2.9% + $0.30)', amount: round2(processingFee) },
      ...(adSpend > 0 ? [{ label: `Show Promotion (${adPct.toFixed(1)}%)`, amount: round2(adSpend) }] : []),
    ],
  };
}

/**
 * 8B. Depop (US 2026)
 * 0% selling fee + 3.3% + $0.45 payment processing + optional 8% Boosted Listings
 */
export function calcDepop(input = {}) {
  const price = clampNum(input.price ?? 35);
  const shippingCharged = clampNum(input.shippingCharged ?? 4.5);
  const cogs = clampNum(input.cogs ?? 9);
  const shippingCost = clampNum(input.shippingCost ?? 4.5);
  const packaging = clampNum(input.packaging ?? 0.5);
  const boosted = Boolean(input.boosted);
  const adPct = clampNum(input.adPct ?? 0, 0, 100);

  const revenue = price + shippingCharged;
  const processingFee = revenue > 0 ? revenue * 0.033 + 0.45 : 0;
  const boostedFee = boosted ? revenue * 0.08 : 0;
  const adSpend = boostedFee + revenue * (adPct / 100);

  const totalFees = processingFee;
  const totalCosts = cogs + shippingCost + packaging;

  return {
    platform: 'Depop (US)',
    slug: 'whatnot-depop-fee-calculator',
    ...calcCoreMetrics({ revenue, totalFees, totalCosts, adSpend }),
    itemized: [
      { label: 'Depop Selling Fee (0% US)', amount: 0 },
      { label: 'Payment Processing (3.3% + $0.45)', amount: round2(processingFee) },
      ...(boostedFee > 0 ? [{ label: 'Boosted Listings (8%)', amount: round2(boostedFee) }] : []),
    ],
  };
}

/**
 * Cross-Platform Comparison (Home Page) — compares all 9 major marketplaces side-by-side
 */
export function compareAllPlatforms(input = {}) {
  const price = clampNum(input.price ?? 39.99);
  const shippingCharged = clampNum(input.shippingCharged ?? 4.99);
  const cogs = clampNum(input.cogs ?? 10);
  const shippingCost = clampNum(input.shippingCost ?? 4.75);
  const packaging = clampNum(input.packaging ?? 0.65);
  const adPct = clampNum(input.adPct ?? 10, 0, 80);
  const shopifyPlan = input.shopifyPlan || 'basic';
  const etsyOffsiteAds = clampNum(input.etsyOffsiteAds ?? 0, 0, 15);
  const amazonSizeTier = input.amazonSizeTier || 'large_std_1lb';

  const results = [
    calcShopify({ price, shippingCharged, cogs, shippingCost, packaging, plan: shopifyPlan, adPct }),
    calcDepop({ price, shippingCharged, cogs, shippingCost, packaging, boosted: false, adPct }),
    calcTikTokShop({
      price,
      shippingCharged,
      cogs,
      shippingCost,
      packaging,
      affiliatePct: adPct,
      sampleCost: 0,
      adPct: 0,
    }),
    calcEtsy({ price, shippingCharged, cogs, shippingCost, packaging, offsiteAdsRate: etsyOffsiteAds, adPct }),
    calcMercari({ price, shippingCharged, cogs, shippingCost, packaging, adPct }),
    calcWhatnot({ price, shippingCharged, cogs, shippingCost, packaging, adPct }),
    calcEbay({ price, shippingCharged, cogs, shippingCost, packaging, promotedPct: adPct }),
    calcAmazonFba({
      price: price + shippingCharged,
      cogs,
      inboundCost: 0.75,
      packaging,
      sizeTier: amazonSizeTier,
      storageFee: 0.18,
      ppcAcosPct: adPct,
    }),
    calcPoshmark({
      price,
      cogs,
      shippingDiscount: 0,
      packaging,
      adSpend: price * (adPct / 100),
    }),
  ];

  return results;
}

/**
 * 9. 3D Printing Cost & Pricing Calculator
 */
export const FILAMENT_DENSITIES = {
  pla: { label: 'PLA (1.24 g/cm³)', density: 1.24 },
  petg: { label: 'PETG (1.27 g/cm³)', density: 1.27 },
  abs: { label: 'ABS (1.04 g/cm³)', density: 1.04 },
  tpu: { label: 'TPU (1.21 g/cm³)', density: 1.21 },
  resin: { label: 'Standard Resin (1.15 g/cm³)', density: 1.15 },
};

export function calc3DPrinting(input = {}) {
  const spoolPrice = clampNum(input.spoolPrice ?? 22);
  const weightGrams = clampNum(input.weightGrams ?? 65);
  const printerWatts = clampNum(input.printerWatts ?? 150);
  const electricityRate = clampNum(input.electricityRate ?? 0.16);
  const printHours = clampNum(input.printHours ?? 4.5);
  const printerCost = clampNum(input.printerCost ?? 699);
  const lifespanHours = Math.max(1, clampNum(input.lifespanHours ?? 3000, 1));
  const failurePct = clampNum(input.failurePct ?? 10, 0, 80);
  const laborMinutes = clampNum(input.laborMinutes ?? 12);
  const laborHourlyRate = clampNum(input.laborHourlyRate ?? 25);
  const hardwareCost = clampNum(input.hardwareCost ?? 1.25);
  const markupMultiplier = clampNum(input.markupMultiplier ?? 3.0, 1, 20);
  const channel = input.channel || 'etsy';

  const materialCost = (weightGrams / 1000) * spoolPrice;
  const electricityCost = (printerWatts / 1000) * printHours * electricityRate;
  const depreciationCost = (printerCost / lifespanHours) * printHours;
  const laborCost = (laborMinutes / 60) * laborHourlyRate;

  const printProductionCost = materialCost + electricityCost + depreciationCost;
  const failureBuffer = printProductionCost * (failurePct / 100);
  const totalUnitCost = printProductionCost + failureBuffer + laborCost + hardwareCost;

  // Channel fee parameters
  const channels = {
    direct: { label: 'Direct / Local Cash (0%)', pct: 0, fixed: 0 },
    shopify: { label: 'Shopify Basic (2.9% + $0.30)', pct: 0.029, fixed: 0.3 },
    etsy: { label: 'Etsy Standard (9.5% + $0.45)', pct: 0.095, fixed: 0.45 },
    amazon: { label: 'Amazon Handmade/Std (15%)', pct: 0.15, fixed: 0 },
  };
  const ch = channels[channel] || channels.etsy;

  const targetRetailBeforeFees = totalUnitCost * markupMultiplier;
  // Gross-up price so seller keeps the full markup after marketplace fees
  const recommendedRetailPrice = (targetRetailBeforeFees + ch.fixed) / (1 - ch.pct);
  const channelFee = recommendedRetailPrice * ch.pct + ch.fixed;
  const netProfit = recommendedRetailPrice - channelFee - totalUnitCost;
  const profitMarginPct = recommendedRetailPrice > 0 ? (netProfit / recommendedRetailPrice) * 100 : 0;
  const hourlyMachineProfit = printHours > 0 ? netProfit / printHours : 0;
  const wholesalePrice = totalUnitCost * 2;

  return {
    materialCost: round2(materialCost),
    electricityCost: round2(electricityCost),
    depreciationCost: round2(depreciationCost),
    failureBuffer: round2(failureBuffer),
    laborCost: round2(laborCost),
    hardwareCost: round2(hardwareCost),
    totalUnitCost: round2(totalUnitCost),
    channelLabel: ch.label,
    channelFee: round2(channelFee),
    wholesalePrice: round2(wholesalePrice),
    recommendedRetailPrice: round2(recommendedRetailPrice),
    netProfit: round2(netProfit),
    profitMarginPct: round2(profitMarginPct),
    hourlyMachineProfit: round2(hourlyMachineProfit),
  };
}

/**
 * 10. Break-Even ROAS & Ad Spend Sensitivity Calculator
 */
export function calcBreakEvenRoas(input = {}) {
  const aov = clampNum(input.aov ?? 65);
  const cogs = clampNum(input.cogs ?? 18);
  const shipping = clampNum(input.shipping ?? 6.5);
  const feePct = clampNum(input.feePct ?? 2.9, 0, 90);
  const fixedFee = clampNum(input.fixedFee ?? 0.3);
  const targetMarginPct = clampNum(input.targetMarginPct ?? 20, 0, 95);
  const monthlyAdBudget = clampNum(input.monthlyAdBudget ?? 3000);

  const variableFee = aov * (feePct / 100) + fixedFee;
  const contributionMargin = aov - cogs - shipping - variableFee;
  const contributionMarginPct = aov > 0 ? (contributionMargin / aov) * 100 : 0;
  const breakEvenRoas = contributionMargin > 0 ? aov / contributionMargin : null;
  const maxAllowableCpa = Math.max(0, contributionMargin);

  const targetProfitDollars = aov * (targetMarginPct / 100);
  const targetAdAllowance = contributionMargin - targetProfitDollars;
  const targetRoas = targetAdAllowance > 0 ? aov / targetAdAllowance : null;
  const targetCpa = targetAdAllowance > 0 ? targetAdAllowance : null;

  // Build sensitivity rows around break-even ROAS
  const baseRoas = breakEvenRoas || 2.5;
  const multipliers = [0.7, 0.85, 1.0, 1.25, 1.5, 2.0, 2.5];
  const sensitivity = multipliers.map((m) => {
    const roas = round2(baseRoas * m);
    const adSpendPerOrder = roas > 0 ? aov / roas : 0;
    const netProfitPerOrder = contributionMargin - adSpendPerOrder;
    const netMarginPct = aov > 0 ? (netProfitPerOrder / aov) * 100 : 0;
    const estMonthlyOrders = adSpendPerOrder > 0 ? monthlyAdBudget / adSpendPerOrder : 0;
    const estMonthlyProfit = estMonthlyOrders * netProfitPerOrder;
    return {
      roas,
      isBreakEven: m === 1.0,
      adSpendPerOrder: round2(adSpendPerOrder),
      netProfitPerOrder: round2(netProfitPerOrder),
      netMarginPct: round2(netMarginPct),
      estMonthlyOrders: Math.round(estMonthlyOrders),
      estMonthlyProfit: round2(estMonthlyProfit),
    };
  });

  return {
    aov: round2(aov),
    variableFee: round2(variableFee),
    contributionMargin: round2(contributionMargin),
    contributionMarginPct: round2(contributionMarginPct),
    breakEvenRoas: breakEvenRoas !== null ? round2(breakEvenRoas) : null,
    maxAllowableCpa: round2(maxAllowableCpa),
    targetRoas: targetRoas !== null ? round2(targetRoas) : null,
    targetCpa: targetCpa !== null ? round2(targetCpa) : null,
    sensitivity,
  };
}

/**
 * 11. Import Tariff & Landed Cost Calculator (US CBP FOB Valuation)
 */
export function calcLandedCost(input = {}) {
  const unitFob = clampNum(input.unitFob ?? 8.5);
  const quantity = Math.max(1, Math.floor(clampNum(input.quantity ?? 500, 1, 10000000)));
  const totalFreight = clampNum(input.totalFreight ?? 1450);
  const insurancePct = clampNum(input.insurancePct ?? 0.5, 0, 20);
  const mfnDutyPct = clampNum(input.mfnDutyPct ?? 5.5, 0, 150);
  const additionalTariffPct = clampNum(input.additionalTariffPct ?? 25, 0, 300);
  const brokerageFee = clampNum(input.brokerageFee ?? 325);
  const domesticPrepPerUnit = clampNum(input.domesticPrepPerUnit ?? 0.45);

  const unitFreight = totalFreight / quantity;
  const unitInsurance = (unitFob + unitFreight) * (insurancePct / 100);
  const unitMfnDuty = unitFob * (mfnDutyPct / 100);
  const unitAdditionalTariff = unitFob * (additionalTariffPct / 100);
  const unitBrokerage = brokerageFee / quantity;

  const landedCostPerUnit =
    unitFob +
    unitFreight +
    unitInsurance +
    unitMfnDuty +
    unitAdditionalTariff +
    unitBrokerage +
    domesticPrepPerUnit;

  const totalShipmentCost = landedCostPerUnit * quantity;
  const totalDutyAndTariff = (unitMfnDuty + unitAdditionalTariff) * quantity;
  const landedMultiplier = unitFob > 0 ? landedCostPerUnit / unitFob : 0;

  return {
    unitFob: round2(unitFob),
    quantity,
    unitFreight: round2(unitFreight),
    unitInsurance: round2(unitInsurance),
    unitMfnDuty: round2(unitMfnDuty),
    unitAdditionalTariff: round2(unitAdditionalTariff),
    unitBrokerage: round2(unitBrokerage),
    domesticPrepPerUnit: round2(domesticPrepPerUnit),
    landedCostPerUnit: round2(landedCostPerUnit),
    totalShipmentCost: round2(totalShipmentCost),
    totalDutyAndTariff: round2(totalDutyAndTariff),
    landedMultiplier: round2(landedMultiplier),
    pricingTiers: [
      { label: 'Wholesale (2.0× Landed)', price: round2(landedCostPerUnit * 2), grossMarginPct: 50 },
      { label: 'Keystone Retail (3.0× Landed)', price: round2(landedCostPerUnit * 3), grossMarginPct: 66.7 },
      { label: 'Premium DTC (4.0× Landed)', price: round2(landedCostPerUnit * 4), grossMarginPct: 75 },
      {
        label: 'Amazon/Marketplace (30% Net after 15% fee)',
        price: round2(landedCostPerUnit / (1 - 0.15 - 0.3)),
        grossMarginPct: 45,
      },
    ],
  };
}
