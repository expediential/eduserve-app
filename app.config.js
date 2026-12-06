module.exports = ({ config }) => {
  const iosClient = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
  if (!iosClient) return config;
  if (!/^[\w-]+\.apps\.googleusercontent\.com$/.test(iosClient)) {
    throw new Error('Expected an iOS OAuth client ID from Google.');
  }
  const iosUrlScheme = iosClient.split('.').reverse().join('.');
  return {
    ...config,
    plugins: [...config.plugins, ['@react-native-google-signin/google-signin', { iosUrlScheme }]],
  };
};
