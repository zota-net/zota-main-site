'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2,
  Plus,
  Edit,
  Trash2,
  MapPin,
  Router as RouterIcon,
  TrendingUp,
  CreditCard,
  Ticket as TicketIcon,
  UserCheck,
  RefreshCw,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useUserStore } from '@/lib/store/user-store';
import { branchService } from '@/lib/api/services/branches';
import { routersService } from '@/lib/api/services/mikrotik';
import { reportsService } from '@/lib/api/services/wallet';
import { toast } from 'sonner';
import type { Branch, Router, BranchEarningsRow, CreateBranchRequest } from '@/lib/api/types';

const UNASSIGNED = '__unassigned__';

function fmt(n: number) {
  return (Number.isFinite(n) ? n : 0).toLocaleString();
}

export default function BranchesPage() {
  const { user } = useUserStore();
  const clientId = user?.client_id;

  const [branches, setBranches] = useState<Branch[]>([]);
  const [routers, setRouters] = useState<Router[]>([]);
  const [earnings, setEarnings] = useState<Record<string, BranchEarningsRow>>({});
  const [loading, setLoading] = useState(true);

  // Create / edit dialog
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Branch | null>(null);
  const [form, setForm] = useState({ name: '', location: '', contact: '' });
  const [saving, setSaving] = useState(false);

  // Manage routers dialog
  const [routerBranch, setRouterBranch] = useState<Branch | null>(null);

  const loadAll = useCallback(async () => {
    if (!clientId) return;
    setLoading(true);
    try {
      const [branchList, routerList, report] = await Promise.all([
        branchService.list(clientId, true),
        routersService.getByClient(clientId).catch(() => [] as Router[]),
        reportsService.getBranchReport(clientId).catch(() => null),
      ]);
      setBranches(Array.isArray(branchList) ? branchList : []);
      setRouters(Array.isArray(routerList) ? routerList : []);
      const map: Record<string, BranchEarningsRow> = {};
      (Array.isArray(report?.branches) ? report.branches : []).forEach((row) => {
        map[row.branchId == null ? UNASSIGNED : String(row.branchId)] = row;
      });
      setEarnings(map);
    } catch {
      toast.error('Failed to load branches');
    } finally {
      setLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const routerCountByBranch = useMemo(() => {
    const counts: Record<string, number> = {};
    routers.forEach((r) => {
      const key = r.branch_id == null || r.branch_id === '' ? UNASSIGNED : String(r.branch_id);
      counts[key] = (counts[key] || 0) + 1;
    });
    return counts;
  }, [routers]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', location: '', contact: '' });
    setFormOpen(true);
  };

  const openEdit = (branch: Branch) => {
    setEditing(branch);
    setForm({ name: branch.name, location: branch.location ?? '', contact: branch.contact ?? '' });
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId) return;
    if (!form.name.trim()) {
      toast.error('Branch name is required');
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await branchService.update(clientId, editing.id, {
          name: form.name.trim(),
          location: form.location.trim(),
          contact: form.contact.trim(),
        });
        toast.success('Branch updated');
      } else {
        const payload: CreateBranchRequest = {
          name: form.name.trim(),
          location: form.location.trim() || undefined,
          contact: form.contact.trim() || undefined,
        };
        await branchService.create(clientId, payload);
        toast.success('Branch created');
      }
      setFormOpen(false);
      loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save branch');
    } finally {
      setSaving(false);
    }
  };

  const handleDisable = async (branch: Branch) => {
    if (!clientId) return;
    if (branches.length <= 1) {
      toast.error('A client must keep at least one branch');
      return;
    }
    try {
      await branchService.disable(clientId, branch.id);
      toast.success('Branch disabled');
      loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to disable branch');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold">
            <Building2 className="h-6 w-6" /> Branches
          </h1>
          <p className="text-sm text-muted-foreground">
            Group your routers, ads, and earnings by physical site.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={loadAll} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </Button>
          <Button onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" /> Add Branch
          </Button>
        </div>
      </div>

      {loading && branches.length === 0 ? (
        <div className="py-20 text-center text-muted-foreground text-sm">Loading branches…</div>
      ) : branches.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No branches yet. Create one to start tracking site-level earnings.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {branches.map((branch) => {
              const earn = earnings[String(branch.id)];
              const routerCount = routerCountByBranch[String(branch.id)] || 0;
              const inactive = branch.status === 'Inactive';
              return (
                <motion.div
                  key={branch.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  <Card className={inactive ? 'opacity-70' : ''}>
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-base">{branch.name}</CardTitle>
                        <Badge variant={inactive ? 'secondary' : 'default'}>{branch.status}</Badge>
                      </div>
                      {branch.location ? (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="h-3 w-3" /> {branch.location}
                        </div>
                      ) : null}
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-baseline justify-between">
                        <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                          <TrendingUp className="h-4 w-4" /> Total revenue
                        </span>
                        <span className="text-lg font-semibold">{fmt(earn?.revenue ?? 0)}</span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="rounded-md border p-2">
                          <CreditCard className="mx-auto h-4 w-4 text-muted-foreground" />
                          <div className="mt-1 text-xs text-muted-foreground">Mobile Money</div>
                          <div className="text-sm font-medium">{fmt(earn?.mobileMoney ?? 0)}</div>
                        </div>
                        <div className="rounded-md border p-2">
                          <TicketIcon className="mx-auto h-4 w-4 text-muted-foreground" />
                          <div className="mt-1 text-xs text-muted-foreground">Vouchers</div>
                          <div className="text-sm font-medium">{fmt(earn?.voucher ?? 0)}</div>
                        </div>
                        <div className="rounded-md border p-2">
                          <UserCheck className="mx-auto h-4 w-4 text-muted-foreground" />
                          <div className="mt-1 text-xs text-muted-foreground">Agent Float</div>
                          <div className="text-sm font-medium">{fmt(earn?.agentFloat ?? 0)}</div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          <RouterIcon className="h-4 w-4" /> {routerCount} router{routerCount === 1 ? '' : 's'}
                        </span>
                        <span className="text-muted-foreground">{fmt(earn?.sales ?? 0)} sales</span>
                      </div>

                      <div className="flex gap-2 pt-1">
                        <Button size="sm" variant="outline" onClick={() => setRouterBranch(branch)}>
                          <RouterIcon className="mr-1.5 h-3.5 w-3.5" /> Routers
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => openEdit(branch)}>
                          <Edit className="mr-1.5 h-3.5 w-3.5" /> Edit
                        </Button>
                        {!inactive && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            onClick={() => handleDisable(branch)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Create / Edit dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Branch' : 'New Branch'}</DialogTitle>
            <DialogDescription>
              {editing
                ? 'Update the details for this branch.'
                : 'Create a branch to group routers, target ads, and track earnings per site.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="branch-name">Name</Label>
              <Input
                id="branch-name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Kampala Road"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="branch-location">Location</Label>
              <Input
                id="branch-location"
                value={form.location}
                onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                placeholder="Optional address / area"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="branch-contact">Contact</Label>
              <Input
                id="branch-contact"
                value={form.contact}
                onChange={(e) => setForm((f) => ({ ...f, contact: e.target.value }))}
                placeholder="Optional phone / email"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving…' : editing ? 'Save changes' : 'Create branch'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Manage routers dialog */}
      <Dialog open={!!routerBranch} onOpenChange={(o) => !o && setRouterBranch(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <RouterIcon className="h-5 w-5" /> Assign routers — {routerBranch?.name}
            </DialogTitle>
            <DialogDescription>
              Move routers between branches. Historical earnings stay with the branch where the
              sale happened.
            </DialogDescription>
          </DialogHeader>
          {routerBranch && (
            <ManageRouters
              clientId={clientId!}
              branch={routerBranch}
              routers={routers}
              onChanged={loadAll}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ManageRouters({
  clientId,
  branch,
  routers,
  onChanged,
}: {
  clientId: string;
  branch: Branch;
  routers: Router[];
  onChanged: () => void;
}) {
  const inBranch = routers.filter((r) => String(r.branch_id ?? '') === String(branch.id));
  const others = routers.filter((r) => String(r.branch_id ?? '') !== String(branch.id));

  const assign = async (routerId: string, branchId: string | number | null) => {
    try {
      await routersService.assignBranch(routerId, branchId, clientId);
      toast.success('Router updated');
      onChanged();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to assign router');
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h4 className="mb-2 text-sm font-medium">In this branch ({inBranch.length})</h4>
        {inBranch.length === 0 ? (
          <p className="text-sm text-muted-foreground">No routers assigned yet.</p>
        ) : (
          <ul className="space-y-1">
            {inBranch.map((r) => (
              <li key={r.id} className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
                <span className="flex items-center gap-2">
                  <RouterIcon className="h-4 w-4 text-muted-foreground" /> {r.name}
                  <span className="text-xs text-muted-foreground">{r.ipAddress}</span>
                </span>
                <Button size="sm" variant="ghost" className="text-destructive" onClick={() => assign(r.id, null)}>
                  <X className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {others.length > 0 && (
        <div>
          <h4 className="mb-2 text-sm font-medium">Move a router here</h4>
          <Select onValueChange={(v) => assign(v, branch.id)}>
            <SelectTrigger>
              <SelectValue placeholder="Select a router to assign…" />
            </SelectTrigger>
            <SelectContent>
              {others.map((r) => (
                <SelectItem key={r.id} value={r.id}>
                  {r.name} · {r.ipAddress}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  );
}
