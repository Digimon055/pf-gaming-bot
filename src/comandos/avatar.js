// /avatar — mostra o avatar de um membro em tamanho grande.
const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('avatar')
    .setDescription('Mostra o avatar de um membro')
    .addUserOption((opcao) =>
      opcao.setName('membro').setDescription('Membro que você quer ver (opcional)'),
    ),
  async executar(interaction) {
    const usuario = interaction.options.getUser('membro') ?? interaction.user;

    const embed = new EmbedBuilder()
      .setTitle(`🖼️ Avatar de ${usuario.tag}`)
      .setColor(0xffcc00)
      .setImage(usuario.displayAvatarURL({ size: 1024 }));

    await interaction.reply({ embeds: [embed] });
  },
};
