const { contextBridge } = require('electron');

// Минимальный мост — для прототипа дополнительный API не требуется
contextBridge.exposeInMainWorld('appAPI', {
  platform: process.platform
});
