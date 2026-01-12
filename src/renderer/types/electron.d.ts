import { Note, CreateNoteDTO, AppSettings } from '../../shared/types/Note';

declare global {
  interface Window {
    electronAPI: {
      notes: {
        create: (data: CreateNoteDTO) => Promise<Note>;
        update: (noteId: string, updates: Partial<Note>) => Promise<Note>;
        delete: (noteId: string) => Promise<void>;
        get: (noteId: string) => Promise<Note | null>;
        getAll: () => Promise<Note[]>;
        show: (noteId: string) => Promise<void>;
        hide: (noteId: string) => Promise<void>;
        togglePin: (noteId: string) => Promise<boolean>;
      };
      settings: {
        get: () => Promise<AppSettings>;
        update: (updates: Partial<AppSettings>) => Promise<AppSettings>;
        setAutoStart: (enabled: boolean) => Promise<void>;
        getAutoStart: () => Promise<boolean>;
      };
      window: {
        close: () => void;
      };
      controlPanel: {
        show: () => Promise<void>;
      };
      on: {
        noteUpdated: (callback: (noteId: string) => void) => void;
        notesChanged: (callback: () => void) => void;
      };
      removeAllListeners: (channel: string) => void;
    };
  }
}

export {};
