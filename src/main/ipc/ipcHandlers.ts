import { ipcMain, BrowserWindow } from 'electron';
import { IPC_CHANNELS } from '../../shared/constants/ipcChannels';
import { StoreManager } from '../store/StoreManager';
import { WindowManager } from '../windows/WindowManager';
import { Note, CreateNoteDTO, AppSettings } from '../../shared/types/Note';
import AutoLaunch from 'auto-launch';
import { app } from 'electron';

let autoLauncher: AutoLaunch | null = null;

function getAutoLauncher(): AutoLaunch {
  if (!autoLauncher) {
    autoLauncher = new AutoLaunch({
      name: 'Notechenko',
      path: app.getPath('exe'),
    });
  }
  return autoLauncher;
}

export function registerIpcHandlers(
  storeManager: StoreManager,
  windowManager: WindowManager
): void {
  // Create note
  ipcMain.handle(
    IPC_CHANNELS.NOTE_CREATE,
    async (_, data: CreateNoteDTO): Promise<Note> => {
      const note = storeManager.createNote(data);
      windowManager.createNoteWindow(note);
      windowManager.notifyNotesChanged();
      return note;
    }
  );

  // Update note
  ipcMain.handle(
    IPC_CHANNELS.NOTE_UPDATE,
    async (_, noteId: string, updates: Partial<Note>): Promise<Note> => {
      const updatedNote = storeManager.updateNote(noteId, updates);
      windowManager.updateNoteContent(noteId);
      windowManager.notifyNotesChanged();
      return updatedNote;
    }
  );

  // Delete note
  ipcMain.handle(
    IPC_CHANNELS.NOTE_DELETE,
    async (_, noteId: string): Promise<void> => {
      windowManager.closeNoteWindow(noteId);
      storeManager.deleteNote(noteId);
      windowManager.notifyNotesChanged();
    }
  );

  // Get single note
  ipcMain.handle(
    IPC_CHANNELS.NOTE_GET,
    async (_, noteId: string): Promise<Note | null> => {
      return storeManager.getNote(noteId);
    }
  );

  // Get all notes
  ipcMain.handle(IPC_CHANNELS.NOTE_GET_ALL, async (): Promise<Note[]> => {
    return storeManager.getAllNotes();
  });

  // Show note window
  ipcMain.handle(
    IPC_CHANNELS.NOTE_SHOW,
    async (_, noteId: string): Promise<void> => {
      let window = windowManager.getNoteWindow(noteId);
      if (!window) {
        const note = storeManager.getNote(noteId);
        if (note) {
          window = windowManager.createNoteWindow(note);
        }
      }
      if (window) {
        window.show();
        storeManager.updateNote(noteId, { isVisible: true });
      }
    }
  );

  // Hide note window
  ipcMain.handle(
    IPC_CHANNELS.NOTE_HIDE,
    async (_, noteId: string): Promise<void> => {
      windowManager.closeNoteWindow(noteId);
      storeManager.updateNote(noteId, { isVisible: false });
    }
  );

  // Toggle pin
  ipcMain.handle(
    IPC_CHANNELS.NOTE_TOGGLE_PIN,
    async (_, noteId: string): Promise<boolean> => {
      const note = storeManager.getNote(noteId);
      if (note) {
        const newPinState = !note.alwaysOnTop;
        storeManager.updateNote(noteId, { alwaysOnTop: newPinState });
        windowManager.setNoteAlwaysOnTop(noteId, newPinState);
        return newPinState;
      }
      return false;
    }
  );

  // Window close
  ipcMain.on(IPC_CHANNELS.WINDOW_CLOSE, (event) => {
    const window = BrowserWindow.fromWebContents(event.sender);
    if (window) {
      window.close();
    }
  });

  // Show control panel
  ipcMain.handle(IPC_CHANNELS.SHOW_CONTROL_PANEL, async (): Promise<void> => {
    windowManager.showControlPanel();
  });

  // Settings
  ipcMain.handle(IPC_CHANNELS.SETTINGS_GET, async (): Promise<AppSettings> => {
    return storeManager.getSettings();
  });

  ipcMain.handle(
    IPC_CHANNELS.SETTINGS_UPDATE,
    async (_, updates: Partial<AppSettings>): Promise<AppSettings> => {
      return storeManager.updateSettings(updates);
    }
  );

  // Autostart
  ipcMain.handle(
    IPC_CHANNELS.AUTOSTART_SET,
    async (_, enabled: boolean): Promise<void> => {
      const launcher = getAutoLauncher();
      if (enabled) {
        await launcher.enable();
      } else {
        await launcher.disable();
      }
      storeManager.updateSettings({ autoStart: enabled });
    }
  );

  ipcMain.handle(IPC_CHANNELS.AUTOSTART_GET, async (): Promise<boolean> => {
    const settings = storeManager.getSettings();
    return settings.autoStart;
  });
}
