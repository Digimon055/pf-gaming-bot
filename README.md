# 🐓 Bot PF-Gaming

Bot oficial do servidor **PF-Gaming** no Discord, feito em Node.js com discord.js v14.
Ele dá boas-vindas a membros novos, ajuda na moderação, tem comandos de diversão
e um sistema de níveis (XP) para quem conversa no servidor.

## Comandos

| Comando | O que faz | Quem pode usar |
|---|---|---|
| `/ping` | Mostra a latência do bot | Todo mundo |
| `/ajuda` | Lista os comandos | Todo mundo |
| `/servidor` | Informações do PF-Gaming | Todo mundo |
| `/usuario` | Informações de um membro | Todo mundo |
| `/avatar` | Avatar de um membro | Todo mundo |
| `/limpar` | Apaga mensagens do canal | Moderação |
| `/timeout` | Silencia um membro por um tempo | Moderação |
| `/expulsar` | Expulsa um membro | Moderação |
| `/banir` | Bane um membro | Moderação |
| `/anunciar` | Posta um anúncio no #📢anuncios | Moderação |
| `/testar-boas-vindas` | Simula sua chegada e posta o anúncio de boas-vindas marcado como teste, sem dar cargo | Administradores |
| `/sorteio` | Cria um sorteio com botão 🎉 Participar | Moderação |
| `/cargo` | Dá ou remove um cargo de um membro | Moderação |
| `/dado` | Rola um dado | Todo mundo |
| `/moeda` | Cara ou coroa | Todo mundo |
| `/8ball` | Pergunta para a bola mágica | Todo mundo |
| `/abraco` | Manda um abraço para alguém | Todo mundo |
| `/nivel` | Seu XP e nível | Todo mundo |
| `/ranking` | Top 10 membros com mais XP | Todo mundo |

Além disso, automaticamente:

- **Boas-vindas**: membro novo recebe um embed no canal de boas-vindas, com link para as regras.
- **Despedida**: quando alguém sai, o bot avisa no mesmo canal.
- **XP por mensagem**: conversar no servidor rende de 15 a 25 XP (uma vez por minuto por pessoa), com aviso quando sobe de nível.
- **Cargo de entrada**: membro novo recebe automaticamente o cargo `💚 Convidado`.
- **Anti-link**: links (http/https/www e convites discord.gg) de membros comuns são apagados, com aviso no canal.
- **Anti-spam**: 5 ou mais mensagens em 5 segundos são apagadas e o membro leva timeout de 1 minuto.

## Novos recursos: sorteio, cargos e proteção

### 🎉 Sorteio (`/sorteio`)

`/sorteio premio: ... minutos: 60 vencedores: 1` posta um anúncio com o botão
**🎉 Participar**. Quem clica entra uma única vez (clicar de novo só avisa que já
está participando). Quando o tempo acaba, o bot sorteia, edita o anúncio com o
resultado e anuncia o(s) vencedor(es) no canal. Se ninguém participar, ele avisa
também. Atenção: o sorteio fica na memória do bot — se ele desligar no meio,
o sorteio é cancelado.

### 🏷️ Cargos automáticos e `/cargo`

- Ao entrar no servidor, o membro novo recebe o cargo definido em
  `CARGO_ENTRADA_NOME` no `.env` (padrão: `💚 Convidado`).
- `/cargo acao: Dar cargo usuario: @membro cargo: @cargo` dá ou remove um cargo.

> ⚠️ **Permissão necessária:** para dar/tirar cargos, o bot precisa da permissão
> **Gerenciar cargos** (Manage Roles) **e** o cargo do bot precisa estar **acima**
> dos cargos que ele vai dar ou tirar, em Configurações do servidor → Cargos.
> Se o bot já estava no servidor sem essa permissão, adicione a permissão ao cargo
> dele nas configurações do servidor (não precisa convidar de novo).

### 🛡️ Anti-spam e anti-link

- **Anti-link** (`ANTI_LINK=sim` no `.env`): apaga mensagens com links de membros
  comuns e mostra um aviso que some em alguns segundos.
- **Anti-spam** (`ANTI_SPAM=sim` no `.env`): 5+ mensagens em 5 segundos apaga as
  mensagens recentes e aplica timeout de 1 minuto.
- Bots, moderadores e administradores são ignorados pela proteção.
- Mensagem apagada pela proteção **não rende XP**.
- Para desligar qualquer um dos dois, troque `sim` por `nao` no `.env` e reinicie o bot.

Os comandos de moderação exigem a permissão correspondente do Discord **e** o cargo
`🛡️ Moderador` (ou ser administrador do servidor).

---

## Passo a passo para colocar o bot no ar

### 1. Criar a aplicação no Discord Developer Portal

1. Acesse https://discord.com/developers/applications e faça login com sua conta do Discord.
2. Clique em **New Application**, dê um nome (ex.: `PF-Gaming Bot`) e confirme.
3. Na página **General Information**, copie o **Application ID** — ele vai no `CLIENT_ID` do `.env`.

### 2. Criar o bot e copiar o token

1. No menu da esquerda, clique em **Bot**.
2. Clique em **Add Bot** e confirme.
3. Clique em **Reset Token** e copie o token gerado.
4. **Nunca compartilhe esse token com ninguém!** Quem tem o token controla o bot.
   Se vazar, volte aqui e clique em **Reset Token** para gerar outro.

### 3. Ativar as intents

Ainda na página **Bot**, na seção **Privileged Gateway Intents**, ative:

- ✅ **Server Members Intent** (para boas-vindas e despedida)
- ✅ **Message Content Intent** (para o XP por mensagem)

Clique em **Save Changes**.

### 4. Gerar o convite e adicionar o bot ao servidor

1. No menu da esquerda, clique em **OAuth2** → **URL Generator**.
2. Em **Scopes**, marque: `bot` e `applications.commands`.
3. Em **Bot Permissions**, marque **somente** estas (nada de Administrador — bot com
   administrador total é um risco de segurança se o token vazar):
   - Ver canais (View Channels)
   - Enviar mensagens (Send Messages)
   - Gerenciar mensagens (Manage Messages)
   - Expulsar membros (Kick Members)
   - Banir membros (Ban Members)
   - Moderar membros (Moderate Members) — é o timeout
   - Ler histórico de mensagens (Read Message History)
   - Incorporar links (Embed Links)
   - Anexar arquivos (Attach Files)
   - Adicionar reações (Add Reactions)
   - Gerenciar cargos (Manage Roles) — para o cargo de entrada automático e o `/cargo`
4. Copie a URL gerada no final da página, cole no navegador, escolha o servidor
   **PF-Gaming** e autorize.
5. **Importante:** no Discord, em Configurações do servidor → Cargos, arraste o cargo
   do bot para **acima** dos cargos que ele precisa moderar (ex.: acima de ⭐ VIPS e
   💚 Convidado). Sem isso, ele não consegue expulsar/banir/silenciar esses membros,
   nem dar/tirar cargos que estejam acima do cargo dele.

### 5. Instalar o Node.js

Baixe e instale a versão LTS em https://nodejs.org (Windows, Mac ou Linux).
Para conferir se instalou, abra o terminal e digite:

```bash
node --version
```

### 6. Configurar o arquivo .env

1. Na pasta do projeto, copie o arquivo `.env.example` e renomeie a cópia para `.env`.
2. Abra o `.env` e preencha:
   - `DISCORD_TOKEN=` o token copiado no passo 2
   - `CLIENT_ID=` o Application ID copiado no passo 1
   - Os demais valores (servidor, canais e cargo) já vêm preenchidos para o PF-Gaming.

### 7. Instalar as dependências e registrar os comandos

Abra o terminal na pasta do projeto (no VS Code: **Terminal → New Terminal**) e rode:

```bash
npm install
npm run deploy-commands
```

O `deploy-commands` registra os slash commands no servidor. Rode ele de novo sempre
que criar ou alterar um comando.

### 8. Ligar o bot

```bash
npm start
```

Se aparecer `✅ Bot online como ...`, deu certo! Entre no PF-Gaming e digite `/ajuda`
para testar. Para desligar, aperte `Ctrl + C` no terminal.

### Atualizando um bot que já está rodando

Se você recebeu o pacote `bot-pf-gaming-atualizacao.zip`, extraia ele **por cima**
da pasta atual do bot (substituindo os arquivos). Ele não apaga seu `.env` nem a
pasta `dados/` (XP dos membros). Depois:

1. Adicione as novas linhas do `.env.example` no seu `.env` (cargo de entrada,
   `ANTI_LINK` e `ANTI_SPAM`) — ou deixe sem, que os padrões já funcionam.
2. Dê ao bot a permissão **Gerenciar cargos** e confira a posição do cargo dele.
3. Rode `npm run deploy-commands` para registrar os comandos novos.
4. Reinicie o bot (`npm start` ou o `ligar-bot.bat`).

---

## Como deixar o bot online 24 horas

Sendo honesto: o bot só funciona enquanto o programa está rodando.

- **No seu PC:** funciona enquanto o computador estiver ligado e o terminal aberto.
  Se desligar o PC, o bot cai (e volta quando você rodar `npm start` de novo).
- **Hospedagem na nuvem:** serviços como Railway, Render, Fly.io ou uma VPS deixam o
  bot online o tempo todo, mesmo com seu PC desligado. Alguns têm plano gratuito com
  limites; VPS costuma custar a partir de uns R$ 20–30/mês. Nesses serviços, você sobe
  o código do projeto e cadastra as variáveis do `.env` no painel deles (nunca suba o
  arquivo `.env` com o token para o GitHub!).

O XP dos membros fica salvo em `dados/niveis.json`. Se trocar de computador ou de
hospedagem, leve esse arquivo junto para não zerar o ranking.

## Estrutura do projeto

```
bot-pf-gaming/
├── package.json          → dependências e scripts (start, deploy-commands)
├── .env.example          → modelo de configuração (copie para .env)
├── README.md             → este arquivo
├── dados/                → niveis.json é criado aqui automaticamente
└── src/
    ├── index.js          → arquivo principal do bot
    ├── deploy-commands.js → registra os slash commands no servidor
    ├── niveis.js         → sistema de XP e níveis
    ├── util.js           → verificação de permissão de moderador
    ├── comandos/         → um arquivo para cada slash command
    └── eventos/          → boas-vindas (+ cargo de entrada), despedida, anti-spam/anti-link e XP por mensagem
```

Para criar um comando novo, copie um arquivo de `src/comandos/`, mude o nome e a
descrição, e rode `npm run deploy-commands` de novo. O código é todo comentado em
português para facilitar a edição no VS Code.

## Correções v1.1.1 (20/12/2026)

- Sorteio: botão com ID único por sorteio (dois sorteios simultâneos não se
  misturam), encerramento com timer próprio e trava de execução única,
  contagem de participantes atualizada buscando a mensagem de novo e erros
  registrados no console em vez de engolidos em silêncio.
- Eventos (boas-vindas, XP, anti-spam/anti-link) com proteção contra erro:
  uma falha num evento não derruba mais o bot.
- Anti-spam: limpeza periódica do histórico em memória.
- Níveis/XP: gravação atômica de `dados/niveis.json` e backup automático
  se o arquivo estiver corrompido (antes o XP podia zerar em silêncio).
- Moderação: moderador não pune mais a si mesmo nem membro com cargo
  igual/maior que o dele; `/usuario` não quebra para quem saiu do servidor;
  `/limpar` e `/cargo` avisam o erro em vez de falhar calados.
- `deploy-commands` valida o `.env` antes e sai com erro de verdade.
- `ligar-bot.bat` instala as dependências na primeira vez (`npm.cmd`).

> ⚠️ Segurança: nunca envie a pasta do bot com o arquivo `.env` dentro.
> Se o token circulou em arquivo, resete no Discord Developer Portal
> (sua aplicação → Bot → Reset Token) e coloque o novo só no seu `.env`.
