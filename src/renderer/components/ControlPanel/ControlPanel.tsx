import React, { useState, useEffect } from 'react';
import { Note } from '../../../shared/types/Note';
import { THEME_COLORS } from '../../../shared/constants/colors';
import './ControlPanel.css';
// @ts-expect-error - webpack asset import
import logoImage from '../../../../logos/Notechenko.png';

type Tab = 'notes' | 'settings';

export const ControlPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('notes');
  const [notes, setNotes] = useState<Note[]>([]);
  const [autoStart, setAutoStart] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  console.log('[ControlPanel] Component rendering, activeTab:', activeTab, 'notes:', notes.length, 'loading:', loading);

  const loadNotes = async () => {
    console.log('[ControlPanel] loadNotes called');
    try {
      console.log('[ControlPanel] electronAPI:', window.electronAPI);
      console.log('[ControlPanel] electronAPI.notes:', window.electronAPI?.notes);
      const allNotes = await window.electronAPI.notes.getAll();
      console.log('[ControlPanel] Loaded notes:', allNotes);
      setNotes(allNotes);
    } catch (err) {
      console.error('[ControlPanel] Error loading notes:', err);
      setError(String(err));
    }
  };

  const loadSettings = async () => {
    console.log('[ControlPanel] loadSettings called');
    try {
      const autoStartEnabled = await window.electronAPI.settings.getAutoStart();
      console.log('[ControlPanel] AutoStart:', autoStartEnabled);
      setAutoStart(autoStartEnabled);
      setLoading(false);
    } catch (err) {
      console.error('[ControlPanel] Error loading settings:', err);
      setError(String(err));
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log('[ControlPanel] useEffect running');
    loadNotes();
    loadSettings();

    // Subscribe to notes changes from main process
    window.electronAPI.on.notesChanged(() => {
      console.log('[ControlPanel] Notes changed event received, reloading...');
      loadNotes();
    });

    return () => {
      window.electronAPI.removeAllListeners('notes:changed');
    };
  }, []);

  const handleCreateNote = async () => {
    await window.electronAPI.notes.create({});
    loadNotes();
  };

  const handleShowNote = async (noteId: string) => {
    await window.electronAPI.notes.show(noteId);
    loadNotes();
  };

  const handleHideNote = async (noteId: string) => {
    await window.electronAPI.notes.hide(noteId);
    loadNotes();
  };

  const handleDeleteNote = async (noteId: string) => {
    await window.electronAPI.notes.delete(noteId);
    loadNotes();
  };

  const handleAutoStartChange = async (enabled: boolean) => {
    setAutoStart(enabled);
    await window.electronAPI.settings.setAutoStart(enabled);
  };

  const handleClose = () => {
    window.electronAPI.window.close();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getPreview = (content: string, maxLength = 50) => {
    if (!content) return 'Пустая заметка';
    const plain = content.replace(/[#*_`\[\]]/g, '').trim();
    return plain.length > maxLength ? plain.substring(0, maxLength) + '...' : plain;
  };

  if (error) {
    return (
      <div className="control-panel">
        <div style={{ padding: 20, color: 'red' }}>
          <h2>Error</h2>
          <pre>{error}</pre>
        </div>
      </div>
    );
  }

  return (
    <div className="control-panel">
      {/* Custom Title Bar */}
      <div className="title-bar">
        <div className="title-bar-drag">
          <div className="app-icon">
            <img src={logoImage} alt="Notechenko" width="20" height="20" />
          </div>
          <span className="app-title">Notechenko</span>
        </div>
        <div className="window-controls">
          <button className="window-btn minimize" onClick={handleClose}>
            <svg viewBox="0 0 10 10" width="10" height="10">
              <rect y="4" width="10" height="1" fill="currentColor"/>
            </svg>
          </button>
          <button className="window-btn close" onClick={handleClose}>
            <svg viewBox="0 0 10 10" width="10" height="10">
              <path d="M1 1l8 8M9 1l-8 8" stroke="currentColor" strokeWidth="1.2"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <nav className="nav-tabs">
        <button
          className={`nav-tab ${activeTab === 'notes' ? 'active' : ''}`}
          onClick={() => setActiveTab('notes')}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14z"/>
            <path d="M7 7h10v2H7zM7 11h10v2H7zM7 15h7v2H7z"/>
          </svg>
          Заметки
        </button>
        <button
          className={`nav-tab ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <path d="M19.14 12.94c.04-.31.06-.63.06-.94 0-.31-.02-.63-.06-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/>
          </svg>
          Настройки
        </button>
      </nav>

      {/* Main Content */}
      <main className="main-content">
        {activeTab === 'notes' ? (
          <div className="notes-tab">
            <button className="create-btn" onClick={handleCreateNote}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
              </svg>
              Новая заметка
            </button>

            <div className="notes-grid">
              {notes.map((note) => (
                <div
                  key={note.id}
                  className="note-card"
                  style={{
                    '--card-color': THEME_COLORS[note.theme].header,
                  } as React.CSSProperties}
                >
                  <div className="note-card-header">
                    <span className="note-color-dot" style={{ background: THEME_COLORS[note.theme].header }} />
                    <span className={`note-badge ${note.isVisible ? 'visible' : 'hidden'}`}>
                      {note.isVisible ? 'Видима' : 'Скрыта'}
                    </span>
                  </div>

                  <div className="note-card-content">
                    {getPreview(note.content)}
                  </div>

                  <div className="note-card-footer">
                    <span className="note-date">{formatDate(note.updatedAt)}</span>
                    <div className="note-actions">
                      {note.isVisible ? (
                        <button className="icon-btn" onClick={() => handleHideNote(note.id)} title="Скрыть">
                          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                            <path d="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46C3.08 8.3 1.78 10.02 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78l3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z"/>
                          </svg>
                        </button>
                      ) : (
                        <button className="icon-btn show" onClick={() => handleShowNote(note.id)} title="Показать">
                          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                            <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
                          </svg>
                        </button>
                      )}
                      <button className="icon-btn delete" onClick={() => handleDeleteNote(note.id)} title="Удалить">
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                          <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {notes.length === 0 && (
              <div className="empty-state">
                <svg viewBox="0 0 24 24" width="64" height="64" fill="currentColor" opacity="0.3">
                  <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14z"/>
                  <path d="M7 7h10v2H7zM7 11h10v2H7zM7 15h7v2H7z"/>
                </svg>
                <p>Пока нет заметок</p>
                <span>Нажмите "Новая заметка" чтобы создать первую</span>
              </div>
            )}
          </div>
        ) : (
          <div className="settings-tab">
            {loading ? (
              <div className="loading">Загрузка...</div>
            ) : (
              <>
                <section className="settings-section">
                  <h3>Запуск</h3>
                  <label className="toggle-setting">
                    <div className="toggle-info">
                      <span className="toggle-title">Автозапуск</span>
                      <span className="toggle-desc">Запускать Notechenko при старте Windows</span>
                    </div>
                    <div className={`toggle-switch ${autoStart ? 'active' : ''}`} onClick={() => handleAutoStartChange(!autoStart)}>
                      <div className="toggle-handle" />
                    </div>
                  </label>
                </section>

                <section className="settings-section">
                  <h3>О программе</h3>
                  <div className="about-info">
                    <div className="about-logo">
                      <img src={logoImage} alt="Notechenko" width="48" height="48" />
                    </div>
                    <div className="about-text">
                      <h4>Notechenko</h4>
                      <p>Версия 1.0.0</p>
                      <p className="about-desc">Стикеры для рабочего стола с поддержкой Markdown</p>
                    </div>
                  </div>
                </section>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
};