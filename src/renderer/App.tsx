import React from 'react';
import { StickyNote } from './components/StickyNote/StickyNote';
import { ControlPanel } from './components/ControlPanel/ControlPanel';

// Parse hash parameters (e.g., #view=sticky-note&noteId=123)
function getHashParams(): Record<string, string> {
  const hash = window.location.hash.substring(1); // Remove #
  const params: Record<string, string> = {};

  if (hash) {
    hash.split('&').forEach(part => {
      const [key, value] = part.split('=');
      if (key && value) {
        params[key] = decodeURIComponent(value);
      }
    });
  }

  return params;
}

export const App: React.FC = () => {
  const params = getHashParams();
  const view = params.view;
  const noteId = params.noteId;

  console.log('[App] Rendering with params:', params);
  console.log('[App] window.location:', window.location.href);
  console.log('[App] window.location.hash:', window.location.hash);
  console.log('[App] view:', view, 'noteId:', noteId);
  console.log('[App] electronAPI available:', typeof window.electronAPI);

  if (view === 'sticky-note' && noteId) {
    console.log('[App] Rendering StickyNote for noteId:', noteId);
    return <StickyNote noteId={noteId} />;
  }

  console.log('[App] Rendering ControlPanel');
  // Default to control panel
  return <ControlPanel />;
};
