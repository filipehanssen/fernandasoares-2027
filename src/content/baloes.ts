export const LINHA_PRATICA =
  "Envio pelos CTT, só para moradas em Portugal, preparado até 3 dias úteis depois do pagamento. Devolução em 14 dias. O WhatsApp está na página de Contactos.";

export const NOME_FEITICEIRO = "";

export const boasVindas = {
  titulo: "Bem-vindo à Aldeia Fantástica",
  fantasia:
    "Boa noite, viajante! Sou o feiticeiro desta aldeia e conheço cada caminho de terra. Toca num local, ou passa-lhe o rato por cima, e eu levo-te até lá para te contar a sua história. Por cada casa que visitares, acende-se uma vela.",
  pratica: "Os locais também estão na lista por baixo do mapa, para quem navega pelo teclado.",
  cta: "",
  href: "",
};

export const baloes: Record<string, { titulo: string; fantasia: string; pratica: string; cta: string; href: string; externo?: boolean; chegada: string }> = {
  fornadas: {
    titulo: "Fornadas",
    fantasia:
      "Na casa do forno, a chaminé continua a fumegar. O feiticeiro conta que cada fornada guarda peças únicas, feitas à mão em barro vermelho: canecas, enfeites, gnomos e porta-velas, e que cada uma pode ter pequenas variações.",
    pratica: LINHA_PRATICA,
    cta: "Entra nas fornadas",
    href: "/fornadas/",
    chegada: "Sente-se o calor do forno daqui.",
  },
  portfolio: {
    titulo: "Portfólio",
    fantasia:
      "Na galeria, o feiticeiro mostra o trabalho de Fernanda Soares, ceramista de fantasia. As peças, funcionais e artísticas, nascem do medieval e da fantasia: dragões, castelos, feiticeiros e criaturas lendárias, fragmentos de mundos fantásticos no dia a dia.",
    pratica: LINHA_PRATICA,
    cta: "Vem ver o portfólio",
    href: "/portfolio/",
    chegada: "A galeria guarda os mundos já moldados.",
  },
  "atelier-do-barro": {
    titulo: "Atelier do Barro",
    fantasia:
      "Na oficina, a Fernanda molda o barro à mão, numa pequena mesa giratória manual, sem roda de oleiro. As aulas presenciais em Castelo Branco trazem o material incluído: sessão privada e workshops em grupo ou em dupla.",
    pratica: "As aulas são em Castelo Branco. " + LINHA_PRATICA,
    cta: "Vem criar comigo",
    href: "/atelier/",
    chegada: "A oficina cheira a barro húmido.",
  },
  contactos: {
    titulo: "Contactos",
    fantasia:
      "Na torre, o corvo da aldeia espera recados de quem passa. Uma dúvida, um orçamento, uma peça ou um workshop chegam à Fernanda por e-mail, WhatsApp, Instagram, Facebook ou pelo formulário.",
    pratica: LINHA_PRATICA,
    cta: "Escreve-me",
    href: "/contactos/",
    chegada: "O corvo inclina a cabeça, à espera do recado.",
  },
  agenda: {
    titulo: "Agenda",
    fantasia:
      "Na estrada que sai da aldeia, as tendas de uma feira medieval já estão montadas. O feiticeiro guarda o mapa das viagens da Fernanda: feiras medievais, feiras de artesanato e eventos temáticos, entre eles o Yule.",
    pratica: LINHA_PRATICA,
    cta: "Descobre onde nos encontramos",
    href: "/agenda/",
    chegada: "Ao longe, o pano das tendas mexe com o vento.",
  },
  informacoes: {
    titulo: "Informações",
    fantasia:
      "A torre do relógio guarda as regras da casa. O feiticeiro explica que a peça é preparada até 3 dias úteis depois do pagamento, segue pelos CTT só para Portugal, vai embalada à parte com proteção extra, e que há devolução em 14 dias e o Livro de Reclamações.",
    pratica: LINHA_PRATICA,
    cta: "Vê os envios e as condições",
    href: "/informacoes/",
    chegada: "O relógio da torre marca o prazo da viagem.",
  },
  "placa-natal": {
    titulo: "Fornada de Natal",
    fantasia:
      "Na praça, junto ao pelourinho, a placa anuncia a fornada do momento. O feiticeiro lê canecas, enfeites, gnomos, presépios, porta-velas e queimadores de incenso, feitos à mão em barro vermelho.",
    pratica: LINHA_PRATICA,
    cta: "Vê a fornada de Natal",
    href: "/fornadas/exemplo-natal-2026/",
    chegada: "A placa da praça range, acabada de pendurar.",
  },
  corvo: {
    titulo: "Instagram",
    fantasia:
      "Este corvo voa todas as semanas entre as feiras e a aldeia, com notícias das peças novas e do dia a dia da Fernanda presas no pergaminho. Diz-se que descende dos corvos de São Vicente.",
    pratica: "O Instagram abre num separador novo: @fernandasoaresatelier.",
    cta: "Segue-me no Instagram",
    href: "https://www.instagram.com/fernandasoaresatelier/",
    externo: true,
    chegada: "O corvo bate as asas e mostra o pergaminho.",
  },
};

export const frasesEscondidas: Record<string, string> = {
  poco: "Quem se inclina sobre o poço ouve a água a contar o barro de amanhã.",
  pelourinho: "Quem volta ao pelourinho encontra de novo o caminho de terra.",
  dragao: "O dragão da placa dorme. As peças da fornada é que estão acordadas.",
};
