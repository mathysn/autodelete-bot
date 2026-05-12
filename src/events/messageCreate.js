const ChannelConfig = require('../database/ChannelConfig');

const watchedChannels = new Map();
let cacheReady = false;

async function loadCache() {
  const configs = await ChannelConfig.findAll();
  for (const config of configs) {
    watchedChannels.set(`${config.guildId}:${config.channelId}`, config.duration);
  }
  cacheReady = true;
}

module.exports = {
  name: 'messageCreate',
  async execute(message) {
    if (message.author.bot) return;

    if (!cacheReady) await loadCache();

    const key = `${message.guildId}:${message.channelId}`;
    const duration = watchedChannels.get(key);
    if (!duration) return;

    setTimeout(() => {
      message.delete().catch(() => null);
    }, duration);
  },

  invalidateCache(guildId, channelId) {
    const key = `${guildId}:${channelId}`;
    watchedChannels.delete(key);
    cacheReady = false;
  },

  setCache(guildId, channelId, duration) {
    watchedChannels.set(`${guildId}:${channelId}`, duration);
  },
};
