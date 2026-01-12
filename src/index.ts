import { app } from 'electron';
import { StoreManager } from './main/store/StoreManager';
import { WindowManager } from './main/windows/WindowManager';
import { TrayService } from './main/services/TrayService';
import { registerIpcHandlers } from './main/ipc/ipcHandlers';

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (require('electron-squirrel-startup')) {
  app.quit();
}

class NotechenkoApp {
  private storeManager: StoreManager;
  private windowManager: WindowManager;
  private trayService: TrayService;

  constructor() {
    this.storeManager = new StoreManager();
    this.windowManager = new WindowManager(this.storeManager);
    this.trayService = new TrayService(this.windowManager, this.storeManager);
  }

  async initialize(): Promise<void> {
    await app.whenReady();

    // Register IPC handlers
    registerIpcHandlers(this.storeManager, this.windowManager);

    // Create system tray
    this.trayService.createTray();

    // Restore note windows
    await this.windowManager.restoreNoteWindows();

    // Create control panel (hidden by default)
    this.windowManager.createControlPanel();

    // If no notes exist, show control panel
    const notes = this.storeManager.getAllNotes();
    if (notes.length === 0) {
      this.windowManager.showControlPanel();
    }

    // Handle app activation
    app.on('activate', () => {
      this.windowManager.showControlPanel();
    });

    // Prevent app from quitting when all windows are closed
    app.on('window-all-closed', () => {
      // Do nothing - app stays in tray
    });
  }
}

const notechenkoApp = new NotechenkoApp();
notechenkoApp.initialize();
