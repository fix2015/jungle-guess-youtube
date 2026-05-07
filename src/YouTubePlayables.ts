/**
 * YouTube Playables SDK wrapper.
 * When running outside YouTube (local dev), all calls are no-ops or use localStorage fallback.
 */

declare global {
  interface Window {
    ytgame?: {
      IN_PLAYABLES_ENV: boolean;
      game: {
        firstFrameReady: () => void;
        gameReady: () => void;
        loadData: () => Promise<string>;
        saveData: (data: string) => Promise<void>;
      };
      engagement: {
        sendScore: (value: number) => void;
      };
      system: {
        getLanguage: () => string;
        isAudioEnabled: () => boolean;
        onAudioEnabledChange: (cb: (enabled: boolean) => void) => void;
        onPause: (cb: () => void) => void;
        onResume: (cb: () => void) => void;
      };
      health: {
        logError: (msg: string) => void;
        logWarning: (msg: string) => void;
      };
    };
  }
}

const STORAGE_KEY = 'jungleguess-yt-save';

let dataLoaded = false;

function isYouTube(): boolean {
  return !!window.ytgame?.IN_PLAYABLES_ENV;
}

export function firstFrameReady(): void {
  if (isYouTube()) {
    window.ytgame!.game.firstFrameReady();
  }
}

export function gameReady(): void {
  if (isYouTube()) {
    window.ytgame!.game.gameReady();
  }
}

export async function loadData(): Promise<string | null> {
  try {
    if (isYouTube()) {
      const data = await window.ytgame!.game.loadData();
      dataLoaded = true;
      return data || null;
    }
    dataLoaded = true;
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    dataLoaded = true;
    return null;
  }
}

export async function saveData(data: string): Promise<void> {
  if (!dataLoaded) {
    await loadData();
  }
  try {
    if (isYouTube()) {
      await window.ytgame!.game.saveData(data);
    } else {
      localStorage.setItem(STORAGE_KEY, data);
    }
  } catch (e) {
    console.warn('Save failed:', e);
  }
}

export function sendScore(value: number): void {
  if (isYouTube()) {
    window.ytgame!.engagement.sendScore(value);
  }
}

export function isAudioEnabled(): boolean {
  if (isYouTube()) {
    return window.ytgame!.system.isAudioEnabled();
  }
  return true;
}

export function onAudioEnabledChange(cb: (enabled: boolean) => void): void {
  if (isYouTube()) {
    window.ytgame!.system.onAudioEnabledChange(cb);
  }
}

export function onPause(cb: () => void): void {
  if (isYouTube()) {
    window.ytgame!.system.onPause(cb);
  }
}

export function onResume(cb: () => void): void {
  if (isYouTube()) {
    window.ytgame!.system.onResume(cb);
  }
}
