// /expulsar — expulsa um membro do servidor (só moderação).
const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { ehModerador, semPermissao, podePunir } = require('../util');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('expulsar')
    .setDescription('Expulsa um membro do servidor (moderação)')
    .addUserOption((opcao) =>
      opcao.setName('membro').setDescription('Membro que será expulso').setRequired(true),
    )
    .addStringOption((opcao) =>
      opcao.setName('motivo').setDescription('Motivo da expulsão (opcional)'),
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),
  async executar(interaction) {
    if (!ehModerador(interaction.member)) return semPermissao(interaction);

    const membro = interaction.options.getMember('membro');
    const motivo = interaction.options.getString('motivo') ?? 'Sem motivo informado';

    if (!membro) {
      return interaction.reply({ content: '❌ Esse usuário não está no servidor.', ephemeral: true });
    }
    if (!podePunir(interaction, membro)) {
      return interaction.reply({
        content: '❌ Você não pode expulsar esse membro (você mesmo ou cargo igual/maior que o seu).',
        ephemeral: true,
      });
    }
    if (!membro.kickable) {
      return interaction.reply({
        content: '❌ Não consigo expulsar esse membro (cargo dele é igual ou maior que o meu).',
        ephemeral: true,
      });
    }

    await membro.kick(motivo);
    await interaction.reply(`👢 ${membro.user.tag} foi expulso do PF-Gaming. Motivo: ${motivo}`);
  },
};
