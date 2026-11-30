"use client";
// נגן גלובלי (הועתק מאתר ישיבת מעלות): חי ב-layout ולכן ממשיך לנגן במעבר בין דפים.
// באתר הזה כל השמע הוא מיוטיוב (אין קובצי MP3), ולכן הוא מנגן את הסרטון במצב שמע.
// מנגן MP3 כשיש לשיעור קובץ שמע (גם במסך נעול), אחרת את הסרטון ביוטיוב במצב שמע.
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { getListening as getProgress, saveListening as saveProgress } from "@/lib/learning";

const PlayerContext = createContext(null);
export const usePlayer = () => useContext(PlayerContext);

export const RATES = [1, 1.25, 1.5, 1.75, 2];

function youtubeId(url) {
  const m = url?.match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : null;
}

// טוען את ה-API של יוטיוב פעם אחת
let ytReady = null;
function loadYouTube() {
  if (ytReady) return ytReady;
  ytReady = new Promise((resolve) => {
    if (window.YT?.Player) return resolve(window.YT);
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve(window.YT);
    };
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(tag);
  });
  return ytReady;
}

export default function PlayerProvider({ children }) {
  const [lesson, setLesson] = useState(null); // { id, title, rabbiName, thumbnail, url, audioUrl }
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRateState] = useState(1);
  const [sleepAt, setSleepAt] = useState(null); // זמן (ms) לעצירה
  const [sleepLeft, setSleepLeft] = useState(null); // דקות שנשארו, לתצוגה

  const audioRef = useRef(null);
  const ytRef = useRef(null);
  const ytHostRef = useRef(null);
  const engineRef = useRef(null); // "audio" | "youtube"
  const lessonRef = useRef(null);
  const lastSaveRef = useRef(0);

  // ממשק אחיד לשני המנועים
  const engine = useCallback(() => {
    if (engineRef.current === "audio") {
      const a = audioRef.current;
      return {
        play: () => a.play(),
        pause: () => a.pause(),
        seek: (t) => (a.currentTime = t),
        time: () => a.currentTime || 0,
        duration: () => a.duration || 0,
        setRate: (r) => (a.playbackRate = r),
      };
    }
    const y = ytRef.current;
    return {
      play: () => y?.playVideo(),
      pause: () => y?.pauseVideo(),
      seek: (t) => y?.seekTo(t, true),
      time: () => y?.getCurrentTime?.() || 0,
      duration: () => y?.getDuration?.() || 0,
      setRate: (r) => y?.setPlaybackRate(r),
    };
  }, []);

  const persist = useCallback(
    (force) => {
      const l = lessonRef.current;
      if (!l) return;
      const now = Date.now();
      if (!force && now - lastSaveRef.current < 5000) return;
      lastSaveRef.current = now;
      const e = engine();
      saveProgress(l, e.time(), e.duration());
    },
    [engine]
  );

  // התחלת שיעור (או המשך אם זה אותו שיעור). startAt: שניות, למשל מחותמת זמן בתמלול
  const play = useCallback(
    async (next, startAt) => {
      if (lessonRef.current?.id === next.id) {
        if (startAt != null) engine().seek(startAt);
        engine().play();
        return;
      }
      persist(true);
      engine().pause?.();
      lessonRef.current = next;
      setLesson(next);
      setTime(0);
      setDuration(0);
      setLoading(true);
      const resumeAt = startAt ?? (getProgress(next.id)?.t || 0);

      if (next.audioUrl) {
        engineRef.current = "audio";
        ytRef.current?.stopVideo?.();
        const a = audioRef.current;
        a.src = next.audioUrl;
        a.playbackRate = rate;
        a.currentTime = resumeAt;
        a.play().catch(() => setLoading(false));
      } else {
        const id = youtubeId(next.url);
        if (!id) return setLoading(false);
        engineRef.current = "youtube";
        audioRef.current?.pause();
        const YT = await loadYouTube();
        if (!ytRef.current) {
          ytRef.current = new YT.Player(ytHostRef.current, {
            height: "1",
            width: "1",
            videoId: id,
            playerVars: { autoplay: 1, controls: 0, start: Math.floor(resumeAt), playsinline: 1 },
            events: {
              onReady: (e) => {
                e.target.setPlaybackRate(rate);
                e.target.playVideo();
              },
              onStateChange: (e) => {
                const S = window.YT.PlayerState;
                if (e.data === S.PLAYING) {
                  setPlaying(true);
                  setLoading(false);
                } else if (e.data === S.PAUSED) {
                  setPlaying(false);
                  persist(true);
                } else if (e.data === S.ENDED) {
                  setPlaying(false);
                  persist(true);
                }
              },
            },
          });
        } else {
          ytRef.current.loadVideoById({ videoId: id, startSeconds: Math.floor(resumeAt) });
          ytRef.current.setPlaybackRate(rate);
        }
      }
    },
    [engine, persist, rate]
  );

  const toggle = useCallback(() => (playing ? engine().pause() : engine().play()), [playing, engine]);
  const seek = useCallback((t) => {
    engine().seek(Math.max(0, t));
    setTime(Math.max(0, t));
  }, [engine]);
  const skip = useCallback((delta) => seek(engine().time() + delta), [engine, seek]);
  const setRate = useCallback((r) => {
    setRateState(r);
    engine().setRate(r);
  }, [engine]);
  const close = useCallback(() => {
    persist(true);
    engine().pause();
    lessonRef.current = null;
    engineRef.current = null;
    setLesson(null);
    setPlaying(false);
    setSleepAt(null);
  }, [engine, persist]);

  // עדכון זמן, שמירת התקדמות וטיימר שינה
  useEffect(() => {
    if (!lesson) return;
    const id = setInterval(() => {
      const e = engine();
      setTime(e.time());
      setDuration(e.duration());
      if (playing) persist(false);
      if (sleepAt) {
        const left = sleepAt - Date.now();
        if (left <= 0) {
          e.pause();
          setSleepAt(null);
          setSleepLeft(null);
        } else setSleepLeft(Math.ceil(left / 60000));
      } else setSleepLeft(null);
    }, 500);
    return () => clearInterval(id);
  }, [lesson, playing, sleepAt, engine, persist]);

  // שמירה כשסוגרים את הלשונית
  useEffect(() => {
    const onHide = () => persist(true);
    window.addEventListener("pagehide", onHide);
    return () => window.removeEventListener("pagehide", onHide);
  }, [persist]);

  // פקדים במסך הנעול ובאוזניות
  useEffect(() => {
    if (!lesson || !("mediaSession" in navigator)) return;
    navigator.mediaSession.metadata = new window.MediaMetadata({
      title: lesson.title,
      artist: lesson.rabbiName || "צדקו יחדיו",
      album: "צדקו יחדיו – בית מדרש לאיחוד התלמודים",
      artwork: lesson.thumbnail ? [{ src: lesson.thumbnail, sizes: "480x360", type: "image/jpeg" }] : [],
    });
    const ms = navigator.mediaSession;
    ms.setActionHandler("play", () => engine().play());
    ms.setActionHandler("pause", () => engine().pause());
    ms.setActionHandler("seekbackward", () => skip(-15));
    ms.setActionHandler("seekforward", () => skip(15));
    return () => {
      ["play", "pause", "seekbackward", "seekforward"].forEach((a) => ms.setActionHandler(a, null));
    };
  }, [lesson, engine, skip]);

  const value = {
    lesson, playing, loading, time, duration, rate, sleepLeft,
    play, toggle, seek, skip, setRate, close, setSleepAt,
  };

  return (
    <PlayerContext.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        preload="none"
        onPlay={() => {
          setPlaying(true);
          setLoading(false);
        }}
        onPause={() => {
          setPlaying(false);
          persist(true);
        }}
        onEnded={() => persist(true)}
        onWaiting={() => setLoading(true)}
        onCanPlay={() => setLoading(false)}
        hidden
      />
      {/* נגן יוטיוב לשמע: קטן ומחוץ למסך */}
      <div aria-hidden="true" style={{ position: "fixed", left: -10, bottom: 0, width: 1, height: 1, overflow: "hidden" }}>
        <div ref={ytHostRef} />
      </div>
    </PlayerContext.Provider>
  );
}
