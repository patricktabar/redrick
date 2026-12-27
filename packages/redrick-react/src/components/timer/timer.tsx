import { forwardRef, useCallback, useEffect, useRef, useState } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { Button } from '../button/button.tsx';
import './timer.css';

export type TimerStatus = 'idle' | 'running' | 'paused' | 'done';

export interface UseCountdownOptions {
  /** Seconds. Fractions are allowed; the display rounds up. */
  duration: number;
  onComplete?: () => void;
  autoStart?: boolean;
}

export interface Countdown {
  remaining: number;
  status: TimerStatus;
  start: () => void;
  pause: () => void;
  reset: () => void;
}

/**
 * Counts against the clock, not the tick count: a background tab throttles `setInterval`, and a timer that
 * slows down when you look away is the one thing a timer cannot do.
 */
export function useCountdown({ duration, onComplete, autoStart = false }: UseCountdownOptions): Countdown {
  const [remaining, setRemaining] = useState(duration);
  const [status, setStatus] = useState<TimerStatus>(autoStart ? 'running' : 'idle');
  const endAt = useRef<number>(0);
  const complete = useRef(onComplete);
  // Assigned in an effect, not during render: a ref written while rendering is invisible to React.
  useEffect(() => {
    complete.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (status !== 'running') return;
    endAt.current = Date.now() + remaining * 1000;
    const tick = () => {
      const left = Math.max((endAt.current - Date.now()) / 1000, 0);
      setRemaining(left);
      if (left <= 0) {
        setStatus('done');
        complete.current?.();
      }
    };
    const id = window.setInterval(tick, 200);
    return () => window.clearInterval(id);
    // `remaining` is a seed, not a dependency: re-reading it every tick would restart the interval.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const start = useCallback(() => setStatus((current) => (current === 'running' ? current : 'running')), []);
  const pause = useCallback(() => setStatus((current) => (current === 'running' ? 'paused' : current)), []);
  const reset = useCallback(() => {
    setStatus('idle');
    setRemaining(duration);
  }, [duration]);

  return { remaining, status, start, pause, reset };
}

export function formatClock(seconds: number): string {
  const total = Math.ceil(Math.max(seconds, 0));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
}

export interface TimerLabels {
  start?: string;
  pause?: string;
  resume?: string;
  reset?: string;
  /** The announcement when the countdown ends. */
  finished?: string;
  /** The timer's own name when `label` is absent. */
  name?: string;
}

export interface TimerProps {
  /** Seconds to count down from. */
  duration: number;
  onComplete?: () => void;
  autoStart?: boolean;
  /** Start, pause and reset buttons. On by default. */
  controls?: boolean;
  /** Show a thin progress line under the digits. */
  progress?: boolean;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
  /** The words the controls and the announcement use. English by default. */
  labels?: TimerLabels;
}

/**
 * A countdown you can watch. The digits are `role="timer"` and are *not* a live region: a screen reader
 * announcing every second is a screen reader nobody works with. The end is announced, once.
 */
const Timer = forwardRef<HTMLDivElement, TimerProps>(function Timer(
  { duration, onComplete, autoStart = false, controls = true, progress = true, size = 'md', label, labels, className },
  ref,
) {
  const [announcement, setAnnouncement] = useState('');
  const countdown = useCountdown({
    duration,
    autoStart,
    onComplete: () => {
      setAnnouncement(labels?.finished ?? 'Timer finished.');
      onComplete?.();
    },
  });

  const ratio = duration > 0 ? Math.min(Math.max(countdown.remaining / duration, 0), 1) : 0;
  const running = countdown.status === 'running';

  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-timer')}
      className={cx('rdk-timer', className)}
      data-size={size}
      data-status={countdown.status}
    >
      {label ? <span {...part('rdk-timer__label', 'rdk-label--md')}>{label}</span> : null}
      <span
        {...part('rdk-timer__digits')}
        role='timer'
        aria-label={label ? `${label} timer` : (labels?.name ?? 'Timer')}
      >
        {formatClock(countdown.remaining)}
      </span>
      {progress ? (
        <span
          {...part('rdk-timer__track')}
          aria-hidden='true'
        >
          <span
            {...part('rdk-timer__bar')}
            style={{ inlineSize: `${ratio * 100}%` }}
          />
        </span>
      ) : null}
      {controls ? (
        <div {...part('rdk-timer__controls')}>
          {running ? (
            <Button
              emphasis='outline'
              size='sm'
              onPress={countdown.pause}
            >
              {labels?.pause ?? 'Pause'}
            </Button>
          ) : (
            <Button
              emphasis='solid'
              size='sm'
              onPress={countdown.start}
              isDisabled={countdown.status === 'done'}
            >
              {countdown.status === 'paused' ? (labels?.resume ?? 'Resume') : (labels?.start ?? 'Start')}
            </Button>
          )}
          <Button
            emphasis='ghost'
            size='sm'
            onPress={countdown.reset}
            isDisabled={countdown.status === 'idle'}
          >
            {labels?.reset ?? 'Reset'}
          </Button>
        </div>
      ) : null}
      <span
        {...part('rdk-timer__sr')}
        aria-live='polite'
      >
        {announcement}
      </span>
    </div>
  );
});

export { Timer };
