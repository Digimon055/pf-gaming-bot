// /dado — rola um dado (6 lados por padrão, ou quantos você quiser).
const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('dado')
    .setDescription('Rola um dado')
    .addIntegerOption((opcao) =>
      opcao
        .setName('lados')
        .setDescription('Quantidade de lados do dado (padrão: 6)')
        .setMinValue(2)
        .setMaxValue(1000),
    ),
  async executar(interaction) {
    const lados = interaction.options.getInteger('lados') ?? 6;
    const resultado = Math.floor(Math.random() * lados) + 1;
    await interaction.reply(`🎲 ${interaction.user} rolou um dado de **${lados}** lados e tirou **${resultado}**!`);
  },
};
