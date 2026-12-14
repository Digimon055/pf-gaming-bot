// Sistema de XP: cada mensagem enviada no servidor rende XP,
// com espera (cooldown) de 60 segundos por usuário para evitar spam.
const { Events } = require('discord.js');
const { adicionarXp } = require('../niveis');

// Guarda o horário do último XP de cada usuário.
const ultimoXp = new Map();
const COOLDOWN_MS = 60 * 1000; // 60 segundos

module.exports = {
  nome: Events.MessageCreate,
  async executar(client, mensagem) {
    // Ignora bots e mensagens fora de servidor (DM).
    if (mensagem.author.bot || !mensagem.guild) return;

    // Mensagem apagada pelo anti-link/anti-spam não rende XP.
    // (O evento anti-spam-link.js roda antes deste — ver src/index.js.)
    if (mensagem.bloqueadaPelaModeracao) return;

    const agora = Date.now();
    const ultimo = ultimoXp.get(mensagem.author.id) ?? 0;
    if (agora - ultimo < COOLDOWN_MS) return;
    ultimoXp.set(mensagem.author.id, agora);

    // Ganha de 15 a 25 XP por mensagem (número aleatório).
    const xpGanho = Math.floor(Math.random() * 11) + 15;
    const resultado = adicionarXp(mensagem.author.id, xpGanho);

    // Se subiu de nível, comemora no canal.
    if (resultado.subiuDeNivel) {
      await mensagem.channel.send(
        `🎉 Parabéns, ${mensagem.author}! Você subiu para o **nível ${resultado.nivel}** no PF-Gaming! ⭐`,
      );
    }
  },
};
