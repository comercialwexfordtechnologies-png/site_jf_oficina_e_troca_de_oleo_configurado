import { useSyncExternalStore } from 'react';
import { engineSound } from './EngineSound';

/** Estado do ronco (ligado/volume) compartilhado entre todos os controles da página */
export function useEngineAudio() {
  const { enabled, volume } = useSyncExternalStore(engineSound.subscribe, engineSound.getSnapshot, engineSound.getSnapshot);
  return {
    enabled,
    volume,
    toggle: () => engineSound.toggle().catch(() => undefined),
    setVolume: (v: number) => {
      engineSound.setVolume(v);
      if (!engineSound.isEnabled && v > 0) engineSound.enable().catch(() => undefined);
    },
  };
}
