import { registerTranslations } from "./registry";

export const createDonationTranslations = {
  en: {
    // Page header
    "createDonation.title": "Create Donation",
    "createDonation.description": "Please complete all required fields accurately. Fields marked are mandatory for processing.",

    // AI Assistance section
    "createDonation.ai.title": "Automated Assistance",
    "createDonation.ai.description": "Upload an image to auto-populate the fields below. Review all values before submission.",
    "createDonation.ai.uploadButton": "Upload Image",
    "createDonation.ai.analyzing": "Analyzing",

    // Section headers
    "createDonation.section.itemDetails": "Item Details",
    "createDonation.section.collectionAddress": "Collection Address",

    // Form labels
    "createDonation.label.category": "Category",
    "createDonation.label.title": "Title",
    "createDonation.label.quantity": "Quantity",
    "createDonation.label.unit": "Unit",
    "createDonation.label.description": "Description",
    "createDonation.label.photographs": "Photographs",

    // Form hints
    "createDonation.hint.required": "(required)",
    "createDonation.hint.requiredMinChars": "(required, min. 10 characters)",
    "createDonation.hint.optionalMaxPhotos": "Optional, max. 5",
    "createDonation.hint.clickToUpload": "Click to upload photographs",
    "createDonation.hint.fileTypes": "PNG or JPG",
    "createDonation.hint.selectOnMap": "Or select your pickup location on the map:",

    // Form placeholders
    "createDonation.placeholder.title": "e.g., Rice and Wheat Donation",
    "createDonation.placeholder.quantity": "Enter quantity",
    "createDonation.placeholder.description": "Describe your donation in detail",
    "createDonation.placeholder.address": "Enter pickup address or select from map",

    // Category options
    "createDonation.category.food": "Food",
    "createDonation.category.clothes": "Clothes",
    "createDonation.category.others": "Others",

    // Unit options
    "createDonation.unit.pieces": "Pieces",
    "createDonation.unit.kgs": "Kgs",
    "createDonation.unit.packets": "Packets",
    "createDonation.unit.liters": "Liters",

    // Buttons
    "createDonation.button.submit": "Submit",
    "createDonation.button.submitting": "Submitting",

    // Messages
    "createDonation.error.maxPhotos": "Maximum 5 photos allowed",
    "createDonation.success.aiAnalyzed": "AI analyzed image with {confidence}% confidence!",
    "createDonation.error.aiFailed": "Failed to analyze image",
    "createDonation.success.created": "Donation created successfully!",
    "createDonation.error.createFailed": "Failed to create donation",
    "createDonation.error.unexpected": "An unexpected error occurred",

    // Certification
    "createDonation.certification": "By submitting this form, you confirm that the information provided is accurate to the best of your knowledge.",

    // Character count
    "createDonation.charCount": "{current} / 200",

    // Donation Details Modal
    "donationDetails.title": "Donation Details",
    "donationDetails.information": "Donation Information",
    "donationDetails.ngoClaimInfo": "NGO Claim Information",
    "donationDetails.status": "Status",
    "donationDetails.claimDate": "Claim Date",
    "donationDetails.contactPerson": "Contact Person",
    "donationDetails.location": "Location",
    "donationDetails.rejectionReason": "Rejection Reason",
    "donationDetails.na": "N/A",
    "donationDetails.edit": "Edit",
    "donationDetails.delete": "Delete",
    "donationDetails.earnedPoints": "You earned {points} reward points",

    // Donation History Page
    "donationHistory.title": "My Donations",
    "donationHistory.description": "Track your contributions to the community",
    "donationHistory.createButton": "+ Create New Donation",
    "donationHistory.loading": "Loading...",
    "donationHistory.noDonations": "No donations yet",
    "donationHistory.noDonationsDesc": "Start by creating your first donation to help the community.",
    "donationHistory.noFilteredDonations": "No donations with this status",
    "donationHistory.noFilteredDesc": "Try selecting a different status filter.",
    "donationHistory.filter.all": "All",
    "donationHistory.rejectionReason": "Rejection Reason:",
    "donationHistory.claimedBy": "Claimed by",
    "donationHistory.points": "+{points} points",
    "donationHistory.edit": "Edit",
    "donationHistory.delete": "Delete",
    "donationHistory.deleteTitle": "Delete Donation",
    "donationHistory.deleteMessage": "Are you sure you want to delete this donation? This action cannot be undone.",
    "donationHistory.error.fetchFailed": "Failed to fetch donations",
    "donationHistory.error.unexpected": "An error occurred",
    "donationHistory.success.deleted": "Donation deleted",
    "donationHistory.error.deleteFailed": "Failed to delete",

    // Edit specific
    "editDonation.title": "Edit Donation",
    "editDonation.description": "Update your donation details. Fields marked are mandatory for processing.",
    "editDonation.backToHistory": "Back to History",
    "editDonation.button.cancel": "Cancel",
    "editDonation.button.update": "Update Donation",
    "editDonation.button.updating": "Updating",
    "editDonation.loading": "Loading donation...",
    "editDonation.error.fetchFailed": "Failed to fetch donation",
    "editDonation.error.occurred": "An error occurred",
    "editDonation.success.updated": "Donation updated successfully!",
    "editDonation.error.updateFailed": "Failed to update donation",
    "editDonation.error.unexpected": "An unexpected error occurred",
    "editDonation.hint.maxMorePhotos": "Max {remaining} more",
  },

  ne: {
  // Page header
  "createDonation.title": "दान गर्नुहोस्",
  "createDonation.description": "कृपया सबै आवश्यक विवरणहरू सही रूपमा भर्नुहोस्। चिन्ह लगाइएका विवरणहरू अनिवार्य छन्।",

  // AI Assistance section
  "createDonation.ai.title": "स्वचालित सहायता",
  "createDonation.ai.description": "तलका विवरणहरू स्वचालित रूपमा भर्न तस्वीर अपलोड गर्नुहोस्। पेश गर्नुअघि सबै विवरणहरू जाँच गर्नुहोस्।",
  "createDonation.ai.uploadButton": "तस्वीर अपलोड गर्नुहोस्",
  "createDonation.ai.analyzing": "विश्लेषण हुँदैछ",

  // Section headers
  "createDonation.section.itemDetails": "वस्तुको विवरण",
  "createDonation.section.collectionAddress": "संकलन ठेगाना",

  // Form labels
  "createDonation.label.category": "श्रेणी",
  "createDonation.label.title": "शीर्षक",
  "createDonation.label.quantity": "मात्रा",
  "createDonation.label.unit": "एकाइ",
  "createDonation.label.description": "विवरण",
  "createDonation.label.photographs": "तस्वीरहरू",

  // Form hints
  "createDonation.hint.required": "(अनिवार्य)",
  "createDonation.hint.requiredMinChars": "(अनिवार्य, कम्तीमा १० अक्षर)",
  "createDonation.hint.optionalMaxPhotos": "वैकल्पिक, अधिकतम ५ वटा",
  "createDonation.hint.clickToUpload": "तस्वीरहरू अपलोड गर्न क्लिक गर्नुहोस्",
  "createDonation.hint.fileTypes": "PNG वा JPG",
  "createDonation.hint.selectOnMap": "वा नक्सामा संकलन स्थान छनोट गर्नुहोस्:",

  // Form placeholders
  "createDonation.placeholder.title": "उदाहरण: चामल र गहुँको दान",
  "createDonation.placeholder.quantity": "मात्रा प्रविष्ट गर्नुहोस्",
  "createDonation.placeholder.description": "तपाईंले गर्न लागेको दानको विस्तृत विवरण दिनुहोस्",
  "createDonation.placeholder.address": "संकलन ठेगाना प्रविष्ट गर्नुहोस् वा नक्साबाट छनोट गर्नुहोस्",

  // Category options
  "createDonation.category.food": "खाद्य सामग्री",
  "createDonation.category.clothes": "लत्ताकपडा",
  "createDonation.category.others": "अन्य सामग्री",

  // Unit options
  "createDonation.unit.pieces": "वटा",
  "createDonation.unit.kgs": "किलोग्राम",
  "createDonation.unit.packets": "प्याकेट",
  "createDonation.unit.liters": "लिटर",

  // Buttons
  "createDonation.button.submit": "पेश गर्नुहोस्",
  "createDonation.button.submitting": "पेश हुँदैछ",

  // Messages
  "createDonation.error.maxPhotos": "अधिकतम ५ वटा तस्वीर मात्र अपलोड गर्न सकिन्छ",
  "createDonation.success.aiAnalyzed": "AI ले {confidence}% विश्वसनीयताका साथ तस्वीरको विश्लेषण गर्‍यो!",
  "createDonation.error.aiFailed": "तस्वीरको विश्लेषण गर्न सकिएन",
  "createDonation.success.created": "दान सफलतापूर्वक दर्ता भयो!",
  "createDonation.error.createFailed": "दान दर्ता गर्न सकिएन",
  "createDonation.error.unexpected": "अप्रत्याशित त्रुटि भयो",

  // Certification
  "createDonation.certification": "यो फारम पेश गरेर, तपाईंले प्रदान गर्नुभएको जानकारी तपाईंको जानकारीअनुसार सही भएको पुष्टि गर्नुहुन्छ।",

  // Character count
  "createDonation.charCount": "{current} / २००",

  // Donation Details Modal
  "donationDetails.title": "दानको विवरण",
  "donationDetails.information": "दानसम्बन्धी जानकारी",
  "donationDetails.ngoClaimInfo": "एनजीओको दाबीसम्बन्धी जानकारी",
  "donationDetails.status": "स्थिति",
  "donationDetails.claimDate": "दाबी गरिएको मिति",
  "donationDetails.contactPerson": "सम्पर्क व्यक्ति",
  "donationDetails.location": "स्थान",
  "donationDetails.rejectionReason": "अस्वीकार गर्नुको कारण",
  "donationDetails.na": "उपलब्ध छैन",
  "donationDetails.edit": "सम्पादन गर्नुहोस्",
  "donationDetails.delete": "मेटाउनुहोस्",
  "donationDetails.earnedPoints": "तपाईंले {points} पुरस्कार अंक प्राप्त गर्नुभयो",

  // Donation History Page
  "donationHistory.title": "मेरा दानहरू",
  "donationHistory.description": "समुदायका लागि तपाईंले गर्नुभएको योगदानको प्रगति हेर्नुहोस्",
  "donationHistory.createButton": "+ नयाँ दान गर्नुहोस्",
  "donationHistory.loading": "लोड हुँदैछ...",
  "donationHistory.noDonations": "अहिलेसम्म कुनै दान छैन",
  "donationHistory.noDonationsDesc": "समुदायलाई सहयोग गर्न आफ्नो पहिलो दानबाट सुरु गर्नुहोस्।",
  "donationHistory.noFilteredDonations": "यस स्थितिमा कुनै दान छैन",
  "donationHistory.noFilteredDesc": "कृपया अर्को स्थिति छनोट गर्नुहोस्।",
  "donationHistory.filter.all": "सबै",

  "donationHistory.status.rejected": "अस्वीकृत",
  "donationHistory.status.pending": "विचाराधीन",
  "donationHistory.status.available": "उपलब्ध",
  "donationHistory.status.claimed": "दाबी गरिएको",
  "donationHistory.status.pickedUp": "संकलन गरिएको",
  "donationHistory.status.completed": "सम्पन्न",

  "donationHistory.rejectionReason": "अस्वीकार गर्नुको कारण:",
  "donationHistory.claimedBy": "दाबी गर्ने संस्था:",
  "donationHistory.points": "+{points} अंक",
  "donationHistory.edit": "सम्पादन गर्नुहोस्",
  "donationHistory.delete": "मेटाउनुहोस्",
  "donationHistory.deleteTitle": "दान मेटाउनुहोस्",
  "donationHistory.deleteMessage": "के तपाईं यो दान मेटाउन निश्चित हुनुहुन्छ? यो कार्य पूर्ववत गर्न सकिँदैन।",
  "donationHistory.error.fetchFailed": "दानहरूको विवरण प्राप्त गर्न सकिएन",
  "donationHistory.error.unexpected": "त्रुटि भयो",
  "donationHistory.success.deleted": "दान सफलतापूर्वक मेटाइयो",
  "donationHistory.error.deleteFailed": "दान मेटाउन सकिएन",

  // Edit specific
  "editDonation.title": "दान सम्पादन गर्नुहोस्",
  "editDonation.description": "तपाईंको दानको विवरण अद्यावधिक गर्नुहोस्। चिन्ह लगाइएका विवरणहरू अनिवार्य छन्।",
  "editDonation.backToHistory": "दानको इतिहासमा फर्कनुहोस्",
  "editDonation.button.cancel": "रद्द गर्नुहोस्",
  "editDonation.button.update": "अपडेट गर्नुहोस्",
  "editDonation.button.updating": "अद्यावधिक हुँदैछ",
  "editDonation.loading": "दानको विवरण लोड हुँदैछ...",
  "editDonation.error.fetchFailed": "दानको विवरण प्राप्त गर्न सकिएन",
  "editDonation.error.occurred": "त्रुटि भयो",
  "editDonation.success.updated": "दान सफलतापूर्वक अद्यावधिक भयो!",
  "editDonation.error.updateFailed": "दान अद्यावधिक गर्न सकिएन",
  "editDonation.error.unexpected": "अप्रत्याशित त्रुटि भयो",
  "editDonation.hint.maxMorePhotos": "अझै बढीमा {remaining} वटा",
},
};

registerTranslations(createDonationTranslations);
