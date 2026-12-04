// ==========================================
// RENDER DASHBOARD HASIL & DATA VIEWER (LANGKAH 2)
// ==========================================
const statMathOptions = {
  delimiters: [
    { left: '\\(', right: '\\)', display: false },
    { left: '\\[', right: '\\]', display: true }
  ],
  ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'option'],
  throwOnError: false
};

function renderStatMath(root) {
  renderMathInElement(root, statMathOptions);
}

function renderPlainLanguageSummary(stats) {
  const summaryContainer = document.getElementById('plain-summary-content');
  if (!summaryContainer) return;

  let outlierStory = '';
  if (stats.allOutliers.length === 0) {
    outlierStory = `<span class="text-teal-700 font-semibold">Semua data berada dalam batas wajar</span> (antara ${formatNum(stats.lowerFence)} sampai ${formatNum(stats.upperFence)}). Tidak terdeteksi angka ekstrem / outlier.`;
  } else {
    outlierStory = `Ditemukan <span class="text-amber-700 font-bold">${stats.allOutliers.length} angka tidak wajar (outlier)</span> yang berada di luar rentang wajar (${formatNum(stats.lowerFence)} s/d ${formatNum(stats.upperFence)}), yaitu angka: <strong class="text-amber-700 font-mono">${stats.allOutliers.map(formatNum).join(', ')}</strong>. Angka ini patut diperiksa apakah salah ketik atau data khusus.`;
  }

  summaryContainer.innerHTML = `
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="p-4 rounded-xl bg-white border border-teal-200 shadow-sm">
        <div class="text-xs font-semibold text-teal-700 mb-1.5 flex items-center gap-1.5">
          Nilai Khas / Rata-rata
        </div>
        <p class="text-xs text-navy-900 leading-relaxed">
          Dari total <strong class="text-navy-900">${stats.n} data</strong> yang Anda masukkan, nilai rata-ratanya adalah <strong class="text-teal-700">${formatNum(stats.mean)}</strong> dengan nilai persis di posisi tengah yaitu <strong class="text-teal-700">${formatNum(stats.median)}</strong>.
        </p>
      </div>

      <div class="p-4 rounded-xl bg-white border border-blue-200 shadow-sm">
        <div class="text-xs font-semibold text-blue-900 mb-1.5 flex items-center gap-1.5">
          Rentang & Sebaran
        </div>
        <p class="text-xs text-navy-900 leading-relaxed">
          Angka paling kecil adalah <strong class="text-navy-900">${formatNum(stats.min)}</strong> dan terbesar <strong class="text-navy-900">${formatNum(stats.max)}</strong> (rentang selisih <strong class="text-navy-900">${formatNum(stats.range)}</strong>). Separuh data inti berada di kisaran <strong class="text-blue-900">${formatNum(stats.q1)}</strong> hingga <strong class="text-blue-900">${formatNum(stats.q3)}</strong>.
        </p>
      </div>

      <div class="p-4 rounded-xl bg-amber-50 border border-amber-200">
        <div class="text-xs font-semibold text-amber-700 mb-1.5 flex items-center gap-1.5">

          Deteksi Kejanggalan Data
        </div>
        <p class="text-xs text-navy-900 leading-relaxed">
          ${outlierStory}
        </p>
      </div>
    </div>
  `;
}

function renderDashboardStats(stats) {
  setText('stat-n', formatNum(stats.n));
  setText('stat-sum', formatNum(stats.sum));
  setText('stat-mean', formatNum(stats.mean));
  setText('stat-median', formatNum(stats.median));

  setText('stat-mode', stats.modeText);
  setText('stat-mode-sub', stats.modeClassification);

  setText('stat-min', formatNum(stats.min));
  setText('stat-max', formatNum(stats.max));
  setText('stat-range', formatNum(stats.range));

  setText('stat-variance-sample', formatNum(stats.sampleVariance));
  setText('stat-variance-pop', `Varians Populasi \\((\\sigma^2)\\): ${formatNum(stats.populationVariance)}`);

  setText('stat-std-sample', formatNum(stats.sampleStdDev));
  setText('stat-std-pop', `Deviasi Populasi \\((\\sigma)\\): ${formatNum(stats.populationStdDev)}`);

  setText('stat-q1', formatNum(stats.q1));
  setText('stat-q3', formatNum(stats.q3));
  setText('stat-iqr', formatNum(stats.iqr));

  setText('stat-outlier-lb', formatNum(stats.lowerFence));
  setText('stat-outlier-ub', formatNum(stats.upperFence));

  const outlierBadgeContainer = document.getElementById('stat-outlier-badges');
  if (outlierBadgeContainer) {
    if (stats.allOutliers.length === 0) {
      outlierBadgeContainer.innerHTML = `
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-700 border border-teal-200">

          Bagus! Tidak ada angka yang aneh atau outlier terdeteksi
        </span>
      `;
    } else {
      let badgesHtml = `<div class="flex flex-wrap gap-2 items-center">`;
      badgesHtml += `<span class="text-xs font-bold text-amber-700 mr-1">${stats.allOutliers.length} Angka Outlier:</span>`;

      if (stats.lowerOutliers.length > 0) {
        badgesHtml += stats.lowerOutliers.map(val =>
          `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-amber-50 text-amber-700 border border-amber-200" title="Terlalu kecil (< ${formatNum(stats.lowerFence)})">
            ↓ ${formatNum(val)} (Terlalu Kecil)
          </span>`
        ).join('');
      }

      if (stats.upperOutliers.length > 0) {
        badgesHtml += stats.upperOutliers.map(val =>
          `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-amber-50 text-amber-700 border border-amber-200" title="Terlalu besar (> ${formatNum(stats.upperFence)})">
            ↑ ${formatNum(val)} (Terlalu Besar)
          </span>`
        ).join('');
      }

      badgesHtml += `</div>`;
      outlierBadgeContainer.innerHTML = badgesHtml;
    }
  }

  renderPlainLanguageSummary(stats);
  renderSortedDataViewer(stats.sortedData, stats);

  const resultsContainer = document.getElementById('results-section');
  if (resultsContainer) {
    resultsContainer.classList.remove('hidden');
    resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    renderStatMath(resultsContainer);
  }
}

function renderSortedDataViewer(sortedData, stats) {
  const container = document.getElementById('sorted-data-list');
  if (!container) return;

  setText('sorted-count', `${sortedData.length} data`);

  container.innerHTML = sortedData.map((val, idx) => {
    const isOutlier = val < stats.lowerFence || val > stats.upperFence;
    const isMin = idx === 0;
    const isMax = idx === sortedData.length - 1;

    let badgeClass = 'bg-slate-50/90 border-slate-200 text-navy-800 hover:bg-slate-200/80';
    let extraLabel = '';

    if (isOutlier) {
      badgeClass = 'bg-amber-50 border-amber-200 text-amber-700 font-bold ring-2 ring-amber-600/30';
      extraLabel = '<span class="text-[10px] bg-amber-50 text-amber-700 px-1.5 py-0.2 rounded ml-1 font-sans">OUTLIER</span>';
    } else if (isMin) {
      badgeClass = 'bg-blue-50 border-blue-200 text-blue-900 font-semibold';
      extraLabel = '<span class="text-[10px] bg-blue-50 text-blue-900 px-1.5 py-0.2 rounded ml-1 font-sans">MIN</span>';
    } else if (isMax) {
      badgeClass = 'bg-blue-50 border-blue-200 text-blue-900 font-semibold';
      extraLabel = '<span class="text-[10px] bg-blue-50 text-blue-900 px-1.5 py-0.2 rounded ml-1 font-sans">MAX</span>';
    }

    return `
      <div class="px-2.5 py-1.5 rounded-lg border text-xs font-mono flex items-center justify-between ${badgeClass} transition-all">
        <span class="text-navy-800 text-[10px] mr-1.5">#${idx + 1}</span>
        <span class="font-bold">${formatNum(val)}</span>
        ${extraLabel}
      </div>
    `;
  }).join('');
}

function initializeStatTooltips() {
  document.querySelectorAll('[data-tooltip]').forEach((target, index) => {
    const tooltip = document.createElement('span');
    tooltip.id = `stat-tooltip-${index + 1}`;
    tooltip.className = 'stat-tooltip';
    tooltip.setAttribute('role', 'tooltip');
    tooltip.textContent = target.dataset.tooltip;

    target.classList.add('has-stat-tooltip');
    target.setAttribute('tabindex', '0');
    target.setAttribute('aria-describedby', tooltip.id);
    target.appendChild(tooltip);
  });
}

initializeStatTooltips();
renderStatMath(document.body);
