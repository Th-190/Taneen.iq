import type { Locale } from '../types';

export interface UiDictionary {
  brandTagline: string;
  nav: {
    home: string;
    beeWorld: string;
    beeProducts: string;
    iraqiHoney: string;
    pollination: string;
    knowledge: string;
    library: string;
    about: string;
    contact: string;
    articles: string;
    admin: string;
    privacy: string;
    menu: string;
    close: string;
  };
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
  };
  home: {
    aboutLabel: string;
    aboutTitle: string;
    aboutBody: string;
    readStory: string;
    beeWorldTitle: string;
    beeWorldSubtitle: string;
    exploreAll: string;
    productsTitle: string;
    productsSubtitle: string;
    learnMore: string;
    iraqiTitle: string;
    iraqiSubtitle: string;
    iraqiBody: string;
    iraqiCta: string;
    pollinationTitle: string;
    pollinationSubtitle: string;
    pollinationBody: string;
    pollinationCta: string;
    latestArticlesTitle: string;
    latestArticlesEmpty: string;
    viewAllArticles: string;
    mediaTitle: string;
    mediaSubtitle: string;
    mediaEmpty: string;
    visitLibrary: string;
    newsletterTitle: string;
    newsletterNotice: string;
  };
  products: {
    loading: string;
    errorFallback: string;
    empty: string;
  };
  common: {
    backToHome: string;
    breadcrumbHome: string;
    searchPlaceholder: string;
    allCategories: string;
    noResults: string;
    readArticle: string;
    sourcesTitle: string;
    relatedTopics: string;
    scientificNote: string;
    share: string;
    copied: string;
    languageLabel: string;
    footerAbout: string;
    pagesLabel: string;
    connectLabel: string;
    copyright: string;
    notFoundTitle: string;
    notFoundBody: string;
  };
  contact: {
    title: string;
    subtitle: string;
    nameLabel: string;
    emailLabel: string;
    subjectLabel: string;
    typeLabel: string;
    messageLabel: string;
    submit: string;
    submitting: string;
    success: string;
    error: string;
    collaborationTitle: string;
    types: {
      general: string;
      beekeeper: string;
      researcher: string;
      agriculture: string;
      education: string;
      media: string;
    };
  };
}

export const UI_DICT: Record<Locale, UiDictionary> = {
  ar: {
    brandTagline: 'صوت العسل العراقي',
    nav: {
      home: 'الرئيسية',
      beeWorld: 'عالم النحل',
      beeProducts: 'منتجات النحل',
      iraqiHoney: 'العسل العراقي',
      pollination: 'التلقيح والبيئة',
      knowledge: 'المعرفة والتوعية',
      library: 'مكتبة طنين',
      about: 'من نحن',
      contact: 'تواصل معنا',
      articles: 'المقالات',
      admin: 'لوحة الإدارة',
      privacy: 'سياسة الخصوصية',
      menu: 'القائمة',
      close: 'إغلاق',
    },
    hero: {
      kicker: 'منصة معرفية عراقية عن النحل والعسل',
      title: 'من عالم النحل... إلى قيمة العسل العراقي.',
      subtitle:
        'موسوعة تعليمية رقمية تجمع بين المعرفة العلمية المبسّطة، والطبيعة، وهوية تربية النحل في العراق بثلاث لغات: العربية والكردية والإنجليزية.',
      ctaPrimary: 'اكتشف عالم النحل',
      ctaSecondary: 'استكشف منتجات النحل',
    },
    home: {
      aboutLabel: 'عن طنين',
      aboutTitle: 'المعرفة العلمية أساس الوعي بالنحل والعسل',
      aboutBody:
        'طنين منصة عراقية تعليمية وتوعوية تُعنى بتبسيط علوم النحل، والتعريف بمنتجاته الطبيعية بأمانة علمية، وإبراز دور الملقحات في الزراعة العراقية والتوازن البيئي، بعيداً عن الادعاءات التسويقية غير المثبتة.',
      readStory: 'اقرأ قصتنا ومنهجنا العلمي',
      beeWorldTitle: 'استكشف عالم النحل',
      beeWorldSubtitle: 'رحلة معرفية داخل مجتمع الخلية وبيولوجيا نحل العسل.',
      exploreAll: 'تصفّح الموسوعة الكاملة',
      productsTitle: 'منتجات النحل الخمسة',
      productsSubtitle: 'تعريف علمي متوازن بطبيعة كل منتج وتكوينه وملاحظات السلامة المرتبطة به.',
      learnMore: 'معرفة المزيد',
      iraqiTitle: 'العسل العراقي',
      iraqiSubtitle: 'إرث رافديني ومصادر نباتية متنوعة من السهول والجبال.',
      iraqiBody:
        'تمتد جذور تربية النحل في بلاد الرافدين إلى آلاف السنين. توثق طنين المصادر الرحيقية وتجارب النحالين العراقيين ومعايير الجودة المخبرية استناداً إلى بيانات موثقة وقابلة للتحقق.',
      iraqiCta: 'استكشف ملف العسل العراقي',
      pollinationTitle: 'التلقيح والبيئة',
      pollinationSubtitle: 'شراكة حيوية بين النحل والمحاصيل والتنوع النباتي.',
      pollinationBody:
        'يسهم النحل والملقحات البرية في تلقيح نسبة كبيرة من المحاصيل الزراعية والنباتات المزهرة، مما يدعم الأمن الغذائي واستدامة النظم البيئية في العراق والعالم.',
      pollinationCta: 'تعرّف على عملية التلقيح',
      latestArticlesTitle: 'أحدث المقالات العلمية',
      latestArticlesEmpty:
        'لا توجد مقالات منشورة من لوحة الإدارة حتى الآن. يمكنك تصفّح أقسام الموسوعة العلمية الثابتة أو نشر أول مقال عبر لوحة الإدارة.',
      viewAllArticles: 'عرض جميع المقالات',
      mediaTitle: 'مكتبة طنين المرئية',
      mediaSubtitle: 'مواد تعليمية مرئية ومقاطع قصيرة مضمّنة من YouTube.',
      mediaEmpty:
        'سيتم عرض الفيديوهات التعليمية هنا فور إضافتها ونشرها عبر لوحة الإدارة.',
      visitLibrary: 'انتقل إلى مكتبة طنين',
      newsletterTitle: 'النشرة البريدية',
      newsletterNotice:
        'حرصاً على خصوصية الزوار وأمان البيانات، لم يتم تفعيل نموذج الاشتراك بالنشرة البريدية بعد. سيتاح الاشتراك فقط بعد ربط خدمة بريدية رسمية وآمنة.',
    },
    products: {
      loading: 'جارٍ تحميل أحدث محتوى منتجات النحل...',
      errorFallback:
        'تعذّر تحميل التحديثات المباشرة حالياً. يتم عرض المحتوى المرجعي المعتمد من طنين.',
      empty: 'لا توجد مواد تعليمية منشورة عن منتجات النحل حتى الآن.',
    },
    common: {
      backToHome: 'العودة إلى الرئيسية',
      breadcrumbHome: 'الرئيسية',
      searchPlaceholder: 'ابحث في المقالات والموضوعات...',
      allCategories: 'الكل',
      noResults: 'لا توجد نتائج مطابقة لبحثك.',
      readArticle: 'اقرأ المقال',
      sourcesTitle: 'المصادر العلمية والمراجع',
      relatedTopics: 'موضوعات ذات صلة',
      scientificNote: 'ملاحظة علمية',
      share: 'مشاركة الرابط',
      copied: 'تم النسخ',
      languageLabel: 'اللغة',
      footerAbout:
        'منصة تعليمية عراقية متعددة اللغات لنشر الوعي العلمي حول النحل ومنتجاته والتلقيح والعسل العراقي.',
      pagesLabel: 'أقسام المنصة',
      connectLabel: 'تواصل وإدارة',
      copyright: 'جميع الحقوق محفوظة © TANEEN – Voice of Iraqi Honey',
      notFoundTitle: 'الصفحة غير موجودة',
      notFoundBody: 'عذراً، الرابط الذي تحاول الوصول إليه غير متوفر أو تم نقله.',
    },
    contact: {
      title: 'تواصل معنا',
      subtitle: 'نرحب بالتعاون مع النحالين والباحثين والمؤسسات الزراعية والتعليمية وصنّاع المحتوى.',
      nameLabel: 'الاسم الكامل',
      emailLabel: 'البريد الإلكتروني',
      subjectLabel: 'الموضوع',
      typeLabel: 'مجال التعاون',
      messageLabel: 'الرسالة',
      submit: 'إرسال الرسالة',
      submitting: 'جارٍ الإرسال...',
      success: 'تم استلام رسالتك وحفظها بنجاح. سيتابع فريق طنين طلبك عبر البريد الإلكتروني.',
      error: 'تعذّر إرسال الرسالة. يرجى التحقق من صحة البيانات والمحاولة مجدداً.',
      collaborationTitle: 'فرص التعاون المستقبلية',
      types: {
        general: 'استفسار عام',
        beekeeper: 'نحّال عراقي',
        researcher: 'باحث / أكاديمي',
        agriculture: 'مؤسسة زراعية',
        education: 'مؤسسة تعليمية / مدرسة / جامعة',
        media: 'صانع محتوى أو جهة إعلامية',
      },
    },
  },
  ku: {
    brandTagline: 'دەنگی هەنگوینی عێراق',
    nav: {
      home: 'سەرەکی',
      beeWorld: 'جیهانی هەنگ',
      beeProducts: 'بەرهەمەکانی هەنگ',
      iraqiHoney: 'هەنگوینی عێراقی',
      pollination: 'گەردەکردن و ژینگە',
      knowledge: 'زانست و هۆشیاری',
      library: 'کتێبخانەی تەنین',
      about: 'دەربارەی ئێمە',
      contact: 'پەیوەندی',
      articles: 'وتارەکان',
      admin: 'پەنێڵی بەڕێوەبەر',
      privacy: 'سیاسەتی پاراستنی نهێنی',
      menu: 'لیست',
      close: 'داخستن',
    },
    hero: {
      kicker: 'پلاتفۆرمی زانستی عێراقی دەربارەی هەنگ و هەنگوین',
      title: 'لە جیهانی هەنگەوە... بۆ بەهای هەنگوینی عێراقی.',
      subtitle:
        'زانستنامەیەکی فێرکاری دیجیتاڵی کە زانستی سادەکراو و سروشت و ناسنامەی هەنگەوانی عێراق بە سێ زمان کۆدەکاتەوە: عەرەبی، کوردی و ئینگلیزی.',
      ctaPrimary: 'جیهانی هەنگ بناسە',
      ctaSecondary: 'بەرهەمەکانی هەنگ ببینە',
    },
    home: {
      aboutLabel: 'دەربارەی تەنین',
      aboutTitle: 'زانستی متمانەپێکراو بناغەی هۆشیارییە',
      aboutBody:
        'تەنین پلاتفۆرمێکی فێرکاری و هۆشیاریی عێراقییە بۆ سادەکردنەوەی زانستی هەنگ، ناساندنی بەرهەمەکانی هەنگ بە ڕێبازێکی زانستی و دیارخستنی ڕۆڵی گەردەکردن لە کشتوکاڵ و هاوسەنگی ژینگەدا.',
      readStory: 'چیرۆک و ڕێبازی زانستیمان بخوێنەرەوە',
      beeWorldTitle: 'جیهانی هەنگ بدۆزەرەوە',
      beeWorldSubtitle: 'گەشتێکی زانستی بۆ ناو شانە و ژیانی هەنگی هەنگوین.',
      exploreAll: 'هەموو زانستنامەکە ببینە',
      productsTitle: 'پێنج بەرهەمی هەنگ',
      productsSubtitle: 'ناساندنی زانستی و هاوسەنگی هەر بەرهەمێک لەگەڵ ڕێنمایی سەلامەتی.',
      learnMore: 'زانیاری زیاتر',
      iraqiTitle: 'هەنگوینی عێراقی',
      iraqiSubtitle: 'میراتی دێرینی میزۆپۆتامیا و سەرچاوە ڕووەکییە جیاوازەکانی دەشت و چیاکان.',
      iraqiBody:
        'هەنگەوانی لە خاکی عێراقدا مێژوویەکی هەزاران ساڵەی هەیە. تەنین سەرچاوە ڕووەکییەکان و ئەزموونی هەنگەوانان و پشکنینە تاقیگەییەکان لەسەر بنەمای داتای پشتڕاستکراو کۆدەکاتەوە.',
      iraqiCta: 'لاپەڕەی هەنگوینی عێراقی ببینە',
      pollinationTitle: 'گەردەکردن و ژینگە',
      pollinationSubtitle: 'هاوبەشییەکی زیندوو لە نێوان هەنگ و بەروبوومی کشتوکاڵیدا.',
      pollinationBody:
        'هەنگ و گەردەگرە سروشتییەکان ڕۆڵێکی سەرەکی دەگێڕن لە گەردەکردنی گوڵ و بەرهەمە کشتوکاڵییەکان و پاراستنی فرەچەشنی ژینگەیی.',
      pollinationCta: 'دەربارەی گەردەکردن بخوێنەرەوە',
      latestArticlesTitle: 'دوایین وتارە زانستییەکان',
      latestArticlesEmpty:
        'هێشتا هیچ وتارێک لە پەنێڵی بەڕێوەبەرەوە بڵاونەکراوەتەوە. دەتوانیت بەشەکانی زانستنامە بگەڕێیت یان لە پەنێڵی بەڕێوەبەر وتاری نوێ زیاد بکەیت.',
      viewAllArticles: 'هەموو وتارەکان ببینە',
      mediaTitle: 'کتێبخانەی ڤیدیۆیی تەنین',
      mediaSubtitle: 'ڤیدیۆ فێرکارییەکان لە ڕێگەی YouTube دەخرێنە ڕوو.',
      mediaEmpty:
        'ڤیدیۆ فێرکارییەکان لێرە دەردەکەون هەر کاتێک لە پەنێڵی بەڕێوەبەرەوە بڵاوبکرێنەوە.',
      visitLibrary: 'بڕۆ بۆ کتێبخانەی تەنین',
      newsletterTitle: 'نامەی ئەلیکترۆنی',
      newsletterNotice:
        'بۆ پاراستنی تایبەتمەندی سەردانکەران، کۆکردنەوەی ئیمەیڵ هێشتا چالاک نەکراوە تا خزمەتگوزارییەکی پارێزراو دادەمەزرێت.',
    },
    products: {
      loading: 'بارکردنی نوێترین ناوەڕۆکی بەرهەمەکانی هەنگ...',
      errorFallback:
        'نوێکردنەوەکانی ڕاستەوخۆ بەردەست نییە. ناوەڕۆکی سەرچاوەیی تەنین پیشان دەدرێت.',
      empty: 'هێشتا هیچ ناوەڕۆکێکی فێرکاری بڵاوکراوە لەسەر بەرهەمەکانی هەنگ بوونی نییە.',
    },
    common: {
      backToHome: 'گەڕانەوە بۆ سەرەکی',
      breadcrumbHome: 'سەرەکی',
      searchPlaceholder: 'گەڕان لە وتار و بابەتەکان...',
      allCategories: 'هەموویان',
      noResults: 'هیچ ئەنجامێک نەدۆزرایەوە.',
      readArticle: 'وتار بخوێنەرەوە',
      sourcesTitle: 'سەرچاوە زانستییەکان',
      relatedTopics: 'بابەتە پەیوەندیدارەکان',
      scientificNote: 'تێبینی زانستی',
      share: 'هاوبەشکردنی بەستەر',
      copied: 'کۆپی کرا',
      languageLabel: 'زمان',
      footerAbout:
        'پلاتفۆرمێکی فێرکاری عێراقی بە سێ زمان بۆ هۆشیاری زانستی دەربارەی هەنگ و هەنگوینی عێراقی.',
      pagesLabel: 'بەشەکان',
      connectLabel: 'پەیوەندی و بەڕێوەبردن',
      copyright: 'هەموو مافەکان پارێزراون © TANEEN – Voice of Iraqi Honey',
      notFoundTitle: 'لاپەڕە نەدۆزرایەوە',
      notFoundBody: 'ببورە، ئەم ناونیشانە بەردەست نییە یان گوازراوەتەوە.',
    },
    contact: {
      title: 'پەیوەندیمان پێوە بکە',
      subtitle: 'پێشوازی لە هاوکاری هەنگەوانان، توێژەران و دامەزراوە کشتوکاڵی و فێرکارییەکان دەکەین.',
      nameLabel: 'ناوی تەواو',
      emailLabel: 'ئیمەیڵ',
      subjectLabel: 'بابەت',
      typeLabel: 'جۆری هاوکاری',
      messageLabel: 'پەیام',
      submit: 'ناردنی پەیام',
      submitting: 'دەنێردرێت...',
      success: 'پەیامەکەت بە سەرکەوتوویی تۆمارکرا. تیمی تەنین لە ڕێگەی ئیمەیڵەوە پەیوەندیت پێوە دەکات.',
      error: 'ناردنی پەیام سەرکەوتوو نەبوو. تکایە زانیارییەکان بپشکنە و دووبارە هەوڵ بدەرەوە.',
      collaborationTitle: 'بوارەکانی هاوکاری داهاتوو',
      types: {
        general: 'پرسیاری گشتی',
        beekeeper: 'هەنگەوان',
        researcher: 'توێژەر / ئەکادیمی',
        agriculture: 'دامەزراوەی کشتوکاڵی',
        education: 'دامەزراوەی فێرکاری',
        media: 'بەرهەمهێنەری ناوەڕۆک / میدیا',
      },
    },
  },
  en: {
    brandTagline: 'Voice of Iraqi Honey',
    nav: {
      home: 'Home',
      beeWorld: 'Bee World',
      beeProducts: 'Bee Products',
      iraqiHoney: 'Iraqi Honey',
      pollination: 'Pollination',
      knowledge: 'Knowledge',
      library: 'Library',
      about: 'About',
      contact: 'Contact',
      articles: 'Articles',
      admin: 'Admin',
      privacy: 'Privacy Policy',
      menu: 'Menu',
      close: 'Close',
    },
    hero: {
      kicker: 'Iraqi Scientific Bee & Honey Encyclopedia',
      title: 'From the world of bees, to the value of Iraqi honey.',
      subtitle:
        'A trilingual educational platform combining accessible bee science, natural heritage, and beekeeping knowledge across Arabic, Kurdish, and English.',
      ctaPrimary: 'Explore Bee World',
      ctaSecondary: 'Explore Bee Products',
    },
    home: {
      aboutLabel: 'About TANEEN',
      aboutTitle: 'Scientific literacy as the foundation for honey appreciation',
      aboutBody:
        'TANEEN is an Iraqi educational platform dedicated to raising awareness about bees, honey, and bee products. We aim to simplify scientific knowledge, highlight the importance of pollinators, and showcase the value of Iraqi honey.',
      readStory: 'Read our story & scientific policy',
      beeWorldTitle: 'Explore Bee World',
      beeWorldSubtitle: 'Structured encyclopedia entries into honeybee biology, castes, and hive ecology.',
      exploreAll: 'Open full encyclopedia',
      productsTitle: 'Five Bee Products',
      productsSubtitle: 'Evidence-balanced profiles covering composition, hive function, and safety notes.',
      learnMore: 'Learn more',
      iraqiTitle: 'Iraqi Honey',
      iraqiSubtitle: 'Mesopotamian beekeeping heritage and diverse floral landscapes.',
      iraqiBody:
        'Beekeeping in the land of the two rivers traces back thousands of years. TANEEN documents floral sources, lab-based quality standards, and Iraqi beekeeper perspectives using verifiable records.',
      iraqiCta: 'Explore Iraqi Honey',
      pollinationTitle: 'Pollination & Environment',
      pollinationSubtitle: 'How honeybees sustain crops, wildflowers, and ecosystems.',
      pollinationBody:
        'Insect pollination underpins agricultural yields and plant biodiversity. Understanding pesticide impacts and habitat stewardship helps farmers and beekeepers protect pollinators together.',
      pollinationCta: 'Explore Pollination',
      latestArticlesTitle: 'Latest Published Articles',
      latestArticlesEmpty:
        'No admin-published articles are live yet. Browse our structured encyclopedia sections or publish the first article through the Admin Dashboard.',
      viewAllArticles: 'View all articles',
      mediaTitle: 'TANEEN Media Library',
      mediaSubtitle: 'Educational videos and visual explainers embedded from YouTube.',
      mediaEmpty:
        'Educational YouTube videos will appear here once published from the Admin Dashboard.',
      visitLibrary: 'Open Media Library',
      newsletterTitle: 'Newsletter',
      newsletterNotice:
        'To protect visitor privacy, email subscription collection is currently disabled until a verified mailing service is configured.',
    },
    products: {
      loading: 'Loading the latest bee products content...',
      errorFallback:
        'Live product content is temporarily unavailable. Showing the standard TANEEN reference content.',
      empty: 'No published educational bee products content is available yet.',
    },
    common: {
      backToHome: 'Back to Home',
      breadcrumbHome: 'Home',
      searchPlaceholder: 'Search articles and topics...',
      allCategories: 'All',
      noResults: 'No matching entries found.',
      readArticle: 'Read article',
      sourcesTitle: 'Scientific Sources & References',
      relatedTopics: 'Related Topics',
      scientificNote: 'Scientific Note',
      share: 'Share Link',
      copied: 'Copied',
      languageLabel: 'Language',
      footerAbout:
        'An Iraqi trilingual educational platform dedicated to honeybee science, pollination ecology, and the heritage of Iraqi honey.',
      pagesLabel: 'Platform',
      connectLabel: 'Connect & Manage',
      copyright: 'All rights reserved © TANEEN – Voice of Iraqi Honey',
      notFoundTitle: 'Page not found',
      notFoundBody: 'The page you are looking for is unavailable or may have been moved.',
    },
    contact: {
      title: 'Contact Us',
      subtitle: 'We welcome collaboration with beekeepers, researchers, agricultural bodies, educators, and media creators.',
      nameLabel: 'Full Name',
      emailLabel: 'Email Address',
      subjectLabel: 'Subject',
      typeLabel: 'Collaboration Type',
      messageLabel: 'Message',
      submit: 'Send Message',
      submitting: 'Sending...',
      success: 'Your message has been securely saved. The TANEEN team will respond via email.',
      error: 'Unable to submit message. Please verify your details and try again.',
      collaborationTitle: 'Future Collaboration Areas',
      types: {
        general: 'General Inquiry',
        beekeeper: 'Iraqi Beekeeper',
        researcher: 'Researcher / Academic',
        agriculture: 'Agricultural Institution',
        education: 'Educational Institution',
        media: 'Content Creator / Media',
      },
    },
  },
};
