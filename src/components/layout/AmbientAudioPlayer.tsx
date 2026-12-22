import { useEffect, useRef } from 'react';

export const AMBIENT_TRACK_IDS = [
  'tD4HCZe-tew',
  'mNEUkkoUoIA',
  'p38WgakuYDo',
] as const;

interface YouTubePlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  setVolume: (volume: number) => void;
  loadVideoById: (videoId: string) => void;
  destroy: () => void;
  getPlayerState: () => number;
}

interface YouTubeNamespace {
  Player: new (
    element: HTMLElement | string,
    options: {
      height: string | number;
      width: string | number;
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YouTubePlayerInstance }) => void;
        onStateChange?: (event: { data: number; target: YouTubePlayerInstance }) => void;
        onError?: (event: { data: number; target: YouTubePlayerInstance }) => void;
      };
    },
  ) => YouTubePlayerInstance;
  PlayerState: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
    CUED: number;
  };
}

declare global {
  interface Window {
    YT?: YouTubeNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface AmbientAudioPlayerProps {
  isMuted: boolean;
  userInteractedToggle: boolean;
  onSyncMuted: (muted: boolean) => void;
}

let ytApiPromise: Promise<YouTubeNamespace> | null = null;

function loadYouTubeIframeAPI(): Promise<YouTubeNamespace> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window unavailable'));
  }
  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) {
    return ytApiPromise;
  }

  ytApiPromise = new Promise<YouTubeNamespace>((resolve) => {
    const previousCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previousCallback?.();
      if (window.YT) {
        resolve(window.YT);
      }
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]',
    );
    if (!existingScript) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      document.head.appendChild(tag);
    }
  });

  return ytApiPromise;
}

export function AmbientAudioPlayer({
  isMuted,
  userInteractedToggle,
  onSyncMuted,
}: AmbientAudioPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YouTubePlayerInstance | null>(null);
  const isReadyRef = useRef(false);
  const trackIndexRef = useRef(0);
  const mutedRef = useRef(isMuted);
  const userToggledRef = useRef(userInteractedToggle);
  const onSyncMutedRef = useRef(onSyncMuted);
  const errorCountRef = useRef(0);

  useEffect(() => {
    mutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    userToggledRef.current = userInteractedToggle;
  }, [userInteractedToggle]);

  useEffect(() => {
    onSyncMutedRef.current = onSyncMuted;
  }, [onSyncMuted]);

  // Initialize YouTube IFrame Player API once
  useEffect(() => {
    let cancelled = false;
    let firstGestureCleanup: (() => void) | null = null;

    loadYouTubeIframeAPI()
      .then((YT) => {
        if (cancelled || !containerRef.current) return;

        // Create inner mount node so React never collides with YT iframe replacement
        const mountNode = document.createElement('div');
        containerRef.current.innerHTML = '';
        containerRef.current.appendChild(mountNode);

        const advanceTrack = (player: YouTubePlayerInstance) => {
          trackIndexRef.current =
            (trackIndexRef.current + 1) % AMBIENT_TRACK_IDS.length;
          player.loadVideoById(AMBIENT_TRACK_IDS[trackIndexRef.current]);
          if (mutedRef.current) {
            player.mute();
          } else {
            player.unMute();
          }
          player.playVideo();
        };

        const player = new YT.Player(mountNode, {
          width: 1,
          height: 1,
          videoId: AMBIENT_TRACK_IDS[0],
          playerVars: {
            autoplay: 1,
            controls: 0,
            disablekb: 1,
            fs: 0,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              isReadyRef.current = true;
              const target = event.target;
              target.setVolume(45);

              // Start muted for reliable autoplay across modern browsers
              if (mutedRef.current) {
                target.mute();
              } else {
                target.unMute();
              }
              target.playVideo();

              // Verify shortly after whether browser permitted unmuted playback
              window.setTimeout(() => {
                if (cancelled || !isReadyRef.current) return;
                const state = target.getPlayerState();
                // If autoplay was blocked while unmuted, wait for first gesture
                if (state !== YT.PlayerState.PLAYING && state !== YT.PlayerState.BUFFERING) {
                  target.mute();
                  target.playVideo();
                  onSyncMutedRef.current(true);
                }
              }, 1100);

              // Unlock sound cleanly on the visitor's first interaction if they haven't manually toggled
              const handleFirstGesture = (e: Event) => {
                if (cancelled || !isReadyRef.current) return;
                const targetEl = e.target as HTMLElement | null;
                if (targetEl?.closest('[data-audio-toggle="true"]')) {
                  cleanupGesture();
                  return;
                }
                if (!userToggledRef.current && playerRef.current) {
                  playerRef.current.unMute();
                  playerRef.current.setVolume(45);
                  playerRef.current.playVideo();
                  onSyncMutedRef.current(false);
                }
                cleanupGesture();
              };

              const cleanupGesture = () => {
                window.removeEventListener('pointerdown', handleFirstGesture);
                window.removeEventListener('keydown', handleFirstGesture);
              };

              firstGestureCleanup = cleanupGesture;
              window.addEventListener('pointerdown', handleFirstGesture, {
                passive: true,
              });
              window.addEventListener('keydown', handleFirstGesture, {
                passive: true,
              });
            },
            onStateChange: (event) => {
              if (cancelled) return;
              if (event.data === YT.PlayerState.PLAYING) {
                errorCountRef.current = 0;
              } else if (event.data === YT.PlayerState.ENDED) {
                advanceTrack(event.target);
              }
            },
            onError: (event) => {
              if (cancelled) return;
              errorCountRef.current += 1;
              if (errorCountRef.current <= AMBIENT_TRACK_IDS.length) {
                advanceTrack(event.target);
              }
            },
          },
        });

        playerRef.current = player;
      })
      .catch(() => {
        // Ignore gracefully if external script is blocked
      });

    return () => {
      cancelled = true;
      firstGestureCleanup?.();
      try {
        playerRef.current?.destroy();
      } catch {
        // Ignore destroy errors during unmount
      }
      playerRef.current = null;
      isReadyRef.current = false;
    };
  }, []);

  // Sync mute state changes from navbar button
  useEffect(() => {
    const player = playerRef.current;
    if (!player || !isReadyRef.current) return;

    try {
      if (isMuted) {
        player.mute();
      } else {
        player.unMute();
        player.setVolume(45);
        player.playVideo();
      }
    } catch {
      // Ignore if player isn't ready
    }
  }, [isMuted]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed -bottom-10 -left-10 h-px w-px overflow-hidden opacity-0"
    />
  );
}
