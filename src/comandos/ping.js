// /ping — mostra a latência do bot.
const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Mostra a latência do bot'),
  async executar(interaction, client) {
    await interaction.reply(`🏓 Pong! Latência: **${client.ws.ping}ms**`);
  },
};
