// /limpar — apaga mensagens do canal (só moderação).
const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { ehModerador, semPermissao } = require('../util');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('limpar')
    .setDescription('Apaga mensagens deste canal (moderação)')
    .addIntegerOption((opcao) =>
      opcao
        .setName('quantidade')
        .setDescription('Quantas mensagens apagar (1 a 100)')
        .setMinValue(1)
        .setMaxValue(100)
        .setRequired(true),
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),
  async executar(interaction) {
    if (!ehModerador(interaction.member)) return semPermissao(interaction);

    const quantidade = interaction.options.getInteger('quantidade');
    // O "true" ignora mensagens com mais de 14 dias (limite do Discord).
    const apagadas = await interaction.channel.bulkDelete(quantidade, true);

    await interaction.reply({
      content: `🧹 Apaguei **${apagadas.size}** mensagem(ns) deste canal.`,
      ephemeral: true,
    });
  },
};
