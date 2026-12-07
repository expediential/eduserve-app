const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
// Local Android build tools and backend test dependencies live outside the app bundle.
config.resolver.blockList.push(/[\\/]\.tools(?:[\\/]|$)/);

module.exports = config;
