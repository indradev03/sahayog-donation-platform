import { registerTranslations } from "./registry";

export const notificationTranslations = {
  en: {
    // Notification Panel
    "notifications.title": "Notifications",
    "notifications.markAllRead": "Mark all read",
    "notifications.loading": "Loading notifications...",
    "notifications.noNotifications": "No notifications yet",
    "notifications.noNotificationsDesc": "You'll see updates about your donations here",
    "notifications.showingRecent": "Showing recent notifications",
    "notifications.justNow": "Just now",
    "notifications.ago": "ago",
    "notifications.points": "points",
    "notifications.by": "by",

    // Notification Types
    "notifications.type.approved": "Your donation \"{title}\" has been approved by the administrator.",
    "notifications.type.rejected": "Your donation \"{title}\" has been rejected by the administrator.",
    "notifications.type.rejectedWithReason": "Your donation \"{title}\" has been rejected. Reason: {reason}",
    "notifications.type.claimed": "Your donation \"{title}\" has been claimed. You earned {points} reward points.",
    "notifications.type.claimedByNgo": "Your donation \"{title}\" has been claimed by {ngo}. You earned {points} reward points.",
    "notifications.type.pickedUp": "Your donation \"{title}\" has been picked up.",
    "notifications.type.pickedUpByNgo": "{ngo} has picked up your donation \"{title}\".",
    "notifications.type.completed": "Your donation \"{title}\" has been successfully completed.",
    "notifications.type.completedByNgo": "Your donation \"{title}\" has been successfully completed by {ngo}.",
    "notifications.type.default": "Update on your donation \"{title}\".",

    // Notification Actions
    "notifications.action.markAsRead": "Mark as read",
    "notifications.action.delete": "Delete notification",
  },

  ne: {
    // Notification Panel
    "notifications.title": "सूचनाहरू",
    "notifications.markAllRead": "सबै पढेको चिन्ह लगाउनुहोस्",
    "notifications.loading": "सूचनाहरू लोड हुँदैछन्...",
    "notifications.noNotifications": "अहिलेसम्म कुनै सूचना छैन",
    "notifications.noNotificationsDesc":
      "तपाईंका दानसम्बन्धी नयाँ जानकारीहरू यहाँ देखाइनेछन्",
    "notifications.showingRecent": "हालका सूचनाहरू देखाइँदैछन्",
    "notifications.justNow": "भर्खरै",
    "notifications.ago": "अघि",
    "notifications.points": "अंक",
    "notifications.by": "बाट",

    // Notification Types
    "notifications.type.approved":
      "तपाईंको दान \"{title}\" प्रशासकद्वारा स्वीकृत गरिएको छ।",

    "notifications.type.rejected":
      "तपाईंको दान \"{title}\" प्रशासकद्वारा अस्वीकृत गरिएको छ।",

    "notifications.type.rejectedWithReason":
      "तपाईंको दान \"{title}\" अस्वीकृत गरिएको छ। कारण: {reason}",

    "notifications.type.claimed":
      "तपाईंको दान \"{title}\" दाबी गरिएको छ। तपाईंले {points} पुरस्कार अंक प्राप्त गर्नुभएको छ।",

    "notifications.type.claimedByNgo":
      "{ngo} ले तपाईंको दान \"{title}\" दाबी गरेको छ। तपाईंले {points} पुरस्कार अंक प्राप्त गर्नुभएको छ।",

    "notifications.type.pickedUp":
      "तपाईंको दान \"{title}\" संकलन गरिएको छ।",

    "notifications.type.pickedUpByNgo":
      "{ngo} ले तपाईंको दान \"{title}\" संकलन गरेको छ।",

    "notifications.type.completed":
      "तपाईंको दान \"{title}\" सफलतापूर्वक सम्पन्न भएको छ।",

    "notifications.type.completedByNgo":
      "{ngo} ले तपाईंको दान \"{title}\" सफलतापूर्वक सम्पन्न गरेको छ।",

    "notifications.type.default":
      "तपाईंको दान \"{title}\" सम्बन्धी नयाँ जानकारी आएको छ।",

    // Notification Actions
    "notifications.action.markAsRead":
      "पढिएको चिन्ह लगाउनुहोस्",

    "notifications.action.delete":
      "सूचना मेटाउनुहोस्",
  },
};

registerTranslations(notificationTranslations);
