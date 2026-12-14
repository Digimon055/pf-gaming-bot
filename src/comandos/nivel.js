// /nivel — mostra seu XP e nível (ou de outro membro).
const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { dadosDoUsuario, xpParaNivel } = require('../niveis');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('nivel')
    .setDescription('Mostra o XP e o nível de um membro')
    .addUserOption((opcao) =>
      opcao.setName('membro').setDescription('Membro que você quer ver (opcional)'),
    ),
  async executar(interaction) {
    const usuario = interaction.options.getUser('membro') ?? interaction.user;
    const { xp, nivel } = dadosDoUsuario(usuario.id);
    const xpProximoNivel = xpParaNivel(nivel + 1);

    const embed = new EmbedBuilder()
      .setTitle(`⭐ Nível de ${usuario.tag}`)
      .setColor(0xffcc00)
      .setThumbnail(usuario.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: '🏆 Nível', value: `${nivel}`, inline: true },
        { name: '✨ XP total', value: `${xp}`, inline: true },
        {
          name: '📈 Próximo nível',
          value: `Faltam **${xpProximoNivel - xp} XP** para o nível ${nivel + 1}`,
          inline: true,
        },
      )
      .setFooter({ text: 'Ganhe XP conversando nos canais do PF-Gaming!' });

    await interaction.reply({ embeds: [embed] });
  },
};
