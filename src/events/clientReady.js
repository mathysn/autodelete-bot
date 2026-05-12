const { REST, Routes } = require('discord.js');
const sequelize = require('../database/index');
require('../database/ChannelConfig');

module.exports = {
  name: 'clientReady',
  once: true,
  async execute(client) {
    await sequelize.sync();

    const commands = [...client.commands.values()].map(c => c.data.toJSON());
    const rest = new REST().setToken(process.env.BOT_TOKEN);
    await rest.put(Routes.applicationCommands(process.env.BOT_ID), { body: commands });

    console.log(`Logged in as ${client.user.tag}`);
  },
};
