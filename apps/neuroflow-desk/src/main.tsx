import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@mehtama1234/signal-desk-ui/fonts.css';
import '@mehtama1234/signal-desk-ui/style.css';
import '@fontsource/inter-tight/400.css';
import '@fontsource/inter-tight/500.css';
import '@fontsource/inter-tight/600.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import './styles.css';
import './guide/guide.css';
import './guide/shell.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
