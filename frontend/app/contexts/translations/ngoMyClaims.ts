import { registerTranslations } from "./registry";

export const ngoMyClaimsTranslations = {
  en: {
    // Page Header
    "ngoMyClaims.title": "My Claimed Donations",
    "ngoMyClaims.subtitle": "Track and manage your claimed donations",

    // Status Filter Tabs
    "ngoMyClaims.filter.all": "All",
    "ngoMyClaims.filter.claimed": "Claimed",
    "ngoMyClaims.filter.pickedUp": "Picked Up",
    "ngoMyClaims.filter.completed": "Completed",

    // Empty State
    "ngoMyClaims.empty.title": "No Claimed Donations",
    "ngoMyClaims.empty.all": "You haven't claimed any donations yet.",
    "ngoMyClaims.empty.filtered": "No donations with status",
    "ngoMyClaims.empty.browse": "Browse Available Donations",

    // Donation Card Labels
    "ngoMyClaims.card.quantity": "Quantity",
    "ngoMyClaims.card.donor": "Donor",
    "ngoMyClaims.card.pickupAddress": "Pickup Address",
    "ngoMyClaims.card.claimDate": "Claim Date",
    "ngoMyClaims.card.na": "N/A",

    // Action Buttons
    "ngoMyClaims.actions.pickup": "Pickup",
    "ngoMyClaims.actions.release": "Release",
    "ngoMyClaims.actions.complete": "Complete",
    "ngoMyClaims.actions.delete": "Delete",
    "ngoMyClaims.actions.updating": "Updating...",
    "ngoMyClaims.actions.markPickedUp": "Mark as Picked Up",
    "ngoMyClaims.actions.markCompleted": "Mark as Completed",
    "ngoMyClaims.actions.releaseClaim": "Release Claim",
    "ngoMyClaims.actions.deleteDonation": "Delete Donation",

    // Status Indicators
    "ngoMyClaims.status.pickedUp": "Picked Up",
    "ngoMyClaims.status.completed": "Completed",

    // Delete Modal
    "ngoMyClaims.delete.title": "Delete Donation",
    "ngoMyClaims.delete.message": "Are you sure you want to delete this completed donation? This action cannot be undone.",

    // Details Modal
    "ngoMyClaims.modal.title": "Donation Details",
    "ngoMyClaims.modal.information": "Donation Information",
    "ngoMyClaims.modal.donorInfo": "Donor Information",
    "ngoMyClaims.modal.handledByAdmin": "Handled by Admin",

    // Loading and Error States
    "ngoMyClaims.loading": "Loading your claimed donations...",
    "ngoMyClaims.error.tryAgain": "Try Again",
  },

  ne: {
    // Page Header
    "ngoMyClaims.title": "मैले दाबी गरेका दानहरू",
    "ngoMyClaims.subtitle": "तपाईंले दाबी गरेका दानहरूको अवस्था हेर्नुहोस् र व्यवस्थापन गर्नुहोस्",

    // Status Filter Tabs
    "ngoMyClaims.filter.all": "सबै",
    "ngoMyClaims.filter.claimed": "दाबी गरिएका",
    "ngoMyClaims.filter.pickedUp": "पिकअप गरिएका",
    "ngoMyClaims.filter.completed": "सम्पन्न",

    // Empty State
    "ngoMyClaims.empty.title": "कुनै दाबी गरिएको दान छैन",
    "ngoMyClaims.empty.all": "तपाईंले अहिलेसम्म कुनै दान दाबी गर्नुभएको छैन।",
    "ngoMyClaims.empty.filtered": "यस अवस्थामा कुनै दान छैन",
    "ngoMyClaims.empty.browse": "उपलब्ध दानहरू हेर्नुहोस्",

    // Donation Card Labels
    "ngoMyClaims.card.quantity": "मात्रा",
    "ngoMyClaims.card.donor": "दाता",
    "ngoMyClaims.card.pickupAddress": "पिकअप ठेगाना",
    "ngoMyClaims.card.claimDate": "दाबी गरिएको मिति",
    "ngoMyClaims.card.na": "उपलब्ध छैन",

    // Action Buttons
    "ngoMyClaims.actions.pickup": "पिकअप गर्नुहोस्",
    "ngoMyClaims.actions.release": "दाबी छोड्नुहोस्",
    "ngoMyClaims.actions.complete": "सम्पन्न गर्नुहोस्",
    "ngoMyClaims.actions.delete": "मेटाउनुहोस्",
    "ngoMyClaims.actions.updating": "अपडेट हुँदैछ...",
    "ngoMyClaims.actions.markPickedUp": "पिकअप गरिएको चिन्ह लगाउनुहोस्",
    "ngoMyClaims.actions.markCompleted": "सम्पन्न भएको चिन्ह लगाउनुहोस्",
    "ngoMyClaims.actions.releaseClaim": "दाबी छोड्नुहोस्",
    "ngoMyClaims.actions.deleteDonation": "दान मेटाउनुहोस्",

    // Status Indicators
    "ngoMyClaims.status.pickedUp": "पिकअप गरिएको",
    "ngoMyClaims.status.completed": "सम्पन्न",

    // Delete Modal
    "ngoMyClaims.delete.title": "दान मेटाउनुहोस्",
    "ngoMyClaims.delete.message": "के तपाईं यो सम्पन्न भएको दान मेटाउन निश्चित हुनुहुन्छ? यो कार्य पूर्ववत गर्न सकिँदैन।",

    // Details Modal
    "ngoMyClaims.modal.title": "दानको विवरण",
    "ngoMyClaims.modal.information": "दानको जानकारी",
    "ngoMyClaims.modal.donorInfo": "दाताको जानकारी",
    "ngoMyClaims.modal.handledByAdmin": "प्रशासकद्वारा व्यवस्थापन गरिएको",

    // Loading and Error States
    "ngoMyClaims.loading": "तपाईंले दाबी गरेका दानहरू लोड हुँदैछन्...",
    "ngoMyClaims.error.tryAgain": "फेरि प्रयास गर्नुहोस्",
  },
};

registerTranslations(ngoMyClaimsTranslations);
