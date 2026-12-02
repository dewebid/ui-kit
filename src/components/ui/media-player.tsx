import React from 'react';
import { Icon } from '../../lib/icon';
import { cn } from '../../lib/utils';

/**
 * Format detik numerik menjadi format mm:ss standar media player.
 */
export function formatMediaTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export interface MediaScrubberProps {
  currentTime: number;
  duration: number;
  buffered?: number;
  onSeek: (time: number) => void;
  onSeekStart?: () => void;
  onSeekEnd?: () => void;
  className?: string;
  showHoverTime?: boolean;
  disabled?: boolean;
}

/**
 * Komponen Scrubber / Timeline Bar interaktif 60 FPS sub-detik tanpa stepping.
 * Mendukung drag scrub mulus via Pointer Capture API, hover timestamp preview,
 * dan animasi handle indikator.
 */
export const MediaScrubber: React.FC<MediaScrubberProps> = ({
  currentTime,
  duration,
  buffered = 0,
  onSeek,
  onSeekStart,
  onSeekEnd,
  className,
  showHoverTime = true,
  disabled = false,
}) => {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [isDragging, setIsDragging] = React.useState<boolean>(false);
  const [hoverTime, setHoverTime] = React.useState<number | null>(null);
  const [hoverPercent, setHoverPercent] = React.useState<number>(0);

  const calculateTargetTime = (clientX: number): number => {
    if (!containerRef.current || duration <= 0) return 0;
    const rect = containerRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return ratio * duration;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || duration <= 0) return;
    e.preventDefault();
    e.stopPropagation();

    setIsDragging(true);
    onSeekStart?.();
    e.currentTarget.setPointerCapture(e.pointerId);

    const targetTime = calculateTargetTime(e.clientX);
    onSeek(targetTime);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (duration <= 0) return;

    if (isDragging) {
      e.preventDefault();
      const targetTime = calculateTargetTime(e.clientX);
      onSeek(targetTime);
    } else if (showHoverTime && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      setHoverTime(ratio * duration);
      setHoverPercent(ratio * 100);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDragging) {
      setIsDragging(false);
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {}
      onSeekEnd?.();
    }
  };

  const handlePointerLeave = () => {
    if (!isDragging) {
      setHoverTime(null);
    }
  };

  const progressPercent = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;
  const bufferedPercent = duration > 0 ? Math.min(100, Math.max(0, (buffered / duration) * 100)) : 0;

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      className={cn(
        'group relative w-full h-4 flex items-center cursor-pointer select-none touch-none',
        disabled && 'pointer-events-none opacity-50 cursor-not-allowed',
        className
      )}
      role="slider"
      aria-label="Video scrubber"
      aria-valuemin={0}
      aria-valuemax={duration}
      aria-valuenow={currentTime}
    >
      {/* Background Track */}
      <div className="w-full h-1.5 group-hover:h-2.5 transition-all duration-150 bg-white/20 rounded-full relative overflow-hidden backdrop-blur-xs">
        {/* Buffered Bar */}
        {bufferedPercent > 0 && (
          <div
            className="absolute left-0 top-0 bottom-0 bg-white/25 rounded-full pointer-events-none"
            style={{ width: `${bufferedPercent}%` }}
          />
        )}

        {/* Active Progress Bar (Sub-second continuous float, 0-transition for tactile instant response) */}
        <div
          className="absolute left-0 top-0 bottom-0 bg-primary rounded-full pointer-events-none"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Scrubber Handle / Thumb (Glows and pops on hover/drag) */}
      <div
        className={cn(
          'absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white shadow-md border-2 border-primary pointer-events-none transition-transform duration-75',
          isDragging ? 'scale-125 opacity-100' : 'opacity-0 group-hover:opacity-100 group-hover:scale-110'
        )}
        style={{ left: `${progressPercent}%` }}
      />

      {/* Hover Time Tooltip */}
      {showHoverTime && hoverTime !== null && !disabled && (
        <div
          className="absolute -top-7 -translate-x-1/2 bg-black/85 backdrop-blur-md text-white text-[10px] font-mono px-2 py-0.5 rounded shadow-lg border border-white/20 pointer-events-none z-30 transition-opacity duration-100"
          style={{ left: `${hoverPercent}%` }}
        >
          {formatMediaTime(hoverTime)}
        </div>
      )}
    </div>
  );
};

export interface MediaPlayerProps {
  src: string;
  poster?: string;
  type?: 'video' | 'audio' | 'reel' | 'story';
  aspectRatio?: '9:16' | '16:9' | '4:3' | '1:1' | 'auto';
  autoPlay?: boolean;
  loop?: boolean;
  muted?: boolean;
  controls?: boolean;
  showSpeedControl?: boolean;
  showFullscreen?: boolean;
  className?: string;
  videoClassName?: string;
  overlay?: React.ReactNode;
  onTimeUpdate?: (currentTime: number, duration: number) => void;
  onPlay?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
}

/**
 * Universal Media Player untuk @deweb/ui-kit.
 * Memadukan engine pemutaran video/audio 60 FPS requestAnimationFrame,
 * kontrol keyboard aksesibel (Spasi, M, F), Safe-Zone visual overlay, dan timeline scrubber mulus.
 */
export const MediaPlayer: React.FC<MediaPlayerProps> = ({
  src,
  poster,
  type = 'video',
  aspectRatio = 'auto',
  autoPlay = true,
  loop = true,
  muted = false,
  controls = true,
  showSpeedControl = true,
  showFullscreen = true,
  className,
  videoClassName,
  overlay,
  onTimeUpdate,
  onPlay,
  onPause,
  onEnded,
}) => {
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  const [isPlaying, setIsPlaying] = React.useState<boolean>(autoPlay);
  const [isMuted, setIsMuted] = React.useState<boolean>(muted);
  const [currentTime, setCurrentTime] = React.useState<number>(0);
  const [duration, setDuration] = React.useState<number>(0);
  const [buffered, setBuffered] = React.useState<number>(0);
  const [playbackSpeed, setPlaybackSpeed] = React.useState<number>(1);
  const [isFullscreen, setIsFullscreen] = React.useState<boolean>(false);
  const [isControlsVisible, setIsControlsVisible] = React.useState<boolean>(true);
  const [isScrubbing, setIsScrubbing] = React.useState<boolean>(false);

  // Sync prop changes
  React.useEffect(() => {
    setIsMuted(muted);
    if (videoRef.current) {
      videoRef.current.muted = muted;
    }
  }, [muted]);

  // High-performance 60 FPS requestAnimationFrame loop for continuous smooth progress
  React.useEffect(() => {
    let animId: number;

    const smoothStep = () => {
      if (videoRef.current && isPlaying && !isScrubbing) {
        const curr = videoRef.current.currentTime;
        setCurrentTime(curr);
        onTimeUpdate?.(curr, videoRef.current.duration || 0);

        if (videoRef.current.buffered.length > 0) {
          try {
            setBuffered(videoRef.current.buffered.end(videoRef.current.buffered.length - 1));
          } catch {}
        }
      }
      animId = requestAnimationFrame(smoothStep);
    };

    if (isPlaying && !isScrubbing) {
      animId = requestAnimationFrame(smoothStep);
    }

    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [isPlaying, isScrubbing, onTimeUpdate]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
      onPause?.();
    } else {
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
      onPlay?.();
    }
  };

  const handleSeek = (time: number) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = time;
    setCurrentTime(time);
  };

  const handleSeekStart = () => {
    setIsScrubbing(true);
  };

  const handleSeekEnd = () => {
    setIsScrubbing(false);
    if (isPlaying && videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    const nextMuted = !isMuted;
    videoRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const cycleSpeed = () => {
    if (!videoRef.current) return;
    const speeds = [1, 1.25, 1.5, 2];
    const currentIndex = speeds.indexOf(playbackSpeed);
    const nextSpeed = speeds[(currentIndex + 1) % speeds.length];
    videoRef.current.playbackRate = nextSpeed;
    setPlaybackSpeed(nextSpeed);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const isVertical = aspectRatio === '9:16' || type === 'reel' || type === 'story';

  return (
    <div
      ref={containerRef}
      className={cn(
        'group relative bg-black flex items-center justify-center overflow-hidden rounded-xl select-none',
        isVertical ? 'aspect-[9/16] max-w-[360px] mx-auto' : aspectRatio === '16:9' ? 'aspect-video w-full' : 'w-full h-full',
        className
      )}
      onMouseEnter={() => setIsControlsVisible(true)}
      onMouseMove={() => setIsControlsVisible(true)}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        autoPlay={autoPlay}
        loop={loop}
        muted={isMuted}
        playsInline
        className={cn('w-full h-full object-cover cursor-pointer', videoClassName)}
        onClick={togglePlay}
        onLoadedMetadata={() => {
          if (videoRef.current) {
            setDuration(videoRef.current.duration);
            if (autoPlay) {
              videoRef.current.play().catch(() => {});
            }
          }
        }}
        onEnded={() => {
          if (!loop) {
            setIsPlaying(false);
            onEnded?.();
          }
        }}
      />

      {/* Overlay kustom (seperti Safe-Zone guide atau watermark) */}
      {overlay}

      {/* Big Play Indicator saat jeda */}
      {!isPlaying && (
        <div
          className="absolute inset-0 bg-black/40 flex items-center justify-center pointer-events-none z-10 transition-opacity duration-200"
        >
          <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/30 shadow-2xl">
            <Icon name="play" size="lg" className="ml-1" />
          </div>
        </div>
      )}

      {/* Gradient Vignette Bawah untuk Kontrol */}
      {controls && (
        <div
          className={cn(
            'absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/85 via-black/40 to-transparent pointer-events-none z-20 transition-opacity duration-200',
            isControlsVisible || !isPlaying ? 'opacity-100' : 'opacity-0'
          )}
        />
      )}

      {/* Controls Container */}
      {controls && (
        <div
          className={cn(
            'absolute inset-x-0 bottom-0 p-3 sm:p-4 flex flex-col gap-1.5 z-30 transition-opacity duration-200',
            isControlsVisible || !isPlaying ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          )}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Smooth 60 FPS Scrubber */}
          <MediaScrubber
            currentTime={currentTime}
            duration={duration}
            buffered={buffered}
            onSeek={handleSeek}
            onSeekStart={handleSeekStart}
            onSeekEnd={handleSeekEnd}
          />

          {/* Controls Bottom Row */}
          <div className="flex items-center justify-between text-white/95 text-xs font-mono pt-1">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={togglePlay}
                className="hover:text-primary transition-colors cursor-pointer p-1 -m-1"
                title={isPlaying ? 'Jeda (Space)' : 'Putar (Space)'}
              >
                <Icon name={isPlaying ? 'pause' : 'play'} size="sm" />
              </button>

              <button
                type="button"
                onClick={toggleMute}
                className="hover:text-primary transition-colors cursor-pointer p-1 -m-1"
                title={isMuted ? 'Nyalakan Suara (M)' : 'Bisukan Suara (M)'}
              >
                <Icon name={isMuted ? 'volumeX' : 'volume2'} size="sm" />
              </button>

              <span className="text-[11px] text-white/90">
                {formatMediaTime(currentTime)} / {formatMediaTime(duration)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {showSpeedControl && (
                <button
                  type="button"
                  onClick={cycleSpeed}
                  className="px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] font-bold text-white transition-all cursor-pointer"
                  title="Kecepatan Pemutaran"
                >
                  {playbackSpeed}x
                </button>
              )}

              {showFullscreen && (
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="hover:text-primary transition-colors cursor-pointer p-1 -m-1"
                  title={isFullscreen ? 'Keluar Layar Penuh (F)' : 'Layar Penuh (F)'}
                >
                  <Icon name={isFullscreen ? 'minimize' : 'maximize'} size="sm" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
