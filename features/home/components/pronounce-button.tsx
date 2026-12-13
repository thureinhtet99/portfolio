"use client";

import { cn } from "@/lib/utils";
import { Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Props = {
  /** Audio file of the name being said, e.g. "/pronounce.mp3" in public/. */
  src: string;
  className?: string;
};

/**
 * Plays a short recording of the name. Each press starts it from the
 * beginning. Hides itself if the file is missing or can't be played, so a
 * missing recording never leaves a dead button.
 */
export function PronounceButton({ src, className }: Props) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  // Created on the client, not rendered as <audio>: a server-rendered element
  // starts loading before hydration, so a 404 would fire its error event
  // before React is listening and the button would never hide.
  useEffect(() => {
    const audio = new Audio();
    const onPlay = () => setIsPlaying(true);
    const onStop = () => setIsPlaying(false);
    const onError = () => setUnavailable(true);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onStop);
    audio.addEventListener("ended", onStop);
    audio.addEventListener("error", onError);
    audio.preload = "metadata";
    audio.src = src;
    audioRef.current = audio;

    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onStop);
      audio.removeEventListener("ended", onStop);
      audio.removeEventListener("error", onError);
      audio.pause();
      audioRef.current = null;
    };
  }, [src]);

  if (unavailable) return null;

  const play = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    try {
      await audio.play();
    } catch (error) {
      // NotAllowedError (autoplay policy) can't happen on a click; anything
      // else means the file can't be played.
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setUnavailable(true);
      }
    }
  };

  return (
    <button
      type="button"
      onClick={play}
      aria-label="Play name pronunciation"
      className={cn(
        "cursor-pointer rounded-sm transition-colors hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
        className,
        // Stay visible while it plays, even if the caller hides it until hover.
        isPlaying && "text-primary opacity-100",
      )}
    >
      <Volume2 size={26} aria-hidden="true" />
    </button>
  );
}
