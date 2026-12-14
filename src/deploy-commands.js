// Registra os slash commands (/ping, /ajuda, ...) no servidor PF-Gaming.
// Rode "npm run deploy-commands" uma vez, e de novo sempre que
// criar ou alterar um comando.
require('dotenv').config();

const fs = require('node:fs');
const path = require('node:path');
const { REST, Routes } = require('discord.js');

const comandos = [];
const pastaComandos = path.join(__dirname, 'comandos');
for (const arquivo of fs.readdirSync(pastaComandos).filter((f) => f.endsWith('.js'))) {
  const comando = require(path.join(pastaComandos, arquivo));
  comandos.push(comando.data.toJSON());
}

const rest = new REST().setToken(process.env.DISCORD_TOKEN);

(async () => {
  try {
    console.log(`Registrando ${comandos.length} comandos no PF-Gaming...`);
    await rest.put(
      Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
      { body: comandos },
    );
    console.log('✅ Comandos registrados! Eles já aparecem ao digitar "/" no servidor.');
  } catch (erro) {
    console.error('❌ Erro ao registrar os comandos:', erro);
  }
})();
