import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@patricktabar/redrick-fonts/inter.css';
import '@patricktabar/redrick-fonts/serif.css';
import '@patricktabar/redrick-fonts/mono.css';
import '@patricktabar/redrick-tokens/tokens.css';
import '@patricktabar/redrick-tokens/density.css';
import '@patricktabar/redrick-tokens/themes/index.css';
import '@patricktabar/redrick-react/styles.css';
import '@patricktabar/redrick-react-charts/styles.css';
import './app.css';
import { App } from './App.tsx';

const container = document.getElementById('root');
if (!container) throw new Error('#root missing');

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
