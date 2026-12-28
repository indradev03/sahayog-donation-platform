import { registerTranslations } from "./registry";

export const loginTranslations = {
  en: {
    // Login Page

    "login.tagline":
      "Sahayog — Give. Connect. Make a difference.",

    "login.description":
      "Every login is a step toward creating positive change in your community.",

    "login.welcomeBack":
      "Welcome back",

    "login.signInToAccount":
      "Sign in to your Sahayog account",

    "login.emailLabel":
      "Email Address",

    "login.emailPlaceholder":
      "Enter your email",

    "login.passwordLabel":
      "Password",

    "login.forgotPassword":
      "Forgot Password?",

    "login.passwordPlaceholder":
      "Enter your password",

    "login.signIn":
      "Sign In",

    "login.signingIn":
      "Signing in…",

    "login.noAccount":
      "Don't have an account?",

    "login.signUpFree":
      "Create your free account",

    "login.panelTagline":
      "Bridging kindness with necessity.",

    "login.panelDescription":
      "Connect with a trusted donation network and help ensure useful resources reach the communities that need them.",

    "login.mobileDescription":
      "Connecting kindness with necessity for a better world.",

    "login.copyright":
      "© {year} Sahayog Hub",

    "login.errorAuthFailed":
      "Sign in failed. Please check your email and password.",

    "login.errorUnexpected":
      "Something went wrong. Please try again.",

    "login.successAdmin":
      "Welcome back, Admin!",

    "login.successDonor":
      "Welcome back, Donor!",

    "login.successNGO":
      "Welcome back, NGO Partner!",

    "login.orContinueWith": "or",
    "login.continueWithGoogle": "Continue with Google",
    "login.googleUnavailable": "Google sign-in isn't available yet.",
    "login.googleSigningIn": "Signing in with Google…",
    "login.googleHint":
      "Google sign-in is for donor accounts only. NGOs, please sign in with your email and password.",
    "login.successNewDonor": "Welcome to Sahayog! Your donor account is ready.",
    "login.completeTitle": "Complete your account",
    "login.completeSubtitle": "Just one more detail to create your donor account.",
    "login.completeName": "Full name",
    "login.completeEmail": "Email (from Google)",
    "login.completePhone": "Phone number",
    "login.completePhonePlaceholder": "e.g. 98XXXXXXXX",
    "login.completePhoneHint": "Used by NGOs to coordinate pickups of your donations.",
    "login.completeNext": "Next time, just continue with Google to sign in.",
    "login.completeSubmit": "Create account",
    "login.completeCreating": "Creating account…",
    "login.completeCancel": "Cancel",
    "login.completeNameRequired": "Enter your full name",
    "login.completePhoneInvalid": "Enter a valid phone number",
    "login.completeTerms": "By creating an account you agree to our Terms of Service and Privacy Policy.",
  },

  ne: {
    // Login Page

    "login.tagline":
      "सहयोग — दिनुहोस्। जोडिनुहोस्। परिवर्तन ल्याउनुहोस्।",

    "login.description":
      "हरेक पटकको लगइन तपाईंको समुदायमा सकारात्मक परिवर्तन ल्याउने यात्राको एउटा कदम हो।",

    "login.welcomeBack":
      "फेरि स्वागत छ",

    "login.signInToAccount":
      "आफ्नो सहयोग खातामा साइन इन गर्नुहोस्",

    "login.emailLabel":
      "इमेल ठेगाना",

    "login.emailPlaceholder":
      "आफ्नो इमेल प्रविष्ट गर्नुहोस्",

    "login.passwordLabel":
      "पासवर्ड",

    "login.forgotPassword":
      "पासवर्ड बिर्सनुभयो?",

    "login.passwordPlaceholder":
      "आफ्नो पासवर्ड प्रविष्ट गर्नुहोस्",

    "login.signIn":
      "साइन इन गर्नुहोस्",

    "login.signingIn":
      "साइन इन हुँदैछ…",

    "login.noAccount":
      "पहिल्यै खाता छैन?",

    "login.signUpFree":
      "निःशुल्क खाता बनाउनुहोस्",

    "login.panelTagline":
      "दयालाई आवश्यकतासँग जोड्दै।",

    "login.panelDescription":
      "विश्वसनीय दान सञ्जालसँग जोडिनुहोस् र उपयोगी स्रोतहरू आवश्यक परेका समुदायसम्म पुग्न सहयोग गर्नुहोस्।",

    "login.mobileDescription":
      "राम्रो समुदायका लागि दयालाई आवश्यकतासँग जोड्दै।",

    "login.copyright":
      "© {year} सहयोग हब",

    "login.errorAuthFailed":
      "साइन इन हुन सकेन। कृपया आफ्नो इमेल र पासवर्ड जाँच गर्नुहोस्।",

    "login.errorUnexpected":
      "केही समस्या भयो। कृपया फेरि प्रयास गर्नुहोस्।",

    "login.successAdmin":
      "फेरि स्वागत छ, एडमिन!",

    "login.successDonor":
      "फेरि स्वागत छ, दाता!",

    "login.successNGO":
      "फेरि स्वागत छ, एनजीओ साझेदार!",

    "login.orContinueWith": "वा",
    "login.continueWithGoogle": "Google मार्फत जारी राख्नुहोस्",
    "login.googleUnavailable": "गुगल साइन-इन अहिले उपलब्ध छैन।",
    "login.googleSigningIn": "गुगलबाट साइन इन हुँदैछ…",
    "login.googleHint":
      "गुगल साइन-इन दाता खाताका लागि मात्र हो। संस्थाहरूले इमेल र पासवर्डबाट साइन इन गर्नुहोस्।",
    "login.successNewDonor": "सहयोगमा स्वागत छ! तपाईंको दाता खाता तयार छ।",
    "login.completeTitle": "आफ्नो खाता पूरा गर्नुहोस्",
    "login.completeSubtitle": "दाता खाता बनाउन एउटा मात्र विवरण बाँकी छ।",
    "login.completeName": "पूरा नाम",
    "login.completeEmail": "इमेल (गुगलबाट)",
    "login.completePhone": "फोन नम्बर",
    "login.completePhonePlaceholder": "जस्तै 98XXXXXXXX",
    "login.completePhoneHint": "तपाईंको दान सङ्कलन समन्वय गर्न संस्थाहरूले प्रयोग गर्छन्।",
    "login.completeNext": "अर्को पटक गुगलबाट जारी राख्दा मात्र साइन इन हुन्छ।",
    "login.completeSubmit": "खाता बनाउनुहोस्",
    "login.completeCreating": "खाता बन्दैछ…",
    "login.completeCancel": "रद्द गर्नुहोस्",
    "login.completeNameRequired": "आफ्नो पूरा नाम लेख्नुहोस्",
    "login.completePhoneInvalid": "मान्य फोन नम्बर लेख्नुहोस्",
    "login.completeTerms": "खाता बनाउँदा तपाईं हाम्रा सेवा सर्तहरू र गोपनीयता नीतिमा सहमत हुनुहुन्छ।",
  },
};

registerTranslations(loginTranslations);
