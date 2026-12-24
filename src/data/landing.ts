/**
 * Static data for the public landing site.
 * Texts are the real visible strings (AR default, EN after the language toggle),
 * collected from the live UI / API on 2026-12-24.
 */

export const LANDING_ROUTES = {
  home: '/',
  contact: '/contact',
  privacy: '/privacy',
  terms: '/terms',
  login: '/login',
} as const;

/** Section ids on the home page (header anchors point to them). */
export const HOME_SECTIONS = ['how-it-works', 'features', 'employees', 'faq'] as const;
export type HomeSection = (typeof HOME_SECTIONS)[number];

export const AR = {
  langToggle: 'التحويل إلى الإنجليزية',
  langToggleText: 'EN',
  mainNav: 'التنقل الرئيسي',
  footerNav: 'روابط التذييل',
  openMenu: 'فتح القائمة',
  closeMenu: 'إغلاق القائمة',
  homeLogo: 'الصفحة الرئيسية لـ 3D ELITE',
  nav: {
    'how-it-works': 'كيف يعمل',
    features: 'المزايا',
    employees: 'للموظفين',
    faq: 'الأسئلة',
  } satisfies Record<HomeSection, string>,
  staffLogin: 'تسجيل دخول الموظفين',
  staffLoginShort: 'دخول الموظفين',
  footer: { privacy: 'سياسة الخصوصية', terms: 'الشروط والأحكام', contact: 'تواصل معنا' },
  home: {
    title: '3D ELITE — مقاسات الثوب من صورتين',
    h1: 'مقاسات الثوب، من صورتين.',
    badge: 'منصة قياس الثوب السعودي بالذكاء الاصطناعي',
    ctaContact: 'تواصل معنا',
    ctaHowItWorks: 'شاهد كيف يعمل',
    howItWorksTitle: /أربع خطوات/,
    steps: ['ابحث عن العميل', 'صوّر من الجوال', 'التحليل', 'راجع واعتمد'],
    featuresTitle: /كل ما يحتاجه الخياط/,
    featureCards: ['أو بالشريط، مباشرة', 'الخياط يعتمد', 'الصور لا تُحفظ', 'ملف واحد لكل عميل'],
    employeesTitle: /كل شغلك اليومي/,
    faqTitle: 'أسئلة شائعة',
    ctaTitle: /جاهز لقياس أدق/,
  },
  contact: {
    title: 'اتصل بنا — 3D ELITE',
    h1: 'اتصل بنا',
    formTitle: 'أرسل استفسارك',
    breadcrumbHome: 'الرئيسية',
    labels: {
      topic: 'موضوع الاستفسار',
      subject: 'الموضوع',
      fullName: 'الاسم الكامل',
      shopName: 'اسم المحل',
      phone: 'رقم الجوال',
      email: 'البريد الإلكتروني',
      message: 'الرسالة',
      consent: 'أوافق على استخدام بياناتي للتواصل',
    },
    submit: 'إرسال الاستفسار',
    errors: {
      topic: 'اختر موضوع الاستفسار',
      fullName: 'أدخل اسمك الكامل',
      shopName: 'أدخل اسم المحل',
      phoneRequired: 'رقم الهاتف مطلوب',
      phoneInvalid: 'أدخل رقم جوال صحيحًا يبدأ بـ 05.',
      emailInvalid: 'أدخل بريدًا إلكترونيًا صالحًا',
      messageMin: 'يجب أن تكون الرسالة 10 أحرف على الأقل',
      consent: 'يرجى الموافقة على استخدام بياناتك للمتابعة',
    },
    success: 'تم إرسال استفسارك، وسنعود إليك قريبًا.',
  },
  privacy: { title: 'سياسة الخصوصية — 3D ELITE', h1: 'سياسة الخصوصية' },
  terms: { title: 'الشروط والأحكام — 3D ELITE', h1: 'الشروط والأحكام' },
  legal: { toc: 'في هذه الصفحة', help: 'لديك سؤال؟', contactLink: 'اتصل بنا' },
  notFound: { title: 'الصفحة غير موجودة — 3D ELITE', h1: 'الصفحة غير موجودة', back: 'العودة إلى الصفحة الرئيسية' },
  login: { title: 'تسجيل دخول الموظفين — 3D ELITE', h1: 'تسجيل الدخول', phone: 'رقم الجوال', password: 'كلمة المرور', submit: 'دخول' },
};

export const EN = {
  langToggle: 'Switch to Arabic',
  langToggleText: 'ع',
  nav: {
    'how-it-works': 'How it works',
    features: 'Features',
    employees: 'For employees',
    faq: 'FAQ',
  } satisfies Record<HomeSection, string>,
  staffLogin: 'Staff login',
  footer: { privacy: 'Privacy policy', terms: 'Terms and conditions', contact: 'Contact us' },
  home: { title: '3D ELITE — Thobe measurements from two photos', h1: 'Thobe measurements, from two photos.' },
  contact: { title: 'Contact us — 3D ELITE', h1: 'Contact us' },
  privacy: { title: 'Privacy policy — 3D ELITE', h1: 'Privacy policy' },
  terms: { h1: 'Terms and conditions' },
};

/** Contact topics returned by GET /landing/contact-topics (value → AR label). */
export const CONTACT_TOPICS = [
  { value: 'team_accounts', label: 'تجهيز حسابات فريق المحل' },
  { value: 'measurement_method', label: 'طريقة القياس بالصور أو بالشريط' },
  { value: 'review_approval', label: 'مراجعة المقاسات واعتمادها' },
  { value: 'other', label: 'موضوع آخر' },
] as const;

/** Fake – but valid – contact form data. Only ever used with the submit request mocked. */
export const VALID_CONTACT = {
  topic: CONTACT_TOPICS[0],
  fullName: 'AT- Automation Tester',
  shopName: 'AT- Test Shop',
  phone: '0500000111',
  email: 'at-tester@example.com',
  message: 'AT- automated test message, please ignore (mocked request).',
};

/** Public pages that must be indexable and carry full SEO meta. */
export const PUBLIC_PAGES = [
  { name: 'home', path: LANDING_ROUTES.home, title: AR.home.title, ogType: 'website' },
  { name: 'contact', path: LANDING_ROUTES.contact, title: AR.contact.title, ogType: 'website' },
  { name: 'privacy', path: LANDING_ROUTES.privacy, title: AR.privacy.title, ogType: 'article' },
  { name: 'terms', path: LANDING_ROUTES.terms, title: AR.terms.title, ogType: 'article' },
] as const;

/** Public (unauthenticated, GET-only) API endpoints used by the landing site. */
export const LANDING_API = {
  landing: '/landing',
  setting: '/setting',
  faqs: '/faqs',
  contactPage: '/pages/contact',
  privacyPage: '/pages/privacy-policy',
  termsPage: '/pages/terms-and-conditions',
  contactTopics: '/landing/contact-topics',
  /** POST – NEVER call for real. Only intercepted with page.route in @mocked tests. */
  contactSubmit: '/landing/contact-us',
} as const;
