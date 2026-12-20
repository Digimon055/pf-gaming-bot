// /cargo — dá ou remove um cargo de um membro (só moderação).
// O bot precisa da permissão "Gerenciar cargos" e o cargo do bot
// precisa estar ACIMA do cargo que ele vai dar ou tirar.
const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { ehModerador, semPermissao } = require('../util');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('cargo')
    .setDescription('Dá ou remove um cargo de um membro (moderação)')
    .addStringOption((opcao) =>
      opcao
        .setName('acao')
        .setDescription('Dar ou remover o cargo')
        .setRequired(true)
        .addChoices(
          { name: 'Dar cargo', value: 'dar' },
          { name: 'Remover cargo', value: 'remover' },
        ),
    )
    .addUserOption((opcao) =>
      opcao.setName('usuario').setDescription('Membro que vai receber/perder o cargo').setRequired(true),
    )
    .addRoleOption((opcao) =>
      opcao.setName('cargo').setDescription('Cargo que será dado ou removido').setRequired(true),
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),
  async executar(interaction) {
    if (!ehModerador(interaction.member)) return semPermissao(interaction);

    const acao = interaction.options.getString('acao');
    const membro = interaction.options.getMember('usuario');
    const cargo = interaction.options.getRole('cargo');

    if (!membro) {
      return interaction.reply({ content: '❌ Esse usuário não está no servidor.', ephemeral: true });
    }
    if (cargo.id === interaction.guild.id) {
      return interaction.reply({ content: '❌ O cargo @everyone não pode ser dado nem removido.', ephemeral: true });
    }
    if (cargo.managed) {
      return interaction.reply({
        content: '❌ Esse cargo é gerenciado por um bot/integração e não pode ser alterado manualmente.',
        ephemeral: true,
      });
    }

    // O cargo do bot precisa estar acima do cargo alvo.
    const cargoDoBot = interaction.guild.members.me?.roles.highest;
    if (!cargoDoBot) {
      return interaction.reply({ content: '❌ Não consegui verificar meu cargo neste servidor.', ephemeral: true });
    }
    if (cargo.position >= cargoDoBot.position) {
      return interaction.reply({
        content:
          '❌ Não consigo mexer nesse cargo: ele está igual ou acima do meu cargo. ' +
          'Arraste o cargo do bot para cima dele em Configurações do servidor → Cargos.',
        ephemeral: true,
      });
    }

    // Quem não é administrador não pode dar/tirar cargo igual ou maior que o seu.
    const ehAdmin = interaction.member.permissions.has(PermissionFlagsBits.Administrator);
    if (!ehAdmin && cargo.position >= interaction.member.roles.highest.position) {
      return interaction.reply({
        content: '❌ Você só pode dar ou remover cargos abaixo do seu cargo mais alto.',
        ephemeral: true,
      });
    }

    const jaTem = membro.roles.cache.has(cargo.id);
    try {
      if (acao === 'dar') {
        if (jaTem) {
          return interaction.reply({
            content: `ℹ️ ${membro.user.tag} já tem o cargo **${cargo.name}**.`,
            ephemeral: true,
          });
        }
        await membro.roles.add(cargo, `Cargo dado por ${interaction.user.tag} via /cargo`);
        await interaction.reply(`✅ Cargo **${cargo.name}** dado para ${membro}!`);
      } else {
        if (!jaTem) {
          return interaction.reply({
            content: `ℹ️ ${membro.user.tag} não tem o cargo **${cargo.name}**.`,
            ephemeral: true,
          });
        }
        await membro.roles.remove(cargo, `Cargo removido por ${interaction.user.tag} via /cargo`);
        await interaction.reply(`✅ Cargo **${cargo.name}** removido de ${membro}!`);
      }
    } catch (erro) {
      console.error('Erro no comando /cargo:', erro);
      await interaction.reply({
        content:
          '❌ Não consegui alterar o cargo. Confira se o bot tem a permissão ' +
          '"Gerenciar cargos" e se o cargo dele está acima do cargo alvo.',
        ephemeral: true,
      });
    }
  },
};
