import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {Theme} from '@astryxdesign/core/theme';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import './theme/eventivore.css';
import './styles/global.css';
import {eventivoreTheme} from './theme/eventivore';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Theme theme={eventivoreTheme} mode="dark">
      <App />
    </Theme>
  </StrictMode>,
);
