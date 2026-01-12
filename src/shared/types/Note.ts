export type NoteTheme =
  | 'yellow'
  | 'green'
  | 'blue'
  | 'pink'
  | 'purple'
  | 'orange'
  | 'gray';

export interface Note {
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  theme: NoteTheme;
  fontSize: number;
  x: number;
  y: number;
  width: number;
  height: number;
  isVisible: boolean;
  alwaysOnTop: boolean;
}

export interface CreateNoteDTO {
  content?: string;
  theme?: NoteTheme;
  x?: number;
  y?: number;
}

export interface AppSettings {
  autoStart: boolean;
  defaultTheme: NoteTheme;
  defaultFontSize: number;
}

export interface StoreSchema {
  notes: Note[];
  settings: AppSettings;
}
