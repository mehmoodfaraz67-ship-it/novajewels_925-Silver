import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { StorefrontProvider } from './context/StorefrontContext.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StorefrontProvider>
    <App />
  </StorefrontProvider>
);
