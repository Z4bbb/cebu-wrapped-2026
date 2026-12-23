import { createContext, useContext } from 'react';

export type Memory = '' | 'yes' | 'forgot' | 'new';
/** What scenes share. The page view uses these defaults: every answer shown, nothing to operate. */
export interface StoryState {
  page: boolean;
  /** The reader's answer to a scene's question: '' until answered, 'none' when they moved on without guessing. */
  answer: (scene: string) => string;
  setAnswer: (scene: string, value: string) => void;
  /** What the reader said about a chapter. Kept in this tab only. */
  memory: (chapter: number) => Memory;
  remember: (chapter: number, value: Memory) => void;
  next: () => void;
  /** Go back to the start of a chapter. */
  visit: (chapter: number) => void;
  /** Start the story turning its own pages, from the next scene. */
  play: () => void;
  /** The pages are turning themselves. */
  playing: boolean;
}

export const StoryContext = createContext<StoryState>({ page: true, answer: () => 'none', setAnswer: () => {}, memory: () => '', remember: () => {}, next: () => {}, visit: () => {}, play: () => {}, playing: false });
export const useStory = () => useContext(StoryContext);
