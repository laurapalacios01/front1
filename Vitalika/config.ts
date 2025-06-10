// config.ts
import Constants from 'expo-constants';

const extra = (Constants.expoConfig ?? Constants.manifest)?.extra ?? {};
export const API_URL = extra.BACKEND_URL as string;
