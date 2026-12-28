"use client";

import { useState, useEffect, useRef } from "react";
import { Bell, X, Check, Trash2, Gift, CheckCircle, Truck, Award, XCircle } from "lucide-react";
import { 
  getNotificationsApi, 
  getUnreadCountApi, 
  markAsReadApi, 
  markAllAsReadApi,
  deleteNotificationApi,
  type Notification 
} from "@/app/lib/api/notification.api";
import { useLanguage } from "@/app/contexts/LanguageContext";
import "@/app/contexts/translations/notifications";
import { Skeleton, SkeletonCircle, SkeletonRegion } from "./Skeleton";

type NotificationPanelProps = {
  isOpen: boolean;
  onClose: () => void;
};

const NotificationPanel = ({ isOpen, onClose }: NotificationPanelProps) => {
  const { t } = useLanguage();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
      fetchUnreadCount();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await getNotificationsApi(20);
      setNotifications(res.data);
    } catch (error) {
      console.error("Failed to fetch notifications", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const res = await getUnreadCountApi();
      setUnreadCount(res.data.count);
    } catch (error) {
      console.error("Failed to fetch unread count", error);
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await markAsReadApi(id);
      setNotifications(prev => 
        prev.map(notif => 
          notif._id === id ? { ...notif, isRead: true } : notif
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Failed to mark as read", error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsReadApi();
      setNotifications(prev => 
        prev.map(notif => ({ ...notif, isRead: true }))
      );
      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to mark all as read", error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteNotificationApi(id);
      setNotifications(prev => prev.filter(notif => notif._id !== id));
      if (!notifications.find(n => n._id === id)?.isRead) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error("Failed to delete notification", error);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "Approved":
        return <CheckCircle className="w-5 h-5 text-emerald-700" />;
      case "Rejected":
        return <XCircle className="w-5 h-5 text-red-600" />;
      case "Claimed":
        return <Gift className="w-5 h-5 text-blue-600" />;
      case "PickedUp":
        return <Truck className="w-5 h-5 text-orange-700" />;
      case "Completed":
        return <Award className="w-5 h-5 text-purple-600" />;
      default:
        return <Bell className="w-5 h-5 text-gray-600" />;
    }
  };

  const getNotificationMessage = (notification: Notification) => {
    const { type, title, ngoName, rewardPoints, rejectionReason } = notification;

    switch (type) {
      case "Approved":
        return t("notifications.type.approved", { title });
      case "Rejected":
        return rejectionReason
          ? t("notifications.type.rejectedWithReason", { title, reason: rejectionReason })
          : t("notifications.type.rejected", { title });
      case "Claimed":
        return ngoName
          ? t("notifications.type.claimedByNgo", { title, ngo: ngoName, points: rewardPoints ?? 0 })
          : t("notifications.type.claimed", { title, points: rewardPoints ?? 0 });
      case "PickedUp":
        return ngoName
          ? t("notifications.type.pickedUpByNgo", { title, ngo: ngoName })
          : t("notifications.type.pickedUp", { title });
      case "Completed":
        return ngoName
          ? t("notifications.type.completedByNgo", { title, ngo: ngoName })
          : t("notifications.type.completed", { title });
      default:
        return t("notifications.type.default", { title });
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return t("notifications.justNow");
    if (diffMins < 60) return `${diffMins}m ${t("notifications.ago")}`;
    if (diffHours < 24) return `${diffHours}h ${t("notifications.ago")}`;
    if (diffDays < 7) return `${diffDays}d ${t("notifications.ago")}`;
    return date.toLocaleDateString();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end pt-16 px-4 sm:px-6">
      <div 
        ref={panelRef}
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-200 max-h-[80vh] flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-bold text-gray-900">{t("notifications.title")}</h3>
            {unreadCount > 0 && (
              <span className="bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                {unreadCount}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="text-xs font-medium text-emerald-700 hover:text-emerald-800 transition-colors"
              >
                {t("notifications.markAllRead")}
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1 rounded-full hover:bg-gray-100 transition-colors"
            >
              <X size={20} className="text-gray-600" />
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <SkeletonRegion
              label={t("notifications.loading")}
              className="divide-y divide-gray-100"
            >
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="p-4 flex gap-3">
                  <SkeletonCircle className="w-8 h-8 mt-1" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3.5 w-full" />
                    <Skeleton className="h-3.5 w-3/4" />
                    <Skeleton className="h-3 w-20 mt-1" />
                  </div>
                </div>
              ))}
            </SkeletonRegion>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-center px-4">
              <Bell size={48} className="text-gray-300 mb-3" />
              <p className="text-sm text-gray-500">{t("notifications.noNotifications")}</p>
              <p className="text-xs text-gray-500 mt-1">
                {t("notifications.noNotificationsDesc")}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {notifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`p-4 hover:bg-gray-50 transition-colors ${
                    !notification.isRead ? "bg-blue-50/30" : ""
                  }`}
                >
                  <div className="flex gap-3">
                    {/* Icon */}
                    <div className="flex-shrink-0 mt-1">
                      {getNotificationIcon(notification.type)}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm text-gray-900 font-medium leading-snug">
                          {getNotificationMessage(notification)}
                        </p>
                        {!notification.isRead && (
                          <button
                            onClick={() => handleMarkAsRead(notification._id)}
                            className="flex-shrink-0 p-1 rounded-full hover:bg-emerald-100 transition-colors"
                            title={t("notifications.action.markAsRead")}
                          >
                            <Check size={14} className="text-emerald-700" />
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs text-gray-500">
                          {formatTime(notification.createdAt)}
                        </span>
                        {notification.rewardPoints && notification.rewardPoints > 0 && (
                          <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                            +{notification.rewardPoints} {t("notifications.points")}
                          </span>
                        )}
                      </div>

                      {notification.ngoName && (
                        <div className="mt-2 flex items-center gap-2">
                          <span className="text-xs text-gray-500">{t("notifications.by")}</span>
                          <span className="text-xs font-medium text-blue-600">
                            {notification.ngoName}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Delete */}
                    <button
                      onClick={() => handleDelete(notification._id)}
                      className="flex-shrink-0 p-1 rounded-full hover:bg-red-50 transition-colors self-start"
                      title={t("notifications.action.delete")}
                    >
                      <Trash2 size={14} className="text-gray-500 hover:text-red-600" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {notifications.length > 0 && (
          <div className="p-3 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
            <p className="text-xs text-gray-500 text-center">
              {t("notifications.showingRecent")}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationPanel;
