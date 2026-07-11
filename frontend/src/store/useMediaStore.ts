import { create } from 'zustand';

interface MediaState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  seekTime: number | null;
  setIsPlaying: (isPlaying: boolean) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  seek: (time: number) => void;
  clearSeek: () => void;
}

export const useMediaStore = create<MediaState>((set) => ({
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  seekTime: null,
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setCurrentTime: (currentTime) => set({ currentTime }),
  setDuration: (duration) => set({ duration }),
  seek: (seekTime) => set({ seekTime }),
  clearSeek: () => set({ seekTime: null }),
}));
