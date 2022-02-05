const { app, BrowserWindow, dialog } = require('electron');

/** @type {BrowserWindow | undefined} */
let win;

async function main() {
  await app.whenReady();
  win = new BrowserWindow();
  await win.loadURL('https://contract.bytefaucet.com');
}

main().catch((error) => {
  dialog.showErrorBox('Error', error.stack || error.message || String(error));
});
