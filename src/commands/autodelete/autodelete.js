const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const ChannelConfig = require('../../database/ChannelConfig');
const messageCreate = require('../../events/messageCreate');
const { successEmbed, errorEmbed, infoEmbed } = require('../../utils/embeds');

const UNITS = { s: 1000, m: 60000, h: 3600000, d: 86400000 };

function parseDuration(input) {
  const match = input.trim().match(/^(\d+)(s|m|h|d)$/i);
  if (!match) return null;
  return parseInt(match[1], 10) * UNITS[match[2].toLowerCase()];
}

function formatDuration(ms) {
  if (ms % UNITS.d === 0) return `${ms / UNITS.d}d`;
  if (ms % UNITS.h === 0) return `${ms / UNITS.h}h`;
  if (ms % UNITS.m === 0) return `${ms / UNITS.m}m`;
  return `${ms / UNITS.s}s`;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('autodelete')
    .setDescription('Configure auto-deletion in a channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand(sub =>
      sub.setName('set')
        .setDescription('Enable auto-deletion in a channel')
        .addChannelOption(opt =>
          opt.setName('channel').setDescription('Target channel').setRequired(true))
        .addStringOption(opt =>
          opt.setName('duration')
            .setDescription('Duration before deletion, e.g. 30s, 5m, 4h, 2d')
            .setRequired(true)))
    .addSubcommand(sub =>
      sub.setName('unset')
        .setDescription('Disable auto-deletion in a channel')
        .addChannelOption(opt =>
          opt.setName('channel').setDescription('Target channel').setRequired(true)))
    .addSubcommand(sub =>
      sub.setName('list')
        .setDescription('List all auto-delete configurations for this server')),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    if (sub === 'set') {
      const channel = interaction.options.getChannel('channel');
      const input = interaction.options.getString('duration');
      const duration = parseDuration(input);

      if (!duration) {
        return interaction.reply({ embeds: [errorEmbed('Invalid duration. Use a number followed by `s`, `m`, `h`, or `d` — e.g. `30s`, `5m`, `4h`, `2d`.')], flags: 64 });
      }

      await ChannelConfig.upsert({ guildId: interaction.guildId, channelId: channel.id, duration });
      messageCreate.setCache(interaction.guildId, channel.id, duration);

      await interaction.reply({ embeds: [successEmbed(`Messages in ${channel} will be deleted after **${formatDuration(duration)}**.`)], flags: 64 });
    }

    if (sub === 'unset') {
      const channel = interaction.options.getChannel('channel');

      await ChannelConfig.destroy({ where: { guildId: interaction.guildId, channelId: channel.id } });
      messageCreate.invalidateCache(interaction.guildId, channel.id);

      await interaction.reply({ embeds: [successEmbed(`Auto-deletion disabled in ${channel}.`)], flags: 64 });
    }

    if (sub === 'list') {
      const configs = await ChannelConfig.findAll({ where: { guildId: interaction.guildId } });

      if (!configs.length) {
        return interaction.reply({ embeds: [infoEmbed({ title: 'Auto-Delete Config', description: 'No channels are configured for this server.' })], flags: 64 });
      }

      const fields = configs.map(c => ({ name: `<#${c.channelId}>`, value: formatDuration(c.duration), inline: true }));
      await interaction.reply({ embeds: [infoEmbed({ title: 'Auto-Delete Config', description: `**${fields.length}** channel(s) configured.`, fields })], flags: 64 });
    }
  },
};
