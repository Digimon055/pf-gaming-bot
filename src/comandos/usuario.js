// /usuario — informações de um membro (ou de você, se não mencionar ninguém).
const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('usuario')
    .setDescription('Mostra informações de um membro')
    .addUserOption((opcao) =>
      opcao.setName('membro').setDescription('Membro que você quer ver (opcional)'),
    ),
  async executar(interaction) {
    const membro = interaction.options.getMember('membro') ?? interaction.member;
    const usuario = membro.user;

    const cargos = membro.roles.cache
      .filter((cargo) => cargo.name !== '@everyone')
      .map((cargo) => cargo.toString())
      .join(' ') || 'Nenhum cargo';

    const embed = new EmbedBuilder()
      .setTitle(`👤 ${usuario.tag}`)
      .setColor(0xffcc00)
      .setThumbnail(usuario.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: '🆔 ID', value: usuario.id, inline: true },
        { name: '🤖 É bot?', value: usuario.bot ? 'Sim' : 'Não', inline: true },
        {
          name: '📅 Conta criada em',
          value: usuario.createdAt.toLocaleDateString('pt-BR'),
          inline: true,
        },
        {
          name: '📥 Entrou no servidor em',
          value: membro.joinedAt ? membro.joinedAt.toLocaleDateString('pt-BR') : 'Desconhecido',
          inline: true,
        },
        { name: '🎭 Cargos', value: cargos },
      );

    await interaction.reply({ embeds: [embed] });
  },
};
