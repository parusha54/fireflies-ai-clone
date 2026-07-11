import { create } from 'zustand';

interface UIState {
  isNewMeetingModalOpen: boolean;
  setNewMeetingModalOpen: (open: boolean) => void;
  isSidebarCollapsed: boolean;
  toggleSidebar: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  isNewMeetingModalOpen: false,
  setNewMeetingModalOpen: (open) => set({ isNewMeetingModalOpen: open }),
  isSidebarCollapsed: false,
  toggleSidebar: () => set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),
}));
