import { registerTranslations } from "./registry";

export const profileTranslations = {
  en: {
    // Page header
    "profile.title": "Profile Settings",
    "profile.description": "Manage your personal information and account preferences",

    // Profile card
    "profile.donorProfile": "Donor Profile",
    "profile.ngoProfile": "NGO Profile",
    "profile.anonymous": "Anonymous User",
    "profile.anonymousNgo": "Anonymous NGO",
    "profile.rewardPoints": "{points} Reward Points",
    "profile.editProfile": "Edit Profile",
    "profile.cancelEditing": "Cancel Editing",
    "profile.changePassword": "Change Password",

    // Personal information
    "profile.personalInfo": "Personal Information",
    "profile.fullName": "Full Name",
    "profile.username": "Username",
    "profile.phoneNumber": "Phone Number",
    "profile.address": "Address",
    "profile.gender": "Gender",
    "profile.gender.male": "Male",
    "profile.gender.female": "Female",
    "profile.gender.other": "Other",
    "profile.emailAddress": "Email Address",
    "profile.availableForDonations": "Available for donations and collaboration",

    // NGO specific
    "profile.organizationInfo": "Organization Information",
    "profile.organizationName": "Organization Name",
    "profile.contactPerson": "Contact Person",
    "profile.registrationNumber": "Registration Number",
    "profile.yearEstablished": "Year Established",
    "profile.impactDescription": "Impact Description",
    "profile.noDescription": "No description provided.",
    "profile.documents": "Documents",
    "profile.registrationDoc": "Registration Document",
    "profile.registrationDocDesc": "Official registration certificate",
    "profile.panCard": "PAN Card",
    "profile.panCardDesc": "Permanent Account Number card",
    "profile.uploaded": "Uploaded",
    "profile.pending": "Pending",
    "profile.view": "View",
    "profile.documentNotUploaded": "Document not uploaded",
    "profile.registrationNumberLocked": "Registration Number (Locked)",
    "profile.emailLocked": "Email Address (Locked)",
    "profile.contactPersonPlaceholder": "Contact person name",
    "profile.impactPlaceholder": "Describe your organization's impact and mission...",
    "profile.organizationNamePlaceholder": "Enter organization name",
    "profile.availableForClaims": "Available for donation claims",
    "profile.accountStatus": "Account Status",
    "profile.active": "Active",
    "profile.locked": "Locked",
    "profile.verifiedNgo": "Verified NGO",
    "profile.pendingVerification": "Pending Verification",

    // Actions
    "profile.copy": "Copy",
    "profile.copyLink": "Copy Link",
    "profile.copiedPhone": "Copied phone number!",
    "profile.copiedEmail": "Copied email address!",

    // Form
    "profile.save": "Save Changes",
    "profile.saving": "Saving...",
    "profile.placeholder.fullName": "Enter your full name",
    "profile.placeholder.phoneNumber": "Enter your phone number",
    "profile.placeholder.address": "City, Country",

    // Password modal
    "profile.passwordModal.title": "Change Password",
    "profile.passwordModal.currentPassword": "Current Password",
    "profile.passwordModal.newPassword": "New Password",
    "profile.passwordModal.confirmPassword": "Confirm New Password",
    "profile.passwordModal.update": "Update Password",
    "profile.passwordModal.updating": "Updating...",
    "profile.passwordModal.cancel": "Cancel",

    // Delete account
    "profile.deleteAccount": "Delete Account",
    "profile.deleteModal.title": "Delete Account",
    "profile.deleteModal.warning": "This action is permanent. Your account and profile will be deleted and you will be logged out immediately.",
    "profile.deleteModal.prompt": "Enter your password to confirm",
    "profile.deleteModal.password": "Password",
    "profile.deleteModal.confirm": "Delete Permanently",
    "profile.deleteModal.deleting": "Deleting...",
    "profile.success.accountDeleted": "Your account has been deleted.",
    "profile.error.deleteFailed": "Failed to delete account.",

    // Messages
    "profile.loading": "Loading profile...",
    "profile.error.loadFailed": "Failed to load profile data.",
    "profile.success.updated": "Profile updated successfully!",
    "profile.error.updateFailed": "Failed to update profile.",
    "profile.error.unexpected": "An unexpected error occurred.",
    "profile.success.passwordChanged": "Password changed successfully!",
    "profile.error.passwordFailed": "Failed to change password.",
  },

  ne: {
    // Page header
    "profile.title": "प्रोफाइल सेटिङ",
    "profile.description": "तपाईंको व्यक्तिगत जानकारी र खातासम्बन्धी प्राथमिकताहरू व्यवस्थापन गर्नुहोस्",

    // Profile card
    "profile.donorProfile": "दाता प्रोफाइल",
    "profile.ngoProfile": "गैरसरकारी संस्था प्रोफाइल",
    "profile.anonymous": "अज्ञात प्रयोगकर्ता",
    "profile.anonymousNgo": "अज्ञात गैरसरकारी संस्था",
    "profile.rewardPoints": "{points} पुरस्कार अंक",
    "profile.editProfile": "प्रोफाइल सम्पादन गर्नुहोस्",
    "profile.cancelEditing": "सम्पादन रद्द गर्नुहोस्",
    "profile.changePassword": "पासवर्ड परिवर्तन गर्नुहोस्",

    // Personal information
    "profile.personalInfo": "व्यक्तिगत जानकारी",
    "profile.fullName": "पूरा नाम",
    "profile.username": "प्रयोगकर्ता नाम",
    "profile.phoneNumber": "फोन नम्बर",
    "profile.address": "ठेगाना",
    "profile.gender": "लिङ्ग",
    "profile.gender.male": "पुरुष",
    "profile.gender.female": "महिला",
    "profile.gender.other": "अन्य",
    "profile.emailAddress": "इमेल ठेगाना",
    "profile.availableForDonations": "दान र सहकार्यका लागि उपलब्ध",

    // NGO specific
    "profile.organizationInfo": "संस्थाको जानकारी",
    "profile.organizationName": "संस्थाको नाम",
    "profile.contactPerson": "सम्पर्क व्यक्ति",
    "profile.registrationNumber": "दर्ता नम्बर",
    "profile.yearEstablished": "स्थापना वर्ष",
    "profile.impactDescription": "प्रभावको विवरण",
    "profile.noDescription": "कुनै विवरण उपलब्ध छैन।",
    "profile.documents": "कागजातहरू",
    "profile.registrationDoc": "दर्ता कागजात",
    "profile.registrationDocDesc": "आधिकारिक दर्ता प्रमाणपत्र",
    "profile.panCard": "प्यान कार्ड",
    "profile.panCardDesc": "स्थायी लेखा नम्बर कार्ड",
    "profile.uploaded": "अपलोड गरिएको",
    "profile.pending": "विचाराधीन",
    "profile.view": "हेर्नुहोस्",
    "profile.documentNotUploaded": "कागजात अपलोड गरिएको छैन",
    "profile.registrationNumberLocked": "दर्ता नम्बर (परिवर्तन गर्न मिल्दैन)",
    "profile.emailLocked": "इमेल ठेगाना (परिवर्तन गर्न मिल्दैन)",
    "profile.contactPersonPlaceholder": "सम्पर्क व्यक्तिको नाम",
    "profile.impactPlaceholder": "तपाईंको संस्थाले पारेको प्रभाव र उद्देश्यबारे लेख्नुहोस्...",
    "profile.organizationNamePlaceholder": "संस्थाको नाम लेख्नुहोस्",
    "profile.availableForClaims": "दान दाबीका लागि उपलब्ध",
    "profile.accountStatus": "खाताको अवस्था",
    "profile.active": "सक्रिय",
    "profile.locked": "बन्द गरिएको",
    "profile.verifiedNgo": "प्रमाणित गैरसरकारी संस्था",
    "profile.pendingVerification": "प्रमाणीकरणको प्रतीक्षामा",

    // Actions
    "profile.copy": "प्रतिलिपि गर्नुहोस्",
    "profile.copyLink": "लिंक प्रतिलिपि गर्नुहोस्",
    "profile.copiedPhone": "फोन नम्बर प्रतिलिपि गरियो!",
    "profile.copiedEmail": "इमेल ठेगाना प्रतिलिपि गरियो!",

    // Form
    "profile.save": "परिवर्तनहरू सुरक्षित गर्नुहोस्",
    "profile.saving": "सुरक्षित हुँदैछ...",
    "profile.placeholder.fullName": "तपाईंको पूरा नाम लेख्नुहोस्",
    "profile.placeholder.phoneNumber": "तपाईंको फोन नम्बर लेख्नुहोस्",
    "profile.placeholder.address": "शहर, देश",

    // Password modal
    "profile.passwordModal.title": "पासवर्ड परिवर्तन गर्नुहोस्",
    "profile.passwordModal.currentPassword": "हालको पासवर्ड",
    "profile.passwordModal.newPassword": "नयाँ पासवर्ड",
    "profile.passwordModal.confirmPassword": "नयाँ पासवर्ड पुष्टि गर्नुहोस्",
    "profile.passwordModal.update": "पासवर्ड परिवर्तन गर्नुहोस्",
    "profile.passwordModal.updating": "परिवर्तन हुँदैछ...",
    "profile.passwordModal.cancel": "रद्द गर्नुहोस्",

    // Delete account
    "profile.deleteAccount": "खाता मेटाउनुहोस्",
    "profile.deleteModal.title": "खाता मेटाउनुहोस्",
    "profile.deleteModal.warning": "यो कार्य स्थायी हो। तपाईंको खाता र प्रोफाइल मेटाइनेछ र तपाईं तुरुन्तै लगआउट हुनुहुनेछ।",
    "profile.deleteModal.prompt": "पुष्टि गर्न आफ्नो पासवर्ड लेख्नुहोस्",
    "profile.deleteModal.password": "पासवर्ड",
    "profile.deleteModal.confirm": "स्थायी रूपमा मेटाउनुहोस्",
    "profile.deleteModal.deleting": "मेटाउँदैछ...",
    "profile.success.accountDeleted": "तपाईंको खाता मेटाइयो।",
    "profile.error.deleteFailed": "खाता मेटाउन सकिएन।",

    // Messages
    "profile.loading": "प्रोफाइल लोड हुँदैछ...",
    "profile.error.loadFailed": "प्रोफाइलको जानकारी लोड गर्न सकिएन।",
    "profile.success.updated": "प्रोफाइल सफलतापूर्वक अपडेट भयो!",
    "profile.error.updateFailed": "प्रोफाइल अपडेट गर्न सकिएन।",
    "profile.error.unexpected": "अप्रत्याशित त्रुटि भयो।",
    "profile.success.passwordChanged": "पासवर्ड सफलतापूर्वक परिवर्तन भयो!",
    "profile.error.passwordFailed": "पासवर्ड परिवर्तन गर्न सकिएन।",
  },
};

registerTranslations(profileTranslations);
