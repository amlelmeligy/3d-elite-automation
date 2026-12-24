/**
 * Static data for the admin dashboard (Filament, Arabic RTL).
 * Labels are the visible Arabic texts of the live UI (checked 2026-12).
 */

export type SidebarPage = {
  /** Sidebar group label (null = top-level item). */
  group: string | null;
  /** Sidebar link label. */
  label: string;
  path: string;
  /** Expected h1 on the page. */
  heading: string | RegExp;
  /** Breadcrumb trail on list pages (resource pages only). */
  breadcrumb?: string;
};

export const SIDEBAR_GROUPS = ['إدارة المستخدمين', 'القياس', 'إعداد المقاسات', 'الإدارة', 'الإعدادات'] as const;

export const SIDEBAR_PAGES: SidebarPage[] = [
  { group: null, label: 'لوحة التحكم', path: '/admin', heading: /(صباح|مساء) الخير/ },
  { group: 'إدارة المستخدمين', label: 'العملاء', path: '/admin/clients', heading: 'العملاء', breadcrumb: 'العملاء' },
  { group: 'إدارة المستخدمين', label: 'الموظفون', path: '/admin/employees', heading: 'الموظفون', breadcrumb: 'الموظفون' },
  { group: 'القياس', label: 'جلسات القياس', path: '/admin/measurement-sessions', heading: 'جلسات القياس', breadcrumb: 'جلسات القياس' },
  { group: 'القياس', label: 'التقارير', path: '/admin/measurement-reports', heading: 'تقارير القياس' },
  { group: 'إعداد المقاسات', label: 'قاموس المقاسات الموحد', path: '/admin/measurements', heading: 'قاموس المقاسات الموحد', breadcrumb: 'قاموس المقاسات الموحد' },
  { group: 'إعداد المقاسات', label: 'الوسع لكل مقاس', path: '/admin/measurements/engine-mapping', heading: 'الوسع لكل مقاس' },
  { group: 'إعداد المقاسات', label: 'ربط برنامج الباترون', path: '/admin/measurements/pattern-mapping', heading: 'ربط برنامج الباترون' },
  { group: 'إعداد المقاسات', label: 'إعدادات القياس', path: '/admin/manage-measurement-engine-settings', heading: 'إعدادات القياس' },
  { group: 'الإدارة', label: 'الإشعارات', path: '/admin/notification/notifications', heading: 'الإشعارات', breadcrumb: 'الإشعارات' },
  { group: 'الإدارة', label: 'أقسام الصفحة التعريفية', path: '/admin/landing/landing-cores', heading: 'أقسام الصفحة التعريفية', breadcrumb: 'أقسام الصفحة التعريفية' },
  { group: 'الإدارة', label: 'الصفحات', path: '/admin/pages', heading: 'الصفحات', breadcrumb: 'الصفحات' },
  { group: 'الإدارة', label: 'الأسئلة الشائعة', path: '/admin/faqs', heading: 'الأسئلة الشائعة', breadcrumb: 'الأسئلة الشائعة' },
  { group: 'الإدارة', label: 'رسائل التواصل', path: '/admin/contact-us', heading: 'رسائل اتصل بنا', breadcrumb: 'رسائل اتصل بنا' },
  { group: 'الإعدادات', label: 'الإعدادات العامة', path: '/admin/general-settings', heading: 'الإعدادات العامة' },
  { group: 'الإعدادات', label: 'المستخدمين', path: '/admin/users', heading: 'المستخدمين', breadcrumb: 'المستخدمين' },
  { group: 'الإعدادات', label: 'الأدوار والصلاحيات', path: '/admin/shield/roles', heading: 'الأدوار', breadcrumb: 'الأدوار' },
];

/** Pages reachable outside the sidebar (user menu). */
export const PROFILE_PAGE = { path: '/admin/profile', heading: 'الملف الشخصي' };

export const SESSION_TABS = ['الكل', 'قيد التحليل', 'جاهزة للمراجعة', 'معتمدة', 'مرفوضة'] as const;
export type SessionTab = (typeof SESSION_TABS)[number];

export const COLUMNS = {
  employees: ['الصورة', 'الاسم', 'رقم الهاتف', 'نشط', 'الجلسات'],
  clients: ['كود العميل', 'الاسم', 'رقم الهاتف', 'آخر قياس معتمد', 'الجلسات', 'أضافه', 'تاريخ الإنشاء'],
  sessions: ['#', 'العميل', 'كود العميل', 'الحالة', 'الطريقة', 'الموظف', 'التاريخ', 'سبب الرفض', 'نُزِّل الملف'],
  dictionary: ['المقاس', 'الوحدة', 'الحد الأدنى', 'الحد الأعلى', 'مطلوب للباترون', 'طريقة أخذه', 'الوسع (سم)', 'اسم المقاس في برنامج الباترون', 'ظاهر'],
  engineMapping: ['مقاس القاموس', 'طريقة أخذه', 'الوسع (سم)'],
  patternMapping: ['مقاس القاموس', 'اسمه في باترون المحل'],
  reportsByEmployee: ['الموظف', 'الإجمالي', 'قياس ذكي', 'قياس يدوي', 'معتمدة', 'مرفوضة', 'النسبة'],
  roles: ['الاسم', 'عدد المستخدمين', 'الصلاحيات', 'تاريخ التحديث'],
  users: ['الاسم', 'البريد الإلكتروني', 'الأدوار'],
  notifications: ['المستلم', 'عنوان', 'تم إرسال في'],
  landingSections: ['الصفحة', 'نوع القسم'],
  pages: ['عنوان', 'النوع'],
  faqs: ['السؤال', 'الإجابة', 'يظهر في', 'نشط'],
  contactMessages: ['الموضوع', 'اسم المحل', 'الاسم', 'البريد الإلكتروني', 'مقروءة', 'تم إرسال في'],
};

/** The 6 measurements of the unified dictionary (thobe). */
export const DICTIONARY_MEASUREMENTS = ['طول الثوب', 'الصدر', 'الكتف', 'طول الكم', 'الرقبة', 'الوسط'];

export const ENGINE_SETTINGS_FIELDS = [
  'التنبيه عند تبقّي هذا العدد',
  'أقل طول (سم)',
  'أقصى طول (سم)',
  'أقصى قيمة للخياط (سم)',
  'أقل وزن (كجم)',
  'أقصى وزن (كجم)',
  'تنبيه فرق الوزن (كجم)',
  'تنبيه هامش المحرك (سم)',
];

export const MESSAGES = {
  loginFailed: 'بيانات تسجيل الدخول غير مطابقة لسجلاتنا.',
  required: (field: string) => `حقل ${field} مطلوب.`,
};

/** A NON-EXISTENT email for negative login tests (the real admin is never throttled). */
export const UNKNOWN_ADMIN_EMAIL = 'nobody-at@example.com';

/** Prefix for any record created by @write tests. */
export const WRITE_PREFIX = 'AT-';
