// Proteção automática do PF-Gaming: anti-link e anti-spam.
// - Anti-link: apaga mensagens com links de membros comuns.
// - Anti-spam: 5 ou mais mensagens em 5 segundos = apaga e timeout de 1 minuto.
// Bots, moderadores e administradores são ignorados.
// Ligue/desligue no .env com ANTI_LINK=sim/nao e ANTI_SPAM=sim/nao.
const { Events } = require('discord.js');
const { ehModerador } = require('../util');

// Reconhece links comuns e convites de Discord.
const REGEX_LINK = /(https?:\/\/|www\.[^\s]+|discord\.gg\/|discord(?:app)?\.com\/invite\/)/i;

// Histórico recente de mensagens por usuário+canal, para detectar spam.
// Chave: "idDoUsuario:idDoCanal" → lista de { id, horario }
const historico = new Map();
// Limpa históricos velhos de tempos em tempos para a memória não crescer sem parar.
setInterval(() => {
  const limite = Date.now() - JANELA_MS;
  for (const [chave, lista] of historico) {
    const recentes = lista.filter((m) => m.horario > limite);
    if (recentes.length) historico.set(chave, recentes);
    else historico.delete(chave);
  }
}, 60 * 1000).unref?.();
const LIMITE_MENSAGENS = 5; // 5 mensagens...
const JANELA_MS = 5 * 1000; // ...em 5 segundos = spam
const TIMEOUT_MS = 60 * 1000; // timeout de 1 minuto

// Lê uma opção sim/nao do .env (padrão: ligado).
function ligado(nome) {
  const valor = (process.env[nome] ?? 'sim').trim().toLowerCase();
  return ['sim', 's', 'true', '1', 'yes'].includes(valor);
}

// Manda um aviso no canal e apaga depois de alguns segundos.
async function avisar(canal, texto, segundos = 5) {
  try {
    const aviso = await canal.send(texto);
    setTimeout(() => aviso.delete().catch(() => {}), segundos * 1000);
  } catch {
    // Sem permissão para avisar: ignora em silêncio.
  }
}

module.exports = {
  nome: Events.MessageCreate,
  async executar(client, mensagem) {
    // Ignora bots, DM e quem pode moderar (moderador/administrador).
    if (mensagem.author.bot || !mensagem.guild) return;
    if (ehModerador(mensagem.member)) return;

    // ---- Anti-link ----
    if (ligado('ANTI_LINK') && REGEX_LINK.test(mensagem.content)) {
      // Marca a mensagem para ela não render XP (ver xp-por-mensagem.js).
      mensagem.bloqueadaPelaModeracao = true;
      await mensagem.delete().catch(() => {});
      await avisar(
        mensagem.channel,
        `🚫 ${mensagem.author}, links não são permitidos aqui no PF-Gaming! ` +
          'Se precisar divulgar algo, fale com a moderação.',
      );
      return;
    }

    // ---- Anti-spam ----
    if (!ligado('ANTI_SPAM')) return;

    const chave = `${mensagem.author.id}:${mensagem.channel.id}`;
    const agora = Date.now();
    const recentes = (historico.get(chave) ?? []).filter((m) => agora - m.horario < JANELA_MS);
    recentes.push({ id: mensagem.id, horario: agora });
    historico.set(chave, recentes);

    if (recentes.length < LIMITE_MENSAGENS) return;

    // Spam detectado: limpa o histórico para não punir duas vezes seguidas.
    historico.delete(chave);
    mensagem.bloqueadaPelaModeracao = true;

    // Apaga as mensagens recentes do usuário neste canal.
    const ids = recentes.map((m) => m.id);
    await mensagem.channel.bulkDelete(ids, true).catch(async () => {
      // Se o bulkDelete falhar, tenta apagar uma por uma.
      for (const id of ids) {
        const msg = await mensagem.channel.messages.fetch(id).catch(() => null);
        if (msg) await msg.delete().catch(() => {});
      }
    });

    // Aplica timeout de 1 minuto, se o bot conseguir moderar o membro.
    let silenciado = false;
    if (mensagem.member?.moderatable) {
      silenciado = await mensagem.member
        .timeout(TIMEOUT_MS, 'Anti-spam: muitas mensagens em poucos segundos')
        .then(() => true)
        .catch(() => false);
    }

    await avisar(
      mensagem.channel,
      `🚫 ${mensagem.author}, calma aí! Spam detectado: suas mensagens foram apagadas` +
        (silenciado ? ' e você ficou silenciado por 1 minuto.' : '.'),
      10,
    );
  },
};
