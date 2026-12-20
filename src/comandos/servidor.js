// /servidor — informações do servidor PF-Gaming.
const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('servidor')
    .setDescription('Mostra informações do servidor PF-Gaming'),
  async executar(interaction) {
    const servidor = interaction.guild;
    if (!servidor) {
      return interaction.reply({ content: '❌ Use este comando dentro do servidor.', ephemeral: true });
    }
    const dono = await servidor.fetchOwner();

    const embed = new EmbedBuilder()
      .setTitle(`🐓 ${servidor.name}`)
      .setColor(0xffcc00)
      .setThumbnail(servidor.iconURL({ size: 256 }))
      .addFields(
        { name: '👑 Dono', value: `${dono.user.tag}`, inline: true },
        { name: '👥 Membros', value: `${servidor.memberCount}`, inline: true },
        { name: '💬 Canais', value: `${servidor.channels.cache.size}`, inline: true },
        { name: '🎭 Cargos', value: `${servidor.roles.cache.size}`, inline: true },
        { name: '🚀 Boosts', value: `${servidor.premiumSubscriptionCount ?? 0}`, inline: true },
        {
          name: '📅 Criado em',
          value: servidor.createdAt.toLocaleDateString('pt-BR'),
          inline: true,
        },
      )
      .setFooter({ text: 'PF-Gaming • Bora jogar!' });

    await interaction.reply({ embeds: [embed] });
  },
};
