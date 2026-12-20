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
    const terminaEm = Math.floor((Date.now() + minutos * 60 * 1000) / 1000);
    const participantes = new Set();
    // ID único por sorteio: dois sorteios ao mesmo tempo não se misturam.
    const idBotao = `sorteio-participar-${interaction.id}`;

    function montarEmbed(encerrado = false, vencedores = []) {
      return new EmbedBuilder()
        .setTitle(encerrado ? '🎉 Sorteio encerrado!' : '🎉 Sorteio no PF-Gaming!')
        .setDescription(
          `**Prêmio:** ${premio}\n` +
            `**Vencedores:** ${totalVencedores}\n` +
            (encerrado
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
    }

    const botao = new ButtonBuilder()
      .setCustomId(idBotao)
      .setLabel('🎉 Participar')
      .setStyle(ButtonStyle.Success);
    const linha = new ActionRowBuilder().addComponents(botao);

    await interaction.reply({ embeds: [montarEmbed()], components: [linha] });
    const mensagem = await interaction.fetchReply();

    // Busca a mensagem de novo antes de editar: a referência antiga pode
    // falhar (ex.: canal privado sem acesso do bot) e o erro não pode
    // passar em silêncio.
    async function atualizarAnuncio(encerrado = false, vencedores = []) {
      try {
        const atual = await interaction.channel.messages.fetch(mensagem.id);
        await atual.edit({ embeds: [montarEmbed(encerrado, vencedores)], components: [linha] });
        return true;
      } catch (erro) {
        console.error('Erro ao atualizar o anúncio do sorteio:', erro.message);
        return false;
      }
    }

    const coletor = mensagem.createMessageComponentCollector({
      filter: (clique) => clique.customId === idBotao,
      time: minutos * 60 * 1000,
    });

    coletor.on('collect', async (clique) => {
      try {
        if (participantes.has(clique.user.id)) {
          await clique.reply({ content: '✅ Você já está participando deste sorteio!', ephemeral: true });
          return;
        }
        participantes.add(clique.user.id);
        await clique.reply({
          content: `🎉 Você entrou no sorteio de **${premio}**! Boa sorte! 🍀`,
          ephemeral: true,
        });
        await atualizarAnuncio();
      } catch (erro) {
        console.error('Erro no clique do sorteio:', erro.message);
      }
    });

    // Encerramento com timer próprio e trava de execução única,
    // independente do coletor de cliques.
    let encerrado = false;
    async function encerrar() {
      if (encerrado) return;
      encerrado = true;
      coletor.stop('tempo-esgotado');

      const lista = [...participantes];
      for (let i = lista.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [lista[i], lista[j]] = [lista[j], lista[i]];
      }
      const vencedores = lista.slice(0, totalVencedores);

      botao.setDisabled(true).setLabel('🎉 Sorteio encerrado');
      await atualizarAnuncio(true, vencedores);

      const anuncio = vencedores.length
        ? `🏆 Parabéns, ${vencedores.map((id) => `<@${id}>`).join(', ')}! ` +
          `Você(s) ganhou/ganharam o sorteio de **${premio}**! 🎉`
        : `😢 O sorteio de **${premio}** terminou sem nenhum participante.`;
      try {
        await interaction.channel.send(anuncio);
      } catch (erro) {
        console.error('Erro ao anunciar o resultado do sorteio:', erro.message);
      }
    }
    setTimeout(encerrar, minutos * 60 * 1000);
    // Atenção: se o bot desligar no meio, o sorteio é cancelado.
  },
};
