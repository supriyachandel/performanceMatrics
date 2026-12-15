"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  AppStoreState,
  Campaign,
  GlobalFilters,
  NotificationItem,
  ParsedImportRow,
  Platform,
  UserPreferences,
  UserProfile,
} from "@/types";
import { authService, AuthSession } from "@/lib/services/authService";
import { storageService } from "@/lib/services/storageService";
import { commitImportedRows } from "@/lib/services/importService";
import {
  createSnapshotFromContents,
  simulateContentRefresh,
} from "@/lib/services/syncService";
import { createSeedData } from "@/data/seedData";
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from "lucide-react";

interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: "success" | "error" | "info" | "warning";
}

export const DEFAULT_FILTERS: GlobalFilters = {
  campaignId: "all",
  platform: "all",
  category: "all",
  influencerId: "all",
  contentFormat: "all",
  dateRange: "30d",
};

interface AppContextValue {
  hydrated: boolean;
  session: AuthSession | null;
  store: AppStoreState;
  filters: GlobalFilters;
  isRefreshing: boolean;
  setFilters: React.Dispatch<React.SetStateAction<GlobalFilters>>;
  resetFilters: () => void;
  showToast: (
    title: string,
    description?: string,
    variant?: ToastMessage["variant"]
  ) => void;
  loginDemo: (email: string, password: string) => { ok: boolean; error?: string };
  signupDemo: (payload: {
    name: string;
    agencyName: string;
    email: string;
    password: string;
  }) => { ok: boolean; error?: string };
  logout: () => void;
  createCampaign: (data: Omit<Campaign, "id" | "createdAt">) => Campaign;
  updateCampaign: (id: string, data: Partial<Omit<Campaign, "id" | "createdAt">>) => void;
  deleteCampaign: (id: string) => void;
  importRecords: (validRows: ParsedImportRow[]) => {
    createdCampaignsCount: number;
    createdInfluencersCount: number;
    importedContentCount: number;
  };
  refreshAllData: () => Promise<void>;
  refreshSingleContent: (contentId: string) => Promise<void>;
  toggleIntegration: (platform: Platform, handle?: string) => void;
  updateProfile: (profile: Partial<UserProfile>) => void;
  updatePreferences: (prefs: Partial<UserPreferences>) => void;
  markNotificationsRead: () => void;
  resetDemoData: () => void;
  restoreStoreBackup: (nextStore: AppStoreState) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [store, setStore] = useState<AppStoreState>(() => createSeedData());
  const [filters, setFilters] = useState<GlobalFilters>(DEFAULT_FILTERS);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const loadedStore = storageService.load();
    const existingSession = authService.getSession();
    setStore(loadedStore);
    setSession(existingSession);
    if (loadedStore.preferences?.defaultDateRange) {
      setFilters((prev) => ({
        ...prev,
        dateRange: loadedStore.preferences.defaultDateRange,
      }));
    }
    setHydrated(true);
  }, []);

  const persistStore = useCallback(
    (updater: (prev: AppStoreState) => AppStoreState) => {
      setStore((prev) => {
        const next = updater(prev);
        storageService.save(next);
        return next;
      });
    },
    []
  );

  const showToast = useCallback(
    (
      title: string,
      description?: string,
      variant: ToastMessage["variant"] = "success"
    ) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, title, description, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const addNotification = useCallback(
    (
      title: string,
      message: string,
      type: NotificationItem["type"] = "info"
    ) => {
      persistStore((prev) => ({
        ...prev,
        notifications: [
          {
            id: `notif-${Date.now()}`,
            title,
            message,
            type,
            timestamp: new Date().toISOString(),
            read: false,
          },
          ...prev.notifications,
        ].slice(0, 20),
      }));
    },
    [persistStore]
  );

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const loginDemo = useCallback(
    (email: string, password: string) => {
      const res = authService.loginDemo(email, password);
      if (res.ok && res.session) {
        setSession(res.session);
        persistStore((prev) => ({
          ...prev,
          profile: res.session!.user,
        }));
        showToast("Signed in to Demo Workspace", `Welcome back, ${res.session.user.name}`);
      }
      return { ok: res.ok, error: res.error };
    },
    [persistStore, showToast]
  );

  const signupDemo = useCallback(
    (payload: {
      name: string;
      agencyName: string;
      email: string;
      password: string;
    }) => {
      const res = authService.signupDemo(payload);
      if (res.ok && res.session) {
        setSession(res.session);
        persistStore((prev) => ({
          ...prev,
          profile: res.session!.user,
        }));
        showToast("Demo account created", `Workspace ready for ${payload.agencyName}`);
      }
      return { ok: res.ok, error: res.error };
    },
    [persistStore, showToast]
  );

  const logout = useCallback(() => {
    authService.logout();
    setSession(null);
    showToast("Signed out", "Your demo session has ended.", "info");
  }, [showToast]);

  const createCampaign = useCallback(
    (data: Omit<Campaign, "id" | "createdAt">) => {
      const newCampaign: Campaign = {
        ...data,
        id: `cmp-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      persistStore((prev) => ({
        ...prev,
        campaigns: [newCampaign, ...prev.campaigns],
      }));
      addNotification("Campaign Created", `"${newCampaign.name}" added to campaigns.`, "success");
      showToast("Campaign created", `${newCampaign.name} is now ${newCampaign.status}.`);
      return newCampaign;
    },
    [addNotification, persistStore, showToast]
  );

  const updateCampaign = useCallback(
    (id: string, data: Partial<Omit<Campaign, "id" | "createdAt">>) => {
      persistStore((prev) => ({
        ...prev,
        campaigns: prev.campaigns.map((c) => (c.id === id ? { ...c, ...data } : c)),
      }));
      showToast("Campaign updated", "Changes saved to LocalStorage.");
    },
    [persistStore, showToast]
  );

  const deleteCampaign = useCallback(
    (id: string) => {
      persistStore((prev) => ({
        ...prev,
        campaigns: prev.campaigns.filter((c) => c.id !== id),
        contents: prev.contents.filter((cnt) => cnt.campaignId !== id),
        comments: prev.comments.filter((cmt) => cmt.campaignId !== id),
      }));
      if (filters.campaignId === id) {
        setFilters((prev) => ({ ...prev, campaignId: "all" }));
      }
      showToast("Campaign deleted", "Campaign and linked content records removed.", "info");
    },
    [filters.campaignId, persistStore, showToast]
  );

  const importRecords = useCallback(
    (validRows: ParsedImportRow[]) => {
      const result = commitImportedRows(
        validRows,
        store.campaigns,
        store.influencers,
        store.contents
      );
      const snapshot = createSnapshotFromContents(result.contents, "manual_refresh");
      persistStore((prev) => ({
        ...prev,
        campaigns: result.campaigns,
        influencers: result.influencers,
        contents: result.contents,
        snapshots: [...prev.snapshots, snapshot],
        syncMeta: {
          ...prev.syncMeta,
          lastSyncedAt: new Date().toISOString(),
        },
      }));
      addNotification(
        "Bulk Import Completed",
        `Imported ${result.importedContentCount} content URLs, ${result.createdCampaignsCount} new campaigns, and ${result.createdInfluencersCount} new influencers.`,
        "success"
      );
      showToast(
        "Import committed successfully",
        `${result.importedContentCount} records added and dashboard metrics updated.`
      );
      return {
        createdCampaignsCount: result.createdCampaignsCount,
        createdInfluencersCount: result.createdInfluencersCount,
        importedContentCount: result.importedContentCount,
      };
    },
    [addNotification, persistStore, showToast, store.campaigns, store.contents, store.influencers]
  );

  const refreshAllData = useCallback(async () => {
    setIsRefreshing(true);
    persistStore((prev) => ({
      ...prev,
      syncMeta: { ...prev.syncMeta, status: "Syncing" },
    }));

    await new Promise((resolve) => setTimeout(resolve, 900));

    const nowIso = new Date().toISOString();
    const nextSchedule = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    persistStore((prev) => {
      const updatedContents = prev.contents.map(simulateContentRefresh);
      const newSnapshot = createSnapshotFromContents(updatedContents, "manual_refresh");
      return {
        ...prev,
        contents: updatedContents,
        snapshots: [...prev.snapshots, newSnapshot],
        syncMeta: {
          lastSyncedAt: nowIso,
          nextScheduledSync: nextSchedule,
          status: "Completed",
          failedCount: 0,
        },
        integrations: prev.integrations.map((intg) => ({
          ...intg,
          lastSyncedAt: nowIso,
        })),
      };
    });

    setIsRefreshing(false);
    addNotification(
      "Demo Data Synced",
      "Simulated performance refresh completed and a new historical snapshot was appended.",
      "success"
    );
    showToast(
      "Refresh complete (Demo Simulation)",
      "Metrics updated slightly and a new historical snapshot was saved."
    );
  }, [addNotification, persistStore, showToast]);

  const refreshSingleContent = useCallback(
    async (contentId: string) => {
      await new Promise((resolve) => setTimeout(resolve, 550));
      const nowIso = new Date().toISOString();

      persistStore((prev) => {
        const updatedContents = prev.contents.map((c) =>
          c.id === contentId ? simulateContentRefresh(c) : c
        );
        const failedCount = updatedContents.filter((c) => c.syncStatus === "Failed").length;
        const snapshot = createSnapshotFromContents(updatedContents, "manual_refresh");
        return {
          ...prev,
          contents: updatedContents,
          snapshots: [...prev.snapshots, snapshot],
          syncMeta: {
            ...prev.syncMeta,
            lastSyncedAt: nowIso,
            status: failedCount > 0 ? "Partial Error" : "Completed",
            failedCount,
          },
        };
      });

      showToast(
        "Content refreshed (Demo)",
        "Performance numbers updated and historical snapshot recorded."
      );
    },
    [persistStore, showToast]
  );

  const toggleIntegration = useCallback(
    (platform: Platform, handle?: string) => {
      const nowIso = new Date().toISOString();
      persistStore((prev) => {
        const nextIntegrations = prev.integrations.map((item) => {
          if (item.platform !== platform) return item;
          const nextConnected = !item.connected;
          return {
            ...item,
            connected: nextConnected,
            accountHandle: nextConnected
              ? handle || `@demo_${platform.toLowerCase()}_brand`
              : undefined,
            lastSyncedAt: nextConnected ? nowIso : item.lastSyncedAt,
            statusNote: nextConnected
              ? "Simulated Connection Active — API credentials still required for live data."
              : "Demo Mode – API credentials required for live data.",
          };
        });
        return { ...prev, integrations: nextIntegrations };
      });
      showToast(
        `${platform} integration updated`,
        "Simulated connection state updated in Demo Mode.",
        "info"
      );
    },
    [persistStore, showToast]
  );

  const updateProfile = useCallback(
    (profile: Partial<UserProfile>) => {
      persistStore((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...profile },
      }));
      showToast("Profile updated", "Your demo profile settings have been saved.");
    },
    [persistStore, showToast]
  );

  const updatePreferences = useCallback(
    (prefs: Partial<UserPreferences>) => {
      persistStore((prev) => ({
        ...prev,
        preferences: {
          ...prev.preferences,
          ...prefs,
          notifications: {
            ...prev.preferences.notifications,
            ...(prefs.notifications ?? {}),
          },
        },
      }));
      showToast("Preferences saved", "Dashboard display preferences updated.");
    },
    [persistStore, showToast]
  );

  const markNotificationsRead = useCallback(() => {
    persistStore((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, [persistStore]);

  const resetDemoData = useCallback(() => {
    const fresh = storageService.reset();
    setStore(fresh);
    setFilters(DEFAULT_FILTERS);
    showToast(
      "Demo data reset",
      "All sample campaigns, creators, content, and snapshots restored to defaults.",
      "info"
    );
  }, [showToast]);

  const restoreStoreBackup = useCallback(
    (nextStore: AppStoreState) => {
      storageService.save(nextStore);
      setStore(nextStore);
      showToast("Backup restored", "Workspace state loaded from JSON backup.");
    },
    [showToast]
  );

  return (
    <AppContext.Provider
      value={{
        hydrated,
        session,
        store,
        filters,
        isRefreshing,
        setFilters,
        resetFilters,
        showToast,
        loginDemo,
        signupDemo,
        logout,
        createCampaign,
        updateCampaign,
        deleteCampaign,
        importRecords,
        refreshAllData,
        refreshSingleContent,
        toggleIntegration,
        updateProfile,
        updatePreferences,
        markNotificationsRead,
        resetDemoData,
        restoreStoreBackup,
      }}
    >
      {children}

      {/* Floating Toast Stack */}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-elevated transition-all animate-in fade-in slide-in-from-bottom-2"
          >
            <div className="mt-0.5 shrink-0">
              {toast.variant === "success" && (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              )}
              {toast.variant === "error" && (
                <XCircle className="h-4 w-4 text-rose-600" />
              )}
              {toast.variant === "warning" && (
                <AlertTriangle className="h-4 w-4 text-amber-600" />
              )}
              {toast.variant === "info" && (
                <Info className="h-4 w-4 text-indigo-600" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-900">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-slate-500">{toast.description}</p>
              )}
            </div>
            <button
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              className="text-slate-400 hover:text-slate-600"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
