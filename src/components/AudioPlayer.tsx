import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, BookOpen, Music as MusicIcon } from 'lucide-react';
import { AUDIOBOOKS } from '../presets';

const TRACKS = [
  { 
    name: 'Kapa Biosphere (Cozy Study Bop)', 
    artist: 'Anitek (ONECTRADES Special Choice)', 
    url: 'https://assets.codepen.io/4358584/Anitek_-_01_-_Kapa_Biosphere.mp3',
    bpm: 72, 
    style: 'lofi' 
  },
  { 
    name: 'Across The Space (Deep Space Focus)', 
    artist: 'Anitek Lounge Records', 
    url: 'https://assets.codepen.io/4358584/Anitek_-_02_-_Across_The_Space.mp3',
    bpm: 66, 
    style: 'ambient' 
  },
  { 
    name: 'Warm Memories (Coffee Shop Jazzhop)', 
    artist: 'Anitek Instrumental Sanctuary', 
    url: 'https://assets.codepen.io/4358584/Anitek_-_03_-_Memories.mp3',
    bpm: 78, 
    style: 'beats' 
  },
  { 
    name: 'Spring Dreams (Bright Motivation)', 
    artist: 'Anitek Mood Lifter', 
    url: 'https://assets.codepen.io/4358584/Anitek_-_04_-_Spring_1.mp3',
    bpm: 80, 
    style: 'calm' 
  },
];

const EXTENDED_LOFI_STREAMS = [
  {
    title: "Lofi Girl Study & Focus Stream",
    author: "Lofi Girl Live Broadcast",
    duration: "Live Stream / 3 Hours",
    url: "https://streaming.radio.co/s5c317514a/listen",
    isStream: true,
    thumb: "https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=500&auto=format&fit=crop&q=60"
  },
  {
    title: "1 A.M Jazz & Cafe Study Session",
    author: "Zeno Chill Cafe Live",
    duration: "Live Stream / 2 Hours",
    url: "https://stream.zeno.fm/037a3vny3v8uv",
    isStream: true,
    thumb: "https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=500&auto=format&fit=crop&q=60"
  },
  {
    title: "Cozy Study Rain Lofi Station",
    author: "Lofi Rain & Focus Live",
    duration: "Live Stream / 2 Hours",
    url: "https://stream.zeno.fm/f3by77b7g0eux",
    isStream: true,
    thumb: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=500&auto=format&fit=crop&q=60"
  },
  {
    title: "Deep Focus Ambient Coding Waves",
    author: "Synthwave Beats Live Station",
    duration: "Live Stream / 3 Hours",
    url: "https://stream.zeno.fm/f1ga42eh7eeux",
    isStream: true,
    thumb: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=500&auto=format&fit=crop&q=60"
  }
];

export function AudioPlayer() {
  const [activeTab, setActiveTab] = useState<'lofi' | 'books'>('lofi');
  const [trackIdx, setTrackIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [activeLongLofiIdx, setActiveLongLofiIdx] = useState<number | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = activeLongLofiIdx !== null 
    ? {
        name: EXTENDED_LOFI_STREAMS[activeLongLofiIdx].title,
        artist: EXTENDED_LOFI_STREAMS[activeLongLofiIdx].author,
        url: EXTENDED_LOFI_STREAMS[activeLongLofiIdx].url,
        isStream: EXTENDED_LOFI_STREAMS[activeLongLofiIdx].isStream,
      }
    : {
        ...TRACKS[trackIdx],
        isStream: false,
      };

  useEffect(() => {
    // Create audio element
    const audio = new Audio(currentTrack.url);
    audio.loop = !currentTrack.isStream;
    audio.volume = volume;
    audioRef.current = audio;

    // Listeners
    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };
    const onLoadedMetadata = () => {
      setDuration(audio.duration || 0);
    };
    const onEnded = () => {
      if (activeLongLofiIdx === null) {
        handleNext();
      }
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('ended', onEnded);

    // If it was already playing, start playing this track
    if (isPlaying) {
      audio.play().catch((err) => console.log('Autoplay blocked:', err));
    }

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('ended', onEnded);
      audioRef.current = null;
    };
  }, [currentTrack.url]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const toggleMusic = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch((err) => console.log('Playback error:', err));
    }
  };

  const handleNext = () => {
    if (activeLongLofiIdx !== null) {
      setActiveLongLofiIdx((prev) => (prev! + 1) % EXTENDED_LOFI_STREAMS.length);
    } else {
      setTrackIdx((prev) => (prev + 1) % TRACKS.length);
    }
  };

  const handlePrev = () => {
    if (activeLongLofiIdx !== null) {
      setActiveLongLofiIdx((prev) => (prev! - 1 + EXTENDED_LOFI_STREAMS.length) % EXTENDED_LOFI_STREAMS.length);
    } else {
      setTrackIdx((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    }
  };

  const formatTime = (secs: number) => {
    if (isNaN(secs)) return '0:00';
    const mins = Math.floor(secs / 60);
    const remainingSecs = Math.floor(secs % 60);
    return `${mins}:${remainingSecs < 10 ? '0' : ''}${remainingSecs}`;
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current || duration === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = clickX / rect.width;
    const newTime = percentage * duration;
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  // Audiobooks state
  const [activeBookIdx, setActiveBookIdx] = useState<number | null>(null);

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6" id="onectrades-audiospace">
      <div className="flex gap-4 border-b border-gray-800 pb-4 mb-6">
        <button
          id="tab-btn-lofi"
          onClick={() => setActiveTab('lofi')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
            activeTab === 'lofi' ? 'bg-emerald-500 text-gray-950 font-black' : 'text-gray-400 hover:text-gray-100 hover:bg-gray-800'
          }`}
        >
          <MusicIcon className="w-4 h-4" /> Lo-Fi Focus Beats
        </button>
        <button
          id="tab-btn-audiobooks"
          onClick={() => setActiveTab('books')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
            activeTab === 'books' ? 'bg-emerald-500 text-gray-950 font-black' : 'text-gray-400 hover:text-gray-100 hover:bg-gray-800'
          }`}
        >
          <BookOpen className="w-4 h-4" /> Audiobooks
        </button>
      </div>

      {activeTab === 'lofi' ? (
        <div className="space-y-6 max-w-lg mx-auto">
          {/* Main MP3 Focus Player */}
          <div className="flex flex-col items-center gap-4 text-center bg-gray-950/40 p-5 rounded-2xl border border-gray-850">
            <div>
              <span className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded border tracking-wider mb-2 inline-block ${
                currentTrack.isStream 
                  ? "bg-red-500/10 text-red-400 border-red-500/20" 
                  : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
              }`}>
                {currentTrack.isStream ? "🔴 Live Station" : "🎵 Local Channel"}
              </span>
              <h3 className="font-bold text-base text-gray-100 uppercase tracking-tight font-sans" id="onectrades-track-name">{currentTrack.name}</h3>
              <p className="text-xs text-gray-400" id="onectrades-track-artist">{currentTrack.artist}</p>
            </div>

            <div className="flex items-center gap-4">
              <button
                id="prev-track-btn"
                onClick={handlePrev}
                className="p-2.5 bg-gray-900 rounded-full border border-gray-800 hover:border-emerald-500 text-gray-400 transition-all cursor-pointer"
              >
                <SkipBack className="w-4 h-4" />
              </button>
              <button
                id="play-pause-track-btn"
                onClick={toggleMusic}
                className={`p-4 rounded-full text-gray-950 font-bold transition-all cursor-pointer ${
                  currentTrack.isStream 
                    ? "bg-red-500 hover:bg-red-400 shadow-md shadow-red-500/20" 
                    : "bg-emerald-500 hover:bg-emerald-400 shadow-md shadow-emerald-500/20"
                }`}
              >
                {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
              </button>
              <button
                id="next-track-btn"
                onClick={handleNext}
                className="p-2.5 bg-gray-900 rounded-full border border-gray-800 hover:border-emerald-500 text-gray-400 transition-all cursor-pointer"
              >
                <SkipForward className="w-4 h-4" />
              </button>
            </div>

            {/* Progress bar */}
            <div className="w-full">
              <div 
                id="interactive-progress-bar-container"
                onClick={currentTrack.isStream ? undefined : handleProgressClick}
                className={`bg-gray-800 h-1.5 rounded-full overflow-hidden relative ${
                  currentTrack.isStream ? 'opacity-50' : 'cursor-pointer hover:opacity-90'
                }`}
              >
                <div 
                  className={`h-full transition-all ${
                    currentTrack.isStream ? 'bg-red-500 w-full animate-pulse' : 'bg-emerald-500'
                  }`} 
                  style={{ width: currentTrack.isStream ? '100%' : `${progressPercent}%` }} 
                />
              </div>
              <div className="flex justify-between text-[10px] text-gray-500 mt-1.5 font-mono">
                {currentTrack.isStream ? (
                  <>
                    <span id="current-playback-time" className="text-red-400 font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping" />
                      LIVE
                    </span>
                    <span id="total-playback-duration" className="text-gray-400">📡 Continuous Focus Station</span>
                  </>
                ) : (
                  <>
                    <span id="current-playback-time">{formatTime(currentTime)}</span>
                    <span id="total-playback-duration">{formatTime(duration)}</span>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 w-44 mt-1 text-[10px] text-gray-500">
              <Volume2 className="w-3.5 h-3.5 text-gray-400" />
              <input
                id="audio-volume-slider"
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="w-full accent-emerald-500 bg-gray-800 h-1 rounded-lg cursor-pointer"
              />
            </div>
          </div>

          {/* EXTENDED 2-HOUR & 3-HOUR LO-FI SESSIONS */}
          <div className="border-t border-gray-800 pt-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                  ✨ Multi-Hour Study Lofi Live 🎧
                </h4>
                <p className="text-[10px] text-gray-400">ምርጥ የ 2 ሰዓት እና የ 3 ሰዓት ረጅም እይታ ያላቸው ሙዚቃዎች</p>
              </div>
              {activeLongLofiIdx !== null && (
                <button
                  onClick={() => {
                    setActiveLongLofiIdx(null);
                    setIsPlaying(true);
                  }}
                  className="text-[9px] bg-emerald-950/50 text-emerald-400 hover:bg-emerald-900/50 hover:text-emerald-100 border border-emerald-900/40 px-2.5 py-1 rounded transition-all cursor-pointer font-sans font-bold"
                >
                  ✕ Switch to Tracks
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {EXTENDED_LOFI_STREAMS.map((item, idx) => {
                const isCurrent = activeLongLofiIdx === idx;
                return (
                  <button
                    key={idx}
                    onClick={() => {
                      setActiveLongLofiIdx(idx);
                      setIsPlaying(true);
                    }}
                    className={`p-3 rounded-xl border text-left transition-all flex flex-col gap-1.5 relative overflow-hidden group hover:scale-[1.01] ${
                      isCurrent 
                        ? 'bg-red-500/10 border-red-500/65 text-white' 
                        : 'bg-gray-950/40 border-gray-850 text-gray-400 hover:text-gray-100 hover:border-gray-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-12 h-12 rounded-lg bg-gray-900 border border-gray-800 overflow-hidden shrink-0 relative">
                        <img 
                          src={item.thumb} 
                          alt="" 
                          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-all transition-transform duration-500 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                          {isCurrent && isPlaying ? (
                            <Pause className="w-3.5 h-3.5 text-red-400 drop-shadow animate-pulse" />
                          ) : (
                            <Play className="w-3.5 h-3.5 text-white drop-shadow" />
                          )}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h5 className={`text-[11px] font-bold line-clamp-1 transition-colors ${
                          isCurrent ? 'text-red-400' : 'group-hover:text-emerald-300'
                        }`}>
                          {item.title}
                        </h5>
                        <p className="text-[9px] text-gray-500 truncate">{item.author}</p>
                        <span className={`text-[9px] font-mono font-bold px-1 rounded block mt-0.5 w-max ${
                          isCurrent 
                            ? 'text-red-400 bg-red-500/10'
                            : 'text-emerald-500 bg-emerald-500/5'
                        }`}>
                          ⏱ {item.duration}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Playlist list */}
          <div className="w-full border-t border-gray-800 pt-5">
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Short Ambient Beats Channels</p>
            <div className="flex flex-col gap-1.5">
              {TRACKS.map((t, idx) => (
                <button
                  id={`playlist-track-${idx}`}
                  key={idx}
                  onClick={() => {
                    setActiveLongLofiIdx(null); // Stop any long live session
                    setTrackIdx(idx);
                    setIsPlaying(true);
                  }}
                  className={`w-full text-left p-2.5 py-2 text-xs rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                    idx === trackIdx && activeLongLofiIdx === null
                      ? 'bg-emerald-500/10 text-emerald-400 font-extrabold border-emerald-500/30' 
                      : 'bg-gray-950/20 text-gray-400 border-gray-850 hover:bg-gray-800/50 hover:text-gray-205'
                  }`}
                >
                  <span className="truncate">{t.name}</span>
                  <span className="text-[9px] text-gray-500 font-mono shrink-0">{t.bpm} BPM</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {AUDIOBOOKS.map((b, idx) => (
              <div
                id={`audiobook-card-${idx}`}
                key={idx}
                onClick={() => setActiveBookIdx(idx)}
                className={`p-3 bg-gray-800/40 border rounded-xl hover:border-emerald-500/50 transition-all cursor-pointer flex flex-col gap-1 ${
                  idx === activeBookIdx ? 'border-emerald-500 bg-gray-850' : 'border-gray-800'
                }`}
              >
                <img
                  src={b.thumb}
                  alt={b.title}
                  className="w-full h-24 object-cover rounded-lg bg-gray-900 border border-gray-800 mb-1"
                  onError={(e) => {
                    (e.target as any).style.display = 'none';
                  }}
                />
                <h4 className="text-xs font-bold text-gray-200 line-clamp-1">{b.title}</h4>
                <p className="text-[10px] text-gray-400">{b.author}</p>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-[9px] text-emerald-400 font-semibold">⏱ {b.duration}</span>
                  <span className="text-[10px] text-emerald-500 font-bold hover:underline flex items-center gap-1">▶ Listen</span>
                </div>
              </div>
            ))}
          </div>

          {activeBookIdx !== null && (
            <div className="mt-6 border-t border-gray-800 pt-6">
              <div className="flex justify-between items-center mb-3">
                <div>
                  <h4 className="text-sm font-bold text-gray-100">{AUDIOBOOKS[activeBookIdx].title}</h4>
                  <p className="text-xs text-gray-400">{AUDIOBOOKS[activeBookIdx].author}</p>
                </div>
                <button
                  id="close-audiobook-btn"
                  onClick={() => setActiveBookIdx(null)}
                  className="p-1 px-3 bg-gray-800 hover:bg-gray-700 text-xs border border-gray-700 rounded-lg text-gray-400 hover:text-gray-100 transition-all cursor-pointer"
                >
                  ✕ Close
                </button>
              </div>
              <div className="relative aspect-video rounded-xl overflow-hidden border border-gray-800 shadow-xl">
                <iframe
                  title="Audiobook Player"
                  src={`https://www.youtube.com/embed/${AUDIOBOOKS[activeBookIdx].videoId}?autoplay=1`}
                  allow="autoplay; encrypted-media"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full border-none"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
