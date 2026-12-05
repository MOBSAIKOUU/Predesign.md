/** Mounts the design workspace and loads the shared interface styles and locally bundled preview fonts. */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App';
import './styles/base.css';
import './styles/previewFonts.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
