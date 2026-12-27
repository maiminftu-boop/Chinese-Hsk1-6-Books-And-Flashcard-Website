"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import {
  defaultProgress,
  mergeProgress,
  progressKey,
  sanitizeProgress,
} from "@/lib/progress/storage";

const GUEST_KEY = "mandarin-flow-guest-session";

export function usePersistentProgress() {
  const { user, loading: authLoading } = useAuth();
  const [progress, setProgress] = useState(defaultProgress());
  const [syncStatus, setSyncStatus] = useState("loading");
  const [storageKey, setStorageKey] = useState(null);
  // Nothing is uploaded until the saved copy has been read, so a new device
  // cannot replace an account's history with an empty one.
  const remoteLoaded = useRef(false);

  useEffect(() => {
    let cancelled = false;

    async function loadProgress() {
      setSyncStatus("loading");
      if (authLoading) return;

      if (!user) {
        // Guest mode: local storage only, no remote cloud sync
        if (cancelled) return;
        setStorageKey(GUEST_KEY);
        const local = loadLocalProgress(GUEST_KEY);
        setProgress(local);
        setSyncStatus("guest");
        return;
      }

      // Logged in user: load from local cache + remote Supabase
      const key = accountProgressKey(user.id);
      remoteLoaded.current = false;
      const local = takeGuestProgress(key);
      if (cancelled) return;
      setStorageKey(key);
      setProgress(local);
      setSyncStatus("local");

      try {
        const response = await fetch("/api/progress", {
          cache: "no-store",
        });
        if (!response.ok) {
          if (!cancelled) setSyncStatus("local");
          return;
        }
        const data = await response.json();
        if (cancelled) return;
        // Read again: cards may have been rated while this was loading.
        const merged = mergeProgress(loadLocalProgress(key), data.progress);
        remoteLoaded.current = true;
        saveLocalProgress(key, merged);
        setProgress(merged);
        setSyncStatus("synced");
        if (JSON.stringify(merged) !== JSON.stringify(data.progress)) {
          await saveRemoteProgress(user.id, merged);
        }
      } catch {
        if (!cancelled) setSyncStatus("local");
      }
    }

    loadProgress();
    return () => {
      cancelled = true;
    };
  }, [user, authLoading]);

  const saveProgress = useCallback(
    (nextProgress) => {
      const activeKey =
        storageKey || (user ? accountProgressKey(user.id) : GUEST_KEY);

      setProgress((current) => {
        const next =
          typeof nextProgress === "function"
            ? sanitizeProgress(nextProgress(current))
            : sanitizeProgress(nextProgress);
        const withDate = {
          ...next,
          lastStudiedDate: new Date().toISOString(),
        };
        saveLocalProgress(activeKey, withDate);
        if (user && !remoteLoaded.current) {
          setSyncStatus("local");
        } else if (user) {
          setSyncStatus("syncing");
          saveRemoteProgress(user.id, withDate)
            .then((synced) => setSyncStatus(synced ? "synced" : "local"))
            .catch(() => setSyncStatus("local"));
        } else {
          setSyncStatus("guest");
        }
        return withDate;
      });
    },
    [user, storageKey],
  );

  return {
    progress,
    saveProgress,
    syncStatus,
    userId: user?.id || null,
    isGuest: !user,
  };
}

function loadLocalProgress(key) {
  try {
    const saved = window.localStorage.getItem(key);
    return saved ? sanitizeProgress(JSON.parse(saved)) : defaultProgress();
  } catch {
    return defaultProgress();
  }
}

// Cards studied before logging in move into the account.
function takeGuestProgress(accountKey) {
  const account = loadLocalProgress(accountKey);
  try {
    const saved = window.localStorage.getItem(GUEST_KEY);
    if (!saved) return account;
    const merged = mergeProgress(account, JSON.parse(saved));
    saveLocalProgress(accountKey, merged);
    window.localStorage.removeItem(GUEST_KEY);
    return merged;
  } catch {
    return account;
  }
}

function saveLocalProgress(key, progress) {
  try {
    window.localStorage.setItem(key, JSON.stringify(progress));
  } catch {}
}

function accountProgressKey(userId) {
  return `${progressKey}:account:${userId}`;
}

async function saveRemoteProgress(userId, progress) {
  if (!userId) return false;
  const response = await fetch("/api/progress", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ progress }),
  });
  if (!response.ok) return false;
  await response.json();
  return true;
}
