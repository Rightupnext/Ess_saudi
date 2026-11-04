import React, { useState, useEffect } from 'react';
import API from '../../services/apiCore';
import { useToast } from '../components/ToastContext';

const AdminTranslations = () => {
  const { showToast } = useToast();
  const [stats, setStats] = useState(null);
  const [translations, setTranslations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [editingItem, setEditingItem] = useState(null);
  const [editedArabicText, setEditedArabicText] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const fetchStats = async () => {
    try {
      const res = await API.get('/translations/stats');
      if (res.data?.success) {
        setStats(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  };

  const fetchTranslations = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 30 };
      if (search.trim()) params.search = search.trim();
      if (statusFilter) params.status = statusFilter;

      const res = await API.get('/translations', { params });
      if (res.data?.success) {
        setTranslations(res.data.data || []);
        setTotalPages(res.data.pages || 1);
      }
    } catch (err) {
      showToast('Failed to load translations list', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    fetchTranslations();
  }, [page, statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchTranslations();
  };

  const handleSyncAll = async () => {
    if (!window.confirm('Scan database and generate offline translations for all pending content?')) {
      return;
    }
    setSyncing(true);
    try {
      const res = await API.post('/translations/sync');
      if (res.data?.success) {
        showToast(res.data.message || 'Database translations synchronized!', 'success');
        fetchStats();
        fetchTranslations();
      }
    } catch (err) {
      showToast('Failed to sync translations. Verify Argos model is installed.', 'error');
    } finally {
      setSyncing(false);
    }
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setEditedArabicText(item.translated_text || '');
  };

  const saveManualTranslation = async () => {
    if (!editingItem) return;
    setSavingEdit(true);
    try {
      const res = await API.put(`/translations/${editingItem.source_hash}`, {
        translated_text: editedArabicText
      });
      if (res.data?.success) {
        showToast('Manual Arabic translation saved and approved!', 'success');
        setEditingItem(null);
        fetchStats();
        fetchTranslations();
      }
    } catch (err) {
      showToast('Failed to save manual translation', 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span>🌐</span> Dynamic Translation Management (EN ➔ AR)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Powered by local offline Argos Translate engine. Content is translated once and persisted in MongoDB.
          </p>
        </div>

        {/* <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleSyncAll}
            disabled={syncing}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all disabled:opacity-50 cursor-pointer"
          >
            <span>⚡</span>
            <span>{syncing ? 'Synchronizing...' : 'Sync All DB Translations'}</span>
          </button>
        </div> */}
      </div>

      {/* STATS OVERVIEW */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-400">Total Unique Strings</span>
            <p className="text-2xl font-black text-slate-800 mt-1">{stats.total || 0}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-emerald-200 bg-emerald-50/20">
            <span className="text-[10px] uppercase font-bold text-emerald-600">Current (Translated)</span>
            <p className="text-2xl font-black text-emerald-700 mt-1">{stats.completed || 0}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-blue-200 bg-blue-50/20">
            <span className="text-[10px] uppercase font-bold text-blue-600">Manually Approved</span>
            <p className="text-2xl font-black text-blue-700 mt-1">{stats.manual_approved || 0}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-400">Offline Engine</span>
            <p className="text-xs font-bold text-slate-700 mt-2 truncate">
              {stats.provider?.engine || stats.provider?.provider_name || 'Argos Translate'}
            </p>
          </div>
        </div>
      )}

      {/* SEARCH & FILTERS */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 flex-1 w-full">
          <input
            type="text"
            placeholder="Search by English or Arabic text..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg cursor-pointer"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-2 self-end">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white"
          >
            <option value="">All Statuses</option>
            <option value="completed">Completed</option>
            <option value="manual">Manual Overrides</option>
            <option value="failed">Failed / Missing</option>
          </select>
        </div>
      </div>

      {/* TRANSLATIONS TABLE */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-500">Loading translations...</div>
        ) : translations.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500">No translation records found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">English Source</th>
                  <th className="py-3 px-4 text-right">Arabic Translation (العربية)</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {translations.map((item) => (
                  <tr key={item.source_hash} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-4 max-w-xs font-medium text-slate-800 break-words">
                      {item.source_text}
                    </td>
                    <td className="py-3 px-4 max-w-xs text-right font-arabic text-slate-700 break-words" dir="rtl">
                      {item.translated_text || <span className="text-slate-400 italic">Not translated</span>}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {item.is_manual ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                          Manual Override
                        </span>
                      ) : item.status === 'completed' ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          Current
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                          {item.status || 'Pending'}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="px-2.5 py-1 text-xs font-bold text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors cursor-pointer"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* PAGINATION */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-600">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded bg-white border border-slate-300 disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1 rounded bg-white border border-slate-300 disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* EDIT MODAL */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-base font-bold text-slate-900">Edit Arabic Translation</h2>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                English Source
              </label>
              <div className="p-3 bg-slate-50 border rounded-lg text-xs text-slate-800">
                {editingItem.source_text}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                Arabic Translation (العربية)
              </label>
              <textarea
                rows={4}
                dir="rtl"
                value={editedArabicText}
                onChange={(e) => setEditedArabicText(e.target.value)}
                className="w-full font-arabic text-sm p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-right"
              />
              <p className="text-[11px] text-blue-600 mt-1">
                Saving will mark this entry as manually approved, protecting it from being overwritten by automated background syncs.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveManualTranslation}
                disabled={savingEdit}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {savingEdit ? 'Saving...' : 'Save & Approve'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminTranslations;

