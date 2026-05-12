const { EmbedBuilder } = require('discord.js');

const Colors = {
  success: 0x57f287,
  error:   0xed4245,
  info:    0x5865f2,
};

function successEmbed(description) {
  return new EmbedBuilder()
    .setColor(Colors.success)
    .setDescription(`✅ ${description}`);
}

function errorEmbed(description) {
  return new EmbedBuilder()
    .setColor(Colors.error)
    .setDescription(`❌ ${description}`);
}

function infoEmbed({ title, description, fields = [] }) {
  const embed = new EmbedBuilder()
    .setColor(Colors.info)
    .setTitle(title)
    .setDescription(description);

  if (fields.length) embed.addFields(fields);

  return embed;
}

module.exports = { successEmbed, errorEmbed, infoEmbed };
