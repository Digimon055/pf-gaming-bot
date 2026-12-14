// /sorteio — cria um sorteio com botão para participar (só moderação).
const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionFlagsBits,
} = require('discord.js');
const { ehModerador, semPermissao } = require('../util');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('sorteio')
    .setDescription('Cria um sorteio com botão para participar (moderação)')
    .addStringOption((opcao) =>
      opcao.setName('premio').setDescription('O que será sorteado').setRequired(true),
    )
    .addIntegerOption((opcao) =>
      opcao
        .setName('minutos')
        .setDescription('Duração do sorteio em minutos (1 a 10080 = 7 dias)')
        .setMinValue(1)
        .setMaxValue(10080)
        .setRequired(true),
    )
    .addIntegerOption((opcao) =>
      opcao
        .setName('vencedores')
        .setDescription('Quantos vencedores serão sorteados (1 a 10, padrão 1)')
        .setMinValue(1)
        .setMaxValue(10),
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),
  async executar(interaction) {
    if (!ehModerador(interaction.member)) return semPermissao(interaction);

    const premio = interaction.options.getString('premio');
    const minutos = interaction.options.getInteger('minutos');
    const totalVencedores = interaction.options.getInteger('vencedores') ?? 1;
    const duracaoMs = minutos * 60 * 1000;
    const terminaEm = Math.floor((Date.now() + duracaoMs) / 1000);

    // Guarda os participantes sem repetir ninguém.
    const participantes = new Set();
    // Trava para o sorteio encerrar uma vez só, mesmo se dois
    // caminhos (temporizador e coletor) chamarem o encerramento.
    let encerrado = false;

    // Monta o anúncio do sorteio (usado no começo e nas atualizações).
    function montarEmbed(finalizado = false, vencedores = []) {
      const embed = new EmbedBuilder()
        .setTitle(finalizado ? '🎉 Sorteio encerrado!' : '🎉 Sorteio no PF-Gaming!')
        .setDescription(
          `**Prêmio:** ${premio}\n` +
            `**Vencedores:** ${totalVencedores}\n` +
            (finalizado
              ? vencedores.length
                ? `🏆 **Vencedor(es):** ${vencedores.map((id) => `<@${id}>`).join(', ')}`
                : '😢 Ninguém participou deste sorteio.'
              : `⏰ Termina <t:${terminaEm}:R> (<t:${terminaEm}:f>)\n` +
                'Clique no botão abaixo para participar. Boa sorte! 🍀'),
        )
        .addFields({ name: '👥 Participantes', value: String(participantes.size), inline: true })
        .setColor(0xffcc00)
        .setFooter({ text: `Sorteio criado por ${interaction.user.tag} • PF-Gaming` })
        .setTimestamp();
      return embed;
    }

    // Botão com identificador único por sorteio, para um sorteio
    // nunca capturar cliques de outro sorteio no mesmo canal.
    const idBotao = `sorteio-participar-${interaction.id}`;
    function montarLinha(finalizado = false) {
      const botao = new ButtonBuilder()
        .setCustomId(idBotao)
        .setLabel(finalizado ? '🎉 Sorteio encerrado' : '🎉 Participar')
        .setStyle(ButtonStyle.Success)
        .setDisabled(finalizado);
      return new ActionRowBuilder().addComponents(botao);
    }

    await interaction.reply({ embeds: [montarEmbed()], components: [montarLinha()] });
    const mensagem = await interaction.fetchReply();
    console.log(
      `🎉 Sorteio de "${premio}" criado por ${interaction.user.tag} ` +
        `(${minutos} min, ${totalVencedores} vencedor(es)).`,
    );

    // Atualiza o anúncio do sorteio (contador, encerramento etc.).
    // Primeiro tenta buscar a mensagem de novo no canal e editá-la;
    // se o bot não tiver acesso ao canal (ex.: canal privado sem o
    // bot), tenta editar pela própria interação, que funciona por
    // até 15 minutos. Qualquer erro aparece no console, nunca some.
    async function atualizarAnuncio(finalizado = false, vencedores = []) {
      const dados = {
        embeds: [montarEmbed(finalizado, vencedores)],
        components: [montarLinha(finalizado)],
      };
      try {
        const atual = await interaction.channel.messages.fetch(mensagem.id);
        await atual.edit(dados);
        return;
      } catch (erro) {
        console.error('⚠️ Sorteio: não consegui editar a mensagem pelo canal:', erro.message);
      }
      try {
        await interaction.editReply(dados);
      } catch (erro) {
        console.error('⚠️ Sorteio: também não consegui editar pela interação:', erro.message);
      }
    }

    // Anuncia um texto no canal; se o bot não tiver acesso ao canal,
    // usa o followUp da interação (válido por até 15 minutos).
    async function anunciar(texto) {
      try {
        await interaction.channel.send(texto);
        return;
      } catch (erro) {
        console.error('⚠️ Sorteio: não consegui anunciar no canal:', erro.message);
      }
      try {
        await interaction.followUp(texto);
      } catch (erro) {
        console.error('⚠️ Sorteio: também não consegui anunciar pela interação:', erro.message);
      }
    }

    // Escuta os cliques no botão. Sem "time" aqui: quem manda no
    // encerramento é o setTimeout abaixo, independente do coletor.
    // Atenção: se o bot desligar no meio, o sorteio é cancelado.
    const coletor = mensagem.createMessageComponentCollector({
      filter: (clique) => clique.customId === idBotao,
    });

    coletor.on('collect', async (clique) => {
      try {
        if (encerrado) {
          await clique.reply({ content: '⏰ Este sorteio já encerrou!', ephemeral: true });
          return;
        }
        if (participantes.has(clique.user.id)) {
          await clique.reply({
            content: '✅ Você já está participando deste sorteio!',
            ephemeral: true,
          });
          return;
        }
        participantes.add(clique.user.id);
        console.log(
          `🎉 ${clique.user.tag} entrou no sorteio de "${premio}" ` +
            `(${participantes.size} participante(s)).`,
        );
        // Atualiza a contagem no anúncio antes de confirmar, para o
        // contador nunca ficar para trás se a confirmação falhar.
        await atualizarAnuncio();
        await clique.reply({
          content: `🎉 Você entrou no sorteio de **${premio}**! Boa sorte! 🍀`,
          ephemeral: true,
        });
      } catch (erro) {
        console.error('⚠️ Sorteio: erro ao registrar participante:', erro);
      }
    });

    // Encerra o sorteio: sorteia, desativa o botão, atualiza o
    // anúncio e avisa o resultado no canal. Roda uma vez só.
    async function encerrar() {
      if (encerrado) return;
      encerrado = true;
      coletor.stop('tempo-esgotado');

      try {
        // Embaralha os participantes e pega os vencedores.
        const lista = [...participantes];
        for (let i = lista.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [lista[i], lista[j]] = [lista[j], lista[i]];
        }
        const vencedores = lista.slice(0, totalVencedores);

        console.log(
          `🎉 Sorteio de "${premio}" encerrado com ${participantes.size} participante(s); ` +
            `vencedor(es): ${vencedores.length ? vencedores.join(', ') : 'nenhum'}.`,
        );

        await atualizarAnuncio(true, vencedores);

        if (vencedores.length) {
          await anunciar(
            `🏆 Parabéns, ${vencedores.map((id) => `<@${id}>`).join(', ')}! ` +
              `Você(s) ganhou/ganharam o sorteio de **${premio}**! 🎉`,
          );
        } else {
          await anunciar(`😢 O sorteio de **${premio}** terminou sem nenhum participante.`);
        }
      } catch (erro) {
        console.error('⚠️ Sorteio: erro ao encerrar o sorteio:', erro);
      }
    }

    // Temporizador próprio: garante o encerramento no horário,
    // mesmo se o coletor de cliques falhar por algum motivo.
    setTimeout(() => {
      encerrar().catch((erro) => console.error('⚠️ Sorteio: erro no temporizador:', erro));
    }, duracaoMs);

    // Rede de segurança: se o coletor parar antes (ex.: mensagem
    // apagada), encerra o sorteio do mesmo jeito.
    coletor.on('end', (coletados, motivo) => {
      if (motivo !== 'tempo-esgotado') {
        console.log(`🎉 Sorteio de "${premio}": coletor parou (${motivo}), encerrando.`);
        encerrar().catch((erro) => console.error('⚠️ Sorteio: erro ao encerrar:', erro));
      }
    });
  },
};
