import Store from 'electron-store';
import { v4 as uuidv4 } from 'uuid';
import { Note, CreateNoteDTO, AppSettings, StoreSchema } from '../../shared/types/Note';
import { screen } from 'electron';

const DEFAULT_SETTINGS: AppSettings = {
  autoStart: false,
  defaultTheme: 'yellow',
  defaultFontSize: 14,
};

const DEFAULT_NOTE_WIDTH = 250;
const DEFAULT_NOTE_HEIGHT = 300;

export class StoreManager {
  private store: Store<StoreSchema>;

  constructor() {
    this.store = new Store<StoreSchema>({
      name: 'notechenko-data',
      defaults: {
        notes: [],
        settings: DEFAULT_SETTINGS,
      },
    });
  }

  // === Notes CRUD ===

  createNote(data: CreateNoteDTO): Note {
    const settings = this.getSettings();
    const { x, y } = this.calculateNewNotePosition();

    const note: Note = {
      id: uuidv4(),
      content: data.content || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      theme: data.theme || settings.defaultTheme,
      fontSize: settings.defaultFontSize,
      x: data.x ?? x,
      y: data.y ?? y,
      width: DEFAULT_NOTE_WIDTH,
      height: DEFAULT_NOTE_HEIGHT,
      isVisible: true,
      alwaysOnTop: true,
    };

    const notes = (this.store as any).get('notes') as Note[];
    notes.push(note);
    (this.store as any).set('notes', notes);

    return note;
  }

  getNote(id: string): Note | null {
    const notes = (this.store as any).get('notes') as Note[];
    return notes.find((n: Note) => n.id === id) || null;
  }

  getAllNotes(): Note[] {
    return (this.store as any).get('notes') as Note[];
  }

  updateNote(id: string, updates: Partial<Note>): Note {
    const notes = (this.store as any).get('notes') as Note[];
    const index = notes.findIndex((n: Note) => n.id === id);

    if (index === -1) {
      throw new Error(`Note with id ${id} not found`);
    }

    const updatedNote: Note = {
      ...notes[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    notes[index] = updatedNote;
    (this.store as any).set('notes', notes);

    return updatedNote;
  }

  deleteNote(id: string): void {
    const notes = (this.store as any).get('notes') as Note[];
    const filteredNotes = notes.filter((n: Note) => n.id !== id);
    (this.store as any).set('notes', filteredNotes);
  }

  // === Position helpers ===

  updateNotePosition(id: string, bounds: { x: number; y: number }): void {
    this.updateNote(id, {
      x: bounds.x,
      y: bounds.y,
    });
  }

  updateNoteSize(id: string, bounds: { width: number; height: number }): void {
    this.updateNote(id, {
      width: bounds.width,
      height: bounds.height,
    });
  }

  private calculateNewNotePosition(): { x: number; y: number } {
    const primaryDisplay = screen.getPrimaryDisplay();
    const { width, height } = primaryDisplay.workAreaSize;

    const notes = (this.store as any).get('notes') as Note[];
    const offset = (notes.length % 10) * 30;

    return {
      x: Math.min(width - DEFAULT_NOTE_WIDTH - 50, 100 + offset),
      y: Math.min(height - DEFAULT_NOTE_HEIGHT - 50, 100 + offset),
    };
  }

  // === Settings ===

  getSettings(): AppSettings {
    return (this.store as any).get('settings') as AppSettings;
  }

  updateSettings(updates: Partial<AppSettings>): AppSettings {
    const settings = (this.store as any).get('settings') as AppSettings;
    const updatedSettings = { ...settings, ...updates };
    (this.store as any).set('settings', updatedSettings);
    return updatedSettings;
  }
}