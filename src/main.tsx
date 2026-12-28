import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/fraunces/wght-italic.css';
import '@fontsource-variable/jost';
import '@fontsource-variable/manrope';
import './styles/tailwind.css';
import './styles/globals.scss';
import App from './App';
import { LangProvider } from './lib/i18n';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <LangProvider>
      <App />
    </LangProvider>
  </React.StrictMode>,
);
