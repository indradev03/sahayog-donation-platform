"use client";

import { useEffect, useState, useCallback } from "react";
import { Skeleton, SkeletonTableRows } from "@/app/components/ui/Skeleton";
import { useRouter } from "next/navigation";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  Search,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { getAllDonorsApi, AdminDonorRow } from "@/app/lib/api/admin.api";
import { deleteDonorAction } from "@/app/lib/actions/admin.actions";
import DeleteConfirmationModal from "@/app/(_dashboard)/admin/components/donation/DeleteConfirmationModal";

const PAGE_SIZE = 7;

// Function to get initials from name
const getInitials = (name: string) => {
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

// Function to get color based on name
const getAvatarColor = (name: string) => {
  const colors = [
    { bg: 'bg-emerald-100', text: 'text-emerald-700' },
    { bg: 'bg-blue-100', text: 'text-blue-700' },
    { bg: 'bg-purple-100', text: 'text-purple-700' },
    { bg: 'bg-pink-100', text: 'text-pink-700' },
    { bg: 'bg-orange-100', text: 'text-orange-700' },
    { bg: 'bg-teal-100', text: 'text-teal-700' },
  ];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
};

export default function AdminDonorsPage() {
  const router = useRouter();
  const [donors, setDonors] = useState<AdminDonorRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [deleteTarget, setDeleteTarget] = useState<AdminDonorRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchDonors = useCallback(
    async (pageNum: number, searchTerm: string, silent = false) => {
      if (!silent) setLoading(true);
      try {
        const res = await getAllDonorsApi({
          page: pageNum,
          limit: PAGE_SIZE,
          search: searchTerm,
        });
        setDonors(res.data);
        setTotalPages(res.meta?.totalPages || 1);
        setTotal(res.meta?.total || 0);
      } catch (err) {
        if (!silent) toast.error("Failed to load donors.");
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    fetchDonors(page, search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  // Keep the list in sync with accounts deleted elsewhere (e.g. self-deletion)
  useEffect(() => {
    const refresh = () => fetchDonors(page, search, true);
    // No polling in a hidden tab; the focus listener catches up on return
    const interval = setInterval(() => {
      if (!document.hidden) refresh();
    }, 10000);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", refresh);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchDonors(1, search);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await deleteDonorAction(deleteTarget._id);
    setDeleting(false);

    if (res.success) {
      toast.success("Donor deleted.");
      setDeleteTarget(null);
      fetchDonors(page, search);
    } else {
      toast.error(res.errors.root || "Failed to delete donor.");
    }
  };

  return (
    <div className=" w-full space-y-6 py-8 px-2  max-w-8xl mx-auto">
      <ToastContainer position="top-right" autoClose={3000} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-emerald-900">
              Donors
            </h1>
            {loading ? (
              <Skeleton className="h-6 w-40 rounded-full" />
            ) : (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
              {total} Registered Donor{total === 1 ? "" : "s"}
            </span>
            )}
          </div>
          <p className="text-sm text-slate-500 max-w-xl">
            Manage active contributors, track their total giving, contact details, and platform roles.
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-80">
            <Search className="w-5 h-5 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, phone…"
              className="w-full pl-12 pr-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-700 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 focus:bg-white transition-all duration-200"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 rounded-2xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all duration-200 whitespace-nowrap"
          >
            Search
          </button>
        </form>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm shadow-slate-100/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left">
                <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-widest">
                  Name
                </th>
                <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-widest">
                  Email
                </th>
                <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-widest">
                  Phone
                </th>
                <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-widest">
                  Joined
                </th>
                <th className="px-6 py-4 font-bold flex justify-center  text-slate-500 text-xs uppercase tracking-widest text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/80">
              {loading ? (
                <SkeletonTableRows
                  rows={PAGE_SIZE}
                  columns={["avatar", "text", "short", "short", "actions"]}
                />
              ) : donors.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-10 text-center text-slate-500 text-sm"
                  >
                    No donors found.
                  </td>
                </tr>
              ) : (
                donors.map((donor) => (
                  <tr
                    key={donor._id}
                    onClick={() => router.push(`/admin/donors/${donor._id}`)}
                    className="hover:bg-slate-50/40 transition-all duration-200 cursor-pointer"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${getAvatarColor(donor.fullName).bg} ${getAvatarColor(donor.fullName).text}`}>
                          {getInitials(donor.fullName)}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">
                            {donor.fullName}
                          </p>
                          <p className="text-xs text-slate-500">
                            @{donor.username}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{donor.email}</td>
                    <td className="px-6 py-4 text-slate-600">
                      {donor.phoneNumber}
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {donor.createdAt
                        ? new Date(donor.createdAt).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap  flex justify-center space-x-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/admin/donors/${donor._id}`);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl transition-all duration-200"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteTarget(donor);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-red-700 hover:text-red-700 bg-red-50 hover:bg-red-100/80 px-3 py-2 rounded-xl transition-all duration-200"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" /> Prev
            </button>
            <span className="text-xs text-slate-500 font-medium">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Delete confirmation */}
      <DeleteConfirmationModal
        open={!!deleteTarget}
        title="Delete donor?"
        message={
          <>
            This will permanently remove{" "}
            <span className="font-bold text-red-600">
              {deleteTarget?.fullName}
            </span>
            's account. This can't be undone.
          </>
        }
        deleting={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
