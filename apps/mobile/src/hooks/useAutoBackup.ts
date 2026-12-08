import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { isBackupRunning, runBackup, type BackupProgress } from '../lib/backup';
import { isConfigured, type TelegramConfig } from '../lib/telegram';

/**
 * Opportunistic photo backup.
 *
 * There is no background service and no push wake-up. Uploads are attempted
 * when the app is open and something is waiting, which matches how the app is
 * actually used: the pilgrim opens it once a day to record, and that is the
 * moment to push yesterday's photos out. A failed attempt costs one request and
 * leaves the queue untouched for next time.
 */

const RETRY_COOLDOWN_MS = 60_000;

export function useAutoBackup({
  config,
  pendingCount,
  enabled,
  onFinished,
}: {
  config: Partial<TelegramConfig> | null;
  pendingCount: number;
  enabled: boolean;
  onFinished?: () => void;
}) {
  const [progress, setProgress] = useState<BackupProgress | null>(null);
  const [busy, setBusy] = useState(false);
  const lastAttemptRef = useRef(0);

  const start = useCallback(
    async (force = false) => {
      if (!isConfigured(config) || isBackupRunning()) return;
      if (pendingCount <= 0) return;

      const now = Date.now();
      if (!force && now - lastAttemptRef.current < RETRY_COOLDOWN_MS) return;
      lastAttemptRef.current = now;

      setBusy(true);
      setProgress(null);
      try {
        await runBackup(config, { onProgress: setProgress });
      } finally {
        setBusy(false);
        onFinished?.();
      }
    },
    [config, pendingCount, onFinished],
  );

  // Attempt once when the screen becomes active with work outstanding.
  useEffect(() => {
    if (!enabled) return;
    void start();
  }, [enabled, start]);

  // And again when the app returns from the background — often the moment the
  // phone has just reconnected to a network.
  useEffect(() => {
    if (!enabled) return;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void start();
    });
    return () => subscription.remove();
  }, [enabled, start]);

  return { busy, progress, start };
}
