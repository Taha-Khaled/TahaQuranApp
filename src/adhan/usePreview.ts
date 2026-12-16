import { useCallback, useEffect, useState } from 'react';
import TahaAdhan from './NativeTahaAdhan';
import type { VoiceId } from './voices';

/**
 * One voice preview at a time (S22 «اسمع», S24 play buttons; FR-019). Tapping the playing voice
 * stops it; leaving the screen stops it.
 */
export function usePreview() {
  const [playing, setPlaying] = useState<VoiceId | null>(null);

  useEffect(() => {
    const sub = TahaAdhan.onPreviewEnded(({ voice }) =>
      setPlaying(current => (current === voice ? null : current)),
    );
    return () => {
      sub.remove();
      TahaAdhan.stopPreview();
    };
  }, []);

  const toggle = useCallback((voice: VoiceId) => {
    setPlaying(current => {
      if (current === voice) {
        TahaAdhan.stopPreview();
        return null;
      }
      TahaAdhan.playPreview(voice);
      return voice;
    });
  }, []);

  const stop = useCallback(() => {
    TahaAdhan.stopPreview();
    setPlaying(null);
  }, []);

  return { playing, toggle, stop };
}
