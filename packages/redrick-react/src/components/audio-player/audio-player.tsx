import { forwardRef, useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { IconCheck } from '../../lib/icons.tsx';
import './audio-player.css';

// `title` on a div is a tooltip; here it is the clip's name.
export interface AudioPlayerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The clip. A URL, a blob URL, or a `data:` URI — anything an `<audio>` accepts. */
  src: string;
  /** What is playing: a title, a speaker, a timestamp. */
  title?: ReactNode;
  /** A second line: the file name, the model that spoke. */
  description?: ReactNode;
  /** Voice-message shape: play, seek, remaining time. No volume, no separate duration block. */
  compact?: boolean;
  /** How much of the clip stays visible: the default plays the whole track. */
  showVolume?: boolean;
  /** What the scrubber announces. English by default. */
  labels?: { seek?: string };
}

const clock = (seconds: number) => {
  if (!Number.isFinite(seconds) || seconds < 0) return '--:--';
  const minutes = Math.floor(seconds / 60);
  const rest = Math.floor(seconds % 60);
  return `${minutes}:${rest.toString().padStart(2, '0')}`;
};

/**
 * Play, seek, time and volume around a native `<audio>`.
 *
 * The element does the work — decoding, buffering, the platform's own media session — and this draws the
 * controls. Nothing here re-implements playback, which is why a five-second voice note costs no dependency.
 */
export const AudioPlayer = forwardRef<HTMLDivElement, AudioPlayerProps>(function AudioPlayer(
  { src, title, description, compact = false, showVolume = false, labels, className, ...props },
  ref,
) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(Number.NaN);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => setTime(audio.currentTime);
    const onMeta = () => setDuration(audio.duration);
    const onEnd = () => setPlaying(false);
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('durationchange', onMeta);
    audio.addEventListener('ended', onEnd);
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onMeta);
      audio.removeEventListener('durationchange', onMeta);
      audio.removeEventListener('ended', onEnd);
    };
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      void audio.play();
      setPlaying(true);
    } else {
      audio.pause();
      setPlaying(false);
    }
  };

  const seek = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = seconds;
    setTime(seconds);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio) return;
    const keys: Record<string, () => void> = {
      k: toggle,
      j: () => seek(Math.max(0, audio.currentTime - 10)),
      l: () => seek(Math.min(audio.duration || 0, audio.currentTime + 10)),
      m: () => {
        audio.muted = !audio.muted;
        setMuted(audio.muted);
      },
    };
    const action = keys[event.key.toLowerCase()];
    if (!action) return;
    // A shortcut inside a text field is a typo waiting to happen.
    if ((event.target as HTMLElement).closest('input, textarea')) return;
    event.preventDefault();
    action();
  };

  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-audio')}
      className={cx('rdk-audio', className)}
      data-compact={compact ? '' : undefined}
      onKeyDown={onKeyDown}
      {...props}
    >
      <audio
        ref={audioRef}
        src={src}
        preload='metadata'
      />
      <button
        type='button'
        {...part('rdk-audio__play')}
        data-rdk-focus='control'
        onClick={toggle}
        aria-label={playing ? 'Pause' : 'Play'}
      >
        {playing ? (
          <span
            {...part('rdk-audio__pause-glyph')}
            aria-hidden='true'
          />
        ) : (
          <span
            {...part('rdk-audio__play-glyph')}
            aria-hidden='true'
          />
        )}
      </button>

      <div {...part('rdk-audio__body')}>
        {title ? <p {...part('rdk-audio__title')}>{title}</p> : null}
        {description ? <p {...part('rdk-audio__description')}>{description}</p> : null}
        <input
          {...part('rdk-audio__seek')}
          type='range'
          min={0}
          max={Number.isFinite(duration) ? duration : 0}
          step={0.1}
          value={time}
          aria-label={labels?.seek ?? 'Seek'}
          aria-valuetext={`${clock(time)} of ${clock(duration)}`}
          onChange={(event) => seek(Number(event.target.value))}
        />
        <div {...part('rdk-audio__time')}>
          <span>{clock(time)}</span>
          <span aria-hidden='true'>/</span>
          <span>{compact ? `-${clock(Math.max(0, (duration || 0) - time))}` : clock(duration)}</span>
        </div>
      </div>

      {showVolume ? (
        <button
          type='button'
          {...part('rdk-audio__mute')}
          aria-label={muted ? 'Unmute' : 'Mute'}
          aria-pressed={muted}
          onClick={() => {
            const audio = audioRef.current;
            if (!audio) return;
            audio.muted = !audio.muted;
            setMuted(audio.muted);
          }}
        >
          {muted ? (
            <IconCheck />
          ) : (
            <span
              {...part('rdk-audio__wave')}
              aria-hidden='true'
            />
          )}
        </button>
      ) : null}
    </div>
  );
});
