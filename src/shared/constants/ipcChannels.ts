export const IPC_CHANNELS = {
  // Notes CRUD
  NOTE_CREATE: 'note:create',
  NOTE_UPDATE: 'note:update',
  NOTE_DELETE: 'note:delete',
  NOTE_GET: 'note:get',
  NOTE_GET_ALL: 'note:get-all',

  // Note window operations
  NOTE_SHOW: 'note:show',
  NOTE_HIDE: 'note:hide',
  NOTE_TOGGLE_PIN: 'note:toggle-pin',

  // Settings
  SETTINGS_GET: 'settings:get',
  SETTINGS_UPDATE: 'settings:update',
  AUTOSTART_SET: 'autostart:set',
  AUTOSTART_GET: 'autostart:get',

  // Window operations
  WINDOW_CLOSE: 'window:close',
  WINDOW_MINIMIZE: 'window:minimize',

  // Control panel
  SHOW_CONTROL_PANEL: 'control-panel:show',

  // Events from main to renderer
  NOTE_UPDATED: 'note:updated',
  NOTES_CHANGED: 'notes:changed',
} as const;
