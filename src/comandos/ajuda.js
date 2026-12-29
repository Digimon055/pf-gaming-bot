// /ajuda — lista todos os comandos do bot.
const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ajuda')
    .setDescription('Lista os comandos do bot do PF-Gaming'),
  async executar(interaction) {
    const embed = new EmbedBuilder()
      .setTitle('🐓 Comandos do Bot PF-Gaming')
      .setColor(0xffcc00)
      .addFields(
        {
          name: 'ℹ️ Informações',
          value: '`/ping` — latência do bot\n`/ajuda` — esta lista\n`/servidor` — informações do PF-Gaming\n`/usuario` — informações de um membro\n`/avatar` — avatar de um membro',
        },
        {
          name: '🛡️ Moderação (só moderadores)',
          value: '`/limpar` — apaga mensagens do canal\n`/timeout` — silencia um membro por um tempo\n`/expulsar` — expulsa um membro\n`/banir` — bane um membro\n`/anunciar` — posta um anúncio no canal de anúncios\n`/testar-boas-vindas` — testa o anúncio de boas-vindas (só administradores)\n`/sorteio` — cria um sorteio com botão para participar\n`/cargo` — dá ou remove um cargo de um membro',
        },
        {
          name: '🎲 Diversão',
          value: '`/dado` — rola um dado\n`/moeda` — cara ou coroa\n`/8ball` — pergunta para a bola mágica\n`/abraco` — manda um abraço para alguém',
        },
        {
          name: '⭐ Níveis',
          value: '`/nivel` — seu XP e nível (ganhe XP conversando no servidor)\n`/ranking` — os 10 membros com mais XP',
        },
        {
          name: '🛡️ Proteção automática',
          value: 'Anti-link: links de membros comuns são apagados\nAnti-spam: flood de mensagens é apagado e gera timeout de 1 minuto\nCargo de entrada automático para membros novos',
        },
      )
      .setFooter({ text: 'PF-Gaming • Bora jogar!' });

    await interaction.reply({ embeds: [embed] });
  },
};
