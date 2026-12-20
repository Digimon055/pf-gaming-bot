// /anunciar — posta um anúncio bonito no canal de anúncios (só moderação).
const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { ehModerador, semPermissao } = require('../util');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('anunciar')
    .setDescription('Posta um anúncio no canal de anúncios (moderação)')
    .addStringOption((opcao) =>
      opcao.setName('titulo').setDescription('Título do anúncio').setRequired(true),
    )
    .addStringOption((opcao) =>
      opcao.setName('mensagem').setDescription('Texto do anúncio').setRequired(true),
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),
  async executar(interaction) {
    if (!ehModerador(interaction.member)) return semPermissao(interaction);

    const titulo = interaction.options.getString('titulo');
    const mensagem = interaction.options.getString('mensagem');

    const canal = interaction.guild.channels.cache.get(process.env.CANAL_ANUNCIOS_ID);
    if (!canal?.isTextBased?.()) {
      return interaction.reply({
        content: '❌ Canal de anúncios não encontrado. Confira o CANAL_ANUNCIOS_ID no arquivo .env.',
        ephemeral: true,
      });
    }

    const embed = new EmbedBuilder()
      .setTitle(`📢 ${titulo}`)
      .setDescription(mensagem)
      .setColor(0xffcc00)
      .setFooter({ text: `Anúncio de ${interaction.user.tag} • PF-Gaming` })
      .setTimestamp();

    await canal.send({ embeds: [embed] });
    await interaction.reply({
      content: `✅ Anúncio postado em ${canal}!`,
      ephemeral: true,
    });
  },
};
