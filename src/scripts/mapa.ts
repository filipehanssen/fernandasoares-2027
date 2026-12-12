type No = { id: string; x: number; y: number };
type Balao = { titulo: string; fantasia: string; pratica: string; cta: string; href: string; externo?: boolean; chegada: string };

const dados = JSON.parse(document.getElementById("dados-mapa")!.textContent || "{}") as {
  nos: No[];
  arestas: [string, string][];
  portas: Record<string, string>;
  baloes: Record<string, Balao>;
  frases: Record<string, string>;
  boas: { titulo: string; fantasia: string; pratica: string };
};

const mundo = document.querySelector<HTMLElement>(".mapa-mundo")!;
const feiticeiro = document.querySelector<HTMLElement>(".feiticeiro")!;
const anel = document.querySelector<SVGCircleElement>(".anel-progresso")!;
const balao = document.querySelector<HTMLElement>(".balao")!;
const nevoa = document.querySelector<HTMLCanvasElement>(".nevoa-canvas")!;
const brasas = document.querySelector<HTMLCanvasElement>(".brasas-canvas")!;
const interruptor = document.querySelector<HTMLInputElement>("#entrar-ao-parar")!;

const reduzido = matchMedia("(prefers-reduced-motion: reduce)");
const nos = new Map(dados.nos.map((n) => [n.id, n]));
const CIRC = 2 * Math.PI * 18;

let x = nos.get("pelourinho")!.x;
let y = nos.get("pelourinho")!.y;
let direcao = "S";
let frame = 0;
let ultimoPasso = 0;
let caminho: { x: number; y: number }[] = [];
let destinoId = "";
let paradoDesde = performance.now();
let zonaDesde = 0;
let zonaId = "";
let aAndar = false;
const visitadas = new Set<string>(JSON.parse(localStorage.getItem("velas") || "[]"));

function reduz() {
  return reduzido.matches;
}

function posicao(el: HTMLElement, px: number, py: number) {
  el.style.left = px + "%";
  el.style.top = py + "%";
}

function desenharFeiticeiro(agora: number) {
  const linha: Record<string, number> = { S: 0, SW: 1, W: 2, NW: 3, N: 4, NE: 5, E: 6, SE: 7 };
  const passos = direcao === "S" || direcao === "N" ? 4 : 5;
  if (aAndar && agora - ultimoPasso > 125) {
    frame = (frame % passos) + 1;
    ultimoPasso = agora;
  }
  if (!aAndar) frame = 0;
  const col = frame;
  feiticeiro.style.backgroundPosition = `${-col * 80}px ${-(linha[direcao] || 0) * 108}px`;
  posicao(feiticeiro, x, y);
}

function rumo(dx: number, dy: number) {
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  if (ax < 0.15 && ay < 0.15) return direcao;
  if (ay > ax * 1.6) return dy > 0 ? "S" : "N";
  if (ax > ay * 1.6) return dx > 0 ? "E" : "W";
  if (dx > 0 && dy > 0) return "SE";
  if (dx < 0 && dy > 0) return "SW";
  if (dx > 0) return "NE";
  return "NW";
}

function grafo() {
  const adj = new Map<string, string[]>();
  for (const [a, b] of dados.arestas) {
    if (!adj.has(a)) adj.set(a, []);
    if (!adj.has(b)) adj.set(b, []);
    adj.get(a)!.push(b);
    adj.get(b)!.push(a);
  }
  return adj;
}

function maisProximo(px: number, py: number) {
  let melhor = "pelourinho";
  let dist = Infinity;
  for (const n of dados.nos) {
    const d = (n.x - px) ** 2 + (n.y - py) ** 2;
    if (d < dist) {
      dist = d;
      melhor = n.id;
    }
  }
  return melhor;
}

function rota(de: string, para: string) {
  const adj = grafo();
  const fila = [de];
  const prev = new Map<string, string | null>([[de, null]]);
  while (fila.length) {
    const n = fila.shift()!;
    if (n === para) break;
    for (const v of adj.get(n) || []) {
      if (prev.has(v)) continue;
      prev.set(v, n);
      fila.push(v);
    }
  }
  const ids: string[] = [];
  if (!prev.has(para)) return ids;
  let c: string | null = para;
  while (c) {
    ids.push(c);
    c = prev.get(c) ?? null;
  }
  return ids.reverse().map((id) => nos.get(id)!);
}

function irPara(idPorta: string, cenaId: string) {
  destinoId = cenaId;
  const de = maisProximo(x, y);
  const pts = rota(de, idPorta);
  if (reduz()) {
    const fim = pts[pts.length - 1] || nos.get(idPorta)!;
    x = fim.x;
    y = fim.y;
    aAndar = false;
    mostrarBalao(cenaId);
    acender(cenaId);
    return;
  }
  caminho = pts.slice(1);
  aAndar = caminho.length > 0;
  if (!aAndar) {
    mostrarBalao(cenaId);
    acender(cenaId);
  }
}

function acender(cenaId: string) {
  if (!cenaId || cenaId === "pelourinho" || cenaId === "poco" || cenaId === "dragao") return;
  visitadas.add(cenaId);
  localStorage.setItem("velas", JSON.stringify([...visitadas]));
  document.querySelector(`[data-cena="${cenaId}"]`)?.classList.add("visitada");
}

function mostrarBalao(cenaId: string) {
  const b = dados.baloes[cenaId];
  const frase = dados.frases[cenaId];
  balao.hidden = false;
  if (b) {
    balao.innerHTML = `<p class="balao-titulo">${b.titulo}</p><p>${b.chegada} ${b.fantasia}</p><p class="balao-pratica">${b.pratica}</p>${
      b.cta
        ? `<a class="balao-cta" href="${b.href}" ${b.externo ? 'target="_blank" rel="noopener noreferrer"' : ""}>${b.cta}</a>`
        : ""
    }`;
  } else if (frase) {
    balao.innerHTML = `<p>${frase}</p>`;
  } else {
    balao.hidden = true;
    return;
  }
  posicao(balao, x, Math.max(8, y - 18));
  const cta = balao.querySelector("a");
  cta?.focus();
}

function esconderBalao() {
  balao.hidden = true;
}

function passo(agora: number) {
  if (caminho.length) {
    const alvo = caminho[0];
    const dx = alvo.x - x;
    const dy = alvo.y - y;
    const dist = Math.hypot(dx, dy);
    direcao = rumo(dx, dy);
    const vel = 18 * Math.min(0.05, (agora - (passo as unknown as { t?: number }).t || 16) / 1000);
    if (dist < 0.35) {
      x = alvo.x;
      y = alvo.y;
      caminho.shift();
      if (!caminho.length) {
        aAndar = false;
        paradoDesde = agora;
        mostrarBalao(destinoId);
        acender(destinoId);
      }
    } else {
      const anda = Math.min(dist, 0.35);
      x += (dx / dist) * anda;
      y += (dy / dist) * anda;
      aAndar = true;
    }
  } else {
    aAndar = false;
  }
  (passo as unknown as { t: number }).t = agora;
  desenharFeiticeiro(agora);
  const porta = Object.entries(dados.portas).find(([, id]) => id === maisProximo(x, y));
  const aqui = !aAndar && porta ? porta[0] : "";
  if (aqui !== zonaId) {
    zonaId = aqui;
    zonaDesde = agora;
    anel.style.strokeDashoffset = String(CIRC);
  }
  const auto = interruptor.checked && !reduz() && dados.baloes[aqui] && aqui !== "corvo";
  if (auto && agora - zonaDesde >= 1000 && balao.hidden) {
    destinoId = aqui;
    mostrarBalao(aqui);
    acender(aqui);
  } else if (auto) {
    const p = Math.min(1, (agora - zonaDesde) / 1000);
    anel.style.strokeDashoffset = String(CIRC * (1 - p));
  }
  if (!aAndar && agora - paradoDesde > 12000 && maisProximo(x, y) !== "pelourinho") {
    irPara("pelourinho", "pelourinho");
    paradoDesde = agora;
  }
  requestAnimationFrame(passo);
}

function iniciarBrasas() {
  const ctx = brasas.getContext("2d");
  if (!ctx) return;
  brasas.width = 640;
  brasas.height = 360;
  const em = [
    { x: 220, y: 150 },
    { x: 310, y: 120 },
    { x: 500, y: 230 },
  ];
  if (reduz()) {
    ctx.fillStyle = "rgba(224,138,60,0.35)";
    em.forEach((e) => ctx.fillRect(e.x, e.y, 6, 6));
    return;
  }
  const partes: { x: number; y: number; vx: number; vy: number; vida: number; max: number }[] = [];
  let ultimo = performance.now();
  const loop = (agora: number) => {
    if (document.hidden) {
      requestAnimationFrame(loop);
      return;
    }
    const dt = Math.min(0.1, (agora - ultimo) / 1000);
    ultimo = agora;
    if (partes.length < 40 && Math.random() < 0.4) {
      const e = em[Math.floor(Math.random() * em.length)];
      partes.push({ x: e.x, y: e.y, vx: (Math.random() - 0.5) * 8, vy: -(12 + Math.random() * 18), vida: 0, max: 1.4 + Math.random() });
    }
    ctx.clearRect(0, 0, 640, 360);
    for (let i = partes.length - 1; i >= 0; i--) {
      const p = partes[i];
      p.vida += dt;
      if (p.vida > p.max) {
        partes.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      ctx.globalAlpha = 1 - p.vida / p.max;
      ctx.fillStyle = "#E08A3C";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

document.querySelectorAll<HTMLElement>("[data-cena]").forEach((el) => {
  const id = el.dataset.cena!;
  if (visitadas.has(id)) el.classList.add("visitada");
  const activar = (ev: Event) => {
    if (el.dataset.link === "1") ev.preventDefault();
    if (id === "corvo") el.classList.add("corvo-voa");
    const porta = el.dataset.porta || "pelourinho";
    irPara(porta, id);
  };
  el.addEventListener("mouseenter", activar);
  el.addEventListener("focus", activar);
  el.addEventListener("click", activar);
});

document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape") esconderBalao();
  const ordem = ["corvo", "atelier", "fornadas", "pelourinho", "portfolio", "contactos", "agenda", "info"];
  const atual = maisProximo(x, y);
  const i = Math.max(0, ordem.indexOf(atual));
  if (ev.key === "ArrowRight" || ev.key === "ArrowDown") {
    const id = ordem[Math.min(ordem.length - 1, i + 1)];
    irPara(id, id === "info" ? "informacoes" : id === "atelier" ? "atelier-do-barro" : id);
  }
  if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") {
    const id = ordem[Math.max(0, i - 1)];
    irPara(id, id === "info" ? "informacoes" : id === "atelier" ? "atelier-do-barro" : id);
  }
});

interruptor.checked = !reduz() && localStorage.getItem("entrar-ao-parar") !== "0";
interruptor.addEventListener("change", () => {
  localStorage.setItem("entrar-ao-parar", interruptor.checked ? "1" : "0");
});

const vista = document.querySelector<HTMLElement>(".mapa-vista")!;
function seguir() {
  const r = feiticeiro.getBoundingClientRect();
  const v = vista.getBoundingClientRect();
  if (r.left < v.left + 40) vista.scrollLeft -= 24;
  if (r.right > v.right - 40) vista.scrollLeft += 24;
}
setInterval(seguir, 200);

document.querySelector("#ver-tudo")?.addEventListener("click", () => {
  mundo.style.transform = "scale(1)";
  vista.scrollLeft = 0;
});

let zoom = 1;
document.querySelector("#zoom-mais")?.addEventListener("click", () => {
  zoom = Math.min(1.5, Math.round((zoom + 0.1) * 10) / 10);
  mundo.style.transform = `scale(${zoom})`;
  mundo.style.transformOrigin = "center top";
});
document.querySelector("#zoom-menos")?.addEventListener("click", () => {
  zoom = Math.max(1, Math.round((zoom - 0.1) * 10) / 10);
  mundo.style.transform = `scale(${zoom})`;
});

if (sessionStorage.getItem("nevoa")) {
  document.documentElement.dataset.nevoa = "clarear";
  sessionStorage.removeItem("nevoa");
}

balao.addEventListener("click", (ev) => {
  const a = (ev.target as HTMLElement).closest("a");
  if (!a) return;
  if (a.getAttribute("target") === "_blank") return;
  ev.preventDefault();
  sessionStorage.setItem("nevoa", "1");
  const href = a.getAttribute("href") || "/";
  const ctx = nevoa.getContext("2d");
  nevoa.width = 320;
  nevoa.height = 180;
  const duracao = reduz() ? 150 : 850;
  const t0 = performance.now();
  const fade = (agora: number) => {
    const p = Math.min(1, (agora - t0) / duracao);
    if (ctx) {
      ctx.clearRect(0, 0, 320, 180);
      ctx.fillStyle = `rgba(0,0,0,${p})`;
      ctx.fillRect(0, 0, 320, 180);
    }
    if (p < 1) requestAnimationFrame(fade);
    else location.href = href;
  };
  requestAnimationFrame(fade);
});

desenharFeiticeiro(performance.now());
iniciarBrasas();
requestAnimationFrame(passo);

const boas = document.querySelector<HTMLElement>(".boas-vindas");
if (boas) {
  boas.hidden = false;
  window.setTimeout(() => {
    boas.hidden = true;
  }, reduz() ? 4000 : 9000);
}
