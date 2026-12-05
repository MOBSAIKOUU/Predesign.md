/** Mounts the design workspace and loads the shared interface styles and locally bundled preview fonts. */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App';
import { applyInterfaceTheme, readInterfaceTheme } from './app/interfaceTheme';
import './styles/base.css';
import './styles/previewFonts.css';

// Restore the interface preference before React paints the workspace.
applyInterfaceTheme(readInterfaceTheme());

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
