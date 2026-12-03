"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { AdminToastItem, AdminToastKind } from "@/components/admin/admin-toast";
import type { AdminShellSnapshot } from "@/lib/admin-data";
import {
  adminFetch,
  setAdminUnauthorizedHandler,
} from "@/lib/admin-fetch";

export interface AdminRevisionState {
  draftRevision: number;
  liveRevision: number;
  hasUnpublished: boolean;
  publishedAt: string;
}

export interface AdminToastMessage {
  id: number;
  type: AdminToastKind;
  text: string;
}

interface AdminWorkspaceContextValue {
  revision: AdminRevisionState;
  hitsToday: number;
  identity: AdminShellSnapshot["identity"];
  toast: AdminToastMessage | null;
  toasts: AdminToastItem[];
  dismissToast: (id?: string) => void;
  notify: (type: AdminToastKind, text: string, title?: string) => void;
  canSave: boolean;
  isDirty: boolean;
  isSaving: boolean;
  isPublishing: boolean;
  registerEditorState: (config: {
    isDirty: boolean;
    isSaving: boolean;
    onSave: () => Promise<void>;
  } | null) => void;
  triggerSave: () => Promise<void>;
  publishLive: () => Promise<boolean>;
  applyRevisionUpdate: (
    next: Partial<AdminRevisionState>,
    nextIdentity?: AdminShellSnapshot["identity"]
  ) => void;
}

const AdminWorkspaceContext =
  React.createContext<AdminWorkspaceContextValue | null>(null);

const TOAST_TTL_MS = 4600;

export function AdminWorkspaceProvider({
  initialSnapshot,
  children,
}: {
  initialSnapshot: AdminShellSnapshot;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [prevSnapshot, setPrevSnapshot] = React.useState(initialSnapshot);
  const [revision, setRevision] = React.useState<AdminRevisionState>({
    draftRevision: initialSnapshot.draftRevision,
    liveRevision: initialSnapshot.liveRevision,
    hasUnpublished: initialSnapshot.hasUnpublished,
    publishedAt: initialSnapshot.publishedAt,
  });
  const [hitsToday, setHitsToday] = React.useState(initialSnapshot.hitsToday);
  const [identity, setIdentity] = React.useState(initialSnapshot.identity);
  const [toasts, setToasts] = React.useState<AdminToastItem[]>([]);
  const timersRef = React.useRef<Map<string, number>>(new Map());
  const seqRef = React.useRef(0);
  const [isPublishing, setIsPublishing] = React.useState(false);

  const [editorState, setEditorState] = React.useState<{
    canSave: boolean;
    isDirty: boolean;
    isSaving: boolean;
  }>({ canSave: false, isDirty: false, isSaving: false });
  const saveHandlerRef = React.useRef<(() => Promise<void>) | null>(null);

  if (prevSnapshot !== initialSnapshot) {
    setPrevSnapshot(initialSnapshot);
    setRevision({
      draftRevision: initialSnapshot.draftRevision,
      liveRevision: initialSnapshot.liveRevision,
      hasUnpublished: initialSnapshot.hasUnpublished,
      publishedAt: initialSnapshot.publishedAt,
    });
    setHitsToday(initialSnapshot.hitsToday);
    setIdentity(initialSnapshot.identity);
  }

  React.useEffect(() => {
    setAdminUnauthorizedHandler(() => {
      router.replace("/admin/login");
    });
    return () => {
      setAdminUnauthorizedHandler(null);
    };
  }, [router]);

  const dismissToast = React.useCallback((id?: string) => {
    if (!id) {
      timersRef.current.forEach((timerId) => window.clearTimeout(timerId));
      timersRef.current.clear();
      setToasts([]);
      return;
    }

    const activeTimer = timersRef.current.get(id);
    if (activeTimer !== undefined) {
      window.clearTimeout(activeTimer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = React.useCallback(
    (type: AdminToastKind, text: string, title?: string) => {
      seqRef.current += 1;
      const id = `${Date.now()}-${seqRef.current}`;
      const nextToast: AdminToastItem = {
        id,
        kind: type,
        message: text,
        title,
      };

      setToasts((prev) => [...prev.slice(-3), nextToast]);

      const timerId = window.setTimeout(() => {
        timersRef.current.delete(id);
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, TOAST_TTL_MS);

      timersRef.current.set(id, timerId);
    },
    []
  );

  React.useEffect(() => {
    const activeTimers = timersRef.current;
    return () => {
      activeTimers.forEach((timerId) => window.clearTimeout(timerId));
      activeTimers.clear();
    };
  }, []);

  const latestToast = React.useMemo<AdminToastMessage | null>(() => {
    const last = toasts[toasts.length - 1];
    if (!last) return null;
    const parsedNum = Number.parseInt(last.id.split("-")[0] ?? "0", 10);
    return {
      id: Number.isFinite(parsedNum) ? parsedNum : 0,
      type: last.kind,
      text: last.message,
    };
  }, [toasts]);

  const applyRevisionUpdate = React.useCallback(
    (
      next: Partial<AdminRevisionState>,
      nextIdentity?: AdminShellSnapshot["identity"]
    ) => {
      setRevision((prev) => ({
        draftRevision: next.draftRevision ?? prev.draftRevision,
        liveRevision: next.liveRevision ?? prev.liveRevision,
        hasUnpublished: next.hasUnpublished ?? prev.hasUnpublished,
        publishedAt: next.publishedAt ?? prev.publishedAt,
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
        isSaving: boolean;
        onSave: () => Promise<void>;
      } | null
    ) => {
      if (!config) {
        saveHandlerRef.current = null;
        setEditorState({ canSave: false, isDirty: false, isSaving: false });
        return;
      }
      saveHandlerRef.current = config.onSave;
      setEditorState({
        canSave: true,
        isDirty: config.isDirty,
        isSaving: config.isSaving,
      });
    },
    []
  );

  const triggerSave = React.useCallback(async () => {
    if (!saveHandlerRef.current) return;
    try {
      await saveHandlerRef.current();
    } catch (error) {
      notify(
        "error",
        error instanceof Error
          ? error.message
          : "Unexpected error saving workspace draft."
      );
    }
  }, [notify]);

  const publishLive = React.useCallback(async (): Promise<boolean> => {
    if (isPublishing) return false;
    setIsPublishing(true);
    try {
      const result = await adminFetch<{
        draftRevision?: number;
        liveRevision?: number;
        hasUnpublished?: boolean;
        publishedAt?: string;
      }>("/api/admin/publish", {
        method: "POST",
      });

      if (!result.ok) {
        notify("error", result.error);
        return false;
      }

      const data = result.data;
      applyRevisionUpdate({
        draftRevision: data.draftRevision ?? revision.draftRevision,
        liveRevision: data.liveRevision ?? revision.liveRevision + 1,
        hasUnpublished: Boolean(data.hasUnpublished),
        publishedAt: data.publishedAt ?? new Date().toISOString(),
      });
      notify(
        "success",
        `Published live revision r${data.liveRevision ?? revision.liveRevision + 1} and purged public cache.`
      );
      router.refresh();
      return true;
    } catch {
      notify("error", "Unexpected error while publishing live changes.");
      return false;
    } finally {
      setIsPublishing(false);
    }
  }, [applyRevisionUpdate, isPublishing, notify, revision, router]);

  const value = React.useMemo<AdminWorkspaceContextValue>(
    () => ({
      revision,
      hitsToday,
      identity,
      toast: latestToast,
      toasts,
      dismissToast,
      notify,
      canSave: editorState.canSave,
      isDirty: editorState.isDirty,
      isSaving: editorState.isSaving,
      isPublishing,
      registerEditorState,
      triggerSave,
      publishLive,
      applyRevisionUpdate,
    }),
    [
      applyRevisionUpdate,
      dismissToast,
      editorState.canSave,
      editorState.isDirty,
      editorState.isSaving,
      hitsToday,
      identity,
      isPublishing,
      latestToast,
      notify,
      publishLive,
      registerEditorState,
      revision,
      toasts,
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
