// Bot do PF-Gaming — arquivo principal.
// É este arquivo que roda quando você usa "npm start".
require('dotenv').config();

const fs = require('node:fs');
const path = require('node:path');
const { Client, Collection, Events, GatewayIntentBits, ActivityType } = require('discord.js');

// Permissões (intents) que o bot precisa para funcionar.
// Lembre de ativar "Server Members Intent" e "Message Content Intent"
// no Discord Developer Portal (veja o README).
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds, // informações do servidor e slash commands
    GatewayIntentBits.GuildMembers, // entrada e saída de membros
    GatewayIntentBits.GuildMessages, // mensagens nos canais
    GatewayIntentBits.MessageContent, // ler o conteúdo das mensagens (XP)
  ],
});

// Carrega todos os comandos da pasta src/comandos/
client.comandos = new Collection();
const pastaComandos = path.join(__dirname, 'comandos');
for (const arquivo of fs.readdirSync(pastaComandos).filter((f) => f.endsWith('.js'))) {
  const comando = require(path.join(pastaComandos, arquivo));
  client.comandos.set(comando.data.name, comando);
}

// Carrega todos os eventos da pasta src/eventos/
// Cada arquivo de evento exporta: nome, umaVez (opcional) e executar(client, ...args)
const pastaEventos = path.join(__dirname, 'eventos');
// Ordena os arquivos para o anti-spam/anti-link rodar antes do XP,
// assim mensagem apagada pela moderação automática não rende XP.
for (const arquivo of fs.readdirSync(pastaEventos).filter((f) => f.endsWith('.js')).sort()) {
  const evento = require(path.join(pastaEventos, arquivo));
  const executarSeguro = async (...args) => {
    try {
      await evento.executar(client, ...args);
    } catch (erro) {
      console.error(`Erro no evento ${arquivo}:`, erro);
    }
  };
  if (evento.umaVez) {
    client.once(evento.nome, executarSeguro);
  } else {
    client.on(evento.nome, executarSeguro);
  }
}

// Quando o bot liga, mostra o status "Jogando no PF-Gaming".
client.once(Events.ClientReady, (bot) => {
  console.log(`✅ Bot online como ${bot.user.tag}`);
  bot.user.setActivity('no PF-Gaming', { type: ActivityType.Playing });
});

// Responde aos slash commands (/ping, /ajuda, etc.)
client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const comando = client.comandos.get(interaction.commandName);
  if (!comando) return;

  try {
    await comando.executar(interaction, client);
  } catch (erro) {
    console.error(`Erro no comando /${interaction.commandName}:`, erro);
    const resposta = { content: '❌ Ops, deu um erro ao executar esse comando.', ephemeral: true };
    try {
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp(resposta);
      } else {
        await interaction.reply(resposta);
      }
    } catch {
      // Interação expirada: nada mais a fazer.
    }
  }
});

// Liga o bot usando o token do arquivo .env
if (!process.env.DISCORD_TOKEN) {
  console.error('❌ DISCORD_TOKEN não encontrado. Copie o .env.example para .env e preencha o token.');
  process.exit(1);
}
client.login(process.env.DISCORD_TOKEN).catch((erro) => {
  console.error('❌ Não consegui conectar no Discord. Confira o token e as intents no Developer Portal.', erro.message);
  process.exit(1);
});
