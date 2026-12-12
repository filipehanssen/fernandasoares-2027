# fernandasoares-2027

Primeira versão do mapa da aldeia, só na horizontal, com a paleta «Noite na Aldeia» em variáveis CSS e as camadas de `10-posicoes.json`. O brilho, o rio e a lanterna têm classe própria e ficam parados até se lhes juntar a classe `animar`. O repositório é [filipehanssen/fernandasoares-2027](https://github.com/filipehanssen/fernandasoares-2027). Nada disto publica o site público fernandasoares.pt.

## No Mac da Fernanda

O Mac já tem Node.js e MySQL Community Server 8.0.35.

```bash
git clone https://github.com/filipehanssen/fernandasoares-2027.git
cd fernandasoares-2027
git checkout cursor/site-2027-mapa-7237
npm install
```

Cria a base e a conta de administração. As palavras-passe e os códigos ficam no `.env` e em `segredos/LEIA-UMA-VEZ.txt`, ambos fora do git.

Se o MySQL local pede uma conta de administrador:

```bash
# edita .env.example, copia para .env e preenche DATABASE_URL
# ou define MYSQL_ADMIN_URL só para esta primeira criação
npm run preparar
```

No Mac, o caminho mais simples é criar primeiro o `.env` com `DATABASE_URL` a apontar para uma base já criada no MySQL 8.0.35 e depois correr `npm run preparar`. Esse comando cria as tabelas, carrega o stock marcado como exemplo e, se ainda não houver conta, escreve a palavra-passe, o endereço para o Google Authenticator e 10 códigos de recuperação em `segredos/LEIA-UMA-VEZ.txt`. Copia isso para o gestor de palavras-passe e para papel no atelier, e apaga o ficheiro. Não envies os códigos por e-mail nem os ponhas no Drive.

Arranque:

```bash
npm run dev
```

Abre http://127.0.0.1:4321 . O mapa ocupa a altura do ecrã menos o cabeçalho. Passa o rato ou o foco do teclado por um local: o feiticeiro segue os caminhos e o balão sai dele. A chamada à ação do balão é que abre a página. As setas do teclado também o movem. `Esc` fecha o balão.

Prova do stock:

```bash
npm test
curl -s http://127.0.0.1:4321/api/stock
```

Na página da fornada de exemplo há «Comprar exemplo» e «Reservar por transferência (24 h)». A entrada da administração é http://127.0.0.1:4321/admin , com os separadores Fornada e Stock.

A troca da fornada ativa lê as datas dos ficheiros `src/content/fornadas/*.json` em cada pedido. O comando `npm run escolher-fornada` regista a escolha do dia e pode ficar num agendamento diário.

## O que esta versão ainda não faz

A publicação em fornada.fernandasoares.pt não foi feita. A chave do GitHub para o painel gravar fornadas no repositório é criada pela Fernanda. O nome próprio do feiticeiro não estava nos textos decididos, por isso os balões dizem «o feiticeiro». As frases do poço, do pelourinho e do dragão não vinham escritas na revisão; estão no código para a Fernanda as substituir. O número de WhatsApp também não estava decidido, por isso a linha prática aponta para a página de Contactos.
