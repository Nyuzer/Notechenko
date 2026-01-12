import { NoteTheme } from '../types/Note';

export interface ThemeColors {
  background: string;
  header: string;
  text: string;
}

export const THEME_COLORS: Record<NoteTheme, ThemeColors> = {
  yellow: {
    background: '#fff9c4',
    header: '#ffd54f',
    text: '#5d4037',
  },
  green: {
    background: '#c8e6c9',
    header: '#81c784',
    text: '#2e7d32',
  },
  blue: {
    background: '#bbdefb',
    header: '#64b5f6',
    text: '#1565c0',
  },
  pink: {
    background: '#f8bbd0',
    header: '#f48fb1',
    text: '#ad1457',
  },
  purple: {
    background: '#e1bee7',
    header: '#ba68c8',
    text: '#6a1b9a',
  },
  orange: {
    background: '#ffe0b2',
    header: '#ffb74d',
    text: '#e65100',
  },
  gray: {
    background: '#f5f5f5',
    header: '#bdbdbd',
    text: '#424242',
  },
};

export const THEME_LIST: NoteTheme[] = [
  'yellow',
  'green',
  'blue',
  'pink',
  'purple',
  'orange',
  'gray',
];
