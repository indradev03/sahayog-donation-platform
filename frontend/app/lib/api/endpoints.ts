export const API = {
  DONOR: {
    REGISTER: "/donor/register",
    LOGIN: "/donor/login",

    PROFILE: "/donor/profile",
    UPDATE_PROFILE: "/donor/profile",
    DELETE_PROFILE: "/donor/profile",
    REMOVE_PROFILE_IMAGE: "/donor/profile/image",
    CHANGE_PASSWORD: "/donor/profile/change-password",

    // Donations
    MY_DONATIONS: "/donation/my-donations",
    STATISTICS: "/donation/statistics",

    // Notifications
    NOTIFICATIONS: "/donor/notifications",
    NOTIFICATIONS_UNREAD: "/donor/notifications/unread",
    NOTIFICATIONS_UNREAD_COUNT: "/donor/notifications/unread/count",
    NOTIFICATION_MARK_READ: (id: string) => `/donor/notifications/${id}/read`,
    NOTIFICATIONS_MARK_ALL_READ: "/donor/notifications/read-all",
    NOTIFICATION_DELETE: (id: string) => `/donor/notifications/${id}`,
  },

  NGO: {
    REGISTER: "/ngo/register",
    LOGIN: "/ngo/login",

    PROFILE: "/ngo/profile",
    VERIFIED: "/ngo/verified",
    CHANGE_PASSWORD: "/ngo/profile/change-password",

    VERIFY: (id: string) => `/ngo/verify/${id}`,

    // Donations
    AVAILABLE_DONATIONS: "/donation/ngo/available",
    CLAIM_DONATION: (id: string) => `/donation/ngo/${id}/claim`,
    PICKUP_DONATION: (id: string) => `/donation/ngo/${id}/pickup`,
    COMPLETE_DONATION: (id: string) => `/donation/ngo/${id}/complete`,
    CLAIMED_DONATIONS: "/donation/ngo/claimed",
  },

  ADMIN: {
    // Dashboard
    DASHBOARD: "/admin/dashboard",

    // Donors
    DONORS: "/admin/donors",
    DONOR_BY_ID: (id: string) => `/admin/donors/${id}`,
    DELETE_DONOR: (id: string) => `/admin/donors/${id}`,
    DONOR_STATISTICS: (id: string) => `/donation/admin/donor/${id}/statistics`,
    DONOR_DONATIONS: (id: string) => `/donation/admin/donor/${id}/donations`,

    // NGOs
    NGOS: "/admin/ngos",
    NGO_BY_ID: (id: string) => `/admin/ngos/${id}`,
    DELETE_NGO: (id: string) => `/admin/ngos/${id}`,
    NGO_STATISTICS: (id: string) => `/donation/admin/ngo/${id}/statistics`,
    NGO_DONATIONS: (id: string) => `/donation/admin/ngo/${id}/donations`,

    // Rewards
    REWARDS: "/admin/rewards",
    ACTIVE_REWARDS: "/admin/rewards/active",
    REWARD_BY_ID: (id: string) => `/admin/rewards/${id}`,
    DELETE_REWARD: (id: string) => `/admin/rewards/${id}`,
    TOGGLE_REWARD_STATUS: (id: string) => `/admin/rewards/${id}/toggle-status`,

    // Donations
    PENDING_DONATIONS: "/donation/admin/pending",
    APPROVE_DONATION: (id: string) => `/donation/admin/${id}/approve`,
  },

  // Donation routes (shared)
  DONATION: {
    CREATE: "/donation",
    UPDATE: (id: string) => `/donation/${id}`,
    DELETE: (id: string) => `/donation/${id}`,
    DELETE_PHOTO: (id: string) => `/donation/${id}/photos`,
    BY_ID: (id: string) => `/donation/${id}`,
  },

  // Chat routes (donor + NGO)
  CHAT: {
    CONVERSATIONS: "/chat/conversations",
    CONVERSATION: (id: string) => `/chat/conversations/${id}`,
    PROFILE: (id: string) => `/chat/conversations/${id}/profile`,
    MESSAGES: (id: string) => `/chat/conversations/${id}/messages`,
    MARK_READ: (id: string) => `/chat/conversations/${id}/read`,
    UNREAD_COUNT: "/chat/unread-count",
    FOR_DONATION: (donationId: string) =>
      `/chat/donations/${donationId}/conversation`,
  },

  // AI routes
  AI: {
    GENERATE_ITEM: "/ai/generate-item",
  },

  // Auth routes (forgot password)
  AUTH: {
    DONOR_FORGOT_PASSWORD: "/auth/donor/forgot-password",
    DONOR_VERIFY_RESET_CODE: "/auth/donor/verify-reset-code",
    DONOR_RESET_PASSWORD: "/auth/donor/reset-password",
    NGO_FORGOT_PASSWORD: "/auth/ngo/forgot-password",
    NGO_VERIFY_RESET_CODE: "/auth/ngo/verify-reset-code",
    NGO_RESET_PASSWORD: "/auth/ngo/reset-password",
    GOOGLE: "/auth/google",
    GOOGLE_SIGNUP: "/auth/google/signup",
  },
};
