// Funções de ajuda usadas pelos comandos de moderação.
const { PermissionFlagsBits } = require('discord.js');

// Verifica se o membro pode moderar: precisa ser administrador
// OU ter o cargo de moderador (nome definido no .env).
function ehModerador(membro) {
  if (!membro) return false;
  if (membro.permissions.has(PermissionFlagsBits.Administrator)) return true;

  const nomeCargo = process.env.CARGO_MODERADOR_NOME || '🛡️ Moderador';
  return membro.roles.cache.some((cargo) => cargo.name === nomeCargo);
}

// Resposta padrão quando alguém sem permissão tenta moderar.
async function semPermissao(interaction) {
  await interaction.reply({
    content: '🚫 Você não tem permissão para usar este comando. Ele é só para a moderação do PF-Gaming.',
    ephemeral: true,
  });
}

module.exports = { ehModerador, semPermissao };
