import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  Pause,
  PictureInPicture2,
  Play,
  Repeat,
  RotateCcw,
  RotateCw,
  Snowflake,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AnimatedStoryCanvas } from './components/AnimatedStoryCanvas';
import {
  ChibiChristmasTree,
  ChibiSantaClaus,
  FairyGarland,
  HollyBranch,
} from './components/ChibiIcons';
import { SnowCanvas } from './components/SnowCanvas';
import { getGoogleDriveEmbedUrl, VIDEO_SOURCE } from './config/videoSource';
import { CHRISTMAS_CLIPS, formatTime, type VideoClip } from './data/christmasClips';
import { musicBox } from './utils/musicBox';

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5, 2];

export default function App() {
  const configuredUrl = VIDEO_SOURCE.url.trim();
  const initialClip = useMemo<VideoClip>(() => {
    if (configuredUrl) {
      const driveEmbedUrl = getGoogleDriveEmbedUrl(configuredUrl);
      if (driveEmbedUrl) {
        return {
          id: 'configured-drive-video',
          title: VIDEO_SOURCE.title || 'Video Giáng Sinh',
          subtitle: '',
          category: 'Google Drive',
          kind: 'drive',
          duration: 0,
          poster: VIDEO_SOURCE.poster || CHRISTMAS_CLIPS[0].poster,
          videoUrl: driveEmbedUrl,
        };
      }
      return {
        id: 'configured-video',
        title: VIDEO_SOURCE.title || 'Video Giáng Sinh',
        subtitle: '',
        category: 'Video',
        kind: 'video',
        duration: 0,
        poster: VIDEO_SOURCE.poster || CHRISTMAS_CLIPS[0].poster,
        videoUrl: configuredUrl,
      };
    }
    return CHRISTMAS_CLIPS[0];
  }, [configuredUrl]);

  const [usingFallback, setUsingFallback] = useState<boolean>(false);
  const activeClip = usingFallback ? CHRISTMAS_CLIPS[0] : initialClip;
  const isDriveVideo = activeClip.kind === 'drive';

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(activeClip.duration);
  const [volume, setVolume] = useState<number>(0.75);
  const [muted, setMuted] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);
  const [loop, setLoop] = useState<boolean>(true);
  const [snowEnabled, setSnowEnabled] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [hoverTime, setHoverTime] = useState<{ ratio: number; time: number } | null>(null);
  const [videoError, setVideoError] = useState<string>('');
  const [notice, setNotice] = useState<string>('');
  const [controlsRevealed, setControlsRevealed] = useState<boolean>(false);

  const playerShellRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const isSeekingRef = useRef<boolean>(false);
  const hoveringControlsRef = useRef<boolean>(false);
  const hideTimerRef = useRef<number | null>(null);

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  // Cleanup music box on unmount
  useEffect(() => {
    return () => {
      musicBox.stop();
    };
  }, []);

  // Auto-hide transient notice
  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(''), 2600);
    return () => window.clearTimeout(t);
  }, [notice]);

  // Sync volume & playback speed
  useEffect(() => {
    musicBox.setVolume(volume, muted);
    if (videoRef.current) {
      videoRef.current.volume = volume;
      videoRef.current.muted = muted;
    }
  }, [volume, muted]);

  useEffect(() => {
    musicBox.setSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  }, [speed]);

  // Built-in animated story timeline & music box sync
  useEffect(() => {
    if (activeClip.kind !== 'story') {
      musicBox.stop();
      return;
    }
    if (!isPlaying) {
      musicBox.stop();
      return;
    }

    if (activeClip.melodyId) {
      musicBox.start(activeClip.melodyId, currentTime);
    }

    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;

      if (!isSeekingRef.current) {
        setCurrentTime((prev) => {
          const next = prev + dt * speed;
          if (next >= activeClip.duration) {
            if (loop) return 0;
            setIsPlaying(false);
            return activeClip.duration;
          }
          return next;
        });
      }

      raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(raf);
      musicBox.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeClip.id, activeClip.kind, activeClip.duration, activeClip.melodyId, isPlaying, speed, loop]);

  // Real HTML5 video sync
  useEffect(() => {
    if (activeClip.kind !== 'video') return;
    const vid = videoRef.current;
    if (!vid) return;
    vid.volume = volume;
    vid.muted = muted;
    vid.playbackRate = speed;
    vid.loop = loop;
    if (isPlaying) {
      void vid.play().catch(() => {
        setIsPlaying(false);
      });
    } else {
      vid.pause();
    }
  }, [activeClip.id, activeClip.kind, isPlaying, volume, muted, speed, loop]);

  // Track browser fullscreen state
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Auto-hide controls in fullscreen & reveal smoothly when mouse moves to the bottom
  useEffect(() => {
    if (!isFullscreen) {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
      setControlsRevealed(false);
      return;
    }

    const scheduleHide = (delayMs = 550) => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
      hideTimerRef.current = window.setTimeout(() => {
        if (!hoveringControlsRef.current && !isSeekingRef.current) {
          setControlsRevealed(false);
        }
      }, delayMs);
    };

    const handlePointerMove = (e: MouseEvent) => {
      const bottomZone = window.innerHeight - 150;
      if (e.clientY >= bottomZone || hoveringControlsRef.current || isSeekingRef.current) {
        if (hideTimerRef.current !== null) {
          window.clearTimeout(hideTimerRef.current);
          hideTimerRef.current = null;
        }
        setControlsRevealed(true);
      } else {
        scheduleHide(480);
      }
    };

    const handleTouch = (e: TouchEvent) => {
      const touchY = e.touches?.[0]?.clientY ?? 0;
      if (touchY >= window.innerHeight - 180) {
        setControlsRevealed(true);
        scheduleHide(2600);
      }
    };

    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    window.addEventListener('touchstart', handleTouch, { passive: true });

    scheduleHide(900);

    return () => {
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('touchstart', handleTouch);
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
    };
  }, [isFullscreen]);

  const togglePlay = useCallback(() => {
    setVideoError('');
    setIsPlaying((prev) => {
      const next = !prev;
      if (next && currentTime >= duration - 0.15) {
        setCurrentTime(0);
        if (videoRef.current && activeClip.kind === 'video') {
          videoRef.current.currentTime = 0;
        }
      }
      return next;
    });
  }, [currentTime, duration, activeClip.kind]);

  const seekTo = useCallback(
    (targetSec: number) => {
      const clamped = Math.max(0, Math.min(duration, targetSec));
      setCurrentTime(clamped);
      if (activeClip.kind === 'video' && videoRef.current) {
        videoRef.current.currentTime = clamped;
      }
    },
    [duration, activeClip.kind]
  );

  const skipBy = useCallback(
    (deltaSec: number) => {
      seekTo(currentTime + deltaSec);
    },
    [currentTime, seekTo]
  );

  const toggleFullscreen = useCallback(async () => {
    const el = playerShellRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (el.requestFullscreen) {
        await el.requestFullscreen();
      } else {
        setIsFullscreen((prev) => !prev);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  }, []);

  const togglePiP = useCallback(async () => {
    const vid = videoRef.current;
    if (!vid || activeClip.kind !== 'video') return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (document.pictureInPictureEnabled && vid.requestPictureInPicture) {
        await vid.requestPictureInPicture();
      }
    } catch {
      setNotice('Trình duyệt chưa hỗ trợ thu nhỏ nổi cho video này.');
    }
  }, [activeClip.kind]);

  const cycleSpeed = useCallback(() => {
    setSpeed((prev) => {
      const idx = SPEED_OPTIONS.indexOf(prev);
      return SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    });
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (!isDriveVideo && e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (!isDriveVideo && e.key === 'ArrowLeft') {
        e.preventDefault();
        skipBy(-5);
      } else if (!isDriveVideo && e.key === 'ArrowRight') {
        e.preventDefault();
        skipBy(5);
      } else if (!isDriveVideo && e.key.toLowerCase() === 'm') {
        setMuted((prev) => !prev);
      } else if (e.key.toLowerCase() === 'f') {
        void toggleFullscreen();
      } else if (e.key === 'Escape' && isFullscreen && !document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDriveVideo, togglePlay, skipBy, toggleFullscreen, isFullscreen]);

  // Scrubbing pointer helpers for candy-pink progress bar
  const computeRatioFromClientX = (clientX: number): number => {
    const bar = progressBarRef.current;
    if (!bar) return 0;
    const rect = bar.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  };

  const endSeek = (el?: HTMLDivElement, pointerId?: number) => {
    if (!isSeekingRef.current) return;
    isSeekingRef.current = false;
    if (el && pointerId !== undefined) {
      try {
        if (el.hasPointerCapture(pointerId)) {
          el.releasePointerCapture(pointerId);
        }
      } catch {
        // Ignore release errors
      }
    }
  };

  const handleProgressPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    e.stopPropagation();
    isSeekingRef.current = true;
    const ratio = computeRatioFromClientX(e.clientX);
    setHoverTime({ ratio, time: ratio * duration });
    seekTo(ratio * duration);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors
    }
  };

  const handleProgressPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const ratio = computeRatioFromClientX(e.clientX);
    setHoverTime({ ratio, time: ratio * duration });
    if (isSeekingRef.current) {
      seekTo(ratio * duration);
    }
  };

  const handleProgressPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isSeekingRef.current) {
      const ratio = computeRatioFromClientX(e.clientX);
      seekTo(ratio * duration);
    }
    endSeek(e.currentTarget, e.pointerId);
  };

  const handleProgressPointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    endSeek(e.currentTarget, e.pointerId);
    setHoverTime(null);
  };

  const canUsePiP =
    activeClip.kind === 'video' &&
    typeof document !== 'undefined' &&
    Boolean(document.pictureInPictureEnabled);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-gradient-to-b from-[#f7d3e0] via-[#f3c3d4] to-[#eab1c5] text-cocoa-900 flex flex-col items-center justify-center px-4 sm:px-8 py-6 sm:py-10">
      {/* Gentle background falling snow */}
      <SnowCanvas enabled={snowEnabled} />

      {/* Subtle distant soft pink snowy hills along the bottom */}
      <svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="fixed bottom-0 left-0 right-0 w-full h-28 sm:h-36 z-0 pointer-events-none opacity-65"
      >
        <path
          d="M0 95 Q 240 25 520 85 T 1060 72 Q 1280 35 1440 88 L1440 160 L0 160 Z"
          fill="#f9dce6"
        />
        <path
          d="M0 120 Q 340 65 720 112 T 1440 105 L1440 160 L0 160 Z"
          fill="#fff0f5"
        />
      </svg>

      {/* Left Decorative Chibi Christmas Tree with Gifts anchored to bottom-left snowy ground (scales with viewport) */}
      {!isFullscreen && (
        <div className="hidden lg:flex fixed bottom-1 left-2 xl:left-5 z-10 flex-col items-center justify-end w-[clamp(190px,min(20vw,44vh),400px)] pointer-events-none select-none">
          <ChibiChristmasTree className="w-full h-auto drop-shadow-[0_14px_24px_rgba(115,52,74,0.18)]" />
        </div>
      )}

      {/* Right Decorative Chibi Santa Claus Icon anchored to bottom-right snowy ground (scales gently with viewport) */}
      {!isFullscreen && (
        <div className="hidden lg:flex fixed bottom-2 right-2 xl:right-6 z-10 flex-col items-center justify-end w-[clamp(150px,min(15vw,30vh),260px)] pointer-events-none select-none">
          <ChibiSantaClaus className="w-full h-auto drop-shadow-[0_12px_20px_rgba(115,52,74,0.16)]" />
        </div>
      )}

      {/* Main Centered Stage: Video Frame strictly dead-center horizontally & vertically */}
      <main
        id="player"
        className="relative z-20 w-full flex flex-col items-center justify-center"
      >
        {notice && !isFullscreen && (
          <p className="mb-3 px-3.5 py-1.5 rounded-full bg-cream-50/90 text-xs font-bold text-berry-700 shadow-xs">
            {notice}
          </p>
        )}

        {/* Storybook Chibi Player Shell (Frame + Control Bar Underneath) */}
        <section
          ref={playerShellRef}
          aria-label="Khung trình chiếu video"
          className={
            isFullscreen
              ? 'fixed inset-0 z-50 w-screen h-screen bg-black p-0 m-0 flex items-center justify-center overflow-hidden'
              : 'w-full max-w-[min(860px,calc(100vw-2rem))] lg:max-w-[min(820px,58vw)] xl:max-w-[840px] mx-auto bg-cream-50 text-cocoa-900 rounded-[28px] p-3.5 sm:p-5 shadow-[0_22px_52px_rgba(115,52,74,0.2),0_8px_0_#eebfd0]'
          }
        >
            {/* Delicate Fairy Light Garland sitting along top rim of the blush cream frame */}
            {!isFullscreen && (
              <div className="-mt-2 mb-1.5 relative flex items-center justify-center">
                <FairyGarland />
                <div className="absolute -top-2.5 right-3 pointer-events-none hidden sm:block">
                  <HollyBranch className="w-9 h-6" />
                </div>
              </div>
            )}

            {/* Video Screen Viewport */}
            <div
              className={`relative select-none overflow-hidden ${
                isFullscreen
                  ? 'w-full h-full rounded-none bg-black'
                  : 'w-full aspect-video rounded-[20px] bg-pine-950 mx-auto'
              }`}
              onClick={isDriveVideo ? undefined : togglePlay}
            >
              {activeClip.kind === 'story' ? (
                <AnimatedStoryCanvas
                  clip={activeClip}
                  currentTime={currentTime}
                  isPlaying={isPlaying}
                />
              ) : activeClip.kind === 'drive' ? (
                <iframe
                  key={activeClip.videoUrl}
                  src={activeClip.videoUrl}
                  title={activeClip.title}
                  allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0 bg-black block"
                />
              ) : (
                <video
                  ref={videoRef}
                  key={activeClip.videoUrl}
                  src={activeClip.videoUrl}
                  poster={activeClip.poster}
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-contain bg-black"
                  onLoadedMetadata={(e) => {
                    const vid = e.currentTarget;
                    if (Number.isFinite(vid.duration) && vid.duration > 0) {
                      setDuration(vid.duration);
                    }
                  }}
                  onTimeUpdate={(e) => {
                    if (!isSeekingRef.current) {
                      setCurrentTime(e.currentTarget.currentTime);
                    }
                  }}
                  onEnded={() => {
                    if (!loop) setIsPlaying(false);
                  }}
                  onError={() => {
                    setIsPlaying(false);
                    setVideoError(
                      'Không phát được đường dẫn video trong src/config/videoSource.ts.'
                    );
                  }}
                />
              )}

              {/* Center Play Button Overlay when paused (not needed for Drive iframe) */}
              {!isDriveVideo && !isPlaying && !videoError && (
                <button
                  type="button"
                  aria-label="Phát video"
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePlay();
                  }}
                  className="chibi-btn absolute inset-0 m-auto w-18 h-18 sm:w-20 sm:h-20 rounded-full bg-cream-50/95 hover:bg-cream-50 text-berry-500 flex items-center justify-center shadow-[0_8px_28px_rgba(66,34,45,0.28),0_5px_0_#eebfd0] active:shadow-[0_2px_0_#eebfd0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400"
                >
                  <Play className="w-8 h-8 fill-berry-500 ml-1" />
                </button>
              )}

              {/* Error State inside Frame */}
              {videoError && (
                <div
                  className="absolute inset-0 bg-pine-950/90 flex flex-col items-center justify-center p-6 text-center"
                  onClick={(e) => e.stopPropagation()}
                >
                  <p className="text-sm font-semibold text-cream-50 max-w-sm mb-4">
                    {videoError}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setVideoError('');
                      setUsingFallback(true);
                      setCurrentTime(0);
                      setDuration(CHRISTMAS_CLIPS[0].duration);
                      setIsPlaying(false);
                    }}
                    className="chibi-btn px-4 py-2 rounded-full bg-berry-500 hover:bg-berry-600 text-cream-50 text-sm font-bold shadow-[0_3px_0_#a83156]"
                  >
                    Xem hoạt cảnh mặc định
                  </button>
                </div>
              )}
            </div>

            {/* Cute Chibi Controls Docked Underneath (normal) or Slide-Up Overlay on Hover at Bottom (fullscreen) */}
            <div
              onMouseEnter={() => {
                hoveringControlsRef.current = true;
                if (hideTimerRef.current !== null) {
                  window.clearTimeout(hideTimerRef.current);
                  hideTimerRef.current = null;
                }
                if (isFullscreen) setControlsRevealed(true);
              }}
              onMouseLeave={() => {
                hoveringControlsRef.current = false;
                if (isFullscreen && !isSeekingRef.current) {
                  hideTimerRef.current = window.setTimeout(() => {
                    if (!hoveringControlsRef.current && !isSeekingRef.current) {
                      setControlsRevealed(false);
                    }
                  }, 480);
                }
              }}
              onFocusCapture={() => {
                if (isFullscreen) setControlsRevealed(true);
              }}
              onClick={(e) => e.stopPropagation()}
              className={
                isFullscreen
                  ? `fixed bottom-4 left-1/2 -translate-x-1/2 w-[min(920px,calc(100%-24px))] z-[60] rounded-[20px] px-3.5 sm:px-5 pt-3 pb-3 bg-cream-50/95 backdrop-blur-sm text-cocoa-900 shadow-[0_14px_36px_rgba(0,0,0,0.42),0_5px_0_#eebfd0] transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      controlsRevealed
                        ? 'translate-y-0 opacity-100 pointer-events-auto'
                        : 'translate-y-[calc(100%+32px)] opacity-0 pointer-events-none'
                    }`
                  : 'mt-3.5 sm:mt-4 rounded-[18px] px-3 sm:px-4 pt-3 pb-3 bg-cream-100/90'
              }
            >
              {isDriveVideo ? (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs sm:text-sm font-semibold text-cocoa-700 truncate">
                    Đang phát từ Google Drive
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setSnowEnabled((prev) => !prev)}
                      aria-label={snowEnabled ? 'Tắt tuyết rơi' : 'Bật tuyết rơi'}
                      title={snowEnabled ? 'Tắt tuyết rơi' : 'Bật tuyết rơi'}
                      className={`chibi-btn w-10 h-10 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                        snowEnabled
                          ? 'bg-holly-500 border-holly-600 text-cream-50 shadow-[0_3px_0_#bd4d71] active:shadow-[0_1px_0_#bd4d71]'
                          : 'bg-cream-50 border-cream-300 text-cocoa-700 hover:bg-cream-200/70 shadow-[0_3px_0_#eebfd0] active:shadow-[0_1px_0_#eebfd0]'
                      }`}
                    >
                      <Snowflake className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleFullscreen()}
                      aria-label={isFullscreen ? 'Thu nhỏ' : 'Phóng to toàn màn hình'}
                      title="Phóng to (F)"
                      className="chibi-btn h-10 px-3.5 rounded-full bg-berry-500 hover:bg-berry-600 text-cream-50 shadow-[0_3px_0_#a83156] active:shadow-[0_1px_0_#a83156] inline-flex items-center gap-1.5 text-xs font-bold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400"
                    >
                      {isFullscreen ? (
                        <>
                          <Minimize2 className="w-4 h-4" />
                          Thu nhỏ
                        </>
                      ) : (
                        <>
                          <Maximize2 className="w-4 h-4" />
                          Phóng to
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <>
              {/* Candy-Pink Progress Slider */}
              <div className="relative pt-1 pb-1.5 select-none">
                <div
                  ref={progressBarRef}
                  role="slider"
                  tabIndex={0}
                  aria-label="Thanh trượt tiến trình video"
                  aria-valuemin={0}
                  aria-valuemax={Math.round(duration)}
                  aria-valuenow={Math.round(currentTime)}
                  aria-valuetext={`${formatTime(currentTime)} trên ${formatTime(duration)}`}
                  onPointerDown={handleProgressPointerDown}
                  onPointerMove={handleProgressPointerMove}
                  onPointerUp={handleProgressPointerUp}
                  onPointerCancel={handleProgressPointerCancel}
                  onLostPointerCapture={() => {
                    isSeekingRef.current = false;
                  }}
                  onPointerLeave={() => {
                    if (!isSeekingRef.current) setHoverTime(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight') {
                      e.preventDefault();
                      skipBy(5);
                    } else if (e.key === 'ArrowLeft') {
                      e.preventDefault();
                      skipBy(-5);
                    }
                  }}
                  className="relative py-2.5 cursor-pointer group touch-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-berry-500 rounded-full"
                >
                  {/* Hover timestamp tooltip */}
                  {hoverTime && (
                    <div
                      className="absolute -top-7 -translate-x-1/2 px-2 py-0.5 rounded-lg bg-cocoa-900 text-cream-50 font-mono text-[11px] tabular-nums pointer-events-none shadow-sm whitespace-nowrap z-20"
                      style={{ left: `clamp(24px, ${hoverTime.ratio * 100}%, calc(100% - 24px))` }}
                    >
                      {formatTime(hoverTime.time)}
                    </div>
                  )}

                  {/* Track Background with clean rounded clipping */}
                  <div className="relative h-3.5 w-full rounded-full bg-cream-200 overflow-hidden pointer-events-none">
                    {/* Filled Candy-Pink Track (no width transition so it stays locked to thumb) */}
                    <div
                      className={`h-full rounded-full candy-stripe ${
                        isPlaying ? 'candy-stripe-animated' : ''
                      }`}
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>

                  {/* Cute Chibi Bell / Pearl Thumb clamped inside track edges */}
                  <div
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-cream-50 border-2 border-berry-500 shadow-[0_2px_6px_rgba(66,34,45,0.24)] flex items-center justify-center transition-transform duration-150 group-hover:scale-115 pointer-events-none z-10"
                    style={{ left: `clamp(12px, ${progressPercent}%, calc(100% - 12px))` }}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-gold-400 border border-cocoa-800/35" />
                  </div>
                </div>
              </div>

              {/* Bottom Row: Tactile Chibi Control Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
                {/* Left Playback Group */}
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? 'Tạm dừng' : 'Phát'}
                    title={isPlaying ? 'Tạm dừng (Space)' : 'Phát (Space)'}
                    className="chibi-btn w-11 h-11 rounded-full bg-berry-500 hover:bg-berry-600 text-cream-50 flex items-center justify-center shadow-[0_4px_0_#a83156] active:shadow-[0_1px_0_#a83156] shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-berry-600"
                  >
                    {isPlaying ? (
                      <Pause className="w-5 h-5 fill-cream-50" />
                    ) : (
                      <Play className="w-5 h-5 fill-cream-50 ml-0.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => skipBy(-10)}
                    aria-label="Lùi 10 giây"
                    title="Lùi 10 giây"
                    className="chibi-btn h-10 px-2.5 rounded-full bg-cream-50 hover:bg-cream-200/70 text-cocoa-800 border border-cream-300 shadow-[0_3px_0_#eebfd0] active:shadow-[0_1px_0_#eebfd0] inline-flex items-center gap-1 text-xs font-bold tabular-nums whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-berry-500"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    10s
                  </button>

                  <button
                    type="button"
                    onClick={() => skipBy(10)}
                    aria-label="Tua tới 10 giây"
                    title="Tua tới 10 giây"
                    className="chibi-btn h-10 px-2.5 rounded-full bg-cream-50 hover:bg-cream-200/70 text-cocoa-800 border border-cream-300 shadow-[0_3px_0_#eebfd0] active:shadow-[0_1px_0_#eebfd0] inline-flex items-center gap-1 text-xs font-bold tabular-nums whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-berry-500"
                  >
                    10s
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>

                  <span className="ml-1 font-mono text-xs sm:text-[13px] font-medium text-cocoa-800 tabular-nums whitespace-nowrap">
                    {formatTime(currentTime)} <span className="text-cocoa-700/60">/</span>{' '}
                    {formatTime(duration)}
                  </span>
                </div>

                {/* Right Utility & Zoom Group */}
                <div className="flex items-center gap-1.5 sm:gap-2">
                  {/* Volume Control */}
                  <div className="flex items-center gap-1.5 bg-cream-50 border border-cream-300 rounded-full pl-1.5 pr-2.5 h-10 shadow-[0_3px_0_#eebfd0]">
                    <button
                      type="button"
                      onClick={() => setMuted((prev) => !prev)}
                      aria-label={muted || volume === 0 ? 'Bật âm thanh' : 'Tắt âm thanh'}
                      title="Âm lượng (M)"
                      className="w-7 h-7 rounded-full flex items-center justify-center text-cocoa-800 hover:bg-cream-200/70 transition-colors"
                    >
                      {muted || volume === 0 ? (
                        <VolumeX className="w-4 h-4 text-berry-600" />
                      ) : (
                        <Volume2 className="w-4 h-4 text-holly-600" />
                      )}
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      aria-label="Âm lượng"
                      value={muted ? 0 : volume}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setVolume(val);
                        if (val > 0 && muted) setMuted(false);
                      }}
                      className="w-16 sm:w-20 accent-[#e05a82] h-1.5 rounded-full"
                    />
                  </div>

                  {/* Speed Button */}
                  <button
                    type="button"
                    onClick={cycleSpeed}
                    aria-label={`Tốc độ phát ${speed}x`}
                    title="Đổi tốc độ phát"
                    className="chibi-btn h-10 px-3 rounded-full bg-cream-50 hover:bg-cream-200/70 text-cocoa-800 border border-cream-300 shadow-[0_3px_0_#eebfd0] active:shadow-[0_1px_0_#eebfd0] font-mono text-xs font-medium tabular-nums whitespace-nowrap"
                  >
                    {speed}×
                  </button>

                  {/* Loop Toggle */}
                  <button
                    type="button"
                    onClick={() => setLoop((prev) => !prev)}
                    aria-label={loop ? 'Tắt lặp lại' : 'Bật lặp lại'}
                    title={loop ? 'Đang lặp lại' : 'Lặp lại video'}
                    className={`chibi-btn w-10 h-10 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                      loop
                        ? 'bg-holly-500 border-holly-600 text-cream-50 shadow-[0_3px_0_#bd4d71] active:shadow-[0_1px_0_#bd4d71]'
                        : 'bg-cream-50 border-cream-300 text-cocoa-700 hover:bg-cream-200/70 shadow-[0_3px_0_#eebfd0] active:shadow-[0_1px_0_#eebfd0]'
                    }`}
                  >
                    <Repeat className="w-4 h-4" />
                  </button>

                  {/* Snow Toggle */}
                  <button
                    type="button"
                    onClick={() => setSnowEnabled((prev) => !prev)}
                    aria-label={snowEnabled ? 'Tắt tuyết rơi' : 'Bật tuyết rơi'}
                    title={snowEnabled ? 'Tắt tuyết rơi' : 'Bật tuyết rơi'}
                    className={`chibi-btn w-10 h-10 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                      snowEnabled
                        ? 'bg-holly-500 border-holly-600 text-cream-50 shadow-[0_3px_0_#bd4d71] active:shadow-[0_1px_0_#bd4d71]'
                        : 'bg-cream-50 border-cream-300 text-cocoa-700 hover:bg-cream-200/70 shadow-[0_3px_0_#eebfd0] active:shadow-[0_1px_0_#eebfd0]'
                    }`}
                  >
                    <Snowflake className="w-4 h-4" />
                  </button>

                  {/* Picture-in-Picture (for real video URLs) */}
                  {canUsePiP && (
                    <button
                      type="button"
                      onClick={() => void togglePiP()}
                      aria-label="Cửa sổ nổi"
                      title="Thu nhỏ nổi"
                      className="chibi-btn w-10 h-10 rounded-full bg-cream-50 hover:bg-cream-200/70 text-cocoa-800 border border-cream-300 shadow-[0_3px_0_#eebfd0] active:shadow-[0_1px_0_#eebfd0] hidden sm:flex items-center justify-center shrink-0"
                    >
                      <PictureInPicture2 className="w-4 h-4" />
                    </button>
                  )}

                  {/* Fullscreen / Zoom Button */}
                  <button
                    type="button"
                    onClick={() => void toggleFullscreen()}
                    aria-label={isFullscreen ? 'Thu nhỏ' : 'Phóng to toàn màn hình'}
                    title="Phóng to (F)"
                    className="chibi-btn h-10 px-3.5 rounded-full bg-berry-500 hover:bg-berry-600 text-cream-50 shadow-[0_3px_0_#a83156] active:shadow-[0_1px_0_#a83156] inline-flex items-center gap-1.5 text-xs font-bold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400"
                  >
                    {isFullscreen ? (
                      <>
                        <Minimize2 className="w-4 h-4" />
                        Thu nhỏ
                      </>
                    ) : (
                      <>
                        <Maximize2 className="w-4 h-4" />
                        Phóng to
                      </>
                    )}
                  </button>
                </div>
              </div>
                </>
              )}
            </div>
        </section>

        {/* Mobile / Tablet compact row showing Tree + Santa neatly beneath player */}
        {!isFullscreen && (
          <div className="flex lg:hidden items-end justify-center gap-5 sm:gap-10 mt-6 w-full max-w-xl px-2 pointer-events-none select-none">
            <ChibiChristmasTree className="w-[clamp(155px,44vw,260px)] h-auto drop-shadow-[0_12px_20px_rgba(115,52,74,0.18)]" />
            <ChibiSantaClaus className="w-[clamp(120px,33vw,190px)] h-auto drop-shadow-[0_10px_18px_rgba(115,52,74,0.16)]" />
          </div>
        )}
      </main>
    </div>
  );
}
