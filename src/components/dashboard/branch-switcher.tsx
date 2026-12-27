'use client';

import { useEffect } from 'react';
import { Building2 } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useBranchStore, BRANCH_ALL, BRANCH_UNASSIGNED } from '@/lib/store/branch-store';
import { useUserStore } from '@/lib/store/user-store';
import { cn } from '@/lib/utils';

interface BranchSwitcherProps {
  className?: string;
  triggerClassName?: string;
}

export function BranchSwitcher({ className, triggerClassName }: BranchSwitcherProps) {
  const clientId = useUserStore((s) => s.user?.client_id);
  const branches = useBranchStore((s) => s.branches);
  const selected = useBranchStore((s) => s.selectedBranch);
  const setBranch = useBranchStore((s) => s.setBranch);
  const loadBranches = useBranchStore((s) => s.loadBranches);

  useEffect(() => {
    if (!clientId) return;
    loadBranches(clientId);
    const interval = setInterval(() => loadBranches(clientId, true), 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [clientId, loadBranches]);

  const activeBranches = branches.filter((b) => b.status !== 'Inactive');
  if (activeBranches.length <= 1) return null;

  const selectedName =
    selected === BRANCH_ALL
      ? 'All Branches'
      : selected === BRANCH_UNASSIGNED
        ? 'Unassigned'
        : branches.find((b) => String(b.id) === String(selected))?.name ?? 'All Branches';

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Select value={selected} onValueChange={setBranch}>
        <SelectTrigger className={cn('w-44', triggerClassName)} aria-label="Switch branch">
          <Building2 className="h-4 w-4 mr-2 shrink-0 text-muted-foreground" />
          <SelectValue>{selectedName}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={BRANCH_ALL}>All Branches</SelectItem>
          {activeBranches.map((b) => (
            <SelectItem key={b.id} value={String(b.id)}>
              {b.name}
              {b.location ? (
                <span className="ml-1 text-xs text-muted-foreground">· {b.location}</span>
              ) : null}
            </SelectItem>
          ))}
          <SelectItem value={BRANCH_UNASSIGNED}>Unassigned</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
