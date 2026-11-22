export type Language = 'en' | 'kn' | 'hi';

export interface TranslationStrings {
  pickupBadge: string;
  reportsBadge: string;
  navPackages: string;
  navTests: string;
  navCenters: string;
  navDoctors: string;
  navCorporate: string;
  navFaqs: string;
  trackReport: string;
  uploadRx: string;
  bookTest: string;
  heroPillNabl: string;
  heroPillPickup: string;
  heroTitleStart: string;
  heroTitleEm: string;
  heroTitleEnd: string;
  heroLead: string;
  searchPlaceholder: string;
  findTestsBtn: string;
  explorePackagesBtn: string;
  quizBtn: string;
  uploadRxBtn: string;
  packagesEyebrow: string;
  packagesTitle: string;
  packagesSubtitle: string;
  comparePackagesBtn: string;
  catalogEyebrow: string;
  catalogTitle: string;
  howTitle: string;
  doctorsEyebrow: string;
  doctorsTitle: string;
  hubsEyebrow: string;
  hubsTitle: string;
  corpTitle: string;
  faqTitle: string;
  aiGreeting: string;
}

export const TRANSLATIONS: Record<Language, TranslationStrings> = {
  en: {
    pickupBadge: 'Pickup in 30 Mins',
    reportsBadge: 'Reports in 6 Hrs • NABL Accredited Partner Labs (ISO 15189:2022)',
    navPackages: 'Packages',
    navTests: 'All Tests',
    navCenters: 'Centers',
    navDoctors: 'Doctors & NABL',
    navCorporate: 'Corporate',
    navFaqs: 'FAQs',
    trackReport: 'Track Report',
    uploadRx: 'Upload Rx',
    bookTest: 'Book a Test',
    heroPillNabl: 'NABL Accredited Partner Labs',
    heroPillPickup: '30-Min Home Pickup in Bengaluru',
    heroTitleStart: 'Precision diagnostics, ',
    heroTitleEm: 'delivered',
    heroTitleEnd: ' to your doorstep.',
    heroLead:
      'Book 1,000+ blood tests and preventive health packages with certified phlebotomists, transparent upfront pricing, and MD-verified digital reports in 6 hours.',
    searchPlaceholder: 'Search tests or packages (e.g. CBC, Thyroid, Vitamin D)...',
    findTestsBtn: 'Find Tests',
    explorePackagesBtn: 'Explore Packages',
    quizBtn: '30-Sec Checkup Finder',
    uploadRxBtn: 'Upload Prescription',
    packagesEyebrow: 'Preventive Care Packages',
    packagesTitle: 'Popular Health Checkups',
    packagesSubtitle:
      'Transparent pricing with complete biomarker breakdowns, side-by-side comparison, and free home collection across Bengaluru.',
    comparePackagesBtn: 'Compare Packages',
    catalogEyebrow: 'Diagnostic Test Catalog',
    catalogTitle: 'Explore Individual Lab Tests',
    howTitle: 'How Home Sample Collection Works',
    doctorsEyebrow: 'Clinical Governance',
    doctorsTitle: 'Medical Advisory & Pathologist Leadership',
    hubsEyebrow: 'Bengaluru Network',
    hubsTitle: 'Active Bengaluru Diagnostic Hubs',
    corpTitle: 'Corporate & Apartment Community Health Camps',
    faqTitle: 'Frequently Asked Questions',
    aiGreeting:
      'Namaskara! I am HHL Care AI. Ask me which tests fit your symptoms, check fasting prep for your cart, verify a Bengaluru pincode, or explain a lab biomarker.',
  },
  kn: {
    pickupBadge: '30 ನಿಮಿಷದಲ್ಲಿ ಸ್ಯಾಂಪಲ್ ಪಿಕಪ್',
    reportsBadge: '6 ಗಂಟೆಯಲ್ಲಿ ರಿಪೋರ್ಟ್ • NABL ಮಾನ್ಯತೆ ಪಡೆದ ಲ್ಯಾಬ್‌ಗಳು',
    navPackages: 'ಪ್ಯಾಕೇಜ್‌ಗಳು',
    navTests: 'ಪರೀಕ್ಷೆಗಳು',
    navCenters: 'ಕೇಂದ್ರಗಳು',
    navDoctors: 'ವೈದ್ಯರು',
    navCorporate: 'ಕಾರ್ಪೊರೇಟ್',
    navFaqs: 'ಪ್ರಶ್ನೆಗಳು',
    trackReport: 'ರಿಪೋರ್ಟ್ ಟ್ರ್ಯಾಕ್',
    uploadRx: 'ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್',
    bookTest: 'ಟೆಸ್ಟ್ ಬುಕ್ ಮಾಡಿ',
    heroPillNabl: 'NABL ಮಾನ್ಯತೆ ಪಡೆದ ಪಾಲುದಾರ ಲ್ಯಾಬ್‌ಗಳು',
    heroPillPickup: 'ಬೆಂಗಳೂರಿನಲ್ಲಿ 30 ನಿಮಿಷದಲ್ಲಿ ಮನೆಗೆ ಬಂದು ಪಿಕಪ್',
    heroTitleStart: 'ನಿಖರ ಆರೋಗ್ಯ ತಪಾಸಣೆ, ',
    heroTitleEm: 'ನಿಮ್ಮ ಮನೆ ಬಾಗಿಲಿಗೆ',
    heroTitleEnd: '.',
    heroLead:
      'ಅನುಭವಿ ಫ್ಲೆಬೋಟಮಿಸ್ಟ್‌ಗಳೊಂದಿಗೆ 1,000+ ರಕ್ತ ಪರೀಕ್ಷೆಗಳು ಮತ್ತು ಆರೋಗ್ಯ ಪ್ಯಾಕೇಜ್‌ಗಳನ್ನು ಬುಕ್ ಮಾಡಿ. 6 ಗಂಟೆಯಲ್ಲಿ MD ದೃಢೀಕೃತ ಡಿಜಿಟಲ್ ವರದಿ ಪಡೆಯಿರಿ.',
    searchPlaceholder: 'ಪರೀಕ್ಷೆ ಅಥವಾ ಪ್ಯಾಕೇಜ್ ಹುಡುಕಿ (CBC, ಥೈರಾಯ್ಡ್, ವಿಟಮಿನ್ D)...',
    findTestsBtn: 'ಹುಡುಕಿ',
    explorePackagesBtn: 'ಪ್ಯಾಕೇಜ್ ನೋಡಿ',
    quizBtn: '30-ಸೆಕೆಂಡ್ ಟೆಸ್ಟ್ ಸಲಹೆ',
    uploadRxBtn: 'ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್ ಅಪ್‌ಲೋಡ್',
    packagesEyebrow: 'ತಡೆಗಟ್ಟುವ ಆರೋಗ್ಯ ಪ್ಯಾಕೇಜ್‌ಗಳು',
    packagesTitle: 'ಜನಪ್ರಿಯ ಆರೋಗ್ಯ ತಪಾಸಣೆ ಪ್ಯಾಕೇಜ್‌ಗಳು',
    packagesSubtitle:
      'ಸಂಪೂರ್ಣ ಬಯೋಮಾರ್ಕರ್ ವಿವರಗಳು, ಪ್ಯಾಕೇಜ್ ಹೋಲಿಕೆ ಮತ್ತು ಬೆಂಗಳೂರಿನಾದ್ಯಂತ ಉಚಿತ ಮನೆ ಸ್ಯಾಂಪಲ್ ಸಂಗ್ರಹ.',
    comparePackagesBtn: 'ಪ್ಯಾಕೇಜ್ ಹೋಲಿಸಿ',
    catalogEyebrow: 'ರೋಗನಿರ್ಣಯ ಪರೀಕ್ಷಾ ಪಟ್ಟಿ',
    catalogTitle: 'ಪ್ರತ್ಯೇಕ ಲ್ಯಾಬ್ ಪರೀಕ್ಷೆಗಳು',
    howTitle: 'ಮನೆ ಸ್ಯಾಂಪಲ್ ಸಂಗ್ರಹ ಹೇಗೆ ನಡೆಯುತ್ತದೆ',
    doctorsEyebrow: 'ವೈದ್ಯಕೀಯ ನೇತೃತ್ವ',
    doctorsTitle: 'MD ಪ್ಯಾಥಾಲಜಿಸ್ಟ್ ಮತ್ತು ವೈದ್ಯಕೀಯ ಮಂಡಳಿ',
    hubsEyebrow: 'ಬೆಂಗಳೂರು ಕೇಂದ್ರಗಳು',
    hubsTitle: 'ಬೆಂಗಳೂರಿನ ಸಕ್ರಿಯ ಲ್ಯಾಬ್ ಕೇಂದ್ರಗಳು',
    corpTitle: 'ಕಾರ್ಪೊರೇಟ್ ಮತ್ತು ಅಪಾರ್ಟ್‌ಮೆಂಟ್ ಹೆಲ್ತ್ ಕ್ಯಾಂಪ್‌ಗಳು',
    faqTitle: 'ಸಾಮಾನ್ಯ ಪ್ರಶ್ನೆಗಳು',
    aiGreeting:
      'ನಮಸ್ಕಾರ! ನಾನು HHL Care AI. ನಿಮ್ಮ ರೋಗಲಕ್ಷಣಗಳಿಗೆ ಸೂಕ್ತ ಪರೀಕ್ಷೆ, ಉಪವಾಸದ ನಿಯಮಗಳು ಅಥವಾ ಲ್ಯಾಬ್ ವರದಿಯ ಅರ್ಥವನ್ನು ಕೇಳಿ.',
  },
  hi: {
    pickupBadge: '30 मिनट में होम पिकअप',
    reportsBadge: '6 घंटे में रिपोर्ट • NABL मान्यता प्राप्त लैब्स',
    navPackages: 'पैकेज',
    navTests: 'सभी टेस्ट',
    navCenters: 'सेंटर',
    navDoctors: 'डॉक्टर व NABL',
    navCorporate: 'कॉर्पोरेट',
    navFaqs: 'सवाल-जवाब',
    trackReport: 'रिपोर्ट ट्रैक',
    uploadRx: 'प्रिस्क्रिप्शन',
    bookTest: 'टेस्ट बुक करें',
    heroPillNabl: 'NABL मान्यता प्राप्त पार्टनर लैब्स',
    heroPillPickup: 'बेंगलुरु में 30 मिनट में होम सैंपल कलेक्शन',
    heroTitleStart: 'सटीक डायग्नोस्टिक्स, ',
    heroTitleEm: 'सीधे आपके घर',
    heroTitleEnd: ' पर।',
    heroLead:
      'प्रमाणित फ्लेबोटोमिस्ट के साथ 1,000+ ब्लड टेस्ट और हेल्थ पैकेज बुक करें। पारदर्शी कीमत और 6 घंटे में MD डॉक्टर द्वारा सत्यापित डिजिटल रिपोर्ट पाएं।',
    searchPlaceholder: 'टेस्ट या पैकेज खोजें (CBC, थायरॉइड, विटामिन D)...',
    findTestsBtn: 'टेस्ट खोजें',
    explorePackagesBtn: 'हेल्थ पैकेज देखें',
    quizBtn: '30-सेकंड चेकअप गाइड',
    uploadRxBtn: 'प्रिस्क्रिप्शन अपलोड करें',
    packagesEyebrow: 'प्रिवेंटिव हेल्थ पैकेज',
    packagesTitle: 'लोकप्रिय हेल्थ चेकअप पैकेज',
    packagesSubtitle:
      'स्पष्ट बायोमार्कर विवरण, पैकेज तुलना और पूरे बेंगलुरु में मुफ़्त होम सैंपल पिकअप के साथ।',
    comparePackagesBtn: 'पैकेज तुलना करें',
    catalogEyebrow: 'डायग्नोस्टिक टेस्ट कैटलॉग',
    catalogTitle: 'सभी सिंगल लैब टेस्ट देखें',
    howTitle: 'होम सैंपल कलेक्शन कैसे काम करता है',
    doctorsEyebrow: 'क्लीनिकल नेतृत्व',
    doctorsTitle: 'मेडिकल एडवाइजरी और पैथोलॉजिस्ट टीम',
    hubsEyebrow: 'बेंगलुरु नेटवर्क',
    hubsTitle: 'बेंगलुरु के सक्रिय डायग्नोस्टिक हब',
    corpTitle: 'कॉर्पोरेट और अपार्टमेंट कम्युनिटी हेल्थ कैंप',
    faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
    aiGreeting:
      'नमस्ते! मैं HHL Care AI हूँ। लक्षणों के अनुसार सही टेस्ट, फास्टिंग नियम, पिनकोड सेवा या रिपोर्ट के बारे में पूछें।',
  },
};
