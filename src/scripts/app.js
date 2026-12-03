/**
 * MarginLedger — Interactive Calculator Controllers, CSV Export, URL State & STL Dropzone
 * Zero external dependencies. ES Module.
 */
import * as F from './formulas.js';
import { parseStl, estimateFilamentGrams, createSampleBoxBinaryStl } from './stl-parser.js';

const cfg = window.__ML_CONFIG__ || {};
const BASE = cfg.basePath || '';

function fmtMoney(v) {
  const n = Number(v) || 0;
  const sign = n < 0 ? '-' : '';
  return `${sign}$${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function fmtPct(v) {
  const n = Number(v) || 0;
  return `${n.toFixed(1)}%`;
}

function fmtRoas(v) {
  if (v === null || v === undefined || !Number.isFinite(v)) return 'Unprofitable';
  return `${Number(v).toFixed(2)}×`;
}

function escHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function profitClass(v) {
  return Number(v) >= 0 ? 'val-profit' : 'val-loss';
}

function kpiClass(v) {
  return Number(v) >= 0 ? 'is-profit' : 'is-loss';
}

function trackEvent(name, params) {
  if (window.MarginLedgerAnalytics && typeof window.MarginLedgerAnalytics.track === 'function') {
    window.MarginLedgerAnalytics.track(name, params);
  }
}

function debounce(fn, ms = 650) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

/**
 * Form state helpers: read inputs from [data-calc-form], hydrate from URLSearchParams,
 * and generate shareable links.
 */
function hydrateFormFromUrl(form) {
  const params = new URLSearchParams(window.location.search);
  if ([...params.keys()].length === 0) return;
  for (const el of form.elements) {
    if (!el.name || !params.has(el.name)) continue;
    const val = params.get(el.name);
    if (el.type === 'checkbox') {
      el.checked = val === '1' || val === 'true';
    } else {
      el.value = val;
    }
  }
}

function readFormValues(form) {
  const data = {};
  for (const el of form.elements) {
    if (!el.name) continue;
    if (el.type === 'checkbox') {
      data[el.name] = el.checked;
    } else if (el.type === 'number') {
      data[el.name] = el.value === '' ? '' : Number(el.value);
    } else {
      data[el.name] = el.value;
    }
  }
  return data;
}

function buildShareUrl(form) {
  const params = new URLSearchParams();
  if (form) {
    for (const el of form.elements) {
      if (!el.name) continue;
      if (el.type === 'checkbox') {
        params.set(el.name, el.checked ? '1' : '0');
      } else if (el.value !== '') {
        params.set(el.name, el.value);
      }
    }
  }
  const qs = params.toString();
  const shareUrl = `${window.location.origin}${window.location.pathname}${qs ? `?${qs}` : ''}`;
  try {
    const curParams = new URLSearchParams(window.location.search);
    if (curParams.get('embed') === '1') {
      params.set('embed', '1');
    }
    const barQs = params.toString();
    window.history.replaceState({}, '', barQs ? `?${barQs}` : window.location.pathname);
  } catch (_) {
    // Ignore history restrictions
  }
  return shareUrl;
}

function bindShareAndReset(form, onUpdate) {
  const shareBtn = document.getElementById('btn-share-link');
  const statusEl = document.getElementById('action-status');
  const resetBtn = document.getElementById('btn-reset-form');

  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const url = buildShareUrl(form);
      try {
        await navigator.clipboard.writeText(url);
        if (statusEl) statusEl.textContent = 'Shareable URL copied to clipboard.';
      } catch (_) {
        if (statusEl) statusEl.textContent = 'URL updated in address bar — ready to copy.';
      }
      setTimeout(() => {
        if (statusEl) statusEl.textContent = '';
      }, 3200);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      try {
        window.history.replaceState({}, '', window.location.pathname);
      } catch (_) {
        // Ignore
      }
      onUpdate();
    });
  }
}

function renderStandardLedger(container, result, extraKpi = null) {
  const kpi4Label = extraKpi ? extraKpi.label : 'Break-Even ROAS';
  const kpi4Value = extraKpi ? extraKpi.value : fmtRoas(result.breakEvenRoas);
  const kpi4Sub = extraKpi ? extraKpi.sub : `Max CPA ${fmtMoney(result.maxAllowableCpa)}`;

  const itemizedRows = result.itemized
    .map(
      (item) => `
      <tr>
        <td>${escHtml(item.label)}</td>
        <td class="num ${item.amount < 0 ? 'val-profit' : ''}">${item.amount < 0 ? `+${fmtMoney(Math.abs(item.amount))}` : `-${fmtMoney(item.amount)}`}</td>
      </tr>`,
    )
    .join('');

  container.innerHTML = `
    <div class="kpi-strip">
      <div class="kpi-box ${kpiClass(result.netProfit)}">
        <div class="kpi-label">Net Profit</div>
        <div class="kpi-value">${fmtMoney(result.netProfit)}</div>
        <div class="kpi-sub">Per completed order</div>
      </div>
      <div class="kpi-box">
        <div class="kpi-label">Profit Margin</div>
        <div class="kpi-value ${profitClass(result.profitMarginPct)}">${fmtPct(result.profitMarginPct)}</div>
        <div class="kpi-sub">Of ${fmtMoney(result.revenue)} rev</div>
      </div>
      <div class="kpi-box">
        <div class="kpi-label">Return on Cost</div>
        <div class="kpi-value ${profitClass(result.roiPct)}">${fmtPct(result.roiPct)}</div>
        <div class="kpi-sub">ROI on ${fmtMoney(result.totalCosts + result.adSpend)}</div>
      </div>
      <div class="kpi-box">
        <div class="kpi-label">${escHtml(kpi4Label)}</div>
        <div class="kpi-value">${escHtml(kpi4Value)}</div>
        <div class="kpi-sub">${escHtml(kpi4Sub)}</div>
      </div>
    </div>

    <div class="table-scroll">
      <table class="ledger-table">
        <thead>
          <tr>
            <th>Ledger Line Item</th>
            <th class="num">Amount (USD)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Gross Revenue</strong></td>
            <td class="num"><strong>${fmtMoney(result.revenue)}</strong></td>
          </tr>
          ${itemizedRows}
          <tr class="row-subtotal">
            <td>Total Platform Fees</td>
            <td class="num">-${fmtMoney(result.totalFees)}</td>
          </tr>
          <tr>
            <td>Product COGS, Shipping &amp; Supplies</td>
            <td class="num">-${fmtMoney(result.totalCosts)}</td>
          </tr>
          ${
            result.adSpend > 0
              ? `<tr><td>Ad Spend / Promotion</td><td class="num">-${fmtMoney(result.adSpend)}</td></tr>`
              : ''
          }
          <tr class="row-total">
            <td>Net Take-Home Profit</td>
            <td class="num ${profitClass(result.netProfit)}">${fmtMoney(result.netProfit)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  `;
}

/**
 * HOME: Cross-Platform Comparison Controller
 */
function initHomeCompare() {
  const form = document.querySelector('[data-calc-form="home"]');
  const chartEl = document.getElementById('compare-bar-chart');
  const tbodyEl = document.getElementById('compare-table-body');
  const sortSelect = document.getElementById('compare-sort');
  const csvBtn = document.getElementById('btn-export-csv');
  if (!form || !chartEl || !tbodyEl) return;

  hydrateFormFromUrl(form);
  let lastRows = [];

  const trackCompare = debounce((rows) => {
    const best = [...rows].sort((a, b) => b.netProfit - a.netProfit)[0];
    trackEvent('platform_compared', {
      platform_count: rows.length,
      best_platform: best ? best.platform : '',
      best_net_profit: best ? best.netProfit : 0,
    });
  }, 800);

  function render() {
    const vals = readFormValues(form);
    const raw = F.compareAllPlatforms(vals);
    const sortMode = sortSelect ? sortSelect.value : 'profit';

    const bestProfit = Math.max(...raw.map((r) => r.netProfit));
    const maxAbs = Math.max(1, ...raw.map((r) => Math.abs(r.netProfit)));

    const rows = [...raw];
    if (sortMode === 'profit') {
      rows.sort((a, b) => b.netProfit - a.netProfit);
    } else if (sortMode === 'fees') {
      rows.sort((a, b) => a.totalFees - b.totalFees);
    } else {
      rows.sort((a, b) => a.platform.localeCompare(b.platform));
    }
    lastRows = rows;

    // Visual Horizontal Bar Chart (Accessible CSS/SVG-grade precision bars)
    chartEl.innerHTML = rows
      .map((r) => {
        const pctWidth = Math.max(4, Math.min(100, (Math.abs(r.netProfit) / maxAbs) * 100));
        const isBest = r.netProfit === bestProfit && r.netProfit > 0;
        const fillClass = r.netProfit < 0 ? 'is-loss' : isBest ? 'is-best' : 'is-profit';
        return `
          <div class="bar-row">
            <div class="bar-label" title="${escHtml(r.platform)}">${escHtml(r.platform)}</div>
            <div class="bar-track" role="img" aria-label="${escHtml(r.platform)} net profit ${fmtMoney(r.netProfit)}">
              <div class="bar-fill ${fillClass}" style="width: ${pctWidth.toFixed(1)}%"></div>
            </div>
            <div class="bar-amount ${profitClass(r.netProfit)}">${fmtMoney(r.netProfit)}</div>
          </div>`;
      })
      .join('');

    // Detailed Ledger Table
    tbodyEl.innerHTML = rows
      .map((r) => {
        const isBest = r.netProfit === bestProfit && r.netProfit > 0;
        const feeSummary = r.itemized.map((i) => `${i.label}: ${fmtMoney(i.amount)}`).join(' · ');
        return `
          <tr>
            <td>
              <a href="${BASE}/calculators/${r.slug}/"><strong>${escHtml(r.platform)}</strong></a>
              ${isBest ? '<span class="best-tag">Highest Net</span>' : ''}
              <div style="font-size:0.75rem;color:var(--ink-muted);margin-top:2px;">${escHtml(feeSummary)}</div>
            </td>
            <td class="num">-${fmtMoney(r.totalFees)}</td>
            <td class="num ${profitClass(r.netProfit)}">${fmtMoney(r.netProfit)}</td>
            <td class="num ${profitClass(r.profitMarginPct)}">${fmtPct(r.profitMarginPct)}</td>
            <td class="num ${profitClass(r.roiPct)}">${fmtPct(r.roiPct)}</td>
            <td class="num">${escHtml(fmtRoas(r.breakEvenRoas))}</td>
          </tr>`;
      })
      .join('');

    trackCompare(rows);
  }

  form.addEventListener('input', render);
  form.addEventListener('change', render);
  sortSelect?.addEventListener('change', render);
  bindShareAndReset(form, render);

  csvBtn?.addEventListener('click', () => {
    const header = [
      'Platform',
      'Revenue ($)',
      'Platform Fees ($)',
      'Costs ($)',
      'Ad/Affiliate Spend ($)',
      'Net Profit ($)',
      'Profit Margin (%)',
      'ROI (%)',
      'Break-Even ROAS',
      'Itemized Breakdown',
    ];
    const lines = [header.join(',')];
    for (const r of lastRows) {
      const itemizedStr = r.itemized.map((i) => `${i.label}: $${i.amount.toFixed(2)}`).join('; ');
      const cols = [
        `"${r.platform}"`,
        r.revenue.toFixed(2),
        r.totalFees.toFixed(2),
        r.totalCosts.toFixed(2),
        r.adSpend.toFixed(2),
        r.netProfit.toFixed(2),
        r.profitMarginPct.toFixed(1),
        r.roiPct.toFixed(1),
        r.breakEvenRoas !== null ? `${r.breakEvenRoas.toFixed(2)}x` : 'N/A',
        `"${itemizedStr.replaceAll('"', '""')}"`,
      ];
      lines.push(cols.join(','));
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'marginledger-marketplace-comparison.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    trackEvent('csv_exported', { rows: lastRows.length, tool: 'cross-platform-comparison' });
  });

  render();
}

/**
 * Single Marketplace Calculator Controllers
 */
function initSingleCalculator(pageSlug) {
  const form = document.querySelector(`[data-calc-form="${pageSlug}"]`);
  const out = document.getElementById('calc-output');
  if (!form || !out) return;

  hydrateFormFromUrl(form);
  const trackCalc = debounce((netProfit) => {
    trackEvent('tool_calculated', { tool: pageSlug, net_profit: netProfit });
  }, 850);

  function render() {
    const vals = readFormValues(form);
    if (pageSlug === 'tiktok-shop-fee-calculator') {
      const res = F.calcTikTokShop(vals);
      renderStandardLedger(out, res);
      trackCalc(res.netProfit);
    } else if (pageSlug === 'etsy-fee-calculator') {
      const res = F.calcEtsy(vals);
      renderStandardLedger(out, res);
      trackCalc(res.netProfit);
    } else if (pageSlug === 'ebay-fee-calculator') {
      const res = F.calcEbay(vals);
      renderStandardLedger(out, res);
      trackCalc(res.netProfit);
    } else if (pageSlug === 'amazon-fba-profit-calculator') {
      const res = F.calcAmazonFba(vals);
      renderStandardLedger(out, res, {
        label: 'Break-Even ACOS',
        value: fmtPct(res.breakEvenAcosPct),
        sub: `ROAS ${fmtRoas(res.breakEvenRoas)}`,
      });
      trackCalc(res.netProfit);
    } else if (pageSlug === 'shopify-profit-calculator') {
      const res = F.calcShopify(vals);
      renderStandardLedger(
        out,
        res,
        res.monthlyNetProfit !== null
          ? {
              label: 'Monthly Net Profit',
              value: fmtMoney(res.monthlyNetProfit),
              sub: `ROAS ${fmtRoas(res.breakEvenRoas)}`,
            }
          : null,
      );
      trackCalc(res.netProfit);
    } else if (pageSlug === 'poshmark-fee-calculator') {
      const res = F.calcPoshmark(vals);
      const p = Number(vals.price) || 0;
      const cliffHtml =
        p > 0 && p < 15
          ? `<div class="cliff-alert"><strong>$15 Fee Cliff Active:</strong> At ${fmtMoney(p)}, Poshmark’s $2.95 flat fee equals <strong>${fmtPct(res.effectiveFeePct)}</strong> of your sale price. Pricing at $15.00 switches to 20% ($3.00 fee).</div>`
          : '';
      renderStandardLedger(out, res, {
        label: 'Effective Fee %',
        value: fmtPct(res.effectiveFeePct),
        sub: res.feeTierLabel,
      });
      if (cliffHtml) out.insertAdjacentHTML('afterbegin', cliffHtml);
      trackCalc(res.netProfit);
    } else if (pageSlug === 'mercari-fee-calculator') {
      const res = F.calcMercari(vals);
      renderStandardLedger(out, res, {
        label: 'Break-Even Price',
        value: fmtMoney(res.breakEvenPrice),
        sub: 'Min price at 10% fee',
      });
      trackCalc(res.netProfit);
    } else if (pageSlug === 'whatnot-depop-fee-calculator') {
      const w = F.calcWhatnot(vals);
      const d = F.calcDepop(vals);
      const diff = F.round2(d.netProfit - w.netProfit);
      const winner = diff > 0 ? 'Depop (US)' : diff < 0 ? 'Whatnot' : 'Tie';
      const absDiff = Math.abs(diff);

      out.innerHTML = `
        <div class="delta-banner">
          ${
            winner === 'Tie'
              ? '<strong>Exact Tie:</strong> Both platforms return identical net profit on this order.'
              : `<strong>${winner} nets ${fmtMoney(absDiff)} more per order</strong> (${fmtMoney(absDiff * 100)} more per 100 orders) on these inputs.`
          }
        </div>
        <div class="dual-compare">
          <div class="compare-card ${winner === 'Whatnot' ? 'is-winner' : ''}">
            <h3>Whatnot ${winner === 'Whatnot' ? '<span class="best-tag">Higher Net</span>' : ''}</h3>
            <div class="kpi-value ${profitClass(w.netProfit)}" style="margin-bottom:0.4rem;">${fmtMoney(w.netProfit)}</div>
            <div style="font-size:0.82rem;color:var(--ink-muted);margin-bottom:0.75rem;">
              Margin ${fmtPct(w.profitMarginPct)} · ROI ${fmtPct(w.roiPct)}
            </div>
            <div class="table-scroll">
              <table class="ledger-table">
                <tbody>
                  ${w.itemized.map((i) => `<tr><td>${escHtml(i.label)}</td><td class="num">-${fmtMoney(i.amount)}</td></tr>`).join('')}
                  <tr class="row-subtotal"><td>Total Platform Fees</td><td class="num">-${fmtMoney(w.totalFees)}</td></tr>
                </tbody>
              </table>
            </div>
          </div>
          <div class="compare-card ${winner === 'Depop (US)' ? 'is-winner' : ''}">
            <h3>Depop (US) ${winner === 'Depop (US)' ? '<span class="best-tag">Higher Net</span>' : ''}</h3>
            <div class="kpi-value ${profitClass(d.netProfit)}" style="margin-bottom:0.4rem;">${fmtMoney(d.netProfit)}</div>
            <div style="font-size:0.82rem;color:var(--ink-muted);margin-bottom:0.75rem;">
              Margin ${fmtPct(d.profitMarginPct)} · ROI ${fmtPct(d.roiPct)}
            </div>
            <div class="table-scroll">
              <table class="ledger-table">
                <tbody>
                  ${d.itemized.map((i) => `<tr><td>${escHtml(i.label)}</td><td class="num">-${fmtMoney(i.amount)}</td></tr>`).join('')}
                  <tr class="row-subtotal"><td>Total Platform Fees</td><td class="num">-${fmtMoney(d.totalFees + d.adSpend)}</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
      trackCalc(Math.max(w.netProfit, d.netProfit));
    }
  }

  form.addEventListener('input', render);
  form.addEventListener('change', render);
  bindShareAndReset(form, render);
  render();
}

/**
 * 3D Printing + Client-Side STL Parser Controller
 */
function init3DPrinting() {
  const form = document.querySelector('[data-calc-form="3d-printing-cost-calculator"]');
  const out = document.getElementById('calc-output');
  const dropzone = document.getElementById('stl-dropzone');
  const fileInput = document.getElementById('stl-file-input');
  const sampleBtn = document.getElementById('btn-sample-stl');
  const stlStatsEl = document.getElementById('stl-stats');
  const stlMaterialEl = document.getElementById('stl-material');
  const stlInfillEl = document.getElementById('stl-infill');
  const stlWallEl = document.getElementById('stl-wall');
  const weightInput = form?.elements?.weightGrams;

  if (!form || !out) return;
  hydrateFormFromUrl(form);

  let currentMesh = null;
  let currentFileName = '';

  const trackCalc = debounce((cost) => {
    trackEvent('tool_calculated', { tool: '3d-printing-cost-calculator', unit_cost: cost });
  }, 850);

  function renderCost() {
    const vals = readFormValues(form);
    const res = F.calc3DPrinting(vals);
    out.innerHTML = `
      <div class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-label">Landed Print Cost</div>
          <div class="kpi-value">${fmtMoney(res.totalUnitCost)}</div>
          <div class="kpi-sub">All-in per unit</div>
        </div>
        <div class="kpi-box is-profit">
          <div class="kpi-label">Recommended Retail</div>
          <div class="kpi-value">${fmtMoney(res.recommendedRetailPrice)}</div>
          <div class="kpi-sub">Grossed up for fees</div>
        </div>
        <div class="kpi-box is-profit">
          <div class="kpi-label">Net Profit / Unit</div>
          <div class="kpi-value">${fmtMoney(res.netProfit)}</div>
          <div class="kpi-sub">${fmtPct(res.profitMarginPct)} net margin</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Printer Hourly Profit</div>
          <div class="kpi-value">${fmtMoney(res.hourlyMachineProfit)}/hr</div>
          <div class="kpi-sub">Wholesale: ${fmtMoney(res.wholesalePrice)}</div>
        </div>
      </div>

      <div class="table-scroll">
        <table class="ledger-table">
          <thead>
            <tr>
              <th>3D Print Cost &amp; Margin Breakdown</th>
              <th class="num">Amount (USD)</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>Filament / Resin Material</td><td class="num">${fmtMoney(res.materialCost)}</td></tr>
            <tr><td>Electricity Usage</td><td class="num">${fmtMoney(res.electricityCost)}</td></tr>
            <tr><td>Printer Depreciation &amp; Maintenance</td><td class="num">${fmtMoney(res.depreciationCost)}</td></tr>
            <tr><td>Failure &amp; Purge Waste Buffer</td><td class="num">${fmtMoney(res.failureBuffer)}</td></tr>
            <tr><td>Post-Processing &amp; Packing Labor</td><td class="num">${fmtMoney(res.laborCost)}</td></tr>
            <tr><td>Hardware &amp; Packaging Supplies</td><td class="num">${fmtMoney(res.hardwareCost)}</td></tr>
            <tr class="row-subtotal"><td>Total Landed Production Cost</td><td class="num">${fmtMoney(res.totalUnitCost)}</td></tr>
            <tr><td>Sales Channel Fee (${escHtml(res.channelLabel)})</td><td class="num">-${fmtMoney(res.channelFee)}</td></tr>
            <tr class="row-total">
              <td>Net Profit at ${fmtMoney(res.recommendedRetailPrice)} Retail</td>
              <td class="num val-profit">${fmtMoney(res.netProfit)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
    trackCalc(res.totalUnitCost);
  }

  function applyMeshEstimate() {
    if (!currentMesh || !stlStatsEl) return;
    const est = estimateFilamentGrams(currentMesh, {
      material: stlMaterialEl?.value || 'pla',
      infillPct: Number(stlInfillEl?.value ?? 20),
      wallThicknessMm: Number(stlWallEl?.value ?? 1.2),
    });

    if (weightInput) {
      weightInput.value = est.estimatedGrams.toFixed(1);
    }

    stlStatsEl.hidden = false;
    stlStatsEl.innerHTML = `
      <div class="stl-stat-item"><span>File / Format</span><strong>${escHtml(currentFileName)} (${escHtml(currentMesh.format)})</strong></div>
      <div class="stl-stat-item"><span>Mesh Volume</span><strong>${currentMesh.volumeCm3.toFixed(2)} cm³ (${currentMesh.triangles.toLocaleString()} tris)</strong></div>
      <div class="stl-stat-item"><span>Bounding Box</span><strong>${currentMesh.dimensionsMm.x} × ${currentMesh.dimensionsMm.y} × ${currentMesh.dimensionsMm.z} mm</strong></div>
      <div class="stl-stat-item"><span>Est. Weight (${escHtml(est.material)})</span><strong style="color:var(--profit);">${est.estimatedGrams.toFixed(1)} g (100% solid: ${est.solidGrams.toFixed(1)} g)</strong></div>
    `;
    renderCost();
  }

  function handleStlBuffer(buffer, name) {
    try {
      currentMesh = parseStl(buffer);
      currentFileName = name;
      applyMeshEstimate();
      trackEvent('stl_parsed', {
        format: currentMesh.format,
        triangles: currentMesh.triangles,
        volume_cm3: currentMesh.volumeCm3,
      });
    } catch (err) {
      if (stlStatsEl) {
        stlStatsEl.hidden = false;
        stlStatsEl.innerHTML = `<div class="stl-stat-item" style="grid-column:1/-1;border-color:#FECACA;background:var(--loss-bg);"><span>STL Parse Error</span><strong style="color:var(--loss);">${escHtml(err.message)}</strong></div>`;
      }
    }
  }

  fileInput?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const buf = await file.arrayBuffer();
    handleStlBuffer(buf, file.name);
  });

  if (dropzone) {
    ['dragenter', 'dragover'].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzone.classList.add('is-dragover');
      });
    });
    ['dragleave', 'drop'].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzone.classList.remove('is-dragover');
      });
    });
    dropzone.addEventListener('drop', async (e) => {
      const file = e.dataTransfer?.files?.[0];
      if (!file) return;
      const buf = await file.arrayBuffer();
      handleStlBuffer(buf, file.name);
    });
  }

  sampleBtn?.addEventListener('click', () => {
    const buf = createSampleBoxBinaryStl(50, 50, 40);
    handleStlBuffer(buf, 'sample-planter-50x50x40.stl');
  });

  [stlMaterialEl, stlInfillEl, stlWallEl].forEach((el) => {
    el?.addEventListener('input', applyMeshEstimate);
    el?.addEventListener('change', applyMeshEstimate);
  });

  form.addEventListener('input', renderCost);
  form.addEventListener('change', renderCost);
  bindShareAndReset(form, renderCost);
  renderCost();
}

/**
 * Break-Even ROAS & Sensitivity Controller
 */
function initBreakEvenRoas() {
  const form = document.querySelector('[data-calc-form="break-even-roas-calculator"]');
  const out = document.getElementById('calc-output');
  if (!form || !out) return;

  hydrateFormFromUrl(form);
  const trackCalc = debounce((roas) => {
    trackEvent('tool_calculated', { tool: 'break-even-roas-calculator', break_even_roas: roas });
  }, 850);

  function render() {
    const vals = readFormValues(form);
    const res = F.calcBreakEvenRoas(vals);

    const rowsHtml = res.sensitivity
      .map(
        (row) => `
        <tr class="${row.isBreakEven ? 'row-highlight' : ''}">
          <td class="num"><strong>${row.roas.toFixed(2)}×</strong> ${row.isBreakEven ? '(Break-Even)' : ''}</td>
          <td class="num">${fmtMoney(row.adSpendPerOrder)}</td>
          <td class="num ${profitClass(row.netProfitPerOrder)}">${fmtMoney(row.netProfitPerOrder)}</td>
          <td class="num ${profitClass(row.netMarginPct)}">${fmtPct(row.netMarginPct)}</td>
          <td class="num">${row.estMonthlyOrders.toLocaleString()}</td>
          <td class="num ${profitClass(row.estMonthlyProfit)}">${fmtMoney(row.estMonthlyProfit)}</td>
        </tr>`,
      )
      .join('');

    out.innerHTML = `
      <div class="kpi-strip">
        <div class="kpi-box is-profit">
          <div class="kpi-label">Break-Even ROAS</div>
          <div class="kpi-value">${escHtml(fmtRoas(res.breakEvenRoas))}</div>
          <div class="kpi-sub">Minimum viable ROAS</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Max Allowable CPA</div>
          <div class="kpi-value">${fmtMoney(res.maxAllowableCpa)}</div>
          <div class="kpi-sub">${fmtPct(res.contributionMarginPct)} pre-ad margin</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Target Profit ROAS</div>
          <div class="kpi-value">${escHtml(fmtRoas(res.targetRoas))}</div>
          <div class="kpi-sub">For ${vals.targetMarginPct || 0}% net profit</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Target CPA Cap</div>
          <div class="kpi-value">${res.targetCpa !== null ? fmtMoney(res.targetCpa) : 'N/A'}</div>
          <div class="kpi-sub">Max bid per order</div>
        </div>
      </div>

      <h3 style="font-family:var(--font-display);font-size:1.05rem;color:var(--primary);margin:0 0 0.65rem;">
        Ad Spend &amp; Monthly Profit Sensitivity Table
      </h3>
      <div class="table-scroll">
        <table class="ledger-table">
          <thead>
            <tr>
              <th class="num">Achieved ROAS</th>
              <th class="num">Ad Spend / Ord</th>
              <th class="num">Net Profit / Ord</th>
              <th class="num">Net Margin</th>
              <th class="num">Est. Orders/Mo</th>
              <th class="num">Monthly Net Profit</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;
    trackCalc(res.breakEvenRoas);
  }

  form.addEventListener('input', render);
  form.addEventListener('change', render);
  bindShareAndReset(form, render);
  render();
}

/**
 * Import Tariff & Landed Cost Controller
 */
function initLandedCost() {
  const form = document.querySelector('[data-calc-form="import-tariff-landed-cost-calculator"]');
  const out = document.getElementById('calc-output');
  if (!form || !out) return;

  hydrateFormFromUrl(form);
  const trackCalc = debounce((unitCost) => {
    trackEvent('tool_calculated', { tool: 'import-tariff-landed-cost-calculator', landed_cost: unitCost });
  }, 850);

  function render() {
    const vals = readFormValues(form);
    const res = F.calcLandedCost(vals);

    const tiersHtml = res.pricingTiers
      .map(
        (t) => `
        <tr>
          <td>${escHtml(t.label)}</td>
          <td class="num"><strong>${fmtMoney(t.price)}</strong></td>
          <td class="num">${t.grossMarginPct.toFixed(1)}%</td>
        </tr>`,
      )
      .join('');

    out.innerHTML = `
      <div class="kpi-strip">
        <div class="kpi-box is-profit">
          <div class="kpi-label">Landed Cost / Unit</div>
          <div class="kpi-value">${fmtMoney(res.landedCostPerUnit)}</div>
          <div class="kpi-sub">${res.landedMultiplier.toFixed(2)}× factory FOB</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Total Shipment Cash</div>
          <div class="kpi-value">${fmtMoney(res.totalShipmentCost)}</div>
          <div class="kpi-sub">${res.quantity.toLocaleString()} units landed</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Total Duties &amp; Tariffs</div>
          <div class="kpi-value">${fmtMoney(res.totalDutyAndTariff)}</div>
          <div class="kpi-sub">${fmtMoney(res.unitMfnDuty + res.unitAdditionalTariff)} / unit</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">3× Keystone Retail</div>
          <div class="kpi-value">${fmtMoney(res.landedCostPerUnit * 3)}</div>
          <div class="kpi-sub">4× DTC: ${fmtMoney(res.landedCostPerUnit * 4)}</div>
        </div>
      </div>

      <div class="table-scroll" style="margin-bottom:1.25rem;">
        <table class="ledger-table">
          <thead>
            <tr>
              <th>Per-Unit Landed Cost Component</th>
              <th class="num">Per Unit (USD)</th>
              <th class="num">Full Shipment (${res.quantity.toLocaleString()} u)</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>Supplier Unit FOB Cost</td><td class="num">${fmtMoney(res.unitFob)}</td><td class="num">${fmtMoney(res.unitFob * res.quantity)}</td></tr>
            <tr><td>International Freight</td><td class="num">${fmtMoney(res.unitFreight)}</td><td class="num">${fmtMoney(res.unitFreight * res.quantity)}</td></tr>
            <tr><td>Marine Cargo Insurance</td><td class="num">${fmtMoney(res.unitInsurance)}</td><td class="num">${fmtMoney(res.unitInsurance * res.quantity)}</td></tr>
            <tr><td>Base MFN Customs Duty</td><td class="num">${fmtMoney(res.unitMfnDuty)}</td><td class="num">${fmtMoney(res.unitMfnDuty * res.quantity)}</td></tr>
            <tr><td>Section 301 / Reciprocal Tariff</td><td class="num">${fmtMoney(res.unitAdditionalTariff)}</td><td class="num">${fmtMoney(res.unitAdditionalTariff * res.quantity)}</td></tr>
            <tr><td>Customs Brokerage &amp; Port Fees</td><td class="num">${fmtMoney(res.unitBrokerage)}</td><td class="num">${fmtMoney(res.unitBrokerage * res.quantity)}</td></tr>
            <tr><td>Domestic Receiving &amp; Prep</td><td class="num">${fmtMoney(res.domesticPrepPerUnit)}</td><td class="num">${fmtMoney(res.domesticPrepPerUnit * res.quantity)}</td></tr>
            <tr class="row-total">
              <td>Exact Warehouse-Ready Landed Cost</td>
              <td class="num">${fmtMoney(res.landedCostPerUnit)}</td>
              <td class="num">${fmtMoney(res.totalShipmentCost)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3 style="font-family:var(--font-display);font-size:1.05rem;color:var(--primary);margin:0 0 0.65rem;">
        Recommended Retail &amp; Wholesale Pricing Tiers
      </h3>
      <div class="table-scroll">
        <table class="ledger-table">
          <thead>
            <tr>
              <th>Pricing Tier</th>
              <th class="num">Suggested Price</th>
              <th class="num">Gross Margin</th>
            </tr>
          </thead>
          <tbody>${tiersHtml}</tbody>
        </table>
      </div>
    `;
    trackCalc(res.landedCostPerUnit);
  }

  form.addEventListener('input', render);
  form.addEventListener('change', render);
  bindShareAndReset(form, render);
  render();
}

/**
 * Owner Tracking Diagnostics Dashboard (/tracking-status/)
 */
function initTrackingStatus() {
  const grid = document.getElementById('tracking-status-grid');
  const logBody = document.getElementById('tracking-log-body');
  const adsTxtPre = document.getElementById('ads-txt-preview');
  if (!grid || !logBody) return;

  function badge(state, label) {
    return `<span class="status-pill is-${state}">${escHtml(label)}</span>`;
  }

  function renderDashboard() {
    const api = window.MarginLedgerAnalytics;
    if (!api) return;
    const st = api.getStatus();
    const c = st.config || {};
    const consent = st.consent;

    const cards = [
      {
        title: 'Google Analytics 4 (GA4)',
        state: c.ga4MeasurementId ? (st.loadedScripts.ga4 ? 'ok' : 'warn') : 'off',
        label: c.ga4MeasurementId ? (st.loadedScripts.ga4 ? 'Active' : 'Configured (Awaiting Consent)') : 'Not Configured',
        detail: c.ga4MeasurementId || 'Set GA4_MEASUREMENT_ID repo variable',
      },
      {
        title: 'Microsoft Clarity',
        state: c.clarityProjectId ? (st.loadedScripts.clarity ? 'ok' : 'warn') : 'off',
        label: c.clarityProjectId ? (st.loadedScripts.clarity ? 'Active' : 'Configured (Awaiting Consent)') : 'Not Configured',
        detail: c.clarityProjectId || 'Set CLARITY_PROJECT_ID repo variable',
      },
      {
        title: 'GoatCounter (Cookieless)',
        state: c.goatcounterSite ? 'ok' : 'off',
        label: c.goatcounterSite ? 'Active' : 'Not Configured',
        detail: c.goatcounterSite || 'Set GOATCOUNTER_SITE repo variable',
      },
      {
        title: 'Google Search Console',
        state: c.gscVerification ? 'ok' : 'off',
        label: c.gscVerification ? 'Meta Tag Present' : 'Not Configured',
        detail: c.gscVerification ? 'google-site-verification injected in <head>' : 'Set GSC_VERIFICATION repo variable',
      },
      {
        title: 'Google AdSense',
        state: c.adsensePublisherId ? (st.loadedScripts.adsense ? 'ok' : 'warn') : 'off',
        label: c.adsensePublisherId ? (st.loadedScripts.adsense ? 'Active' : 'Configured (Awaiting Ad Consent)') : 'Hidden (Clean Mode)',
        detail: c.adsensePublisherId || 'Set ADSENSE_PUBLISHER_ID to reveal ad slots',
      },
      {
        title: 'Affiliate Links & Consent v2',
        state: 'ok',
        label: `${st.configuredAffiliates} Partners Configured`,
        detail: consent
          ? `Analytics: ${consent.analytics ? 'granted' : 'denied'} | Ads: ${consent.ads ? 'granted' : 'denied'}`
          : 'Consent Mode v2: Default Denied (banner shown)',
      },
    ];

    grid.innerHTML = cards
      .map(
        (card) => `
        <div class="status-card">
          ${badge(card.state, card.label)}
          <h3 style="font-family:var(--font-display);font-size:1rem;color:var(--primary);margin:0 0 0.3rem;">${escHtml(card.title)}</h3>
          <div class="mono" style="font-size:0.78rem;color:var(--ink-muted);word-break:break-all;">${escHtml(card.detail)}</div>
        </div>`,
      )
      .join('');

    const logs = api.getEventLog();
    if (logs.length === 0) {
      logBody.innerHTML = '<tr><td colspan="4" class="val-muted">No events recorded yet. Click any "Send Test Event" button above to verify.</td></tr>';
    } else {
      logBody.innerHTML = logs
        .map(
          (entry) => `
          <tr>
            <td class="mono" style="font-size:0.78rem;white-space:nowrap;">${escHtml(entry.timestamp.replace('T', ' ').slice(0, 19))}</td>
            <td class="mono"><strong>${escHtml(entry.event)}</strong></td>
            <td class="mono" style="font-size:0.76rem;">${escHtml(JSON.stringify(entry.params))}</td>
            <td>${entry.ga4Dispatched ? '<span class="val-profit">GA4 + Local</span>' : '<span class="val-muted">Local Buffer</span>'}</td>
          </tr>`,
        )
        .join('');
    }
  }

  document.querySelectorAll('[data-test-event]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const evName = btn.getAttribute('data-test-event');
      trackEvent(evName, { source: 'tracking_diagnostics', test: true });
      renderDashboard();
    });
  });

  document.getElementById('btn-clear-events')?.addEventListener('click', () => {
    window.MarginLedgerAnalytics?.clearEventLog();
    renderDashboard();
  });

  document.getElementById('btn-refresh-status')?.addEventListener('click', renderDashboard);

  window.addEventListener('ml:consent-updated', renderDashboard);
  window.addEventListener('ml:event-logged', renderDashboard);

  if (adsTxtPre) {
    fetch(`${BASE}/ads.txt`)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((txt) => {
        adsTxtPre.textContent = txt.trim();
      })
      .catch((err) => {
        adsTxtPre.textContent = `Could not fetch ${BASE}/ads.txt (${err.message})`;
      });
  }

  renderDashboard();
}

/**
 * ?embed=1 Mode (iframe widget mode)
 */
function initEmbedMode() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('embed') === '1') {
    document.documentElement.classList.add('embed-mode');
    document.body.classList.add('embed-mode');
  }
}

/**
 * Accessible Mobile Navigation Toggle (<= 768px)
 */
function initMobileNav() {
  const toggleBtn = document.getElementById('mobile-nav-toggle');
  const nav = document.getElementById('site-nav');
  if (!toggleBtn || !nav) return;

  const setOpen = (open) => {
    toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    nav.classList.toggle('is-open', open);
    const labelEl = toggleBtn.querySelector('[data-nav-toggle-label]');
    if (labelEl) labelEl.textContent = open ? 'Close' : 'Menu';
  };

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
    setOpen(!isOpen);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggleBtn.focus();
    }
  });

  document.addEventListener('click', (e) => {
    if (toggleBtn.getAttribute('aria-expanded') !== 'true') return;
    if (!nav.contains(e.target) && !toggleBtn.contains(e.target)) {
      setOpen(false);
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && toggleBtn.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
    }
  });
}

/**
 * Share & Embed This Calculator Multiplier Card
 */
function initShareAndEmbed() {
  const card = document.getElementById('share-embed-card');
  if (!card) return;

  const form = document.querySelector('[data-calc-form]');
  const statusEl = document.getElementById('share-embed-status');
  const copyLinkBtn = document.getElementById('btn-card-copy-link');
  const shareXBtn = document.getElementById('btn-share-x');
  const shareRedditBtn = document.getElementById('btn-share-reddit');
  const shareLinkedInBtn = document.getElementById('btn-share-linkedin');
  const embedTextarea = document.getElementById('embed-code-snippet');
  const copyEmbedBtn = document.getElementById('btn-copy-embed');

  const showStatus = (msg) => {
    if (!statusEl) return;
    statusEl.textContent = msg;
    setTimeout(() => {
      if (statusEl.textContent === msg) statusEl.textContent = '';
    }, 3200);
  };

  const getCurrentShareUrl = () => (form ? buildShareUrl(form) : window.location.href.split('#')[0]);
  const getShareTitle = () => document.title.replace(/\s+—\s+MarginLedger$/, '') + ' | MarginLedger';

  copyLinkBtn?.addEventListener('click', async () => {
    const shareUrl = getCurrentShareUrl();
    try {
      await navigator.clipboard.writeText(shareUrl);
      showStatus('Result link copied to clipboard.');
    } catch (_) {
      showStatus('Result link ready in address bar.');
    }
    trackEvent('share_click', { channel: 'copy_link', page: document.body.dataset.page || '' });
  });

  shareXBtn?.addEventListener('click', () => {
    const shareUrl = getCurrentShareUrl();
    const text = `Check out my 2026 seller profit breakdown on ${getShareTitle()}`;
    const intent = `https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`;
    window.open(intent, '_blank', 'noopener,noreferrer');
    trackEvent('share_click', { channel: 'x', page: document.body.dataset.page || '' });
  });

  shareRedditBtn?.addEventListener('click', () => {
    const shareUrl = getCurrentShareUrl();
    const intent = `https://www.reddit.com/submit?url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(getShareTitle())}`;
    window.open(intent, '_blank', 'noopener,noreferrer');
    trackEvent('share_click', { channel: 'reddit', page: document.body.dataset.page || '' });
  });

  shareLinkedInBtn?.addEventListener('click', () => {
    const shareUrl = getCurrentShareUrl();
    const intent = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
    window.open(intent, '_blank', 'noopener,noreferrer');
    trackEvent('share_click', { channel: 'linkedin', page: document.body.dataset.page || '' });
  });

  copyEmbedBtn?.addEventListener('click', async () => {
    if (!embedTextarea) return;
    const code = embedTextarea.value;
    try {
      await navigator.clipboard.writeText(code);
      showStatus('Iframe embed code copied to clipboard.');
    } catch (_) {
      embedTextarea.select();
      showStatus('Embed code selected — press Ctrl/Cmd+C to copy.');
    }
    trackEvent('embed_code_copied', { page: document.body.dataset.page || '' });
  });
}

// Boot global UI & page-specific controller
initEmbedMode();
initMobileNav();
initShareAndEmbed();

const page = document.body.dataset.page || '';
if (page === 'home') {
  initHomeCompare();
} else if (page === '3d-printing-cost-calculator') {
  init3DPrinting();
} else if (page === 'break-even-roas-calculator') {
  initBreakEvenRoas();
} else if (page === 'import-tariff-landed-cost-calculator') {
  initLandedCost();
} else if (page === 'tracking-status') {
  initTrackingStatus();
} else if (page.endsWith('-calculator')) {
  initSingleCalculator(page);
}

