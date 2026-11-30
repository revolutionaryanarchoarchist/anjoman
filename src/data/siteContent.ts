import { BilingualText } from '../types/i18n';

export const SITE_META = {
  title: {
    en: 'Physics Society',
    fa: 'انجمن فیزیک',
  },
  branch: {
    en: 'Tehran Central',
    fa: 'تهران مرکز',
  },
  nav: {
    about: { en: 'About', fa: 'درباره ما' },
    activities: { en: 'Activities', fa: 'فعالیت‌ها' },
    events: { en: 'Events', fa: 'رویدادها' },
    faculty: { en: 'Faculty', fa: 'هیئت علمی' },
    blog: { en: 'Blog', fa: 'وبلاگ' },
    contact: { en: 'Contact', fa: 'تماس با ما' },
  },
  footer: {
    en: 'Student Physics Society. Built by students. Add your university name here.',
    fa: 'انجمن فیزیک دانشجویی. ساخته‌شده توسط دانشجویان. نام دانشگاه را اینجا بنویسید.',
  },
} as const;

export const HOME_CONTENT = {
  hero: {
    title: {
      en: 'Decode the universe, together.',
      fa: 'جهان را با هم رمزگشایی کنیم',
    },
    lead: {
      en: 'We’re a student-run physics society for people who want to ask, calculate and build, from quantum mechanics to cosmology.',
      fa: 'انجمن فیزیک دانشجویی ما برای کسانی است که می‌خواهند بپرسند، محاسبه کنند و بسازند؛ از مکانیک کوانتومی تا کیهان‌شناسی.',
    },
    primaryCta: {
      en: 'Contact us',
      fa: 'تماس با ما',
    },
    secondaryCta: {
      en: 'See upcoming events',
      fa: 'رویدادهای پیش رو',
    },
    atomHint: {
      en: 'A lithium atom. Click an electron or the nucleus.',
      fa: 'یک اتم لیتیم. روی یکی از الکترون‌ها یا روی هسته کلیک کنید.',
    },
  },
  about: {
    title: { en: 'Who we are', fa: 'درباره ما' },
    paragraphs: [
      {
        en: 'We’re a group of undergraduate and graduate students who chase physics beyond the lecture hall. Any major is welcome. All you need is curiosity.',
        fa: 'ما گروهی از دانشجویان کارشناسی و ارشد هستیم که فیزیک را فراتر از کلاس درس دنبال می‌کنیم. هر کسی با هر رشته‌ای می‌تواند عضو شود؛ فقط کنجکاوی لازم است.',
      },
      {
        en: 'Our sessions are free, bilingual, and run by members for members.',
        fa: 'جلسات ما رایگان و دوزبانه است و توسط خود اعضا برگزار می‌شود.',
      },
    ] as BilingualText[],
  },
  activities: {
    title: { en: 'What we do', fa: 'چه کار می‌کنیم' },
    cards: [
      {
        title: { en: 'Weekly talks', fa: 'سخنرانی‌های هفتگی' },
        body: {
          en: 'Students and guest faculty present ideas from across modern physics.',
          fa: 'دانشجویان و استادان مهمان درباره‌ی موضوعات جذاب فیزیک صحبت می‌کنند.',
        },
      },
      {
        title: { en: 'Problem nights', fa: 'شب‌های حل مسئله' },
        body: {
          en: 'We tackle hard problems as a team and prep for olympiads and exams.',
          fa: 'دور هم مسئله‌های سخت را حل می‌کنیم و برای المپیاد و امتحانات آماده می‌شویم.',
        },
      },
      {
        title: { en: 'Lab workshops', fa: 'کارگاه آزمایشگاهی' },
        body: {
          en: 'We build real experiments with Arduino, sensors and simple gear.',
          fa: 'با آردوینو، حسگرها و تجهیزات ساده، آزمایش‌های واقعی می‌سازیم.',
        },
      },
      {
        title: { en: 'Paper club', fa: 'باشگاه مقاله' },
        body: {
          en: 'Every two weeks we read and pick apart a research paper together.',
          fa: 'هر دو هفته یک مقاله‌ی پژوهشی را با هم می‌خوانیم و بحث می‌کنیم.',
        },
      },
    ],
  },
  events: {
    title: { en: 'Upcoming events', fa: 'رویدادهای پیش رو' },
    items: [
      {
        date: { en: 'Nov 15', fa: '۱۵ آبان' },
        title: { en: 'Black holes for everyone', fa: 'سیاه‌چاله‌ها برای همه' },
        body: {
          en: 'An intro talk with no background required.',
          fa: 'سخنرانی مقدماتی بدون نیاز به پیش‌زمینه.',
        },
      },
      {
        date: { en: 'Nov 22', fa: '۲۲ آبان' },
        title: { en: 'Problem night', fa: 'شب حل مسئله' },
        body: {
          en: 'Classical mechanics and special relativity, with pizza.',
          fa: 'مکانیک کلاسیک و نسبیت خاص، با پیتزا.',
        },
      },
      {
        date: { en: 'Dec 6', fa: '۶ آذر' },
        title: { en: 'Build-an-experiment workshop', fa: 'کارگاه ساخت آزمایش' },
        body: {
          en: 'Build your own accelerometer rig and collect data.',
          fa: 'شتاب‌سنج خودتان را بسازید و داده بگیرید.',
        },
      },
    ],
  },
  telegramChannel: {
    title: { en: 'Telegram Channel', fa: 'کانال تلگرام انجمن' },
    subtitle: {
      en: 'Follow our official Telegram channel for seminar schedules, problem-night sheets, lab workshop notes, and paper club readings.',
      fa: 'برای دریافت برنامه‌ی سمینارها، فایل‌های شب حل مسئله، جزوه‌های کارگاه آزمایشگاهی و مقاله‌های باشگاه مقاله، کانال رسمی تلگرام انجمن را دنبال کنید.',
    },
    handle: '@phy_iauctb',
    url: 'https://t.me/phy_iauctb',
    openCta: {
      en: 'Open Telegram Channel',
      fa: 'ورود به کانال تلگرام',
    },
    highlights: [
      {
        en: 'Weekly talk announcements & slides',
        fa: 'اطلاعیه‌ها و اسلایدهای سخنرانی‌های هفتگی',
      },
      {
        en: 'Problem sets & olympiad prep notes',
        fa: 'سری‌های حل مسئله و منابع آمادگی المپیاد',
      },
      {
        en: 'Lab workshop guides & paper PDFs',
        fa: 'راهنمای کارگاه‌ها و فایل مقاله‌های پژوهشی',
      },
    ],
  },
  contact: {
    title: { en: 'Contact Info', fa: 'اطلاعات تماس' },
    subtitle: {
      en: 'Have a question, want to propose a talk, or looking to collaborate with the Physics Society? Reach us directly on Telegram or by email.',
      fa: 'سؤالی دارید، پیشنهادی برای سخنرانی دارید یا می‌خواهید با انجمن فیزیک همکاری کنید؟ از طریق تلگرام یا ایمیل با ما در ارتباط باشید.',
    },
    telegram: {
      label: { en: 'Telegram', fa: 'تلگرام' },
      description: {
        en: 'Message the society coordinators directly for quick inquiries and event registration.',
        fa: 'برای پرسش‌های سریع و هماهنگی شرکت در برنامه‌ها به شناسه‌ی تلگرام انجمن پیام دهید.',
      },
      handle: '@PhysicsSociety_Contact',
      url: 'https://t.me/PhysicsSociety_Contact',
      cta: { en: 'Message on Telegram', fa: 'پیام در تلگرام' },
    },
    email: 'physics.society@example.edu',
    emailCard: {
      label: { en: 'Email', fa: 'ایمیل' },
      description: {
        en: 'Send formal inquiries, speaker proposals, or student research collaboration requests.',
        fa: 'برای مکاتبات رسمی، پیشنهاد سخنرانی یا هماهنگی پروژه‌های پژوهشی ایمیل ارسال کنید.',
      },
      cta: { en: 'Send Email', fa: 'ارسال ایمیل' },
    },
    copy: { en: 'Copy', fa: 'کپی' },
    copied: { en: 'Copied', fa: 'کپی شد' },
  },
};
