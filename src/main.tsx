import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { redirectIfLoopbackIp } from './firebase';
import './index.css';

if (!redirectIfLoopbackIp()) {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
