require('dotenv').config();
const { Client, GatewayIntentBits, Collection } = require('discord.js');
const loadCommands = require('./src/handlers/commands');
const loadEvents = require('./src/handlers/events');

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] });

client.commands = new Collection();
loadCommands(client);
loadEvents(client);

client.login(process.env.BOT_TOKEN);
