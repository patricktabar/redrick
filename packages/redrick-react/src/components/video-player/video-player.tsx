import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './video-player.css';

export interface CaptionTrack {
  src: string;
  /** BCP 47. */
  lang: string;
  label: string;
  default?: boolean;
}

export interface VideoPlayerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  src: string;
  poster?: string;
  captions?: CaptionTrack[];
  /** The ratio the frame holds, whether or not the file matches. */
  ratio?: '16/9' | '4/3' | '1/1' | '9/16';
  autoPlay?: boolean;
  loop?: boolean;
  muted?: boolean;
}

/**
 * A video in the system's frame, with the browser's controls.
 *
 * Custom controls are not the point: the native ones are accessible, translated, keyboard-operable and
 * already know about picture-in-picture, casting and playback rate. What this component owns is the frame —
 * ratio, radius, border, poster, captions wiring — and nothing that would make the player worse.
 */
const VideoPlayer = forwardRef<HTMLDivElement, VideoPlayerProps>(function VideoPlayer(
  { className, src, poster, captions, ratio = '16/9', autoPlay = false, loop = false, muted = false, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-video-player')}
      className={cx('rdk-video-player', className)}
      data-ratio={ratio}
      {...props}
    >
      <video
        {...part('rdk-video-player__video')}
        src={src}
        poster={poster}
        controls
        playsInline
        preload='metadata'
        autoPlay={autoPlay}
        loop={loop}
        muted={muted}
      >
        {captions?.map((track) => (
          <track
            key={track.src}
            kind='captions'
            src={track.src}
            srcLang={track.lang}
            label={track.label}
            default={track.default}
          />
        ))}
      </video>
    </div>
  );
});

export { VideoPlayer };
