// /8ball — faça uma pergunta e a bola mágica responde.
const { SlashCommandBuilder } = require('discord.js');

const respostas = [
  'Sim, com certeza! ✅',
  'Pode apostar que sim! 🎯',
  'As chances são boas. 🍀',
  'Provavelmente sim. 👍',
  'Pergunte de novo mais tarde... 🤔',
  'Melhor não te contar agora. 🤫',
  'Não conte com isso. ❌',
  'Minha resposta é não. 🚫',
  'As perspectivas não são boas. 🌧️',
  'Muito duvidoso. 😬',
];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('8ball')
    .setDescription('Faça uma pergunta para a bola mágica')
    .addStringOption((opcao) =>
      opcao.setName('pergunta').setDescription('Sua pergunta').setRequired(true),
    ),
  async executar(interaction) {
    const pergunta = interaction.options.getString('pergunta');
    const resposta = respostas[Math.floor(Math.random() * respostas.length)];
    await interaction.reply(`🎱 **Pergunta:** ${pergunta}\n**Resposta:** ${resposta}`);
  },
};
