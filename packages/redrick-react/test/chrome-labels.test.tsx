import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AudioPlayer } from '../src/components/audio-player/index.ts';
import { Banner } from '../src/components/banner/index.ts';
import { Carousel } from '../src/components/carousel/index.ts';
import { FloatingPanel } from '../src/components/floating-panel/index.ts';
import { PromptInput } from '../src/components/prompt-input/index.ts';
import { SearchField } from '../src/components/search-field/index.ts';
import { Agent } from '../src/components/agent/index.ts';
import { Comment } from '../src/components/comment/index.ts';
import { CreditCard } from '../src/components/credit-card/index.ts';
import { Timer } from '../src/components/timer/index.ts';
import { Pagination } from '../src/components/pagination/index.ts';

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

  it('agent headings', () => {
    render(
      <Agent
        name='Ritocco'
        instructions='Rispondi in italiano.'
        tools={[{ id: 'search', name: 'search', description: 'Cerca' }]}
        labels={{ instructions: 'Istruzioni', tools: 'Strumenti', schema: 'Schema di output' }}
      />,
    );
    expect(screen.getByText('Istruzioni')).toBeInTheDocument();
    expect(screen.getByText('Strumenti')).toBeInTheDocument();
  });

  it('comment tombstone', () => {
    render(
      <Comment author={{ name: 'Ada' }} isDeleted labels={{ deleted: 'Questo commento è stato eliminato.' }}>
        x
      </Comment>,
    );
    expect(screen.getByText('Questo commento è stato eliminato.')).toBeInTheDocument();
    expect(screen.queryByText('This comment was deleted.')).not.toBeInTheDocument();
  });

  it('card field labels', () => {
    render(
      <CreditCard
        number='4242424242424242'
        expiry='12/29'
        holder='A. Lovelace'
        labels={{ holder: 'Intestatario', expires: 'Scadenza', cvc: 'Codice' }}
      />,
    );
    expect(screen.getByText('Intestatario')).toBeInTheDocument();
    expect(screen.getByText('Scadenza')).toBeInTheDocument();
  });

  it('timer controls', () => {
    render(<Timer duration={60} labels={{ start: 'Avvia', pause: 'Pausa', reset: 'Azzera' }} />);
    expect(screen.getByRole('button', { name: 'Avvia' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Azzera' })).toBeInTheDocument();
  });

  it('pagination names its landmark', () => {
    const { container } = render(
      <Pagination.Root page={2} pageCount={5} onPageChange={() => {}} labels={{ navigation: 'Paginazione' }} />,
    );
    expect(container.querySelector('nav')?.getAttribute('aria-label')).toBe('Paginazione');
  });

  it('lets a product replace the keyboard hint, or drop it', () => {
    const { rerender } = render(
      <PromptInput
        label='Messaggio'
        labels={{ hint: <>Invio per inviare · Maiusc + Invio per andare a capo</> }}
        onSubmit={() => {}}
      />,
    );
    expect(screen.getByText(/Invio per inviare/)).toBeTruthy();
    expect(screen.queryByText(/for a new line/)).toBeNull();

    rerender(<PromptInput label='Messaggio' labels={{ hint: false }} onSubmit={() => {}} />);
    expect(screen.queryByText(/Invio per inviare/)).toBeNull();
    expect(screen.queryByText(/for a new line/)).toBeNull();
  });
});
