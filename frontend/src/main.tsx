import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/main.css';
import './styles/intro.css';
import './styles/responsive.css';
import './styles/smooth.css';
import './styles/3d.css';
import './styles/story-hero.css';
import './styles/tawa-book.css';
import './styles/dosa-world.css';
import './styles/wallet.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
