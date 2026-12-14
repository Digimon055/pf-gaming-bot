// /moeda — cara ou coroa.
const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('moeda')
    .setDescription('Joga uma moeda: cara ou coroa?'),
  async executar(interaction) {
    const resultado = Math.random() < 0.5 ? 'Cara' : 'Coroa';
    await interaction.reply(`🪙 ${interaction.user} jogou a moeda e caiu **${resultado}**!`);
  },
};
