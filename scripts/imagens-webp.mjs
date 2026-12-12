import fs from "node:fs";
import sharp from "sharp";

const origem = process.env.IMAGENS_ORIGEM || "/tmp/drive-dl";
const destino = "public/mapa";
fs.mkdirSync(destino, { recursive: true });
const mapa = {
  "base-horizontal.png": "base-horizontal.webp",
  "cena-agenda.png": "cena-agenda.webp",
  "cena-atelier-do-barro.png": "cena-atelier.webp",
  "cena-contactos.png": "cena-contactos.webp",
  "cena-corvo.png": "cena-corvo.webp",
  "cena-dragao-voar-70.png": "cena-dragao.webp",
  "cena-espada-40.png": "cena-espada.webp",
  "cena-fornadas.png": "cena-fornadas.webp",
  "cena-informacoes.png": "cena-informacoes.webp",
  "cena-passaros-sem-cortado.png": "cena-passaros.webp",
  "cena-pelourinho-v3estilo.png": "cena-pelourinho.webp",
  "cena-placa-cuidado-dragao-70.png": "cena-placa-dragao.webp",
  "cena-placa-natal-70.png": "cena-placa-natal.webp",
  "cena-poco-novo.png": "cena-poco.webp",
  "cena-portfolio.png": "cena-portfolio.webp",
  "feiticeiro-sprites.png": "feiticeiro.webp",
};
for (const [de, para] of Object.entries(mapa)) {
  const ficheiro = origem + "/" + de;
  if (!fs.existsSync(ficheiro)) {
    console.error("Em falta:", ficheiro);
    process.exitCode = 1;
    continue;
  }
  await sharp(ficheiro).webp({ quality: 80, alphaQuality: 80 }).toFile(destino + "/" + para);
  console.log(para);
}
