import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@mehtama1234/signal-desk-ui/fonts.css';
import '@mehtama1234/signal-desk-ui/style.css';
import './styles.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
