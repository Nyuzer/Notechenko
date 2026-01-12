import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS } from './shared/constants/ipcChannels';
import { Note, CreateNoteDTO, AppSettings } from './shared/types/Note';

console.log('[Preload] Script starting...');
console.log('[Preload] IPC_CHANNELS:', IPC_CHANNELS);

// Expose safe API to renderer process
contextBridge.exposeInMainWorld('electronAPI', {
  notes: {
    create: (data: CreateNoteDTO): Promise<Note> => {
      console.log('[Preload] notes.create called:', data);
      return ipcRenderer.invoke(IPC_CHANNELS.NOTE_CREATE, data);
    },

    update: (noteId: string, updates: Partial<Note>): Promise<Note> => {
      console.log('[Preload] notes.update called:', noteId, updates);
      return ipcRenderer.invoke(IPC_CHANNELS.NOTE_UPDATE, noteId, updates);
    },

    delete: (noteId: string): Promise<void> => {
      console.log('[Preload] notes.delete called:', noteId);
      return ipcRenderer.invoke(IPC_CHANNELS.NOTE_DELETE, noteId);
    },

    get: (noteId: string): Promise<Note | null> => {
      console.log('[Preload] notes.get called:', noteId);
      return ipcRenderer.invoke(IPC_CHANNELS.NOTE_GET, noteId);
    },

    getAll: (): Promise<Note[]> => {
      console.log('[Preload] notes.getAll called');
      return ipcRenderer.invoke(IPC_CHANNELS.NOTE_GET_ALL);
    },

    show: (noteId: string): Promise<void> => {
      console.log('[Preload] notes.show called:', noteId);
      return ipcRenderer.invoke(IPC_CHANNELS.NOTE_SHOW, noteId);
    },

    hide: (noteId: string): Promise<void> => {
      console.log('[Preload] notes.hide called:', noteId);
      return ipcRenderer.invoke(IPC_CHANNELS.NOTE_HIDE, noteId);
    },

    togglePin: (noteId: string): Promise<boolean> => {
      console.log('[Preload] notes.togglePin called:', noteId);
      return ipcRenderer.invoke(IPC_CHANNELS.NOTE_TOGGLE_PIN, noteId);
    },
  },

  settings: {
    get: (): Promise<AppSettings> => {
      console.log('[Preload] settings.get called');
      return ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_GET);
    },

    update: (updates: Partial<AppSettings>): Promise<AppSettings> => {
      console.log('[Preload] settings.update called:', updates);
      return ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_UPDATE, updates);
    },

    setAutoStart: (enabled: boolean): Promise<void> => {
      console.log('[Preload] settings.setAutoStart called:', enabled);
      return ipcRenderer.invoke(IPC_CHANNELS.AUTOSTART_SET, enabled);
    },

    getAutoStart: (): Promise<boolean> => {
      console.log('[Preload] settings.getAutoStart called');
      return ipcRenderer.invoke(IPC_CHANNELS.AUTOSTART_GET);
    },
  },

  window: {
    close: (): void => {
      console.log('[Preload] window.close called');
      ipcRenderer.send(IPC_CHANNELS.WINDOW_CLOSE);
    },
  },

  controlPanel: {
    show: (): Promise<void> => {
      console.log('[Preload] controlPanel.show called');
      return ipcRenderer.invoke(IPC_CHANNELS.SHOW_CONTROL_PANEL);
    },
  },

  on: {
    noteUpdated: (callback: (noteId: string) => void) => {
      console.log('[Preload] Registering noteUpdated listener');
      ipcRenderer.on(IPC_CHANNELS.NOTE_UPDATED, (_, noteId) => {
        console.log('[Preload] noteUpdated event received:', noteId);
        callback(noteId);
      });
    },
    notesChanged: (callback: () => void) => {
      console.log('[Preload] Registering notesChanged listener');
      ipcRenderer.on(IPC_CHANNELS.NOTES_CHANGED, () => {
        console.log('[Preload] notesChanged event received');
        callback();
      });
    },
  },

  removeAllListeners: (channel: string) => {
    console.log('[Preload] removeAllListeners called:', channel);
    ipcRenderer.removeAllListeners(channel);
  },
});

console.log('[Preload] electronAPI exposed to window');
