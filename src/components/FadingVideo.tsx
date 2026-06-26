/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, CSSProperties } from "react";

interface FadingVideoProps {
  src: string;
  className?: string;
  style?: CSSProperties;
}

const FADE_MS = 500;
const FADE_OUT_LEAD = 0.55; // seconds before end to trigger fade out

export default function FadingVideo({ src, className, style }: FadingVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const rAFIdRef = useRef<number | null>(null);
  const fadingOutRef = useRef<boolean>(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Initially hide
    video.style.opacity = "0";

    const fadeTo = (target: number, duration: number = FADE_MS) => {
      if (rAFIdRef.current !== null) {
        cancelAnimationFrame(rAFIdRef.current);
      }

      let startTime: number | null = null;
      const initialOpacity = parseFloat(video.style.opacity) || 0;
      const diff = target - initialOpacity;

      const step = (timestamp: number) => {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const currentOpacity = initialOpacity + diff * progress;
        
        video.style.opacity = currentOpacity.toFixed(4);

        if (progress < 1) {
          rAFIdRef.current = requestAnimationFrame(step);
        }
      };

      rAFIdRef.current = requestAnimationFrame(step);
    };

    const handleLoadedData = () => {
      video.style.opacity = "0";
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.then(() => {
          fadeTo(1);
        }).catch((err) => {
          console.log("Auto-play was blocked or failed:", err);
        });
      } else {
        fadeTo(1);
      }
    };

    const handleTimeUpdate = () => {
      const duration = video.duration;
      const currentTime = video.currentTime;
      if (!duration || isNaN(duration)) return;

      if (!fadingOutRef.current && (duration - currentTime <= FADE_OUT_LEAD) && (duration - currentTime > 0)) {
        fadingOutRef.current = true;
        fadeTo(0);
      }
    };

    const handleEnded = () => {
      video.style.opacity = "0";
      setTimeout(() => {
        if (!videoRef.current) return;
        videoRef.current.currentTime = 0;
        const playPromise = videoRef.current.play();
        
        const resumeLoop = () => {
          fadingOutRef.current = false;
          fadeTo(1);
        };

        if (playPromise !== undefined) {
          playPromise.then(resumeLoop).catch((err) => {
            console.log("Loop play failed:", err);
          });
        } else {
          resumeLoop();
        }
      }, 100);
    };

    video.addEventListener("loadeddata", handleLoadedData);
    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("ended", handleEnded);

    // If source is already cached/loaded
    if (video.readyState >= 3) {
      handleLoadedData();
    }

    return () => {
      if (rAFIdRef.current !== null) {
        cancelAnimationFrame(rAFIdRef.current);
      }
      video.removeEventListener("loadeddata", handleLoadedData);
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("ended", handleEnded);
    };
  }, [src]);

  return (
    <video
      ref={videoRef}
      src={src}
      className={className}
      style={{
        ...style,
        transition: "none", // strictly no CSS transitions for opacity/fade
      }}
      muted
      playsInline
      preload="auto"
    />
  );
}
