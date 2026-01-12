import React, { useState, useEffect, useCallback, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { Note, NoteTheme } from '../../../shared/types/Note';
import { THEME_COLORS, THEME_LIST } from '../../../shared/constants/colors';
import './StickyNote.css';

interface StickyNoteProps {
  noteId: string;
}

export const StickyNote: React.FC<StickyNoteProps> = ({ noteId }) => {
  const [note, setNote] = useState<Note | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState('');
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  console.log('[StickyNote] Rendering, noteId:', noteId, 'note:', note, 'isEditing:', isEditing);

  const loadNote = useCallback(async () => {
    console.log('[StickyNote] loadNote called for noteId:', noteId);
    try {
      console.log('[StickyNote] electronAPI:', window.electronAPI);
      const loadedNote = await window.electronAPI.notes.get(noteId);
      console.log('[StickyNote] Loaded note:', loadedNote);
      if (loadedNote) {
        setNote(loadedNote);
        setContent(loadedNote.content);
      } else {
        setError('Note not found: ' + noteId);
      }
    } catch (err) {
      console.error('[StickyNote] Error loading note:', err);
      setError(String(err));
    }
  }, [noteId]);

  useEffect(() => {
    console.log('[StickyNote] useEffect running');
    loadNote();

    window.electronAPI.on.noteUpdated((updatedNoteId) => {
      console.log('[StickyNote] Note updated event:', updatedNoteId);
      if (updatedNoteId === noteId) {
        loadNote();
      }
    });

    return () => {
      window.electronAPI.removeAllListeners('note:updated');
    };
  }, [noteId, loadNote]);

  const saveContent = useCallback(
    async (newContent: string) => {
      if (note) {
        await window.electronAPI.notes.update(noteId, { content: newContent });
      }
    },
    [noteId, note]
  );

  const adjustTextareaHeight = useCallback((textarea: HTMLTextAreaElement | null) => {
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  }, []);

  // Adjust height when entering edit mode
  useEffect(() => {
    if (isEditing && textareaRef.current) {
      adjustTextareaHeight(textareaRef.current);
    }
  }, [isEditing, adjustTextareaHeight]);

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    setContent(newContent);
    adjustTextareaHeight(e.target);

    // Debounced save
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    saveTimeoutRef.current = setTimeout(() => saveContent(newContent), 500);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter without Shift = exit editing (render markdown)
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      // Save content immediately before exiting
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      saveContent(content);
      setIsEditing(false);
    }
    // Shift+Enter = new line (default textarea behavior, no need to handle)
    // Escape = exit editing
    if (e.key === 'Escape') {
      setIsEditing(false);
    }
  };

  const handleThemeChange = async (theme: NoteTheme) => {
    if (note) {
      const updated = await window.electronAPI.notes.update(noteId, { theme });
      setNote(updated);
      setShowColorPicker(false);
    }
  };

  const handleClose = () => {
    window.electronAPI.notes.hide(noteId);
  };

  const handleTogglePin = async () => {
    const newPinState = await window.electronAPI.notes.togglePin(noteId);
    if (note) {
      setNote({ ...note, alwaysOnTop: newPinState });
    }
  };

  const handleDelete = async () => {
    await window.electronAPI.notes.delete(noteId);
  };

  if (error) {
    return (
      <div className="sticky-note-loading" style={{ color: 'red' }}>
        Error: {error}
      </div>
    );
  }

  if (!note) {
    return <div className="sticky-note-loading">Loading...</div>;
  }

  const themeColors = THEME_COLORS[note.theme];

  return (
    <div
      className="sticky-note"
      style={{
        '--note-bg': themeColors.background,
        '--note-header': themeColors.header,
        '--note-text': themeColors.text,
      } as React.CSSProperties}
    >
      <div className="sticky-note-header">
        <div className="header-buttons">
          <button
            className="header-btn color-btn"
            onClick={() => setShowColorPicker(!showColorPicker)}
            title="Change color"
          >
            <span className="color-dot" />
          </button>
          <button
            className={`header-btn pin-btn ${note.alwaysOnTop ? 'active' : ''}`}
            onClick={handleTogglePin}
            title={note.alwaysOnTop ? 'Unpin' : 'Pin on top'}
          >
            <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
              <path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5v6l1 1 1-1v-6h5v-2l-2-2z" />
            </svg>
          </button>
          <button
            className="header-btn delete-btn"
            onClick={handleDelete}
            title="Delete note"
          >
            <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
              <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
            </svg>
          </button>
          <button
            className="header-btn close-btn"
            onClick={handleClose}
            title="Hide note"
          >
            <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
            </svg>
          </button>
        </div>
      </div>

      {showColorPicker && (
        <div className="color-picker">
          {THEME_LIST.map((theme) => (
            <button
              key={theme}
              className={`color-option ${note.theme === theme ? 'active' : ''}`}
              style={{ backgroundColor: THEME_COLORS[theme].header }}
              onClick={() => handleThemeChange(theme)}
              title={theme}
            />
          ))}
        </div>
      )}

      <div className="sticky-note-content" onClick={() => setIsEditing(true)}>
        {isEditing ? (
          <textarea
            ref={textareaRef}
            className="sticky-note-editor"
            value={content}
            onChange={handleContentChange}
            onKeyDown={handleKeyDown}
            autoFocus
            placeholder="Write your note... (Shift+Enter = new line, Enter = done)"
            style={{ fontSize: `${note.fontSize}px` }}
          />
        ) : (
          <div className="sticky-note-preview" style={{ fontSize: `${note.fontSize}px` }}>
            {content ? (
              <ReactMarkdown>{content}</ReactMarkdown>
            ) : (
              <span className="placeholder">Click to add a note...</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
