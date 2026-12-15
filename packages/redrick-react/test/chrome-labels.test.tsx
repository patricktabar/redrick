import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AudioPlayer } from '../src/components/audio-player/index.ts';
import { Banner } from '../src/components/banner/index.ts';
import { Carousel } from '../src/components/carousel/index.ts';
import { FloatingPanel } from '../src/components/floating-panel/index.ts';
import { PromptInput } from '../src/components/prompt-input/index.ts';
import { SearchField } from '../src/components/search-field/index.ts';

/**
 * The chrome a screen reader announces now comes from the product. Each of these used to be a literal, which is
 * an English string on an Italian page — the same defect the sidebar and the tag had.
 */
describe('every chrome string is the product\'s', () => {
  it('carousel arrows', () => {
    const { container } = render(
      <Carousel label='Gallery' labels={{ previous: 'Diapositiva precedente', next: 'Diapositiva successiva' }}>
        <div>one</div>
        <div>two</div>
      </Carousel>,
    );
    const names = [...container.querySelectorAll('[aria-label]')].map((element) => element.getAttribute('aria-label'));
    expect(names).toContain('Diapositiva precedente');
    expect(names).toContain('Diapositiva successiva');
  });

  it('prompt input buttons', () => {
    const { container } = render(
      <PromptInput label='Messaggio' labels={{ send: 'Invia messaggio', stop: 'Interrompi' }} onSubmit={() => {}} />,
    );
    const names = [...container.querySelectorAll('[aria-label]')].map((element) => element.getAttribute('aria-label'));
    expect(names).toContain('Invia messaggio');
  });

  it('audio player scrubber', () => {
    const { container } = render(<AudioPlayer src='a.mp3' title='Clip' labels={{ seek: 'Scorri' }} />);
    const names = [...container.querySelectorAll('[aria-label]')].map((element) => element.getAttribute('aria-label'));
    expect(names).toContain('Scorri');
  });

  it('banner dismiss', () => {
    const { container } = render(
      <Banner dismissible labels={{ dismiss: 'Chiudi avviso' }}>
        Payload
      </Banner>,
    );
    const names = [...container.querySelectorAll('[aria-label]')].map((element) => element.getAttribute('aria-label'));
    expect(names).toContain('Chiudi avviso');
  });

  it('floating panel handle and close', () => {
    const { container } = render(
      <FloatingPanel title='Note' labels={{ move: 'Sposta pannello', close: 'Chiudi' }}>
        body
      </FloatingPanel>,
    );
    const names = [...container.querySelectorAll('[aria-label]')].map((element) => element.getAttribute('aria-label'));
    expect(names).toContain('Sposta pannello');
    expect(names).toContain('Chiudi');
  });

  it('search field clear', () => {
    const { container } = render(
      <SearchField label='Cerca' defaultValue='x' labels={{ clear: 'Cancella ricerca' }} />,
    );
    const names = [...container.querySelectorAll('[aria-label]')].map((element) => element.getAttribute('aria-label'));
    expect(names).toContain('Cancella ricerca');
  });
});
