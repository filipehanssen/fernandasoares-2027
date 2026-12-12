type Ponto = [number, number];
type Balao = { titulo: string; fantasia: string; pratica: string; cta: string; href: string; externo?: boolean; chegada: string };

const dados = JSON.parse(document.getElementById("dados-mapa")!.textContent || "{}") as {
  caminhos: Record<string, Ponto[]>;
  largura: number;
  altura: number;
  pes: Ponto;
  baloes: Record<string, Balao>;
  frases: Record<string, string>;
};

const feiticeiro = document.querySelector<HTMLElement>(".feiticeiro")!;
const balao = document.querySelector<HTMLElement>(".mapa-pergaminho > .balao")!;
const reduzido = matchMedia("(prefers-reduced-motion: reduce)");
const W = dados.largura;
const H = dados.altura;
const visitadas = new Set<string>(JSON.parse(localStorage.getItem("velas") || "[]"));

const alvos: Record<string, Ponto> = {
  fornadas: dados.caminhos["fornadas-praca"][0],
  "atelier-do-barro": dados.caminhos["atelier-praca"][0],
  agenda: dados.caminhos["ponte-agenda"].at(-1)!,
  informacoes: dados.caminhos["praca-informacoes"].at(-1)!,
  portfolio: dados.caminhos["margem-portfolio"].at(-1)!,
  contactos: dados.caminhos["margem-contactos"].at(-1)!,
  corvo: dados.caminhos["poco-corvo"].at(-1)!,
  "placa-natal": dados.caminhos["praca-ponte"][0],
  pelourinho: dados.pes,
  poco: dados.caminhos["poco-atelier"][0],
  dragao: dados.caminhos["fornadas-placa"].at(-1)!,
};

const pontos: Ponto[] = [];
const vizinhos: number[][] = [];
function indice(p: Ponto) {
  const i = pontos.length;
  pontos.push(p);
  vizinhos.push([]);
  return i;
}
function ligar(a: number, b: number) {
  vizinhos[a].push(b);
  vizinhos[b].push(a);
}
const extremos: number[] = [];
for (const linha of Object.values(dados.caminhos)) {
  let anterior = -1;
  linha.forEach((p, i) => {
    const id = indice(p);
    if (i === 0 || i === linha.length - 1) extremos.push(id);
    if (anterior >= 0) ligar(anterior, id);
    anterior = id;
  });
}
extremos.push(indice(dados.pes));
for (let i = 0; i < extremos.length; i++) {
  for (let j = i + 1; j < extremos.length; j++) {
    const a = pontos[extremos[i]];
    const b = pontos[extremos[j]];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 140) ligar(extremos[i], extremos[j]);
  }
}

let px = dados.pes[0];
let py = dados.pes[1];
let fila: Ponto[] = [];
let direcao = "S";
let frame = 0;
let ultimo = 0;
let destino = "";

function colocar(agora = 0) {
  feiticeiro.style.left = ((px - 40) / W) * 100 + "%";
  feiticeiro.style.top = ((py - 102) / H) * 100 + "%";
  const linha: Record<string, number> = { S: 0, SW: 1, W: 2, NW: 3, N: 4, NE: 5, E: 6, SE: 7 };
  const passos = direcao === "S" || direcao === "N" ? 4 : 5;
  const col = fila.length ? (frame % passos) + 1 : reduzido.matches ? 0 : Math.floor(agora / 280) % 2;
  const row = linha[direcao] || 0;
  feiticeiro.style.backgroundPosition = `${(col / 5) * 100}% ${(row / 7) * 100}%`;
}

function rumo(dx: number, dy: number) {
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  if (ay > ax * 1.6) return dy > 0 ? "S" : "N";
  if (ax > ay * 1.6) return dx > 0 ? "E" : "W";
  if (dx >= 0 && dy >= 0) return "SE";
  if (dx < 0 && dy >= 0) return "SW";
  if (dx >= 0) return "NE";
  return "NW";
}

function maisPerto(p: Ponto) {
  let melhor = 0;
  let dist = Infinity;
  pontos.forEach((q, i) => {
    const d = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2;
    if (d < dist) {
      dist = d;
      melhor = i;
    }
  });
  return melhor;
}

function rota(ate: Ponto) {
  const origem = maisPerto([px, py]);
  const fim = maisPerto(ate);
  const prev = new Map<number, number | null>([[origem, null]]);
  const q = [origem];
  while (q.length) {
    const n = q.shift()!;
    if (n === fim) break;
    for (const v of vizinhos[n]) {
      if (prev.has(v)) continue;
      prev.set(v, n);
      q.push(v);
    }
  }
  const ids: number[] = [];
  if (!prev.has(fim)) return ids;
  let c: number | null = fim;
  while (c !== null) {
    ids.push(c);
    c = prev.get(c) ?? null;
  }
  return ids.reverse().map((i) => pontos[i]);
}

let ancoraEl: HTMLElement | null = null;

function colocarBalao() {
  const mapa = balao.offsetParent as HTMLElement | null;
  const ancora = ancoraEl;
  if (!mapa || !ancora) return;
  const mr = mapa.getBoundingClientRect();
  const ar = ancora.getBoundingClientRect();
  const cx = ar.left + ar.width / 2 - mr.left;
  const acima = ar.top - mr.top > mr.height * 0.32;
  const y = acima ? ar.top - mr.top : ar.bottom - mr.top;
  balao.style.left = (cx / mr.width) * 100 + "%";
  balao.style.top = (y / mr.height) * 100 + "%";
  balao.style.transform = acima ? "translate(-50%, calc(-100% - 10px))" : "translate(-50%, 10px)";
  const br = balao.getBoundingClientRect();
  let dx = 0;
  if (br.left < mr.left + 8) dx = mr.left + 8 - br.left;
  else if (br.right > mr.right - 8) dx = mr.right - 8 - br.right;
  if (dx) balao.style.left = ((cx + dx) / mr.width) * 100 + "%";
}

function mostrar(id: string) {
  const b = dados.baloes[id];
  const frase = dados.frases[id];
  balao.hidden = false;
  if (b) {
    balao.innerHTML = `<p class="balao-titulo">${b.titulo}</p><p>${b.chegada} ${b.fantasia}</p><p class="balao-pratica">${b.pratica}</p>${
      b.cta ? `<a class="balao-cta" href="${b.href}" ${b.externo ? 'target="_blank" rel="noopener noreferrer"' : ""}>${b.cta}</a>` : ""
    }`;
  } else if (frase) {
    balao.innerHTML = `<p>${frase}</p>`;
  } else {
    balao.hidden = true;
    return;
  }
  if (!ancoraEl || ancoraEl.dataset.cena !== id) {
    ancoraEl =
      document.querySelector<HTMLElement>(`.placa-local[data-cena="${id}"]`) ||
      document.querySelector<HTMLElement>(`.local[data-cena="${id}"]`);
  }
  colocarBalao();
  if (dados.baloes[id]) {
    visitadas.add(id);
    localStorage.setItem("velas", JSON.stringify([...visitadas]));
    document.querySelector(`[data-cena="${id}"]`)?.classList.add("visitada");
  }
}

function ir(id: string, el?: HTMLElement) {
  const alvo = alvos[id];
  if (!alvo) return;
  if (el) ancoraEl = el;
  destino = id;
  if (reduzido.matches) {
    px = alvo[0];
    py = alvo[1];
    fila = [];
    colocar();
    mostrar(id);
    return;
  }
  const pts = rota(alvo);
  fila = pts.slice(1);
  if (!fila.length) mostrar(id);
}

function passo(agora: number) {
  if (fila.length) {
    const alvo = fila[0];
    const dx = alvo[0] - px;
    const dy = alvo[1] - py;
    const dist = Math.hypot(dx, dy) || 1;
    direcao = rumo(dx, dy);
    if (dist < 4) fila.shift();
    else {
      const anda = Math.min(dist, 3.2);
      px += (dx / dist) * anda;
      py += (dy / dist) * anda;
      if (agora - ultimo > 125) {
        frame = (frame + 1) % 6;
        ultimo = agora;
      }
    }
    if (!fila.length) mostrar(destino);
  }
  colocar(agora);
  requestAnimationFrame(passo);
}

document.querySelectorAll<HTMLElement>("[data-cena]").forEach((el) => {
  const id = el.dataset.cena!;
  if (visitadas.has(id)) el.classList.add("visitada");
  let aberto = "";
  el.addEventListener("mouseenter", () => ir(id, el));
  el.addEventListener("focus", () => ir(id, el));
  el.addEventListener("click", (ev) => {
    if (el.tagName !== "A") {
      ev.preventDefault();
      ir(id, el);
      return;
    }
    if (aberto !== id) {
      ev.preventDefault();
      aberto = id;
      ir(id, el);
    }
  });
});
const palco = document.querySelector<HTMLElement>(".mapa-palco");
if (palco && matchMedia("(max-width: 899px), (orientation: portrait)").matches) {
  const foco = document.querySelector<HTMLElement>('[data-cena="placa-natal"]');
  if (foco) {
    const meio = foco.offsetLeft + foco.offsetWidth / 2 - palco.clientWidth / 2;
    palco.scrollLeft = Math.max(0, meio);
  }
}

document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape") balao.hidden = true;
  const ordem = ["corvo", "atelier-do-barro", "fornadas", "pelourinho", "portfolio", "contactos", "agenda", "informacoes"];
  const i = Math.max(0, ordem.indexOf(destino || "pelourinho"));
  if (ev.key === "ArrowRight" || ev.key === "ArrowDown") ir(ordem[Math.min(ordem.length - 1, i + 1)]);
  if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") ir(ordem[Math.max(0, i - 1)]);
});

balao.addEventListener("click", (ev) => {
  const a = (ev.target as HTMLElement).closest("a");
  if (!a || a.getAttribute("target") === "_blank") return;
  ev.preventDefault();
  location.href = a.getAttribute("href") || "/";
});

const boas = document.querySelector<HTMLElement>(".boas-vindas");
if (boas) {
  boas.hidden = false;
  const fechar = () => {
    boas.hidden = true;
  };
  window.setTimeout(fechar, reduzido.matches ? 4000 : 9000);
  document.querySelector(".mapa-pergaminho")?.addEventListener("pointerdown", fechar, { once: true });
}
colocar();
requestAnimationFrame(passo);
