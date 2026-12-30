import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, History, Search, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Skeleton } from '../components/ui/Skeleton';
import { extractApiError } from '../services/apiClient';
import { scanService } from '../services/scanService';
import { useToast } from '../store/ToastContext';
import type { ScanHistoryItem } from '../types/api';

export const HistoryPage: React.FC = () => {
  const [scans, setScans] = useState<ScanHistoryItem[]>([]);
  const [totalScans, setTotalScans] = useState(0);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<ScanHistoryItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const navigate = useNavigate();
  const { showToast } = useToast();

  const loadHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await scanService.getHistory();
      if (res.status) {
        setScans(res.scans);
        setTotalScans(res.total_scans);
      }
    } catch (err) {
      showToast(extractApiError(err, 'Failed to load scan history.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const filteredScans = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return scans;
    return scans.filter((s) => (s.product_name || 'unnamed product').toLowerCase().includes(q));
  }, [scans, search]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await scanService.deleteScan(deleteTarget.scan_id);
      if (res.status) {
        showToast('Scan deleted.', 'success');
        setDeleteTarget(null);
        await loadHistory();
      } else {
        showToast(res.message || 'Could not delete scan.', 'error');
      }
    } catch (err) {
      showToast(extractApiError(err, 'Failed to delete scan.'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Scan History</h1>
          <p className="text-sm text-slate-500 mt-0.5">{totalScans} total saved scans</p>
        </div>

        <div className="w-full sm:w-72">
          <Input
            placeholder="Filter by product name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
      ) : filteredScans.length === 0 ? (
        <Card className="text-center py-12">
          <History className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <p className="text-base font-bold text-slate-800">No matching scans</p>
          <p className="text-xs text-slate-500 mt-1 mb-5">
            {scans.length === 0
              ? 'Save your first product scan to build your history.'
              : 'Try a different product name filter.'}
          </p>
          {scans.length === 0 && (
            <Button onClick={() => navigate('/scan')}>Scan a Product</Button>
          )}
        </Card>
      ) : (
        <div className="grid gap-3">
          {filteredScans.map((scan) => (
            <Card
              key={scan.scan_id}
              className="flex items-center justify-between gap-4 hover:border-pink-200 transition-colors"
            >
              <div
                onClick={() => navigate(`/scans/${scan.scan_id}`)}
                className="flex-1 min-w-0 cursor-pointer"
              >
                <p className="text-base font-bold text-slate-900 truncate">
                  {scan.product_name || 'Unnamed Product'}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {scan.ingredient_count} ingredients • Scanned on {scan.scan_date}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(scan)}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  aria-label="Delete scan"
                >
                  <Trash2 className="h-4.5 w-4.5" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/scans/${scan.scan_id}`)}
                  className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                  aria-label="View scan details"
                >
                  <ArrowRight className="h-4.5 w-4.5" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Scan?"
      >
        <p className="text-sm text-slate-600 mb-5">
          Are you sure you want to remove{' '}
          <span className="font-semibold text-slate-900">
            {deleteTarget?.product_name || 'this scan'}
          </span>{' '}
          from your history?
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button variant="danger" isLoading={deleting} onClick={confirmDelete}>
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
};
