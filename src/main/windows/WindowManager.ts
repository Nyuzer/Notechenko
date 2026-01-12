import { BrowserWindow, nativeImage, app } from 'electron';
import path from 'path';
import fs from 'fs';
import { Note } from '../../shared/types/Note';
import { StoreManager } from '../store/StoreManager';
import { IPC_CHANNELS } from '../../shared/constants/ipcChannels';

declare const MAIN_WINDOW_WEBPACK_ENTRY: string;
declare const MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY: string;

export class WindowManager {
  private noteWindows: Map<string, BrowserWindow> = new Map();
  private controlPanelWindow: BrowserWindow | null = null;
  private storeManager: StoreManager;
  // Track windows being closed programmatically to skip 'closed' event handling
  private closingProgrammatically: Set<string> = new Set();

  constructor(storeManager: StoreManager) {
    this.storeManager = storeManager;
  }

  createNoteWindow(note: Note): BrowserWindow {
    const window = new BrowserWindow({
      width: note.width || 250,
      height: note.height || 300,
      x: note.x,
      y: note.y,
      frame: false,
      transparent: false,
      alwaysOnTop: note.alwaysOnTop ?? true,
      skipTaskbar: true,
      resizable: true,
      minimizable: false,
      maximizable: false,
      hasShadow: true,
      webPreferences: {
        preload: MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY,
        contextIsolation: true,
        nodeIntegration: false,
      },
    });

    // Load with hash parameters (works better with webpack dev server)
    const url = `${MAIN_WINDOW_WEBPACK_ENTRY}#view=sticky-note&noteId=${note.id}`;
    window.loadURL(url);

    // Save position on move
    window.on('moved', () => {
      const bounds = window.getBounds();
      this.storeManager.updateNotePosition(note.id, bounds);
    });

    // Save size on resize
    window.on('resized', () => {
      const bounds = window.getBounds();
      this.storeManager.updateNoteSize(note.id, bounds);
    });

    // Update visibility and remove from Map on close
    window.on('closed', () => {
      // Check if window was closed programmatically (via closeNoteWindow)
      if (this.closingProgrammatically.has(note.id)) {
        this.closingProgrammatically.delete(note.id);
        this.noteWindows.delete(note.id);
        return;
      }

      // Window was closed by user (via X button)
      this.noteWindows.delete(note.id);
      const existingNote = this.storeManager.getNote(note.id);
      if (existingNote) {
        this.storeManager.updateNote(note.id, { isVisible: false });
      }
      this.notifyNotesChanged();
    });

    this.noteWindows.set(note.id, window);
    return window;
  }

  private getAppIcon(): Electron.NativeImage | undefined {
    const possiblePaths = [
      path.join(app.getAppPath(), 'logos', 'Notechenko.png'),
      path.join(app.getAppPath(), '..', 'logos', 'Notechenko.png'),
      path.join(process.cwd(), 'logos', 'Notechenko.png'),
      path.join(__dirname, '../../logos/Notechenko.png'),
      path.join(__dirname, '../../../logos/Notechenko.png'),
    ];

    for (const p of possiblePaths) {
      if (fs.existsSync(p)) {
        return nativeImage.createFromPath(p);
      }
    }
    return undefined;
  }

  createControlPanel(): BrowserWindow {
    if (this.controlPanelWindow && !this.controlPanelWindow.isDestroyed()) {
      this.controlPanelWindow.show();
      this.controlPanelWindow.focus();
      return this.controlPanelWindow;
    }

    const icon = this.getAppIcon();

    this.controlPanelWindow = new BrowserWindow({
      width: 450,
      height: 600,
      show: false,
      frame: false,
      resizable: true,
      title: 'Notechenko',
      icon: icon,
      backgroundColor: '#1a1a2e',
      webPreferences: {
        preload: MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY,
        contextIsolation: true,
        nodeIntegration: false,
      },
    });

    const url = `${MAIN_WINDOW_WEBPACK_ENTRY}#view=control-panel`;
    this.controlPanelWindow.loadURL(url);

    this.controlPanelWindow.on('close', (e) => {
      e.preventDefault();
      this.controlPanelWindow?.hide();
    });

    return this.controlPanelWindow;
  }

  async restoreNoteWindows(): Promise<void> {
    const notes = this.storeManager.getAllNotes();
    notes.forEach((note) => {
      if (note.isVisible) {
        this.createNoteWindow(note);
      }
    });
  }

  showControlPanel(): void {
    if (this.controlPanelWindow && !this.controlPanelWindow.isDestroyed()) {
      this.controlPanelWindow.show();
      this.controlPanelWindow.focus();
    } else {
      this.createControlPanel();
      this.controlPanelWindow?.show();
    }
  }

  closeNoteWindow(noteId: string): void {
    const window = this.noteWindows.get(noteId);
    if (window && !window.isDestroyed()) {
      this.closingProgrammatically.add(noteId);
      window.destroy();
    }
  }

  getNoteWindow(noteId: string): BrowserWindow | undefined {
    return this.noteWindows.get(noteId);
  }

  updateNoteContent(noteId: string): void {
    const window = this.noteWindows.get(noteId);
    if (window && !window.isDestroyed()) {
      window.webContents.send('note:updated', noteId);
    }
  }

  setNoteAlwaysOnTop(noteId: string, alwaysOnTop: boolean): void {
    const window = this.noteWindows.get(noteId);
    if (window && !window.isDestroyed()) {
      window.setAlwaysOnTop(alwaysOnTop);
    }
  }

  notifyNotesChanged(): void {
    if (this.controlPanelWindow && !this.controlPanelWindow.isDestroyed()) {
      this.controlPanelWindow.webContents.send(IPC_CHANNELS.NOTES_CHANGED);
    }
  }

  destroyAllWindows(): void {
    this.noteWindows.forEach((window) => {
      if (!window.isDestroyed()) {
        window.destroy();
      }
    });
    this.noteWindows.clear();

    if (this.controlPanelWindow && !this.controlPanelWindow.isDestroyed()) {
      this.controlPanelWindow.destroy();
    }
    this.controlPanelWindow = null;
  }
}
