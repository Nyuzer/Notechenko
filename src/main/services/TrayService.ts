import { Tray, Menu, app, nativeImage } from 'electron';
import path from 'path';
import fs from 'fs';
import { WindowManager } from '../windows/WindowManager';
import { StoreManager } from '../store/StoreManager';

export class TrayService {
  private tray: Tray | null = null;
  private windowManager: WindowManager;
  private storeManager: StoreManager;

  constructor(windowManager: WindowManager, storeManager: StoreManager) {
    this.windowManager = windowManager;
    this.storeManager = storeManager;
  }

  createTray(): void {
    let icon: Electron.NativeImage;

    // Try multiple paths to find the icon
    const possiblePaths = [
      // In packaged app, extraResource puts files in resources/logos
      path.join(process.resourcesPath, 'logos', 'Notechenko.png'),
      path.join(app.getAppPath(), 'logos', 'Notechenko.png'),
      path.join(app.getAppPath(), '..', 'logos', 'Notechenko.png'),
      path.join(process.cwd(), 'logos', 'Notechenko.png'),
      path.join(__dirname, '../../logos/Notechenko.png'),
      path.join(__dirname, '../../../logos/Notechenko.png'),
    ];

    let iconPath: string | null = null;
    for (const p of possiblePaths) {
      if (fs.existsSync(p)) {
        iconPath = p;
        console.log('Found icon at:', p);
        break;
      }
    }

    if (iconPath) {
      icon = nativeImage.createFromPath(iconPath);
      icon = icon.resize({ width: 16, height: 16 });
    } else {
      console.log('Icon not found, using fallback. Searched paths:', possiblePaths);
      // Fallback: create a simple yellow square icon with a note symbol
      icon = nativeImage.createFromDataURL(
        'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA0ElEQVQ4T6WTsQ3CMBBFXyAKKBiACRiAEViCigqJEViCikGYgAEYgRQ0KBKKHMlxLnZiR5Z8uvP/+3dnX4LIJBHnNyBJ0r2kR0n7SZJcqyT/CVRV9ZGkupmD4Pv1I2m7C7NfP0iaA+A6SU9N03wGQcuyTDIAQADAg6TvEIA/A8DbKsuy1yiAuq6vtNa3AGCU8mJZw+z4owBGLhdN03wYY85DIDOzgQ6sGX+mAOq63tBar3vH/QKNAIRJQmBm1neDOIAhmJl3xwM5dsFdGXqD/wFelGMREX35hwAAAABJRU5ErkJggg=='
      );
    }

    this.tray = new Tray(icon);
    this.tray.setToolTip('Notechenko - Sticky Notes');

    this.updateContextMenu();

    // Double click opens control panel
    this.tray.on('double-click', () => {
      this.windowManager.showControlPanel();
    });
  }

  updateContextMenu(): void {
    if (!this.tray) return;

    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'New Note',
        click: () => {
          const note = this.storeManager.createNote({});
          this.windowManager.createNoteWindow(note);
        },
      },
      {
        label: 'Open Control Panel',
        click: () => {
          this.windowManager.showControlPanel();
        },
      },
      { type: 'separator' },
      {
        label: 'Quit Notechenko',
        click: () => {
          this.windowManager.destroyAllWindows();
          app.quit();
        },
      },
    ]);

    this.tray.setContextMenu(contextMenu);
  }

  destroy(): void {
    if (this.tray) {
      this.tray.destroy();
      this.tray = null;
    }
  }
}