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
    if (!interaction.channel?.bulkDelete) {
      return interaction.reply({ content: '❌ Não consigo apagar mensagens neste canal.', ephemeral: true });
    }
    // O "true" ignora mensagens com mais de 14 dias (limite do Discord).
    let apagadas;
    try {
      apagadas = await interaction.channel.bulkDelete(quantidade, true);
    } catch (erro) {
      console.error('Erro no comando /limpar:', erro);
      return interaction.reply({
        content: '❌ Não consegui apagar. Confira se o bot tem a permissão "Gerenciar mensagens" neste canal.',
        ephemeral: true,
      });
    }

    await interaction.reply({
      content: `🧹 Apaguei **${apagadas.size}** mensagem(ns) deste canal.`,
      ephemeral: true,
    });
  },
};
