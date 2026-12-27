import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { branchService } from '@/lib/api/services/branches';
import type { Branch } from '@/lib/api/types';

export const BRANCH_ALL = 'all';
export const BRANCH_UNASSIGNED = 'unassigned';

export type BranchSelection = string; // 'all' | 'unassigned' | branchId

interface BranchState {
  selectedBranch: BranchSelection;
  branches: Branch[];
  clientId: string | null;
  loading: boolean;
  lastLoadedAt: number | null;
  setBranch: (branch: BranchSelection) => void;
  loadBranches: (clientId: string, force?: boolean) => Promise<void>;
  reset: () => void;
}

export const useBranchStore = create<BranchState>()(
  persist(
    (set, get) => ({
      selectedBranch: BRANCH_ALL,
      branches: [],
      clientId: null,
      loading: false,
      lastLoadedAt: null,

      setBranch: (branch) => set({ selectedBranch: branch }),

      loadBranches: async (clientId, force = false) => {
        const state = get();
        if (state.clientId && state.clientId !== clientId) {
          set({ clientId, selectedBranch: BRANCH_ALL, branches: [], lastLoadedAt: null });
        } else if (state.clientId !== clientId) {
          set({ clientId });
        }
        const fresh = Date.now() - (get().lastLoadedAt ?? 0) < 60_000;
        if (!force && get().branches.length > 0 && fresh && get().clientId === clientId) return;

        set({ loading: true });
        try {
          const list = await branchService.list(clientId, true);
          const safe = Array.isArray(list) ? list : [];
          set({ branches: safe, loading: false, lastLoadedAt: Date.now() });
          const current = get().selectedBranch;
          if (
            current !== BRANCH_ALL &&
            current !== BRANCH_UNASSIGNED &&
            !safe.some((b) => String(b.id) === String(current))
          ) {
            set({ selectedBranch: BRANCH_ALL });
          }
        } catch {
          set({ loading: false });
        }
      },

      reset: () => set({ selectedBranch: BRANCH_ALL, branches: [], clientId: null, lastLoadedAt: null }),
    }),
    {
      name: 'ZOTA-branch-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ selectedBranch: state.selectedBranch, clientId: state.clientId }),
    }
  )
);

export const branchFilters = {
  isActive: (s: BranchSelection) => s !== BRANCH_ALL,
  toParam: (s: BranchSelection): string | undefined => (s === BRANCH_ALL ? undefined : s),
};
