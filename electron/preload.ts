import { contextBridge } from 'electron';

const apiUrlArg = process.argv.find((arg) => arg.startsWith('--fx-api-url='));
const apiBaseUrl = apiUrlArg ? apiUrlArg.slice('--fx-api-url='.length) : '';

contextBridge.exposeInMainWorld('fxDesktop', {
  apiBaseUrl,
  platform: process.platform,
});
