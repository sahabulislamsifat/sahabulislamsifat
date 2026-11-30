"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { AdminShellSnapshot } from "@/lib/admin-data";

export interface AdminRevisionState {
  draftRevision: number;
  liveRevision: number;
  hasUnpublished: boolean;
  publishedAt: string;
  hitsToday: number;
}

export interface AdminToastMessage {
  id: number;
  type: "success" | "error";
  text: string;
}

interface AdminWorkspaceContextValue {
  revision: AdminRevisionState;
  identity: AdminShellSnapshot["identity"];
  canSave: boolean;
  isDirty: boolean;
  isSaving: boolean;
  isPublishing: boolean;
  toast: AdminToastMessage | null;
  dismissToast: () => void;
  notify: (type: "success" | "error", text: string) => void;
  applyRevisionUpdate: (
    partial: Partial<AdminRevisionState>,
    nextIdentity?: AdminShellSnapshot["identity"]
  ) => void;
  registerEditorState: (config: {
    isDirty: boolean;
    onSave: () => Promise<void>;
  } | null) => void;
  triggerSave: () => Promise<void>;
  publishLive: () => Promise<boolean>;
}

const AdminWorkspaceContext =
  React.createContext<AdminWorkspaceContextValue | null>(null);

export function AdminWorkspaceProvider({
  initialSnapshot,
  children,
}: {
  initialSnapshot: AdminShellSnapshot;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [revision, setRevision] = React.useState<AdminRevisionState>({
    draftRevision: initialSnapshot.draftRevision,
    liveRevision: initialSnapshot.liveRevision,
    hasUnpublished: initialSnapshot.hasUnpublished,
    publishedAt: initialSnapshot.publishedAt,
    hitsToday: initialSnapshot.hitsToday,
  });
  const [identity, setIdentity] = React.useState(initialSnapshot.identity);
  const [isDirty, setIsDirty] = React.useState(false);
  const [hasSaveHandler, setHasSaveHandler] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isPublishing, setIsPublishing] = React.useState(false);
  const [toast, setToast] = React.useState<AdminToastMessage | null>(null);

  const saveHandlerRef = React.useRef<(() => Promise<void>) | null>(null);
  const toastTimerRef = React.useRef<number | null>(null);

  const dismissToast = React.useCallback(() => {
    setToast(null);
  }, []);

  const notify = React.useCallback((type: "success" | "error", text: string) => {
    setToast({ id: Date.now(), type, text });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 4200);
  }, []);

  React.useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const applyRevisionUpdate = React.useCallback(
    (
      partial: Partial<AdminRevisionState>,
      nextIdentity?: AdminShellSnapshot["identity"]
    ) => {
      setRevision((prev) => ({
        ...prev,
        ...partial,
      }));
      if (nextIdentity) {
        setIdentity(nextIdentity);
      }
    },
    []
  );

  const registerEditorState = React.useCallback(
    (
      config: {
        isDirty: boolean;
        onSave: () => Promise<void>;
      } | null
    ) => {
      if (!config) {
        saveHandlerRef.current = null;
        setHasSaveHandler(false);
        setIsDirty(false);
        return;
      }
      saveHandlerRef.current = config.onSave;
      setHasSaveHandler(true);
      setIsDirty(config.isDirty);
    },
    []
  );

  const triggerSave = React.useCallback(async () => {
    const handler = saveHandlerRef.current;
    if (!handler || isSaving) return;

    setIsSaving(true);
    try {
      await handler();
    } finally {
      setIsSaving(false);
    }
  }, [isSaving]);

  const publishLive = React.useCallback(async (): Promise<boolean> => {
    if (isPublishing) return false;
    setIsPublishing(true);
    try {
      const response = await fetch("/api/admin/publish", {
        method: "POST",
      });
      const data = (await response.json()) as {
        error?: string;
        draftRevision?: number;
        liveRevision?: number;
        hasUnpublished?: boolean;
        publishedAt?: string;
      };

      if (!response.ok) {
        notify("error", data.error ?? "Failed to publish changes.");
        return false;
      }

      applyRevisionUpdate({
        draftRevision: data.draftRevision ?? revision.draftRevision,
        liveRevision: data.liveRevision ?? revision.liveRevision + 1,
        hasUnpublished: Boolean(data.hasUnpublished),
        publishedAt: data.publishedAt ?? new Date().toISOString(),
      });
      notify(
        "success",
        `Published Live r${data.liveRevision ?? revision.liveRevision + 1} and purged portfolio cache.`
      );
      router.refresh();
      return true;
    } catch {
      notify("error", "Network error while publishing changes.");
      return false;
    } finally {
      setIsPublishing(false);
    }
  }, [applyRevisionUpdate, isPublishing, notify, revision, router]);

  const value = React.useMemo<AdminWorkspaceContextValue>(
    () => ({
      revision,
      identity,
      canSave: hasSaveHandler,
      isDirty,
      isSaving,
      isPublishing,
      toast,
      dismissToast,
      notify,
      applyRevisionUpdate,
      registerEditorState,
      triggerSave,
      publishLive,
    }),
    [
      applyRevisionUpdate,
      dismissToast,
      hasSaveHandler,
      identity,
      isDirty,
      isPublishing,
      isSaving,
      notify,
      publishLive,
      registerEditorState,
      revision,
      toast,
      triggerSave,
    ]
  );

  return (
    <AdminWorkspaceContext.Provider value={value}>
      {children}
    </AdminWorkspaceContext.Provider>
  );
}

export function useAdminWorkspace() {
  const ctx = React.useContext(AdminWorkspaceContext);
  if (!ctx) {
    throw new Error(
      "useAdminWorkspace must be used inside AdminWorkspaceProvider."
    );
  }
  return ctx;
}
