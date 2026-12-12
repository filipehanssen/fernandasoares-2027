export interface Cena {
  id: string;
  nome: string;
  href?: string;
  externo?: boolean;
  x: number;
  y: number;
  w: number;
  iw: number;
  ih: number;
  img: string;
  link: boolean;
  luz?: boolean;
  frase?: "poco" | "pelourinho" | "dragao";
  porta: string;
}

export const CENAS: Cena[] = [
  { id: "fornadas", nome: "Fornadas", href: "/fornadas/", x: 492, y: 88, w: 291, iw: 388, ih: 376, img: "/mapa/cena-fornadas.webp", link: true, luz: true, porta: "fornadas" },
  { id: "portfolio", nome: "Portfólio", href: "/portfolio/", x: 1168, y: 72, w: 245, iw: 327, ih: 357, img: "/mapa/cena-portfolio.webp", link: true, porta: "portfolio" },
  { id: "atelier-do-barro", nome: "Atelier do Barro", href: "/atelier/", x: 168, y: 388, w: 355.5, iw: 474, ih: 290, img: "/mapa/cena-atelier.webp", link: true, porta: "atelier" },
  { id: "contactos", nome: "Contactos", href: "/contactos/", x: 1460, y: 268, w: 241.5, iw: 322, ih: 412, img: "/mapa/cena-contactos.webp", link: true, luz: true, porta: "contactos" },
  { id: "agenda", nome: "Agenda", href: "/agenda/", x: 1432, y: 636, w: 339, iw: 452, ih: 408, img: "/mapa/cena-agenda.webp", link: true, luz: true, porta: "agenda" },
  { id: "informacoes", nome: "Informações", href: "/informacoes/", x: 844, y: 704, w: 196.5, iw: 262, ih: 420, img: "/mapa/cena-informacoes.webp", link: true, luz: true, porta: "info" },
  { id: "placa-natal", nome: "Fornada de Natal", href: "/fornadas/exemplo-natal-2026/", x: 972, y: 400, w: 147, iw: 196, ih: 301, img: "/mapa/cena-placa-natal.webp", link: true, luz: true, porta: "natal" },
  { id: "corvo", nome: "Instagram", href: "https://www.instagram.com/fernandasoaresatelier/", externo: true, x: 112, y: 784, w: 393, iw: 524, ih: 362, img: "/mapa/cena-corvo.webp", link: true, porta: "corvo" },
  { id: "pelourinho", nome: "Pelourinho", x: 728, y: 312, w: 387, iw: 516, ih: 470, img: "/mapa/cena-pelourinho.webp", link: false, luz: true, frase: "pelourinho", porta: "pelourinho" },
  { id: "poco", nome: "Poço", x: 324, y: 668, w: 95, iw: 127, ih: 184, img: "/mapa/cena-poco.webp", link: false, frase: "poco", porta: "poco" },
  { id: "dragao", nome: "Dragão", x: 430, y: 620, w: 120, iw: 120, ih: 80, img: "/mapa/cena-dragao.webp", link: false, porta: "poco" },
  { id: "placa-dragao", nome: "Cuidado com o Dragão", x: 520, y: 640, w: 52, iw: 52, ih: 66, img: "/mapa/cena-placa-dragao.webp", link: false, frase: "dragao", porta: "fork" },
  { id: "espada", nome: "Espada", x: 860, y: 520, w: 44, iw: 44, ih: 60, img: "/mapa/cena-espada.webp", link: false, porta: "pelourinho" },
  { id: "passaros", nome: "Pássaros", x: 1080, y: 80, w: 130, iw: 130, ih: 51, img: "/mapa/cena-passaros.webp", link: false, porta: "portfolio" },
];

export interface No {
  id: string;
  x: number;
  y: number;
}

export const NOS: No[] = [
  { id: "corvo", x: 16, y: 78 },
  { id: "poco", x: 22, y: 68 },
  { id: "atelier", x: 24, y: 56 },
  { id: "fork", x: 32, y: 48 },
  { id: "fornadas", x: 34, y: 36 },
  { id: "meio", x: 42, y: 50 },
  { id: "pelourinho", x: 48, y: 58 },
  { id: "natal", x: 55, y: 50 },
  { id: "ponte", x: 58, y: 46 },
  { id: "info", x: 50, y: 74 },
  { id: "portfolio", x: 64, y: 32 },
  { id: "alto", x: 62, y: 28 },
  { id: "contactos", x: 76, y: 44 },
  { id: "direita", x: 72, y: 60 },
  { id: "agenda", x: 80, y: 70 },
];

export const ARESTAS: [string, string][] = [
  ["corvo", "poco"],
  ["poco", "atelier"],
  ["atelier", "fork"],
  ["fork", "fornadas"],
  ["fork", "meio"],
  ["meio", "pelourinho"],
  ["pelourinho", "info"],
  ["pelourinho", "natal"],
  ["natal", "ponte"],
  ["ponte", "alto"],
  ["alto", "portfolio"],
  ["ponte", "contactos"],
  ["ponte", "direita"],
  ["direita", "agenda"],
  ["direita", "info"],
];

export function caixa(c: Cena) {
  const l = c.x / 19.2;
  const t = c.y / 10.8;
  const w = c.w / 19.2;
  const h = w * (16 / 9) * (c.ih / c.iw);
  return { l, t, w, h };
}

export function caminho(de: string, para: string): string[] {
  const adj = new Map<string, string[]>();
  for (const [a, b] of ARESTAS) {
    if (!adj.has(a)) adj.set(a, []);
    if (!adj.has(b)) adj.set(b, []);
    adj.get(a)!.push(b);
    adj.get(b)!.push(a);
  }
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
  if (!prev.has(para)) return [de];
  const out: string[] = [];
  let c: string | null = para;
  while (c) {
    out.push(c);
    c = prev.get(c) ?? null;
  }
  return out.reverse();
}
