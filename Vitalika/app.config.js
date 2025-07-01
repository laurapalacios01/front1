// app.config.js
import 'dotenv/config';
import appJson from './app.json';

export default {
  ...appJson,
  expo: {
    ...appJson.expo,
    extra: {
      ...appJson.expo.extra,
      BACKEND_URL: process.env.BACKEND_URL,
    },
  },
};
