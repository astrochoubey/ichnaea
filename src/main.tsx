import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/app.css';
import { IchnaeaProvider } from './state/IchnaeaContext';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <IchnaeaProvider>
      <App />
    </IchnaeaProvider>
  </StrictMode>
);
