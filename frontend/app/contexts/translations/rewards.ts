import { registerTranslations } from "./registry";

export const rewardsTranslations = {
  en: {
    // Page header
    "rewards.title": "Rewards",
    "rewards.description": "Claim rewards using your donation points",
    "rewards.myPoints": "My Rewards Points: {points}",

    // Filters
    "rewards.filter.all": "All Rewards",
    "rewards.filter.active": "Active",
    "rewards.filter.inactive": "Inactive",
    "rewards.filter.myClaims": "My Claims",

    // Loading states
    "rewards.loading": "Loading rewards...",
    "rewards.noRewards": "No rewards available",
    "rewards.noRewardsDesc": "Check back later for new rewards",

    // Reward details
    "rewards.partner": "Partner:",
    "rewards.promoCode": "Promo Code:",
    "rewards.discount": "Discount:",
    "rewards.expiry": "Expiry:",
    "rewards.points": "Points:",
    "rewards.pts": "pts",

    // Reward status
    "rewards.claimed": "Reward Claimed",
    "rewards.claimedDesc": "Successfully added to your account",
    "rewards.inactive": "Inactive",
    "rewards.insufficientPoints": "Insufficient Points",

    // Buttons
    "rewards.claim": "Claim Reward",
    "rewards.claiming": "Claiming...",

    // Messages
    "rewards.error.loadFailed": "Failed to load rewards",
    "rewards.error.insufficientPoints": "Insufficient points. You need {points} points.",
    "rewards.success.claimed": "Reward claimed successfully!",
    "rewards.error.claimFailed": "Failed to claim reward",
  },

  ne: {
    // Page header
    "rewards.title": "पुरस्कारहरू",
    "rewards.description": "तपाईंले कमाउनुभएको दान अंक प्रयोग गरेर पुरस्कार प्राप्त गर्नुहोस्",
    "rewards.myPoints": "मेरो पुरस्कार अंक: {points}",

    // Filters
    "rewards.filter.all": "सबै पुरस्कार",
    "rewards.filter.active": "सक्रिय",
    "rewards.filter.inactive": "निष्क्रिय",
    "rewards.filter.myClaims": "मैले प्राप्त गरेका",

    // Loading states
    "rewards.loading": "पुरस्कारहरू लोड हुँदैछन्...",
    "rewards.noRewards": "कुनै पुरस्कार उपलब्ध छैन",
    "rewards.noRewardsDesc": "नयाँ पुरस्कारहरू उपलब्ध भए नभएको हेर्न पछि फेरि जाँच गर्नुहोस्",

    // Reward details
    "rewards.partner": "साझेदार:",
    "rewards.promoCode": "प्रोमो कोड:",
    "rewards.discount": "छुट:",
    "rewards.expiry": "म्याद सकिने मिति:",
    "rewards.points": "अंक:",
    "rewards.pts": "अंक",

    // Reward status
    "rewards.claimed": "पुरस्कार प्राप्त भयो",
    "rewards.claimedDesc": "तपाईंको खातामा सफलतापूर्वक थपियो",
    "rewards.inactive": "निष्क्रिय",
    "rewards.insufficientPoints": "पर्याप्त अंक छैन",

    // Buttons
    "rewards.claim": "पुरस्कार प्राप्त गर्नुहोस्",
    "rewards.claiming": "प्राप्त गरिँदैछ...",

    // Messages
    "rewards.error.loadFailed": "पुरस्कारहरू लोड गर्न सकिएन",
    "rewards.error.insufficientPoints": "पर्याप्त अंक छैन। तपाईंलाई {points} अंक आवश्यक छ।",
    "rewards.success.claimed": "पुरस्कार सफलतापूर्वक प्राप्त भयो!",
    "rewards.error.claimFailed": "पुरस्कार प्राप्त गर्न सकिएन",
  },
};

registerTranslations(rewardsTranslations);
