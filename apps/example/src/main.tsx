import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@patricktabar/redrick-fonts/inter.css';
import '@patricktabar/redrick-fonts/serif.css';
import '@patricktabar/redrick-fonts/mono.css';
import '@patricktabar/redrick-fonts/newsreader.css';
import '@patricktabar/redrick-fonts/spectral.css';
import '@patricktabar/redrick-fonts/literata.css';
import '@patricktabar/redrick-fonts/crimson-pro.css';
import '@patricktabar/redrick-fonts/geist.css';
import '@patricktabar/redrick-fonts/instrument-sans.css';
import '@patricktabar/redrick-fonts/figtree.css';
import '@patricktabar/redrick-fonts/geist-mono.css';
import '@patricktabar/redrick-fonts/ibm-plex-mono.css';
import '@patricktabar/redrick-tokens/tokens.css';
import '@patricktabar/redrick-tokens/density.css';
import '@patricktabar/redrick-tokens/themes/index.css';
import '@patricktabar/redrick-react/styles.css';
import '@patricktabar/redrick-react-charts/styles.css';
import { printBanner } from '@patricktabar/redrick-react/devtools';

/* Our own app asked: the watermark prints once, with the version baked into the package. */
printBanner();
import './app.css';
import { App } from './App.tsx';

const container = document.getElementById('root');
if (!container) throw new Error('#root missing');

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
