import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { IconMic } from '../../lib/icons.tsx';
import { markedName, part } from '../../lib/part.ts';
import './speech-input.css';

export interface SpeechInputProps extends HTMLAttributes<HTMLDivElement> {
  /** True while the microphone is open. The component draws it; the app owns the recorder. */
  isRecording?: boolean;
  /** Starts recording. The app asks for permission and opens the stream. */
  onStart?: () => void;
  /** Stops and hands back what was captured. */
  onStop?: () => void;
  /** Input level, 0–1, from the analyser node. Without it the meter shows an idle floor. */
  level?: number;
  /** What the button does, for a screen reader: `Dictate`, `Record a voice note`. */
  label?: string;
  /** A line beside the button while idle: the model, a shortcut, a hint. */
  hint?: ReactNode;
  /** A line beside the button while recording: `Recording 0:04`. The app writes the words. */
  status?: ReactNode;
  size?: 'sm' | 'md';
}

const BARS = 5;

/**
 * A microphone button: press to start, press to stop, with a level meter that is decoration and a status
 * line that is not.
 *
 * `isRecording` is a prop rather than internal state on purpose: an agent that speaks into a thread has to
 * know when the microphone is open, and a component that keeps that to itself hides the most important fact
 * on the screen from the code that needs it.
 */
export const SpeechInput = forwardRef<HTMLDivElement, SpeechInputProps>(function SpeechInput(
  {
    isRecording = false,
    onStart,
    onStop,
    level = 0,
    label = 'Dictate',
    hint,
    status,
    size = 'md',
    className,
    ...props
  },
  ref,
) {
  const clamped = Math.max(0, Math.min(1, level));
  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-speech')}
      className={cx('rdk-speech', className)}
      data-recording={isRecording ? '' : undefined}
      data-size={size}
      {...props}
    >
      <button
        type='button'
        {...part('rdk-speech__button')}
        data-rdk-focus='control'
        aria-pressed={isRecording}
        aria-label={isRecording ? 'Stop recording' : label}
        onClick={isRecording ? onStop : onStart}
      >
        <span
          {...part('rdk-speech__mic')}
          aria-hidden='true'
        >
          <IconMic size={size === 'sm' ? 'sm' : 'md'} />
        </span>
      </button>
      <div {...part('rdk-speech__body')}>
        {isRecording ? (
          <span
            {...part('rdk-speech__meter')}
            aria-hidden='true'
          >
            {Array.from({ length: BARS }, (_, index) => {
              const threshold = (index + 1) / (BARS + 1);
              return (
                <span
                  key={index}
                  {...part('rdk-speech__bar')}
                  data-on={clamped >= threshold ? '' : undefined}
                  style={{ ['--rdk-speech-bar' as string]: `${0.35 + threshold * 0.65}` }}
                />
              );
            })}
          </span>
        ) : null}
        <span {...part('rdk-speech__text')}>{isRecording ? (status ?? 'Recording…') : hint}</span>
      </div>
    </div>
  );
});
