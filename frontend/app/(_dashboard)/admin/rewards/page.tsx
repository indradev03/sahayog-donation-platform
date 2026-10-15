"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import "react-toastify/dist/ReactToastify.css";
import { Search, Plus, RefreshCw, X } from "lucide-react";

import DeleteConfirmationModal from "@/app/(_dashboard)/admin/components/donation/DeleteConfirmationModal";
import RewardTable from "../components/rewards/RewardTable";
import RewardViewModal from "../components/rewards/RewardViewModal";
import {
  deleteReward,
  getAllRewards,
  Reward,
  toggleRewardStatus,
} from "@/app/lib/api/rewards.api";
import { toast, ToastContainer } from "react-toastify";
import { Skeleton } from "@/app/components/ui/Skeleton";

const PAGE_SIZE = 7;

export default function AdminRewardsPage() {
  const router = useRouter();
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<Reward | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [viewReward, setViewReward] = useState<Reward | null>(null);

  const fetchRewards = useCallback(
    async (pageNum: number, searchTerm: string, filterValue: string) => {
      setLoading(true);
      try {
        const params: any = {
          page: pageNum,
          limit: PAGE_SIZE,
          search: searchTerm,
        };

        if (filterValue === "active") {
          params.isActive = "true";
        } else if (filterValue === "inactive") {
          params.isActive = "false";
        }

        const res = await getAllRewards(params);
        setRewards(res.data);
        setTotalPages(res.meta.totalPages || 1);
        setTotal(res.meta.total || 0);
      } catch {
        toast.error("Failed to load rewards");
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    fetchRewards(page, search, filter);
  }, [page, fetchRewards]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchRewards(1, search, filter);
  };

  const handleFilterChange = (filterValue: string) => {
    setFilter(filterValue);
    setPage(1);
    fetchRewards(1, search, filterValue);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await deleteReward(deleteTarget._id);
    setDeleting(false);
    if (res.success) {
      toast.success("Reward deleted");
      setDeleteTarget(null);
      fetchRewards(page, search, filter);
    } else {
      toast.error(res.errors?.root || "Failed to delete reward");
    }
  };

  const handleToggle = async (id: string) => {
    const res = await toggleRewardStatus(id);
    if (res.success) {
      fetchRewards(page, search, filter);
    } else {
      toast.error("Failed to update status");
    }
  };

  return (
    <div
      className=" w-full space-y-6 py-8 px-1
      max-w-8xl mx-auto"
    >
      <ToastContainer
        position="top-right"
        autoClose={3000}
        newestOnTop
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />

      <div className="flex flex-col md:flex-row md:items-start justify-between mb-8 gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-emerald-900">
              Rewards
            </h1>
            {loading ? (
              <Skeleton className="h-6 w-40 rounded-full" />
            ) : (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
              {total} Total Reward{total === 1 ? "" : "s"}
            </span>
            )}
          </div>
          <p className="text-sm text-slate-500 max-w-xl">
            Manage and configure your reward system. Create, edit, and track available rewards.
          </p>
        </div>
        <button
          onClick={() => router.push("/admin/rewards/create")}
          className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-all shadow-sm"
        >
          <Plus size={18} /> Create Reward
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <form onSubmit={handleSearch} className="flex gap-3 max-w-sm w-full">
              <div className="relative w-full">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name..."
                  className="w-full pl-12 pr-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 focus:bg-white transition-all duration-200"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-2xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all duration-200 whitespace-nowrap"
              >
                Search
              </button>
            </form>

            <div className="flex gap-2">
              <select
                value={filter}
                onChange={(e) => handleFilterChange(e.target.value)}
                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 focus:bg-white transition-all duration-200 cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2364748b%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-size-[0.75rem_0.75rem] bg-position-[right_1rem_center] bg-no-repeat pr-10"
              >
                <option value="all">All Rewards</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        <RewardTable
          rewards={rewards}
          loading={loading}
          onEdit={(id: string) => router.push(`/admin/rewards/${id}`)}
          onDelete={(reward: Reward) => setDeleteTarget(reward)}
          onToggle={handleToggle}
          onView={(reward: Reward) => setViewReward(reward)}
        />

        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-100 flex items-center justify-between text-sm text-slate-600">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1 rounded hover:bg-slate-100 disabled:opacity-30"
            >
              Prev
            </button>
            <span>
              Page {page} of {totalPages}
            </span>
            <button
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1 rounded hover:bg-slate-100 disabled:opacity-30"
            >
              Next
            </button>
          </div>
        )}
      </div>

      <DeleteConfirmationModal
        open={!!deleteTarget}
        title="Delete Reward?"
        message={
          <>
            This will permanently delete{" "}
            <span className="font-bold text-red-600">
              {deleteTarget?.title}
            </span>
          </>
        }
        deleting={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />

      <RewardViewModal
        reward={viewReward}
        onClose={() => setViewReward(null)}
      />
    </div>
  );
}
