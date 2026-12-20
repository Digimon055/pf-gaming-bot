// Sistema de níveis do PF-Gaming.
// O XP de cada membro fica salvo no arquivo dados/niveis.json,
// criado automaticamente na primeira vez que alguém ganha XP.
const fs = require('node:fs');
const path = require('node:path');

const arquivo = path.join(__dirname, '..', 'dados', 'niveis.json');

// Lê o arquivo de níveis. Se ele ainda não existir, começa vazio.
function carregar() {
  try {
    const dados = JSON.parse(fs.readFileSync(arquivo, 'utf8'));
    return dados && typeof dados === 'object' ? dados : {};
  } catch (erro) {
    // Arquivo inexistente é normal no começo; arquivo corrompido é guardado
    // como backup em vez de ser apagado em silêncio na próxima gravação.
    if (erro.code !== 'ENOENT') {
      try {
        fs.renameSync(arquivo, `${arquivo}.corrompido-${Date.now()}`);
        console.error('⚠️ dados/niveis.json estava corrompido e foi guardado como backup.');
      } catch {}
    }
    return {};
  }
}

// Salva os níveis no arquivo, criando a pasta dados/ se precisar.
function salvar(dados) {
  fs.mkdirSync(path.dirname(arquivo), { recursive: true });
  // Grava em arquivo temporário e renomeia: se o bot cair no meio,
  // o niveis.json antigo continua íntegro.
  const temporario = `${arquivo}.tmp`;
  fs.writeFileSync(temporario, JSON.stringify(dados, null, 2));
  fs.renameSync(temporario, arquivo);
}

// Fórmula simples de nível: quanto mais XP, mais alto o nível.
// Nível 1 = 0 XP, nível 2 = 100 XP, nível 3 = 400 XP, nível 4 = 900 XP...
function nivelDoXp(xp) {
  return Math.floor(0.1 * Math.sqrt(xp)) + 1;
}

// Quanto XP total é preciso para chegar em determinado nível.
function xpParaNivel(nivel) {
  return Math.pow((nivel - 1) * 10, 2);
}

// Retorna os dados de um usuário (XP e nível), mesmo se ele nunca ganhou XP.
function dadosDoUsuario(usuarioId) {
  const dados = carregar();
  const xp = dados[usuarioId]?.xp ?? 0;
  return { xp, nivel: nivelDoXp(xp) };
}

// Adiciona XP a um usuário e informa se ele subiu de nível.
function adicionarXp(usuarioId, quantidade) {
  const dados = carregar();
  const xpAntes = dados[usuarioId]?.xp ?? 0;
  const xpDepois = xpAntes + quantidade;

  dados[usuarioId] = { ...dados[usuarioId], xp: xpDepois };
  salvar(dados);

  const nivelAntes = nivelDoXp(xpAntes);
  const nivelDepois = nivelDoXp(xpDepois);

  return {
    xp: xpDepois,
    nivel: nivelDepois,
    subiuDeNivel: nivelDepois > nivelAntes,
  };
}

// Retorna os usuários com mais XP, do maior para o menor.
function ranking(limite = 10) {
  const dados = carregar();
  return Object.entries(dados)
    .map(([usuarioId, info]) => ({
      usuarioId,
      xp: info?.xp ?? 0,
      nivel: nivelDoXp(info.xp),
    }))
    .sort((a, b) => b.xp - a.xp)
    .slice(0, limite);
}

module.exports = { dadosDoUsuario, adicionarXp, ranking, nivelDoXp, xpParaNivel };
