const { withAndroidManifest } = require('@expo/config-plugins');

module.exports = function withNetworkSecurityConfig(config) {
  return withAndroidManifest(config, (config) => {
    const app = config.modResults.manifest.application.find(
      (item) => item.$['android:name'] === '.MainApplication'
    );
    if (app) {
      app.$['android:usesCleartextTraffic'] = 'true';
    }
    return config;
  });
};
