/* =========================================================
   Censo 2022 - Tableros
   HTML + CSS + JavaScript puro · Chart.js
   Datos: data.json (INDEC, Censo 2022)
   ========================================================= */

'use strict';

const PALETTE = ['#FACC15', '#8B5CF6', '#E879F9', '#2DD4BF'];
const COLORS = {
  text: '#F8FAFC',
  textSoft: '#CBD5E1',
  grid: '#334155',
  surface: '#1E293B',
  yellow: PALETTE[0],
  violet: PALETTE[1],
  fuchsia: PALETTE[2],
  turquoise: PALETTE[3],
  yellowSoft: '#FDE68A',
  neutral: '#64748B',
};

const PROVINCIAS_CORTAS = {
  'Ciudad Autónoma de Buenos Aires': 'CABA',
  'Tierra del Fuego': 'T. del Fuego',
  'Santiago del Estero': 'Sgo. del Estero',
  'Entre Ríos': 'Entre Ríos',
};

const nf = new Intl.NumberFormat('es-AR');
const nf1 = new Intl.NumberFormat('es-AR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const nfCompact = new Intl.NumberFormat('es-AR', { notation: 'compact', maximumFractionDigits: 1 });

const int = (v) => nf.format(Math.round(v));
const dec = (v) => nf1.format(v);
const pct = (v) => `${nf1.format(v)} %`;
const compact = (v) => nfCompact.format(Math.abs(v)).replace(/\s/g, ' ');

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- Utilidades ---------------- */

function normalize(text) {
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function share(value, total) {
  return nf1.format((value / total) * 100);
}

/* ---------------- KPIs ---------------- */

const KPI_DEFS = [
  { key: 'Población total', label: 'Población total', kind: 'entero' },
  { key: 'Hogares', label: 'Hogares', kind: 'entero' },
  { key: 'Densidad (habitantes por km²)', label: 'Densidad', kind: 'decimal', unit: 'habitantes por km²' },
  { key: 'Edad mediana (años)', label: 'Edad mediana', kind: 'entero', unit: 'años' },
  { key: 'Hogares con internet en la vivienda (%)', label: 'Internet en la vivienda', kind: 'porcentaje' },
  { key: 'Hogares con cloaca (%)', label: 'Hogares con cloaca', kind: 'porcentaje' },
];

function formatByKind(value, kind) {
  if (kind === 'porcentaje') return pct(value);
  if (kind === 'decimal') return dec(value);
  return int(value);
}

function renderKpis(data) {
  const grid = document.getElementById('kpiGrid');
  if (!grid) return;

  const porIndicador = new Map(data.totales.map((t) => [t.indicador, t]));
  const frag = document.createDocumentFragment();

  KPI_DEFS.forEach((def, index) => {
    const row = porIndicador.get(def.key);
    if (!row) return;

    const accent = index % 2 === 0 ? COLORS.yellow : COLORS.turquoise;
    const card = document.createElement('article');
    card.className = 'kpi';
    card.style.setProperty('--accent', accent);

    const label = document.createElement('p');
    label.className = 'kpi__label';
    label.textContent = def.label;

    const value = document.createElement('p');
    value.className = 'kpi__value';
    value.textContent = formatByKind(row.argentina, def.kind);
    value.dataset.value = String(row.argentina);
    value.dataset.kind = def.kind;

    const unit = document.createElement('p');
    unit.className = 'kpi__unit';
    unit.textContent = def.unit || (def.kind === 'porcentaje' ? 'de los hogares' : 'Argentina');

    const ref = document.createElement('p');
    ref.className = 'kpi__ref';
    ref.innerHTML =
      '<span class="kpi__dot" aria-hidden="true"></span>' +
      `<span>Catamarca: <strong>${formatByKind(row.catamarca, def.kind)}</strong></span>`;

    card.append(label, value, unit, ref);
    frag.append(card);
  });

  grid.append(frag);
  animateCounters(grid);
}

function animateCounters(root) {
  const nodes = Array.from(root.querySelectorAll('.kpi__value'));
  if (reducedMotion) return;

  nodes.forEach((node) => {
    const target = Number(node.dataset.value);
    const kind = node.dataset.kind;
    const duration = 900;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;

      if (kind === 'porcentaje') node.textContent = pct(current);
      else if (kind === 'decimal') node.textContent = dec(current);
      else node.textContent = int(current);

      if (progress < 1) requestAnimationFrame(step);
      else node.textContent = formatByKind(target, kind);
    };

    requestAnimationFrame(step);
  });
}

/* ---------------- Chart.js: base ---------------- */

function setupChartDefaults() {
  Chart.defaults.color = COLORS.textSoft;
  Chart.defaults.borderColor = COLORS.grid;
  Chart.defaults.font.family = "'Inter', system-ui, sans-serif";
  Chart.defaults.font.size = 12;
  Chart.defaults.animation.duration = reducedMotion ? 0 : 700;
  Chart.defaults.plugins.tooltip.backgroundColor = '#0B1220';
  Chart.defaults.plugins.tooltip.titleColor = COLORS.text;
  Chart.defaults.plugins.tooltip.bodyColor = COLORS.textSoft;
  Chart.defaults.plugins.tooltip.borderColor = COLORS.grid;
  Chart.defaults.plugins.tooltip.borderWidth = 1;
  Chart.defaults.plugins.tooltip.padding = 10;
  Chart.defaults.plugins.tooltip.cornerRadius = 8;
  Chart.defaults.plugins.tooltip.displayColors = true;
  Chart.defaults.plugins.tooltip.boxWidth = 10;
  Chart.defaults.plugins.tooltip.boxHeight = 10;
  Chart.defaults.plugins.legend.labels.color = COLORS.textSoft;
  Chart.defaults.plugins.legend.labels.usePointStyle = true;
  Chart.defaults.plugins.legend.labels.pointStyle = 'circle';
  Chart.defaults.plugins.legend.labels.boxWidth = 8;
  Chart.defaults.plugins.legend.labels.padding = 14;
}

const donutCenter = {
  id: 'donutCenter',
  afterDraw(chart, _args, opts) {
    if (!opts || !opts.text) return;
    const { ctx, chartArea } = chart;
    if (!chartArea) return;
    const x = (chartArea.left + chartArea.right) / 2;
    const y = (chartArea.top + chartArea.bottom) / 2;

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = COLORS.text;
    ctx.font = "600 22px 'Poppins', sans-serif";
    ctx.fillText(opts.text, x, y - 10);
    ctx.fillStyle = COLORS.textSoft;
    ctx.font = "400 12px 'Inter', sans-serif";
    ctx.fillText(opts.label, x, y + 14);
    ctx.restore();
  },
};

function baseScales(extra = {}) {
  return {
    x: {
      grid: { color: 'rgba(51, 65, 85, 0.55)', drawTicks: false },
      border: { color: COLORS.grid },
      ticks: { color: COLORS.textSoft },
      ...(extra.x || {}),
    },
    y: {
      grid: { color: 'rgba(51, 65, 85, 0.55)', drawTicks: false },
      border: { color: COLORS.grid },
      ticks: { color: COLORS.textSoft },
      ...(extra.y || {}),
    },
  };
}

/* ---------------- Gráficos ---------------- */

function renderCharts(data) {
  setupChartDefaults();

  const provinciasOrdenadas = [...data.provincias].sort((a, b) => b.pob2022 - a.pob2022);
  const poblacionPais = data.totales.find((t) => t.indicador === 'Población total').argentina;

  /* 1) Barras verticales: población por provincia */
  const ctxProv = document.getElementById('chartProvincias');
  if (ctxProv) {
    new Chart(ctxProv, {
      type: 'bar',
      data: {
        labels: provinciasOrdenadas.map((p) => PROVINCIAS_CORTAS[p.provincia] || p.provincia),
        datasets: [
          {
            label: 'Población 2022',
            data: provinciasOrdenadas.map((p) => p.pob2022),
            backgroundColor: COLORS.yellow,
            hoverBackgroundColor: '#FDE047',
            borderRadius: 4,
            maxBarThickness: 34,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: (items) => provinciasOrdenadas[items[0].dataIndex].provincia,
              label: (item) => {
                const p = provinciasOrdenadas[item.dataIndex];
                return `${int(p.pob2022)} habitantes · ${share(p.pob2022, poblacionPais)} % del país`;
              },
              afterLabel: (item) => {
                const p = provinciasOrdenadas[item.dataIndex];
                return `Crecimiento 2010-22: ${dec(p.crecimiento)} %`;
              },
            },
          },
        },
        scales: baseScales({
          x: {
            ticks: {
              color: COLORS.textSoft,
              maxRotation: 55,
              minRotation: 0,
              autoSkip: false,
              font: { size: 10 },
            },
          },
          y: {
            beginAtZero: true,
            ticks: {
              color: COLORS.textSoft,
              callback: (value) => compact(value),
            },
          },
        }),
      },
    });
  }

  /* 2) Dona: combustible para cocinar */
  const ctxCocina = document.getElementById('chartCocina');
  if (ctxCocina && data.cocina) {
    const orden = [
      'Gas de red',
      'Gas en garrafa',
      'Gas en tubo o a granel',
      'Electricidad',
      'Leña o carbón',
      'Otro',
    ];
    const colorPorCategoria = {
      'Gas de red': COLORS.yellow,
      'Gas en garrafa': COLORS.violet,
      'Gas en tubo o a granel': COLORS.fuchsia,
      Electricidad: COLORS.turquoise,
      'Leña o carbón': COLORS.yellowSoft,
      Otro: COLORS.neutral,
    };

    const items = orden
      .map((nombre) => {
        const i = data.cocina.categorias.indexOf(nombre);
        if (i === -1) return null;
        return { nombre, valor: data.cocina.valores[i], color: colorPorCategoria[nombre] };
      })
      .filter(Boolean)
      .sort((a, b) => b.valor - a.valor);

    const total = items.reduce((acc, it) => acc + it.valor, 0);

    new Chart(ctxCocina, {
      type: 'doughnut',
      data: {
        labels: items.map((it) => it.nombre),
        datasets: [
          {
            data: items.map((it) => it.valor),
            backgroundColor: items.map((it) => it.color),
            borderColor: COLORS.surface,
            borderWidth: 3,
            hoverOffset: 8,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        layout: { padding: 8 },
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: COLORS.textSoft, padding: 12 },
          },
          donutCenter: {
            text: `${nf1.format(total / 1e6)} M`,
            label: 'hogares',
          },
          tooltip: {
            callbacks: {
              label: (item) => `${int(item.parsed)} hogares · ${share(item.parsed, total)} %`,
            },
          },
        },
      },
      plugins: [donutCenter],
    });
  }

  /* 3) Líneas: población en cada censo */
  const ctxCensos = document.getElementById('chartCensos');
  if (ctxCensos && data.censos) {
    const g = ctxCensos.getContext('2d');
    const gradient = g.createLinearGradient(0, 0, 0, 320);
    gradient.addColorStop(0, 'rgba(232, 121, 249, 0.32)');
    gradient.addColorStop(1, 'rgba(232, 121, 249, 0)');

    new Chart(ctxCensos, {
      type: 'line',
      data: {
        labels: data.censos.map((c) => c.anio),
        datasets: [
          {
            label: 'Población total',
            data: data.censos.map((c) => c.poblacion),
            borderColor: COLORS.fuchsia,
            backgroundColor: gradient,
            fill: true,
            tension: 0.32,
            borderWidth: 3,
            pointRadius: 4,
            pointHoverRadius: 6,
            pointBackgroundColor: COLORS.fuchsia,
            pointBorderColor: COLORS.surface,
            pointBorderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: (items) => `Censo ${items[0].label}`,
              label: (item) => `${int(item.parsed.y)} habitantes`,
            },
          },
        },
        scales: baseScales({
          x: {
            ticks: { color: COLORS.textSoft, maxRotation: 0, autoSkip: true, maxTicksLimit: 6 },
          },
          y: {
            beginAtZero: true,
            ticks: { color: COLORS.textSoft, callback: (value) => compact(value) },
          },
        }),
      },
    });
  }

  /* 4) Barras horizontales: pirámide de población */
  const ctxEdades = document.getElementById('chartEdades');
  if (ctxEdades && data.edades) {
    const edades = [...data.edades].reverse();
    const max = Math.max(...edades.map((e) => Math.max(e.mujeres, e.varones)));

    new Chart(ctxEdades, {
      type: 'bar',
      data: {
        labels: edades.map((e) => e.grupo),
        datasets: [
          {
            label: 'Mujeres',
            data: edades.map((e) => e.mujeres),
            backgroundColor: COLORS.yellow,
            borderRadius: 3,
            maxBarThickness: 14,
          },
          {
            label: 'Varones',
            data: edades.map((e) => -e.varones),
            backgroundColor: COLORS.violet,
            borderRadius: 3,
            maxBarThickness: 14,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', axis: 'y', intersect: false },
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: { color: COLORS.textSoft },
          },
          tooltip: {
            callbacks: {
              title: (items) => `${items[0].label} años`,
              label: (item) => `${item.dataset.label}: ${int(Math.abs(item.parsed.x))} habitantes`,
            },
          },
        },
        scales: baseScales({
          x: {
            min: -max * 1.12,
            max: max * 1.12,
            ticks: {
              color: COLORS.textSoft,
              callback: (value) => compact(value),
              maxTicksLimit: 7,
            },
          },
          y: {
            ticks: { color: COLORS.textSoft, font: { size: 10 }, autoSkip: false },
            grid: { display: false },
          },
        }),
      },
    });
  }

  /* 5) Líneas: población de 65 años y más */
  const ctxMayores = document.getElementById('chartMayores65');
  if (ctxMayores && data.mayores65) {
    new Chart(ctxMayores, {
      type: 'line',
      data: {
        labels: data.mayores65.anios,
        datasets: [
          {
            label: 'Argentina',
            data: data.mayores65.argentina,
            borderColor: COLORS.yellow,
            backgroundColor: COLORS.yellow,
            tension: 0.3,
            borderWidth: 3,
            pointRadius: 3,
            pointHoverRadius: 5,
            pointBackgroundColor: COLORS.yellow,
          },
          {
            label: 'Catamarca',
            data: data.mayores65.catamarca,
            borderColor: COLORS.violet,
            backgroundColor: COLORS.violet,
            tension: 0.3,
            borderWidth: 3,
            borderDash: [6, 4],
            pointRadius: 3,
            pointHoverRadius: 5,
            pointStyle: 'rectRot',
            pointBackgroundColor: COLORS.violet,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'top', align: 'end', labels: { color: COLORS.textSoft } },
          tooltip: {
            callbacks: {
              title: (items) => `Censo ${items[0].label}`,
              label: (item) => `${item.dataset.label}: ${pct(item.parsed.y)}`,
            },
          },
        },
        scales: baseScales({
          x: { ticks: { color: COLORS.textSoft, maxRotation: 0 } },
          y: {
            suggestedMin: 0,
            suggestedMax: 14,
            ticks: { color: COLORS.textSoft, callback: (value) => `${value} %` },
          },
        }),
      },
    });
  }

  /* 6) Radar: Catamarca vs. país */
  const ctxRadar = document.getElementById('chartRadar');
  if (ctxRadar && data.catamarcaVsPais) {
    new Chart(ctxRadar, {
      type: 'radar',
      data: {
        labels: data.catamarcaVsPais.indicadores.map((i) =>
          i.replace(' (% de personas)', '').replace(' para cocinar', ''),
        ),
        datasets: [
          {
            label: 'Argentina',
            data: data.catamarcaVsPais.argentina,
            borderColor: COLORS.fuchsia,
            backgroundColor: 'rgba(232, 121, 249, 0.16)',
            pointBackgroundColor: COLORS.fuchsia,
            borderWidth: 2,
          },
          {
            label: 'Catamarca',
            data: data.catamarcaVsPais.catamarca,
            borderColor: COLORS.turquoise,
            backgroundColor: 'rgba(45, 212, 191, 0.16)',
            pointBackgroundColor: COLORS.turquoise,
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', align: 'end', labels: { color: COLORS.textSoft } },
          tooltip: {
            callbacks: {
              label: (item) => `${item.dataset.label}: ${pct(item.parsed.r)}`,
            },
          },
        },
        scales: {
          r: {
            suggestedMin: 0,
            suggestedMax: 100,
            angleLines: { color: 'rgba(51, 65, 85, 0.8)' },
            grid: { color: 'rgba(51, 65, 85, 0.8)' },
            pointLabels: { color: COLORS.textSoft, font: { size: 10 } },
            ticks: { display: false },
          },
        },
      },
    });
  }
}

/* ---------------- Tablas ---------------- */

class DataTable {
  constructor(root, config) {
    this.root = root;
    this.tbody = root.querySelector('tbody');
    this.headers = Array.from(root.querySelectorAll('thead th'));
    this.columns = config.columns;
    this.rows = config.rows;
    this.formatId = config.formatId;
    this.searchInput = config.searchInput || null;
    this.countEl = config.countEl || null;
    this.sortKey = config.sortKey || this.columns[0].key;
    this.sortDir = config.sortDir || 'desc';
    this.filter = '';

    this.headers.forEach((th, index) => {
      const col = this.columns[index];
      th.setAttribute('role', 'columnheader');
      th.tabIndex = 0;
      th.addEventListener('click', () => this.toggle(index));
      th.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          this.toggle(index);
        }
      });
    });

    if (this.searchInput) {
      this.searchInput.addEventListener('input', (event) => {
        this.filter = normalize(event.target.value);
        this.render();
      });
    }

    this.applySort();
  }

  toggle(index) {
    const col = this.columns[index];
    if (this.sortKey === col.key) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortKey = col.key;
      this.sortDir = col.type === 'number' ? 'desc' : 'asc';
    }
    this.applySort();
  }

  applySort() {
    const col = this.columns.find((c) => c.key === this.sortKey) || this.columns[0];
    const dir = this.sortDir === 'asc' ? 1 : -1;

    this.rows.sort((a, b) => {
      if (col.type === 'number') return (a[col.key] - b[col.key]) * dir;
      return String(a[col.key]).localeCompare(String(b[col.key]), 'es') * dir;
    });

    this.headers.forEach((th, index) => {
      if (index === this.columns.findIndex((c) => c.key === this.sortKey)) {
        th.setAttribute('aria-sort', this.sortDir === 'asc' ? 'ascending' : 'descending');
      } else {
        th.removeAttribute('aria-sort');
      }
    });

    this.render();
  }

  render() {
    const visible = this.rows.filter((row) => {
      if (!this.filter) return true;
      return this.columns.some((col) =>
        col.type === 'text' ? normalize(row[col.key]).includes(this.filter) : false,
      );
    });

    this.tbody.textContent = '';

    if (!visible.length) {
      const tr = document.createElement('tr');
      tr.className = 'is-empty';
      const td = document.createElement('td');
      td.colSpan = this.columns.length;
      td.textContent = 'No hay resultados para esa búsqueda.';
      tr.append(td);
      this.tbody.append(tr);
    } else {
      const frag = document.createDocumentFragment();
      visible.forEach((row) => {
        const tr = document.createElement('tr');
        this.columns.forEach((col) => {
          const td = document.createElement('td');
          if (col.type === 'number') td.className = 'num';
          td.textContent = this.formatId[col.format](row[col.key]);
          tr.append(td);
        });
        frag.append(tr);
      });
      this.tbody.append(frag);
    }

    if (this.countEl) {
      this.countEl.textContent = `${visible.length} de ${this.rows.length} filas`;
    }
  }
}

function renderTables(data) {
  const formatId = { int, dec, text: (v) => v };

  const tablaProv = document.getElementById('tablaProvincias');
  if (tablaProv) {
    new DataTable(tablaProv, {
      rows: data.provincias.map((p) => ({ ...p })),
      columns: [
        { key: 'provincia', type: 'text', format: 'text' },
        { key: 'pob2022', type: 'number', format: 'int' },
        { key: 'crecimiento', type: 'number', format: 'dec' },
        { key: 'mujeres', type: 'number', format: 'int' },
        { key: 'varones', type: 'number', format: 'int' },
        { key: 'superficie', type: 'number', format: 'dec' },
        { key: 'densidad', type: 'number', format: 'dec' },
        { key: 'internet', type: 'number', format: 'dec' },
        { key: 'agua', type: 'number', format: 'dec' },
        { key: 'cloaca', type: 'number', format: 'dec' },
        { key: 'gasRed', type: 'number', format: 'dec' },
      ],
      formatId,
      searchInput: document.getElementById('searchProv'),
      countEl: document.getElementById('tableCount'),
      sortKey: 'pob2022',
      sortDir: 'desc',
    });
  }

  const tablaDeptos = document.getElementById('tablaDeptos');
  if (tablaDeptos && data.departamentosCatamarca) {
    new DataTable(tablaDeptos, {
      rows: data.departamentosCatamarca.map((d) => ({ ...d })),
      columns: [
        { key: 'departamento', type: 'text', format: 'text' },
        { key: 'pob2010', type: 'number', format: 'int' },
        { key: 'pob2022', type: 'number', format: 'int' },
        { key: 'varAbs', type: 'number', format: 'int' },
        { key: 'varPct', type: 'number', format: 'dec' },
      ],
      formatId,
      sortKey: 'pob2022',
      sortDir: 'desc',
    });
  }
}

/* ---------------- Arranque ---------------- */

async function boot() {
  const status = document.getElementById('status');

  try {
    const response = await fetch('data.json', { cache: 'no-store' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();

    const poblacion = data.totales.find((t) => t.indicador === 'Población total');
    const hogares = data.totales.find((t) => t.indicador === 'Hogares');

    const chipPoblacion = document.getElementById('chipPoblacion');
    const chipHogares = document.getElementById('chipHogares');
    if (chipPoblacion) chipPoblacion.textContent = int(poblacion.argentina);
    if (chipHogares) chipHogares.textContent = int(hogares.argentina);

    renderKpis(data);
    renderCharts(data);
    renderTables(data);
  } catch (error) {
    console.error('No se pudieron cargar los datos:', error);
    if (status) {
      status.hidden = false;
      status.textContent =
        'No se pudo cargar data.json. Si abriste el archivo con doble clic, probá servir la carpeta con un servidor local (por ejemplo python -m http.server) o publicá el sitio en Vercel.';
    }
  }
}

boot();
