// Quando um membro sai do PF-Gaming, o bot avisa no canal de boas-vindas.
const { Events, EmbedBuilder } = require('discord.js');

module.exports = {
  nome: Events.GuildMemberRemove,
  async executar(client, membro) {
    const canal = membro.guild.channels.cache.get(process.env.CANAL_BOAS_VINDAS_ID);
    if (!canal?.isTextBased?.()) return;

    const embed = new EmbedBuilder()
      .setTitle('👋 Até logo!')
      .setDescription(`**${membro.user.tag}** saiu do PF-Gaming. As portas ficam abertas!`)
      .setColor(0x888888)
      .setFooter({ text: `Agora somos ${membro.guild.memberCount} membros.` })
      .setTimestamp();

    await canal.send({ embeds: [embed] });
  },
};
