import { createSeedData } from "@/data/seedData";
import { AppStoreState } from "@/types";

const STORE_KEY = "influenceiq_store_v1";

/**
 * LocalStorage persistence service for the prototype.
 * NOTE: Browser LocalStorage data is local to a single browser and device —
 * it is not shared between users or devices.
 * For production, swap this adapter with Supabase/PostgreSQL API calls.
 */
export const storageService = {
  load(): AppStoreState {
    if (typeof window === "undefined") {
      return createSeedData();
    }
    try {
      const raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) {
        const seeded = createSeedData();
        window.localStorage.setItem(STORE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw) as AppStoreState;
      if (!parsed.campaigns || !parsed.influencers || !parsed.contents) {
        const seeded = createSeedData();
        window.localStorage.setItem(STORE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      return parsed;
    } catch {
      return createSeedData();
    }
  },

  save(state: AppStoreState): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error("Failed to persist InfluenceIQ state to LocalStorage:", error);
    }
  },

  reset(): AppStoreState {
    const fresh = createSeedData();
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(fresh));
    }
    return fresh;
  },
};
