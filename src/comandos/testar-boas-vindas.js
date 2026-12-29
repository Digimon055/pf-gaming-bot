// /testar-boas-vindas — simula a chegada de quem executou, postando no
// canal de boas-vindas o mesmo embed do evento real, marcado como teste.
// Só administradores. Não dá cargo de entrada de novo.
const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { enviarBoasVindas } = require('../eventos/boas-vindas');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('testar-boas-vindas')
    .setDescription('Testa o anúncio de boas-vindas simulando sua chegada (administração)')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  async executar(interaction) {
    if (!interaction.member?.permissions?.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({
        content: '🚫 Você não tem permissão para usar este comando. Ele é só para administradores do PF-Gaming.',
        ephemeral: true,
      });
    }

    const canal = await enviarBoasVindas(interaction.member, { teste: true });
    if (!canal) {
      return interaction.reply({
        content: '❌ Canal de boas-vindas não encontrado. Confira o CANAL_BOAS_VINDAS_ID no arquivo .env.',
        ephemeral: true,
      });
    }

    await interaction.reply({
      content: `🧪 Teste postado em ${canal}! É assim que o anúncio aparece quando alguém novo entra.`,
      ephemeral: true,
    });
  },
};
