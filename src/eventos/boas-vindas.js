// Quando um membro novo entra no PF-Gaming, o bot dá o cargo de entrada
// automaticamente e dá as boas-vindas no canal de boas-vindas,
// indicando as regras e o chat-geral.
const { Events, EmbedBuilder } = require('discord.js');

module.exports = {
  nome: Events.GuildMemberAdd,
  async executar(client, membro) {
    // Cargo automático de entrada (nome definido no .env).
    // Se der errado (ex.: falta de permissão "Gerenciar cargos" ou o cargo
    // do bot está abaixo), só registra no console e segue para as boas-vindas.
    if (!membro.user.bot) {
      const nomeCargo = process.env.CARGO_ENTRADA_NOME || '💚 Convidado';
      const cargo = membro.guild.roles.cache.find((c) => c.name === nomeCargo);
      if (!cargo) {
        console.log(`⚠️ Cargo de entrada "${nomeCargo}" não encontrado no servidor.`);
      } else {
        try {
          await membro.roles.add(cargo, 'Cargo automático de entrada no PF-Gaming');
          console.log(`✅ Cargo "${nomeCargo}" dado para ${membro.user.tag}.`);
        } catch (erro) {
          console.error(
            `⚠️ Não consegui dar o cargo "${nomeCargo}" para ${membro.user.tag}. ` +
              'Confira a permissão "Gerenciar cargos" e a posição do cargo do bot.',
            erro.message,
          );
        }
      }
    }

    const canal = membro.guild.channels.cache.get(process.env.CANAL_BOAS_VINDAS_ID);
    if (!canal?.isTextBased?.()) return;

    const embed = new EmbedBuilder()
      .setTitle('👋 Bem-vindo(a) ao PF-Gaming!')
      .setDescription(
        `Seja muito bem-vindo(a), ${membro}! 🐓\n\n` +
          `📜 Primeiro, dê uma lida nas regras em <#${process.env.CANAL_REGRAS_ID}>.\n` +
          '💬 Depois se apresente e bata papo no #💬chat-geral.\n' +
          '🎮 E escolha sua sala de voz para jogar com a galera. Bora jogar!',
      )
      .setColor(0xffcc00)
      .setThumbnail(membro.user.displayAvatarURL({ size: 256 }))
      .setFooter({ text: `Agora somos ${membro.guild.memberCount} membros!` })
      .setTimestamp();

    await canal.send({ content: `${membro}`, embeds: [embed] });
  },
};
