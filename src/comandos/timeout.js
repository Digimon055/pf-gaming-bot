// /timeout — silencia um membro por alguns minutos (só moderação).
const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { ehModerador, semPermissao, podePunir } = require('../util');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('timeout')
    .setDescription('Silencia um membro por um tempo (moderação)')
    .addUserOption((opcao) =>
      opcao.setName('membro').setDescription('Membro que será silenciado').setRequired(true),
    )
    .addIntegerOption((opcao) =>
      opcao
        .setName('minutos')
        .setDescription('Por quantos minutos (1 a 40320 = 28 dias)')
        .setMinValue(1)
        .setMaxValue(40320)
        .setRequired(true),
    )
    .addStringOption((opcao) =>
      opcao.setName('motivo').setDescription('Motivo do timeout (opcional)'),
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
  async executar(interaction) {
    if (!ehModerador(interaction.member)) return semPermissao(interaction);

    const membro = interaction.options.getMember('membro');
    const minutos = interaction.options.getInteger('minutos');
    const motivo = interaction.options.getString('motivo') ?? 'Sem motivo informado';

    if (!membro) {
      return interaction.reply({ content: '❌ Esse usuário não está no servidor.', ephemeral: true });
    }
    if (!podePunir(interaction, membro)) {
      return interaction.reply({
        content: '❌ Você não pode silenciar esse membro (você mesmo ou cargo igual/maior que o seu).',
        ephemeral: true,
      });
    }
    if (!membro.moderatable) {
      return interaction.reply({
        content: '❌ Não consigo silenciar esse membro (cargo dele é igual ou maior que o meu).',
        ephemeral: true,
      });
    }

    await membro.timeout(minutos * 60 * 1000, motivo);
    await interaction.reply(
      `🔇 ${membro.user.tag} foi silenciado por **${minutos} minuto(s)**. Motivo: ${motivo}`,
    );
  },
};
