// /ranking — os 10 membros com mais XP do servidor.
const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { ranking } = require('../niveis');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ranking')
    .setDescription('Mostra os 10 membros com mais XP do PF-Gaming'),
  async executar(interaction) {
    const top = ranking(10);

    if (top.length === 0) {
      return interaction.reply('⭐ Ainda ninguém ganhou XP. Conversem nos canais para começar o ranking!');
    }

    const medalhas = ['🥇', '🥈', '🥉'];
    const linhas = top.map((item, indice) => {
      const posicao = medalhas[indice] ?? `**${indice + 1}.**`;
      return `${posicao} <@${item.usuarioId}> — Nível **${item.nivel}** (${item.xp} XP)`;
    });

    const embed = new EmbedBuilder()
      .setTitle('🏆 Ranking do PF-Gaming')
      .setColor(0xffcc00)
      .setDescription(linhas.join('\n'))
      .setFooter({ text: 'Ganhe XP conversando nos canais do servidor!' });

    await interaction.reply({ embeds: [embed] });
  },
};
