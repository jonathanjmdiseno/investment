(() => {
"use strict";

/* =====================================================================
   PAINEL DE CONFIGURAÇÃO
   - Preços em centavos (20000 = R$ 200,00)
   - Fatores em % (pct: 25 = +25%; pct: null = "a consultar")
   - Em extras, scales = acompanha a duração, uhd/urg = acompanham
     a qualidade e o prazo escolhidos; project = cobrado por projeto
   - Tabela sugerida: revise antes de publicar
   ===================================================================== */
const C = {
  whatsapp: "5532988028321",
  email: "jonathanjm.diseno@gmail.com",
  instagram: "https://instagram.com/jonathan.diseno",
  validityDays: 15,
  depositPercent: 50,
  urgentMax: 2,
  discounts: [[8, 15], [4, 10]],
  portfolio: {
    url: "", // COLE AQUI O LINK DO YOUTUBE/VIMEO
    fallbackUrl: "https://instagram.com/jonathan.diseno",
    title: "Reel de apresentação",
    description: "Edição, legendas e correção de cor.",
    duration: "00:45"
  },
  service: [
    {id:"reel", name:"Reels / vídeo curto", icon:"smartphone", price:20000, format:"v", desc:"Vertical, para Instagram e status."},
    {id:"youtube", name:"Vídeo para YouTube", icon:"youtube", price:35000, format:"h", desc:"Horizontal, para o canal e para o site."},
    {id:"inst", name:"Vídeo institucional", icon:"building", price:70000, format:"h", desc:"Para apresentar sua empresa com calma."}
  ],
  capture: [
    {id:"send", name:"Eu envio meus vídeos", icon:"upload", price:0, desc:"Google Drive, WhatsApp ou WeTransfer."},
    {id:"rec2", name:"Gravação no local (2 h)", icon:"camera", price:30000, desc:"Uma sessão de 2h, uma vez por projeto."},
    {id:"rec4", name:"Gravação no local (4 h)", icon:"camera", price:55000, desc:"Meia diária de gravação."},
    {id:"rec8", name:"Gravação no local (8 h)", icon:"camera", price:100000, desc:"Diária completa de gravação."}
  ],
  format: [
    {id:"v", name:"Vertical 9:16", ratio:"9/16", desc:"Reels, Stories e TikTok."},
    {id:"h", name:"Horizontal 16:9", ratio:"16/9", desc:"YouTube, site e apresentações."},
    {id:"s", name:"Quadrado 1:1", ratio:"1", desc:"Feed do Instagram e LinkedIn."}
  ],
  duration: [
    {id:"d30", name:"Até 30 segundos", pct:75, tl:8, desc:"Ideal para um anúncio curto."},
    {id:"d60", name:"31 a 60 segundos", pct:100, tl:18, desc:"O formato mais comum para Reels."},
    {id:"d2", name:"1 a 5 minutos", pct:180, tl:45, desc:"Conteúdo com mais contexto."},
    {id:"d3", name:"5 a 10 minutos", pct:300, tl:75, desc:"Vídeos mais completos."},
    {id:"d4", name:"Mais de 10 minutos", pct:null, tl:100, desc:"Escopo personalizado."}
  ],
  footage: [
    {id:"m1", name:"Até 30 minutos", pct:100, desc:"Material enxuto, edição mais direta."},
    {id:"m2", name:"30 minutos a 2 horas", pct:115, desc:"Mais seleção e organização."},
    {id:"m3", name:"Mais de 2 horas", pct:null, desc:"Escopo personalizado."}
  ],
  quality: [
    {id:"hd", name:"Full HD", pct:0, icon:"monitor", desc:"Entrega em 1080p. Ideal para a maioria dos casos."},
    {id:"uhd", name:"4K", pct:25, icon:"spark", desc:"Mais detalhe e arquivos maiores."}
  ],
  deadline: [
    {id:"normal", name:"Normal", pct:0, icon:"clock", desc:"Prazo combinado após a análise do material."},
    {id:"urgent", name:"Urgente", pct:40, icon:"spark", desc:"24 a 48h úteis, para até 2 vídeos."}
  ],
  extras: [
    {id:"subs", name:"Legendas animadas", icon:"message", price:5000, scales:true, urg:true, desc:"Legendas dinâmicas com destaque de palavra."},
    {id:"motion", name:"Motion graphics", icon:"spark", price:15000, scales:true, uhd:true, urg:true, desc:"Animações, gráficos e vinhetas."},
    {id:"color", name:"Correção de cor", icon:"layers", price:10000, scales:true, uhd:true, urg:true, desc:"Cor e contraste com acabamento profissional."},
    {id:"extra", name:"Formato adicional", icon:"ratio", price:6000, scales:true, uhd:true, urg:true, desc:"A mesma edição em outro formato."},
    {id:"thumb", name:"Miniatura (thumbnail)", icon:"file", price:4000, urg:true, desc:"Arte para a capa do vídeo."},
    {id:"script", name:"Roteiro", icon:"file", price:12000, scales:true, urg:true, desc:"Roteiro pensado para prender a atenção."},
    {id:"intro", name:"Intro/outro reutilizável", icon:"film", price:25000, project:true, uhd:true, urg:true, desc:"Uma vez por projeto, reutilizável nos próximos vídeos."}
  ]
};

/* ===== Helpers ===== */
const $ = id => document.getElementById(id);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const fmtBRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const brl = cents => fmtBRL.format(cents / 100);
const brlAbs = cents => brl(Math.abs(cents));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const icon = (name, cls = "") => `<svg class="icon ${cls}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mqMobile = matchMedia("(max-width: 960px)");
const dateFmt = new Intl.DateTimeFormat("pt-BR");
const validUntil = new Date();
validUntil.setDate(validUntil.getDate() + C.validityDays);
const validUntilText = dateFmt.format(validUntil);

const f = $("f");
const pctLabel = pct => pct == null ? "a consultar" : pct === 100 ? "base" : `${pct > 100 ? "+" : "−"}${Math.abs(pct - 100)}%`;
const addLabel = pct => pct ? `+${pct}%` : "base";

/* ===== Cards de opção ===== */
function optionCard(name, o, type, checked, { price = "", iconName = "", tag = "" } = {}) {
  return `<label class="option" data-value="${o.id}">
    <input type="${type}" name="${name}" value="${o.id}"${checked ? " checked" : ""}>
    <span class="option-icon">${icon(iconName || o.icon || "film")}</span>
    <span class="option-body">
      <span class="option-title">${esc(o.name)}</span>
      ${o.desc ? `<span class="option-desc">${esc(o.desc)}</span>` : ""}
      ${tag ? `<span class="option-tag">${esc(tag)}</span>` : ""}
      ${o.ratio ? `<span class="ratio-wrap"><span class="ratio" style="--ratio:${o.ratio}"></span></span>` : ""}
      ${o.tl ? `<span class="tl"><b style="width:${o.tl}%"></b></span>` : ""}
    </span>
    <span class="option-side">
      ${price ? `<span class="option-price">${price}</span>` : ""}
      <span class="option-check" aria-hidden="true">${icon("check")}</span>
    </span>
  </label>`;
}

/* ===== Conteúdo das etapas ===== */
const serviceBody = `
  <div class="options grid-3" role="radiogroup" aria-labelledby="tab-service">
    ${C.service.map((o, i) => optionCard("service", o, "radio", i === 0, { price: brl(o.price) })).join("")}
  </div>
  <p class="hint">${icon("info")}<span>Valores base para vídeos de até 60s. A duração escolhida ajusta o total.</span></p>`;

const qtyBody = `
  <div class="qty-top">
    <div class="stepper" role="group" aria-label="Quantidade de vídeos">
      <button type="button" class="step-minus" aria-label="Diminuir quantidade">${icon("minus")}</button>
      <input id="qty" type="number" min="1" max="999" step="1" value="1" inputmode="numeric" aria-describedby="qtyHelp qtyError">
      <button type="button" class="step-plus" aria-label="Aumentar quantidade">${icon("plus")}</button>
    </div>
    <div class="presets" role="group" aria-label="Atalhos de quantidade">
      <button type="button" class="preset" data-qty="1">1</button>
      <button type="button" class="preset" data-qty="4">4 <span>−10%</span></button>
      <button type="button" class="preset" data-qty="8">8 <span>−15%</span></button>
    </div>
  </div>
  <p class="hint" id="qtyHelp">${icon("info")}<span>O desconto vale para a produção dos vídeos, não para gravação ou extras por projeto.</span></p>
  <p class="error" id="qtyError" role="alert"></p>
  <div class="ladder">
    <div class="ladder-track"><span id="ladderFill"></span></div>
    <div class="ladder-labels"><span>1</span><span>4 · 10%</span><span>8 · 15%</span></div>
  </div>
  <p class="discount-hint" id="discountHint" aria-live="polite"></p>`;

const captureBody = `
  <div class="options grid-2" role="radiogroup" aria-labelledby="tab-capture">
    ${C.capture.map((o, i) => optionCard("capture", o, "radio", i === 0, { price: o.price ? brl(o.price) : "Incluído" })).join("")}
  </div>
  <div class="field" id="placeWrap" hidden>
    <label for="place">Onde será a gravação?</label>
    <input id="place" type="text" maxlength="80" placeholder="Bairro e cidade" autocomplete="address-level2">
    <small>Fora de Juiz de Fora, o deslocamento é cobrado à parte. A gravação é cobrada uma vez por projeto.</small>
  </div>
  <fieldset class="subfield" id="footageWrap">
    <legend>Quanto material você tem?</legend>
    <div class="options grid-3">
      ${C.footage.map((o, i) => optionCard("footage", o, "radio", i === 0, { price: pctLabel(o.pct), iconName: "film" })).join("")}
    </div>
    <p class="hint">${icon("info")}<span>Conte o material bruto, antes da edição. Isso ajuda a estimar o tempo de seleção.</span></p>
  </fieldset>`;

const formatBody = `
  <div class="options grid-3" role="radiogroup" aria-labelledby="tab-format">
    ${C.format.map((o, i) => optionCard("format", o, "radio", i === 0)).join("")}
  </div>
  <p class="hint">${icon("info")}<span>O formato é sugerido pelo tipo de vídeo. Você pode trocar se precisar.</span></p>`;

const durationBody = `
  <div class="options grid-2" role="radiogroup" aria-labelledby="tab-duration">
    ${C.duration.map(o => optionCard("duration", o, "radio", o.id === "d60", { price: pctLabel(o.pct), iconName: "clock" })).join("")}
  </div>
  <p class="hint">${icon("info")}<span>Duração do vídeo final, não do material bruto. O valor base vale para 31–60s.</span></p>`;

const qualityBody = `
  <div class="options grid-2" role="radiogroup" aria-labelledby="tab-quality">
    ${C.quality.map((o, i) => optionCard("quality", o, "radio", i === 0, { price: addLabel(o.pct) })).join("")}
  </div>
  <p class="hint">${icon("info")}<span>4K aumenta o tempo de renderização e o tamanho dos arquivos. Full HD é suficiente para a maioria das redes.</span></p>`;

const deadlineBody = `
  <div class="options grid-2" role="radiogroup" aria-labelledby="tab-deadline">
    ${C.deadline.map((o, i) => optionCard("deadline", o, "radio", i === 0, { price: addLabel(o.pct) })).join("")}
  </div>
  <p class="note" id="urgentNote" role="status"></p>
  <p class="hint">${icon("info")}<span>O prazo urgente começa após o recebimento da entrada e de todo o material. Disponível para até 2 vídeos.</span></p>`;

const extrasBody = `
  <div class="options grid-2" role="group" aria-labelledby="tab-extras">
    ${C.extras.map(o => optionCard("extras", o, "checkbox", false, { price: `<span data-extra-price="${o.id}">—</span>`, tag: o.project ? "por projeto" : "" })).join("")}
  </div>
  <p class="hint">${icon("info")}<span>Extras por vídeo podem variar conforme a duração, a qualidade e o prazo. Intro/outro é cobrado uma vez por projeto e pode ser reutilizado.</span></p>`;

const STEPS = [
  { id:"service", num:"01", title:"Tipo de vídeo", body:serviceBody },
  { id:"qty", num:"02", title:"Quantidade de vídeos", body:qtyBody },
  { id:"capture", num:"03", title:"De onde vêm as imagens?", body:captureBody },
  { id:"format", num:"04", title:"Formato", body:formatBody },
  { id:"duration", num:"05", title:"Duração de cada vídeo", body:durationBody },
  { id:"quality", num:"06", title:"Qualidade", body:qualityBody },
  { id:"deadline", num:"07", title:"Prazo", body:deadlineBody },
  { id:"extras", num:"08", title:"Extras", body:extrasBody }
];

f.innerHTML = STEPS.map((s, i) => {
  const open = i === 0;
  const last = i === STEPS.length - 1;
  const next = last ? "" : STEPS[i + 1].id;
  return `<section class="step${open ? " is-open" : ""}" id="step-${s.id}" data-step="${s.id}">
    <h2 class="step-h">
      <button type="button" class="step-btn" id="tab-${s.id}" aria-expanded="${open}" aria-controls="panel-${s.id}">
        <span class="step-num" aria-hidden="true">${s.num}</span>
        <span class="step-title">${s.title}<span class="step-sum" id="sum-${s.id}"></span></span>
        ${icon("chevron-down", "step-chev")}
      </button>
    </h2>
    <div class="step-panel" id="panel-${s.id}" role="region" aria-labelledby="tab-${s.id}"${open ? "" : " inert"}>
      <div class="panel-inner">
        ${s.body}
        <div class="step-foot">
          ${last
            ? `<button type="button" class="btn btn-primary" id="viewEstimate">Ver estimativa ${icon("arrow-right")}</button>`
            : `<button type="button" class="btn btn-primary next" data-next="${next}">Continuar ${icon("arrow-right")}</button>`}
        </div>
      </div>
    </div>
  </section>`;
}).join("");

/* ===== Estado inicial via URL ===== */
const pick = key => {
  const checked = f.querySelector(`input[name="${key}"]:checked`);
  return C[key].find(o => o.id === checked?.value) || C[key][0];
};
const setRadio = (name, value) => {
  const el = f.querySelector(`input[name="${name}"][value="${value}"]`);
  if (el) el.checked = true;
};
function readURL() {
  const p = new URLSearchParams(location.search);
  if (![...p].length) return;
  ["s:service", "c:capture", "f:format", "d:duration", "m:footage", "k:quality", "p:deadline"].forEach(pair => {
    const [param, name] = pair.split(":");
    if (p.get(param)) setRadio(name, p.get(param));
  });
  if (!p.get("f")) {
    const svc = pick("service");
    const fm = f.querySelector(`input[name="format"][value="${svc.format}"]`);
    if (fm) fm.checked = true;
  }
  const q = Number(p.get("q"));
  if (Number.isInteger(q) && q >= 1 && q <= 999) $("qty").value = q;
  if (p.get("l")) $("place").value = p.get("l").slice(0, 80);
  const extras = (p.get("e") || "").split(",").filter(Boolean);
  f.querySelectorAll('input[name="extras"]').forEach(el => { el.checked = extras.includes(el.value); });
}
readURL();

/* ===== Estado, cálculo e renderização ===== */
let current = null;
let movedToNormal = false;
let sheetOpen = false;
let lastFocus = null;
let statusTimer = 0;
let urlTimer = 0;
let restoreDetails = [];
let initial = true;
let initialFocus = null;

const DEFAULTS = { s: "reel", q: "1", c: "send", f: "v", d: "d60", m: "m1", k: "hd", p: "normal" };
const estimate = $("estimate");
const backdrop = $("backdrop");

function handleUrgent(valid, qty) {
  const urgent = f.querySelector('input[name="deadline"][value="urgent"]');
  const normal = f.querySelector('input[name="deadline"][value="normal"]');
  const blocked = valid && qty > C.urgentMax;
  if (blocked && urgent.checked) { normal.checked = true; movedToNormal = true; }
  else if (!blocked) movedToNormal = false;
  urgent.disabled = blocked;
  urgent.closest(".option")?.classList.toggle("is-disabled", blocked);
  $("urgentNote").textContent = blocked
    ? `Entrega urgente disponível para até ${C.urgentMax} vídeos.${movedToNormal ? " Ajustamos para o prazo normal." : ""}`
    : "";
}

function collectState() {
  const qtyRaw = $("qty").value;
  const qty = Number(qtyRaw);
  const s = {
    qty, qtyRaw,
    valid: Number.isInteger(qty) && qty >= 1 && qty <= 999,
    service: pick("service"),
    capture: pick("capture"),
    format: pick("format"),
    duration: pick("duration"),
    footage: pick("footage"),
    quality: pick("quality"),
    deadline: pick("deadline"),
    place: $("place").value.trim()
  };
  s.onsite = s.capture.id !== "send";
  if (s.onsite) s.footage = C.footage[0];
  s.extras = C.extras.filter(e => f.querySelector(`input[name="extras"][value="${e.id}"]`).checked);
  s.custom = !s.duration.pct || !s.footage.pct;
  /* item.uhd / item.urg aplicam o % da qualidade e do prazo escolhidos */
  s.add = item => 100
    + (item.uhd ? s.quality.pct : 0)
    + (item.urg ? s.deadline.pct : 0);
  s.extraUnit = e => e.project
    ? Math.round(e.price * s.add(e) / 100)
    : Math.round(e.price * (e.scales ? (s.duration.pct || 100) : 100) * s.add(e) / 1e4);
  return s;
}

function compute(s) {
  const out = { lines: [], total: null, deposit: null, discountPct: 0, perVideo: null, gross: null, net: null, project: 0 };
  if (!s.valid) return out;
  const discountPct = (C.discounts.find(d => s.qty >= d[0]) || [0, 0])[1];
  out.discountPct = discountPct;
  if (s.custom) return out;
  const base = Math.round(s.service.price * s.duration.pct * s.footage.pct * s.add({ uhd: true, urg: true }) / 1e6);
  const videoExtras = s.extras.filter(e => !e.project);
  const projectExtras = s.extras.filter(e => e.project);
  let perVideo = base;
  videoExtras.forEach(e => { perVideo += s.extraUnit(e); });
  const gross = perVideo * s.qty;
  const net = Math.round(gross * (100 - discountPct) / 100);
  let project = 0;
  projectExtras.forEach(e => { project += s.extraUnit(e); });
  if (s.onsite) project += s.capture.price;
  const total = net + project;
  out.base = base;
  out.videoExtras = videoExtras;
  out.projectExtras = projectExtras;
  out.perVideo = perVideo;
  out.gross = gross;
  out.net = net;
  out.project = project;
  out.total = total;
  out.deposit = Math.round(total * C.depositPercent / 100);
  return out;
}

function renderLines(s, c) {
  const row = (label, value, cls = "") => `<div class="line ${cls}"><span>${esc(label)}</span><span>${value}</span></div>`;
  const group = (title, body) => body ? `<div class="line-group"><h3>${esc(title)}</h3>${body}</div>` : "";
  const video = [];
  video.push(row(`${s.service.name} · ${s.duration.name}`, brl(c.base)));
  c.videoExtras.forEach(e => video.push(row(e.name, brl(s.extraUnit(e)))));
  if (s.qty > 1) video.push(row(`${s.qty} vídeos × ${brl(c.perVideo)}`, brl(c.gross)));
  if (c.discountPct) {
    video.push(row(`Desconto volume (${c.discountPct}%)`, `−${brlAbs(c.gross - c.net)}`, "neg"));
    video.push(row("Produção de vídeo", brl(c.net)));
  }
  const project = [];
  c.projectExtras.forEach(e => project.push(row(e.name, brl(s.extraUnit(e)))));
  if (s.onsite) project.push(row(s.capture.name, brl(s.capture.price)));
  return group("Produção de vídeo", video.join(""))
    + group("Projeto e gravação", project.join(""));
}

function renderCustomLines(s) {
  const row = (label, value) => `<div class="line info"><span>${esc(label)}</span><span>${esc(value)}</span></div>`;
  return `<div class="line-group"><h3>Escopo selecionado</h3>`
    + row("Serviço", s.service.name)
    + row("Duração", s.duration.name)
    + row("Formato", s.format.name)
    + row("Qualidade", s.quality.name)
    + row("Prazo", s.deadline.name)
    + row("Imagens", s.onsite ? s.capture.name : "Envio de arquivos")
    + row("Extras", s.extras.map(e => e.name).join(", ") || "Nenhum")
    + `</div>`;
}

function announce(text) {
  const live = $("live");
  if (live.textContent !== text) live.textContent = text;
}

function renderEstimate(s, c) {
  const chips = [
    s.service.name,
    s.valid ? `${s.qty} ${s.qty === 1 ? "vídeo" : "vídeos"}` : null,
    s.format.name,
    s.duration.name,
    s.quality.name,
    s.deadline.name,
    s.onsite ? s.capture.name : `Material: ${s.footage.name}`,
    s.extras.length ? `${s.extras.length} extra${s.extras.length > 1 ? "s" : ""}` : null,
    s.onsite && s.place ? s.place : null
  ].filter(Boolean);
  $("chips").innerHTML = chips.map(t => `<span class="chip">${esc(t)}</span>`).join("");

  if (!s.valid) {
    $("lines").innerHTML = "";
    $("total").textContent = "—";
    $("barTotal").textContent = "—";
    $("totalNote").textContent = "Informe um número inteiro de vídeos, de 1 a 999.";
    $("pay").innerHTML = "";
    $("valid").innerHTML = "";
    announce("Informe um número inteiro de vídeos, de 1 a 999.");
    return;
  }
  if (s.custom) {
    $("lines").innerHTML = renderCustomLines(s);
    $("total").textContent = "A consultar";
    $("barTotal").textContent = "A consultar";
    $("totalNote").textContent = "Escopo personalizado. Envie os detalhes para receber uma proposta.";
    $("pay").innerHTML = "";
    $("valid").innerHTML = `${icon("calendar")} Válido até ${validUntilText}`;
    announce("Escopo personalizado. Total a consultar.");
    return;
  }
  $("lines").innerHTML = renderLines(s, c);
  const totalText = brl(c.total);
  $("total").textContent = totalText;
  $("barTotal").textContent = totalText;
  $("totalNote").textContent = "Estimativa, não é cobrança. O valor final é confirmado após a análise do material.";
  $("pay").innerHTML = `
    <div class="pay-row"><span>Entrada (${C.depositPercent}%)</span><strong>${brl(c.deposit)}</strong></div>
    <div class="pay-row"><span>Restante na entrega</span><strong>${brl(c.total - c.deposit)}</strong></div>`;
  $("valid").innerHTML = `${icon("calendar")} Válido até ${validUntilText}`;
  announce(`Total estimado ${totalText}. Entrada ${brl(c.deposit)}. Restante ${brl(c.total - c.deposit)}.`);
}

function updateActions(s) {
  const label = s.custom ? "Pedir orçamento personalizado" : "Enviar no WhatsApp";
  $("wa").innerHTML = `${icon("whatsapp")} ${label}`;
  $("wa").disabled = !s.valid;
  $("barWa").disabled = !s.valid;
  ["copy", "mail", "pdf", "share"].forEach(id => { $(id).disabled = !s.valid; });
}

function update() {
  const qty = Number($("qty").value);
  const valid = Number.isInteger(qty) && qty >= 1 && qty <= 999;
  handleUrgent(valid, qty);
  const s = collectState();
  $("placeWrap").hidden = !s.onsite;
  $("footageWrap").hidden = s.onsite;

  const err = $("qtyError");
  err.textContent = "";
  $("qty").removeAttribute("aria-invalid");
  if (!valid) {
    const raw = String($("qty").value).trim();
    err.textContent = raw === "" ? "Informe a quantidade de vídeos." : "Use um número inteiro entre 1 e 999.";
    $("qty").setAttribute("aria-invalid", "true");
  }
  const fill = !s.valid ? 0
    : s.qty >= 8 ? 100
    : s.qty >= 4 ? 50 + ((s.qty - 4) / 4) * 50
    : ((s.qty - 1) / 3) * 50;
  $("ladderFill").style.width = `${fill}%`;
  $("discountHint").textContent = !s.valid
    ? "Informe a quantidade para ver o desconto."
    : s.qty < 4
      ? `Faltam ${4 - s.qty} ${4 - s.qty === 1 ? "vídeo" : "vídeos"} para 10% de desconto.`
      : s.qty < 8
        ? `10% aplicado. Faltam ${8 - s.qty} ${8 - s.qty === 1 ? "vídeo" : "vídeos"} para 15%.`
        : "15% aplicado.";
  $$(".preset").forEach(b => b.classList.toggle("is-active", Number(b.dataset.qty) === s.qty));

  $$(".option").forEach(label => {
    const input = label.querySelector("input");
    label.classList.toggle("is-checked", !!input && input.checked);
  });
  C.extras.forEach(e => {
    const el = f.querySelector(`[data-extra-price="${e.id}"]`);
    if (el) el.textContent = brl(s.extraUnit(e));
  });

  const c = compute(s);
  current = s.valid ? s : null;

  $("sum-service").textContent = s.service.name;
  $("sum-qty").textContent = s.valid ? `${s.qty} ${s.qty === 1 ? "vídeo" : "vídeos"}${c.discountPct ? ` · ${c.discountPct}%` : ""}` : "—";
  $("sum-capture").textContent = s.onsite ? `${s.capture.name}${s.place ? ` · ${s.place}` : ""}` : s.capture.name;
  $("sum-format").textContent = s.format.name;
  $("sum-duration").textContent = s.duration.name;
  $("sum-quality").textContent = s.quality.name;
  $("sum-deadline").textContent = s.deadline.name;
  $("sum-extras").textContent = s.extras.length ? `${s.extras.length} selecionado${s.extras.length > 1 ? "s" : ""}` : "Nenhum";

  renderEstimate(s, c);
  updateActions(s);
  scheduleURL();
}

/* ===== URL, status e mensagens ===== */
function buildParams(s) {
  const p = new URLSearchParams();
  if (s.service.id !== DEFAULTS.s) p.set("s", s.service.id);
  if (String(s.qty) !== DEFAULTS.q) p.set("q", String(s.qty));
  if (s.capture.id !== DEFAULTS.c) p.set("c", s.capture.id);
  if (s.format.id !== DEFAULTS.f) p.set("f", s.format.id);
  if (s.duration.id !== DEFAULTS.d) p.set("d", s.duration.id);
  if (s.footage.id !== DEFAULTS.m) p.set("m", s.footage.id);
  if (s.quality.id !== DEFAULTS.k) p.set("k", s.quality.id);
  if (s.deadline.id !== DEFAULTS.p) p.set("p", s.deadline.id);
  if (s.extras.length) p.set("e", s.extras.map(e => e.id).join(","));
  if (s.place) p.set("l", s.place);
  return p;
}
function shareUrl() {
  if (!current) return "";
  const base = location.href.split("#")[0].split("?")[0];
  const qs = buildParams(current).toString();
  return qs ? `${base}?${qs}` : base;
}
function syncURL() {
  if (!current) return;
  const qs = buildParams(current).toString();
  try {
    history.replaceState(null, "", `${location.pathname}${qs ? `?${qs}` : ""}${location.hash}`);
  } catch (e) { /* file:// ou ambientes restritos */ }
}
function scheduleURL() {
  if (initial) return;
  clearTimeout(urlTimer);
  urlTimer = setTimeout(syncURL, 250);
}
function setStatus(msg) {
  $("status").textContent = msg;
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => { $("status").textContent = ""; }, 5000);
}
function showManual(text, msg) {
  if (mqMobile.matches && !sheetOpen) openSheet();
  $("manual").value = text;
  $("manual").hidden = false;
  $("manual").focus();
  $("manual").select();
  setStatus(msg);
}
function message() {
  const s = current;
  if (!s) return "";
  const c = compute(s);
  const lines = [
    s.custom ? "Olá, Jonathan! Quero um orçamento personalizado:" : "Olá, Jonathan! Fiz uma simulação no seu site:",
    "",
    `• Serviço: ${s.service.name}`,
    `• Quantidade: ${s.qty} ${s.qty === 1 ? "vídeo" : "vídeos"}`,
    `• Formato: ${s.format.name}`,
    `• Duração: ${s.duration.name}`,
    s.onsite ? `• Imagens: gravação no local (${s.capture.name.replace(/^Gravação no local\s*/, "").replace(/^\(|\)$/g, "")})` : "• Imagens: eu envio meus vídeos (Google Drive)",
    ...(s.onsite ? [`• Local: ${s.place || "a combinar"}`] : [`• Material bruto: ${s.footage.name}`]),
    `• Qualidade: ${s.quality.name}`,
    `• Prazo: ${s.deadline.name}`,
    `• Extras: ${s.extras.map(e => e.name).join(", ") || "nenhum"}`
  ];
  if (s.custom) {
    lines.push("", "Quero uma proposta personalizada para este escopo.");
  } else {
    lines.push(
      "",
      `Total estimado: ${brl(c.total)}`,
      ...(c.discountPct ? [`Desconto de volume: ${c.discountPct}%`] : []),
      `Entrada (${C.depositPercent}%): ${brl(c.deposit)}`,
      `Restante na entrega: ${brl(c.total - c.deposit)}`,
      `Válido até: ${validUntilText}`
    );
  }
  const url = shareUrl();
  if (url) lines.push("", `Link da simulação: ${url}`);
  lines.push("", "Sem compromisso.");
  return lines.join("\n");
}
function sendWhatsApp() {
  if (!current) return;
  const url = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(message())}`;
  const win = window.open(url, "_blank");
  if (win) {
    try { win.opener = null; } catch (e) {}
    setStatus("Abrimos o WhatsApp em outra aba.");
  } else {
    showManual(message(), "Não foi possível abrir o WhatsApp. Copie o texto abaixo e envie manualmente.");
  }
}
function sendEmail() {
  if (!current) return;
  const subject = `Orçamento de vídeo — ${current.service.name} — ${current.qty} ${current.qty === 1 ? "vídeo" : "vídeos"}`;
  location.href = `mailto:${C.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message())}`;
}
async function copyMessage() {
  if (!current) return;
  const text = message();
  try {
    await navigator.clipboard.writeText(text);
    $("manual").hidden = true;
    setStatus("Resumo copiado.");
  } catch (e) {
    showManual(text, "Não foi possível copiar. Selecione o texto abaixo.");
  }
}
async function copyLink() {
  const url = shareUrl();
  if (!url) return;
  try {
    await navigator.clipboard.writeText(url);
    $("manual").hidden = true;
    setStatus("Link copiado.");
  } catch (e) {
    showManual(url, "Não foi possível copiar o link. Copie o texto abaixo.");
  }
}
function printQuote() {
  if (!current) return;
  $("printDate").textContent = dateFmt.format(new Date());
  initialFocus = document.activeElement;
  restoreDetails = $$("details").map(el => ({ el, open: el.open }));
  restoreDetails.forEach(({ el }) => { el.open = true; });
  window.print();
}

/* ===== Acordeão ===== */
function openStep(id, { scroll = false, focus = false } = {}) {
  let target = null;
  $$(".step").forEach(step => {
    const open = step.dataset.step === id;
    step.classList.toggle("is-open", open);
    const btn = step.querySelector(".step-btn");
    const panel = step.querySelector(".step-panel");
    btn.setAttribute("aria-expanded", String(open));
    if (open) { panel.removeAttribute("inert"); target = step; }
    else panel.setAttribute("inert", "");
  });
  if (!target) return;
  if (scroll) target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  if (focus) target.querySelector(".step-btn").focus({ preventScroll: true });
}

/* ===== Painel/sheet de estimativa ===== */
function openSheet() {
  if (!mqMobile.matches) {
    // Em telas largas o painel é sticky: sobe a página só o necessário para ele voltar inteiro à vista.
    const grid = estimate.parentElement;
    const limit = window.scrollY + grid.getBoundingClientRect().bottom - estimate.offsetHeight - 24;
    if (window.scrollY > limit + 1) {
      window.scrollTo({ top: Math.max(0, limit), behavior: reduceMotion ? "auto" : "smooth" });
    }
    estimate.scrollTop = 0;
    estimate.classList.remove("pulse");
    void estimate.offsetWidth;
    estimate.classList.add("pulse");
    return;
  }
  if (sheetOpen) return;
  lastFocus = document.activeElement;
  sheetOpen = true;
  document.body.classList.add("sheet-open");
  backdrop.classList.add("is-open");
  estimate.classList.add("is-open");
  estimate.removeAttribute("inert");
  estimate.setAttribute("aria-hidden", "false");
  estimate.setAttribute("role", "dialog");
  estimate.setAttribute("aria-modal", "true");
  $("closeSheet").focus({ preventScroll: true });
}
function closeSheet() {
  if (!sheetOpen) return;
  sheetOpen = false;
  document.body.classList.remove("sheet-open");
  backdrop.classList.remove("is-open");
  estimate.classList.remove("is-open");
  estimate.setAttribute("inert", "");
  estimate.setAttribute("aria-hidden", "true");
  estimate.removeAttribute("role");
  estimate.removeAttribute("aria-modal");
  const target = lastFocus;
  lastFocus = null;
  if (target && document.contains(target) && !target.closest("[inert]")) target.focus({ preventScroll: true });
}
function syncSheetMode() {
  if (mqMobile.matches) {
    if (!sheetOpen) {
      estimate.setAttribute("inert", "");
      estimate.setAttribute("aria-hidden", "true");
    }
  } else {
    closeSheet();
    estimate.removeAttribute("inert");
    estimate.removeAttribute("aria-hidden");
    estimate.removeAttribute("role");
    estimate.removeAttribute("aria-modal");
  }
}

/* ===== Eventos do formulário ===== */
f.addEventListener("input", e => {
  if (e.target.name === "service") {
    const svc = pick("service");
    const fm = f.querySelector(`input[name="format"][value="${svc.format}"]`);
    if (fm) fm.checked = true;
  }
  update();
});
f.addEventListener("focusout", e => {
  if (e.target.id !== "qty") return;
  const raw = e.target.value.trim();
  if (raw === "") return;
  const v = Number(raw);
  if (!Number.isFinite(v) || !Number.isInteger(v)) return;
  const clamped = Math.min(999, Math.max(1, v));
  if (String(clamped) !== e.target.value) { e.target.value = String(clamped); update(); }
});
f.addEventListener("click", e => {
  const t = e.target;
  if (!(t instanceof Element)) return;
  const stepBtn = t.closest(".step-btn");
  if (stepBtn) {
    const step = stepBtn.closest(".step");
    if (step.classList.contains("is-open")) {
      step.classList.remove("is-open");
      stepBtn.setAttribute("aria-expanded", "false");
      step.querySelector(".step-panel").setAttribute("inert", "");
    } else {
      openStep(step.dataset.step, { scroll: true, focus: true });
    }
    return;
  }
  const next = t.closest(".next");
  if (next) { openStep(next.dataset.next, { scroll: true, focus: true }); return; }
  const minus = t.closest(".step-minus");
  const plus = t.closest(".step-plus");
  if (minus || plus) {
    const input = $("qty");
    let v = Number(input.value);
    if (!Number.isInteger(v)) v = 1;
    v = Math.min(999, Math.max(1, v + (plus ? 1 : -1)));
    input.value = String(v);
    update();
    return;
  }
  const preset = t.closest(".preset");
  if (preset) { $("qty").value = preset.dataset.qty; update(); return; }
  if (t.closest("#viewEstimate")) openSheet();
});

/* ===== Ações ===== */
function resetForm() {
  setRadio("service", "reel");
  $("qty").value = "1";
  setRadio("capture", "send");
  setRadio("format", "v");
  setRadio("duration", "d60");
  setRadio("footage", "m1");
  setRadio("quality", "hd");
  setRadio("deadline", "normal");
  f.querySelectorAll('input[name="extras"]').forEach(el => { el.checked = false; });
  $("place").value = "";
  update();
  closeSheet();
  openStep("service", { scroll: true, focus: true });
  syncURL();
  setStatus("Simulação reiniciada.");
}

$("openEstimate").addEventListener("click", openSheet);
$("closeSheet").addEventListener("click", closeSheet);
$("backdrop").addEventListener("click", closeSheet);
$("wa").addEventListener("click", sendWhatsApp);
$("barWa").addEventListener("click", sendWhatsApp);
$("mail").addEventListener("click", sendEmail);
$("copy").addEventListener("click", copyMessage);
$("share").addEventListener("click", copyLink);
$("pdf").addEventListener("click", printQuote);
$("reset").addEventListener("click", resetForm);

document.addEventListener("keydown", e => {
  if (e.key === "Escape" && sheetOpen) { e.preventDefault(); closeSheet(); }
});
estimate.addEventListener("keydown", e => {
  if (e.key !== "Tab" || !sheetOpen) return;
  const focusables = $$("a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex='-1'])", estimate)
    .filter(el => el.offsetParent !== null);
  if (!focusables.length) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});

if (mqMobile.addEventListener) mqMobile.addEventListener("change", syncSheetMode);
else if (mqMobile.addListener) mqMobile.addListener(syncSheetMode);

window.addEventListener("afterprint", () => {
  restoreDetails.forEach(({ el, open }) => { el.open = open; });
  restoreDetails = [];
  if (initialFocus && document.contains(initialFocus) && !initialFocus.closest("[inert]")) {
    initialFocus.focus({ preventScroll: true });
  }
  initialFocus = null;
});

/* ===== Portfólio ===== */
function renderPortfolio() {
  const p = C.portfolio;
  const has = !!p.url;
  $("reelCard").href = has ? p.url : p.fallbackUrl;
  $("reelPlatform").textContent = has ? (/vimeo/i.test(p.url) ? "Vimeo" : "YouTube") : "Instagram";
  $("reelTitle").textContent = p.title;
  $("reelDesc").textContent = p.description;
  $("reelDuration").textContent = p.duration;
  $("reelLink").innerHTML = `${has ? "Assistir" : "Ver trabalhos"} ${icon("arrow-right")}`;
}

/* ===== Init ===== */
renderPortfolio();
$("printDate").textContent = dateFmt.format(new Date());
syncSheetMode();
update();
syncURL();
initial = false;
})();
