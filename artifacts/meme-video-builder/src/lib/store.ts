import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { Segment, SegmentMediaType, SegmentVoiceChoice } from '@workspace/api-client-react';

export interface EditorState {
  projectId: number | null;
  name: string;
  introText: string;
  outroText: string;
  segments: Segment[];
  voiceProfileId: number | null;
  
  // Actions
  setProjectState: (state: Partial<Omit<EditorState, 'setProjectState' | 'addSegment' | 'updateSegment' | 'removeSegment' | 'moveSegment' | 'clearProject'>>) => void;
  addSegment: () => void;
  updateSegment: (id: string, updates: Partial<Segment>) => void;
  removeSegment: (id: string) => void;
  moveSegment: (id: string, direction: 'up' | 'down') => void;
  clearProject: () => void;
  loadProject: (project: any) => void;
}

const createEmptySegment = (): Segment => ({
  id: uuidv4(),
  character: '',
  model: '',
  voiceoverText: '',
  caption: '',
  innieLine: '',
  mediaUrl: '',
  mediaType: 'video' as SegmentMediaType,
  duration: 5,
  voiceChoice: 'none' as SegmentVoiceChoice,
});

export const useEditorStore = create<EditorState>()(
  persist(
    (set) => ({
      projectId: null,
      name: 'Untitled Meme Video',
      introText: '',
      outroText: '',
      segments: [createEmptySegment(), createEmptySegment(), createEmptySegment()],
      voiceProfileId: null,

      setProjectState: (updates) => set((state) => ({ ...state, ...updates })),
      
      addSegment: () => set((state) => ({
        segments: [...state.segments, createEmptySegment()]
      })),
      
      updateSegment: (id, updates) => set((state) => ({
        segments: state.segments.map(seg => 
          seg.id === id ? { ...seg, ...updates } : seg
        )
      })),
      
      removeSegment: (id) => set((state) => ({
        segments: state.segments.filter(seg => seg.id !== id)
      })),
      
      moveSegment: (id, direction) => set((state) => {
        const index = state.segments.findIndex(seg => seg.id === id);
        if (index < 0) return state;
        if (direction === 'up' && index === 0) return state;
        if (direction === 'down' && index === state.segments.length - 1) return state;
        
        const newSegments = [...state.segments];
        const targetIndex = direction === 'up' ? index - 1 : index + 1;
        
        // Swap
        [newSegments[index], newSegments[targetIndex]] = [newSegments[targetIndex], newSegments[index]];
        
        return { segments: newSegments };
      }),

      clearProject: () => set({
        projectId: null,
        name: 'Untitled Meme Video',
        introText: '',
        outroText: '',
        segments: [createEmptySegment(), createEmptySegment(), createEmptySegment()],
        voiceProfileId: null,
      }),

      loadProject: (project) => {
        try {
          const parsedSegments = JSON.parse(project.segments);
          set({
            projectId: project.id,
            name: project.name,
            introText: project.introText || '',
            outroText: project.outroText || '',
            segments: Array.isArray(parsedSegments) ? parsedSegments : [createEmptySegment()],
            voiceProfileId: project.voiceProfileId || null,
          });
        } catch (e) {
          console.error("Failed to parse project segments", e);
        }
      }
    }),
    {
      name: 'meme-video-builder-storage',
    }
  )
);
