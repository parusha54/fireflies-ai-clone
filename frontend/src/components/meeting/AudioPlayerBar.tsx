"use client";

import { useEffect, useRef, useState } from "react";
import { useMediaStore } from "@/store/useMediaStore";
import { Play, Pause, Volume2 } from "lucide-react";

interface AudioPlayerBarProps {
    title: string;
    mediaUrl: string | null;
    durationSeconds: number;
}

export default function AudioPlayerBar({ title, mediaUrl, durationSeconds }: AudioPlayerBarProps) {
    const { 
        isPlaying, currentTime, seekTime,
        setIsPlaying, setCurrentTime, setDuration, clearSeek, seek
    } = useMediaStore();

    const audioRef = useRef<HTMLAudioElement>(null);
    const [playbackRate, setPlaybackRate] = useState(1);
    const [localTime, setLocalTime] = useState(0);

    // Sync Audio Element state with Zustand Store
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        if (isPlaying) {
            audio.play().catch(() => setIsPlaying(false));
        } else {
            audio.pause();
        }
    }, [isPlaying, setIsPlaying]);

    useEffect(() => {
        if (seekTime !== null && audioRef.current) {
            audioRef.current.currentTime = seekTime;
            setLocalTime(seekTime);
            setCurrentTime(seekTime);
            clearSeek();
        }
    }, [seekTime, setCurrentTime, clearSeek]);

    // Stop playback if current time exceeds meeting duration
    useEffect(() => {
        if (localTime >= durationSeconds && isPlaying) {
            setIsPlaying(false);
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current.currentTime = 0;
            }
            setLocalTime(0);
            setCurrentTime(0);
        }
    }, [localTime, isPlaying, durationSeconds, setIsPlaying, setCurrentTime]);

    const handleTimeUpdate = () => {
        if (audioRef.current) {
            const time = audioRef.current.currentTime;
            setLocalTime(time);
            setCurrentTime(time);
        }
    };

    const handleLoadedMetadata = () => {
        if (audioRef.current) {
            setDuration(audioRef.current.duration);
        }
    };

    const handleAudioEnded = () => {
        setIsPlaying(false);
        setLocalTime(0);
        setCurrentTime(0);
    };

    const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const width = rect.width;
        const newTime = (clickX / width) * durationSeconds;
        seek(newTime);
    };

    const cycleSpeed = () => {
        const rates = [1, 1.25, 1.5, 1.75, 2];
        const nextIndex = (rates.indexOf(playbackRate) + 1) % rates.length;
        const nextRate = rates[nextIndex];
        setPlaybackRate(nextRate);
        if (audioRef.current) {
            audioRef.current.playbackRate = nextRate;
        }
    };

    const formatTime = (time: number) => {
        if (isNaN(time)) return "00:00";
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
    };

    return (
        <div className="h-20 border-t border-border bg-surface flex flex-col justify-center px-8 relative z-10">
            {/* Audio Element (Hidden) */}
            <audio 
                ref={audioRef}
                src={mediaUrl || "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"}
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onEnded={handleAudioEnded}
            />

            {/* Progress Bar */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-border cursor-pointer group" onClick={handleProgressClick}>
                <div 
                    className="h-full bg-brand relative group-hover:bg-brand-hover transition-colors"
                    style={{ width: `${(localTime / (durationSeconds || 1)) * 100}%` }}
                >
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-brand border border-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </div>
            </div>

            <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="w-10 h-10 rounded-full bg-brand text-white flex items-center justify-center hover:bg-brand-hover transition-colors"
                    >
                        {isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
                    </button>
                    <div className="flex items-center gap-1">
                        <span className="text-xs font-mono text-foreground">{formatTime(localTime)}</span>
                        <span className="text-xs font-mono text-muted">/</span>
                        <span className="text-xs font-mono text-muted">{formatTime(durationSeconds)}</span>
                    </div>
                </div>

                <div className="text-center">
                    <p className="text-xs font-semibold text-foreground line-clamp-1">{title}</p>
                    <p className="text-[10px] text-muted">Synced playback with smart transcript seek</p>
                </div>

                <div className="flex items-center gap-4">
                    <button 
                        onClick={cycleSpeed}
                        className="px-2 py-1 bg-slate-100 hover:bg-slate-200 border border-border rounded text-[10px] font-mono text-muted hover:text-foreground transition-colors"
                    >
                        {playbackRate}x
                    </button>
                    <div className="flex items-center gap-2">
                        <Volume2 size={16} className="text-muted" />
                        <div className="w-20 h-1 bg-border rounded-full cursor-pointer relative">
                            <div className="absolute left-0 top-0 h-full w-2/3 bg-muted rounded-full"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
