const { DataTypes } = require('sequelize');
const sequelize = require('./index');

const ChannelConfig = sequelize.define('ChannelConfig', {
  guildId: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  channelId: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  duration: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
}, {
  indexes: [{ unique: true, fields: ['guildId', 'channelId'] }],
});

module.exports = ChannelConfig;
