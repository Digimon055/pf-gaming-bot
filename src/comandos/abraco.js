// /abraco — manda um abraço para outro membro.
const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('abraco')
    .setDescription('Manda um abraço para alguém')
    .addUserOption((opcao) =>
      opcao.setName('membro').setDescription('Quem vai receber o abraço').setRequired(true),
    ),
  async executar(interaction) {
    const alvo = interaction.options.getUser('membro');

    if (alvo.id === interaction.user.id) {
      return interaction.reply('🤗 Você se abraçou! Autoestima é tudo.');
    }
    if (alvo.bot) {
      return interaction.reply(`🤖 ${interaction.user} abraçou o bot ${alvo}. Obrigado pelo carinho!`);
    }

    await interaction.reply(`🤗 ${interaction.user} mandou um abraço bem apertado para ${alvo}!`);
  },
};
