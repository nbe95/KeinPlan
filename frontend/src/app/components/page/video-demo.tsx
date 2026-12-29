"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FaCirclePlay } from "react-icons/fa6";
import { IconButton } from "../icon-button";

const VIDEO_SRC = "/keinplan-mobile.mp4";
const FADE_DURATION_MS = 150;

export const VideoDemo = () => {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const unmountTimer = useRef<number | undefined>(undefined);

  const onOpen = () => {
    window.clearTimeout(unmountTimer.current);
    setMounted(true);
    window.requestAnimationFrame(() => setVisible(true));
  };

  const onClose = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
    setVisible(false);
    unmountTimer.current = window.setTimeout(() => setMounted(false), FADE_DURATION_MS);
  }, []);

  useEffect(() => () => window.clearTimeout(unmountTimer.current), []);

  useEffect(() => {
    if (!mounted) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [mounted, onClose]);

  return (
    <>
      <IconButton variant="outline-primary" icon={FaCirclePlay} className="my-3" onClick={onOpen}>
        Demo-Video
      </IconButton>

      {mounted && (
        <div
          className={`fade ${visible ? "show" : ""} position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3`}
          style={{ zIndex: 1055, backgroundColor: "rgba(0, 0, 0, 0.85)" }}
          onClick={onClose}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Demo-Video: KeinPlan auf dem Smartphone"
            className="text-center"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="position-relative d-inline-block">
              <video
                ref={videoRef}
                src={VIDEO_SRC}
                controls
                autoPlay
                playsInline
                className="rounded-3 shadow bg-black d-block"
                style={{ maxHeight: "calc(100vh - 220px)", maxWidth: "100%", width: "auto" }}
              >
                Dein Browser unterstützt das Abspielen von Videos nicht.
              </video>
              <button
                ref={closeRef}
                type="button"
                className="btn-close btn-close-white position-absolute top-0 end-0 m-2"
                aria-label="Schließen"
                onClick={onClose}
              />
            </div>
            <p className="fs-5 text-white mt-3 mb-0">
              In 32 Sekunden zur fertig abgeschickten Stundenliste. Sogar auf dem Handy.
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default VideoDemo;
