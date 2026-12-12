import { BilingualText } from '../types/i18n';

export type BlogCategoryKey = 'all' | 'essays' | 'lab' | 'seminars' | 'papers';

export interface BlogFilterOption {
  key: BlogCategoryKey;
  label: BilingualText;
}

export interface BlogTable {
  headers: {
    en: string[];
    fa: string[];
  };
  rows: Array<{
    en: string[];
    fa: string[];
  }>;
}

export interface BlogPost {
  id: string;
  category: Exclude<BlogCategoryKey, 'all'>;
  categoryLabel: BilingualText;
  date: BilingualText;
  readTime: BilingualText;
  author: BilingualText;
  title: BilingualText;
  excerpt: BilingualText;
  keyEquation?: string;
  table?: BlogTable;
  pdfUrl?: string;
  markdown?: {
    en: string;
    fa: string;
  };
  body: {
    en: string[];
    fa: string[];
  };
}

export const BLOG_PAGE_COPY = {
  backHome: {
    en: 'Back to Zarvan Physics Society',
    fa: 'بازگشت به صفحه‌ی اصلی انجمن زروان',
  },
  backToPosts: {
    en: 'All articles',
    fa: 'همه‌ی نوشته‌ها',
  },
  title: {
    en: 'Zarvan Physics Society Blog',
    fa: 'وبلاگ انجمن فیزیک زروان',
  },
  lead: {
    en: 'Essays, lab workshop notes, seminar recaps, and paper club summaries written by students and contributors.',
    fa: 'یادداشت‌های علمی، گزارش کارگاه‌های آزمایشگاهی، خلاصه‌ی سخنرانی‌ها و نوشته‌های باشگاه مقاله به قلم دانشجویان و اعضای انجمن.',
  },
  searchPlaceholder: {
    en: 'Search articles or topics...',
    fa: 'جست‌وجوی مقاله یا موضوع...',
  },
  countLabel: {
    en: 'articles shown',
    fa: 'نوشته نمایش داده شده',
  },
  readMore: {
    en: 'Read article',
    fa: 'مطالعه‌ی نوشته',
  },
  emptyState: {
    en: 'No articles match your current filter or search query.',
    fa: 'هیچ نوشته‌ای با این فیلتر یا عبارت جست‌وجو یافت نشد.',
  },
  resetFilter: {
    en: 'Show all articles',
    fa: 'نمایش همه‌ی نوشته‌ها',
  },
  equationLabel: {
    en: 'Key Relation',
    fa: 'رابطه‌ی کلیدی',
  },
  viewPdf: {
    en: 'Open Original PDF (with Figures)',
    fa: 'مشاهده‌ی نسخه‌ی PDF (همراه با نمودارها)',
  },
  togglePdfPreview: {
    en: 'Show PDF Preview',
    fa: 'نمایش پیش‌نمایش PDF',
  },
  hidePdfPreview: {
    en: 'Hide PDF Preview',
    fa: 'بستن پیش‌نمایش PDF',
  },
  contributeBox: {
    title: {
      en: 'Write for the Society Blog',
      fa: 'انتشار نوشته در وبلاگ انجمن',
    },
    body: {
      en: 'Have a clear explanation of a physics concept, lab measurement notes, or a paper club summary? Send your draft in Persian or English to share it with fellow students.',
      fa: 'اگر یادداشتی درباره‌ی یک مفهوم فیزیکی، تجربه‌ی کارگاهی یا خلاصه‌ی یک مقاله‌ی پژوهشی دارید، پیش‌نویس خود را به فارسی یا انگلیسی برای انتشار در وبلاگ انجمن بفرستید.',
    },
    telegramCta: {
      en: 'Telegram Channel',
      fa: 'کانال تلگرام انجمن',
    },
    emailCta: {
      en: 'Submit by Email',
      fa: 'ارسال از طریق ایمیل',
    },
  },
};

export const BLOG_FILTERS: BlogFilterOption[] = [
  { key: 'all', label: { en: 'All Posts', fa: 'همه‌ی نوشته‌ها' } },
  { key: 'essays', label: { en: 'Essays', fa: 'یادداشت‌های علمی' } },
  { key: 'lab', label: { en: 'Lab Notes', fa: 'یادداشت‌های آزمایشگاهی' } },
  { key: 'seminars', label: { en: 'Seminars', fa: 'گزارش سخنرانی‌ها' } },
  { key: 'papers', label: { en: 'Paper Club', fa: 'باشگاه مقاله' } },
];

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'counting-primes-to-riemann',
    category: 'essays',
    categoryLabel: { en: 'Essay', fa: 'یادداشت علمی' },
    date: { en: 'Nov 28, 2026', fa: '۷ آذر ۱۴۰۵' },
    readTime: { en: '7 min read', fa: '۷ دقیقه مطالعه' },
    author: { en: 'Zarvan Physics Society · Mathematical Physics', fa: 'انجمن فیزیک زروان · فیزیک ریاضی' },
    title: {
      en: 'From Counting Prime Numbers to the Riemann Hypothesis',
      fa: 'از شمردن اعداد اول تا فرضیۀ ریمان',
    },
    excerpt: {
      en: 'How shifting from asking “where is the next prime?” to “how many primes have we seen so far?” leads from Gauss’s logarithmic integral and Euler’s prime product to the zeros of the Riemann zeta function.',
      fa: 'چگونه تغییر پرسش از «عدد اول بعدی کجاست؟» به «تا اینجا چند عدد اول دیده‌ایم؟» ما را از انتگرال لگاریتمی گاوس و ضرب اول اویلر به صفرهای تابع زتای ریمان می‌رساند.',
    },
    keyEquation: '\\zeta(s) = \\sum_{n=1}^{\\infty} \\frac{1}{n^s} = \\prod_{p\\text{ prime}} \\frac{1}{1 - p^{-s}}',
    pdfUrl: './assets/aistudio/riemann_7fcd78b3.pdf',
    table: {
      headers: {
        en: ['Range', 'Number of Primes'],
        fa: ['بازه', 'تعداد اعداد اول'],
      },
      rows: [
        { en: ['Up to 100', '25'], fa: ['تا ۱۰۰', '۲۵'] },
        { en: ['Up to 1,000', '168'], fa: ['تا ۱٬۰۰۰', '۱۶۸'] },
        { en: ['Up to 10,000', '1,229'], fa: ['تا ۱۰٬۰۰۰', '۱٬۲۲۹'] },
        { en: ['Up to 100,000', '9,592'], fa: ['تا ۱۰۰٬۰۰۰', '۹٬۵۹۲'] },
        { en: ['Up to 1,000,000', '78,498'], fa: ['تا ۱٬۰۰۰٬۰۰۰', '۷۸٬۴۹۸'] },
      ],
    },
    body: {
      en: [
        'Between 90 and 100 there is only one prime number: 97. Between 100 and 110 there are four: 101, 103, 107, and 109. A little further, from 114 to 126, not a single prime appears. What law can live inside this disorder? Instead of asking “where is the next prime?”, ask “how many primes have we seen so far?” Up to 10 there are four (2, 3, 5, 7); up to 100 there are 25. Simply changing the question reveals a pattern invisible in the gap between two consecutive primes.',
        'The count of primes less than or equal to $x$ is written $\\pi(x)$, where $\\pi$ is the prime-counting function. In each tenfold step in the table—from 100 to 1,000,000—the total number of primes rises, yet their share of all numbers drops from 25% to 16.8%, roughly 12.3%, 9.6%, and finally 7.85%. Primes grow rarer overall, but how slowly?',
        'Carl Friedrich Gauss later wrote to Johann Encke that in his youth he counted primes in blocks of a thousand and recorded the results. Near a large number $x$, the fraction of primes is roughly $1 / \\ln(x)$. Since $\\ln(1,000) \\approx 6.9$, around a thousand roughly one in seven numbers is prime; since $\\ln(1,000,000) \\approx 13.8$, around a million roughly one in fourteen is prime. Going from a thousand to a million increases $x$ a thousandfold, yet only doubles the expected average gap between primes.',
        'Why, then, are there 78,498 primes up to a million rather than $1,000,000 / 14 \\approx 71,400$? Because $1/14$ estimates the density only near the end of the interval; earlier along the way, primes were denser. Summing each segment’s contribution via calculus gives the logarithmic integral $\\mathrm{Li}(x)$. Up to one million, Gauss’s estimate $\\mathrm{Li}(1,000,000)$ is about 78,628—within roughly 130 primes, or less than 0.2%, of the true count 78,498. Yet how large can this discrepancy grow at a trillion or beyond?',
        'Picture two graphs on one sheet of paper: the true prime-counting function $\\pi(x)$, an irregular staircase that stays flat from 109 to 112 and steps up at 113 before resting until 127; and Gauss’s smooth curve $\\mathrm{Li}(x)$. From afar they trace the same path, but up close the gap between staircase and curve constantly fluctuates. Understanding the Riemann Hypothesis means looking past the overall trend to track those oscillations.',
        'In his 1859 paper, Bernhard Riemann began with a discovery by Leonhard Euler. Using only 2 and 3, multiplication builds $12 = 2 \\times 2 \\times 3$ or $18 = 2 \\times 3 \\times 3$; with all primes, every integer greater than 1 has a unique prime factorization. Writing geometric series of inverse $s$-th powers for each prime—$(1 + \\frac{1}{2^s} + \\frac{1}{4^s} + \\cdots)(1 + \\frac{1}{3^s} + \\frac{1}{9^s} + \\cdots)\\cdots$—expands so that every natural number $\\frac{1}{n^s}$ appears exactly once. Thus the prime product equals the zeta series $\\zeta(s) = 1 + \\frac{1}{2^s} + \\frac{1}{3^s} + \\frac{1}{4^s} + \\cdots$, linking all natural numbers on one side to every prime number on the other.',
        'Riemann extended $\\zeta(s)$ to complex inputs and studied its zeros. Just as $1 + x + x^2 + x^3 + \\cdots = \\frac{1}{1 - x}$ for $|x| < 1$ while $\\frac{1}{1 - x}$ still assigns a definite value ($-1$) at $x = 2$ outside the series’ convergence region, analytic continuation defines $\\zeta(s)$ across the complex plane (aside from a simple pole at $s = 1$). There, $\\zeta(s)$ has trivial zeros at negative even integers $s = -2, -4, -6, \\dots$, and non-trivial zeros inside the critical strip $0 < \\operatorname{Re}(s) < 1$.',
        'Why do the locations of these zeros matter? Riemann derived an explicit formula in which the zeros of $\\zeta(s)$ directly determine the prime count. Like a musical note whose single sound can be decomposed into component frequencies, each zero contributes a wave oscillating around Gauss’s smooth $\\mathrm{Li}(x)$ curve. If all non-trivial zeros lie on the critical line $\\operatorname{Re}(s) = \\frac{1}{2}$—the Riemann Hypothesis—those oscillations remain tightly bounded within $\\pm\\frac{\\sqrt{x}\\ln x}{8\\pi}$, keeping Gauss’s smooth estimate remarkably close to the true prime staircase forever.',
      ],
      fa: [
        'از ۹۰ تا ۱۰۰ فقط یک عدد اول داریم، یعنی ۹۷. از ۱۰۰ تا ۱۱۰ چهار عدد اول داریم: ۱۰۱، ۱۰۳، ۱۰۷ و ۱۰۹. کمی جلوتر، از ۱۱۴ تا ۱۲۶، حتی یک عدد اول هم پیدا نمی‌شود. در دل این بی‌نظمی چه قانونی می‌توان پیدا کرد؟ به جای اینکه بپرسیم «عدد اول بعدی کجاست؟»، بپرسیم «تا اینجا چند عدد اول دیده‌ایم؟» تا ۱۰ چهار عدد اول داریم: ۲، ۳، ۵ و ۷. تا ۱۰۰ تعدادشان به ۲۵ می‌رسد. با همین تغییر پرسش، الگویی پیدا می‌شود که در فاصله‌ی میان دو عدد اول به چشم نمی‌آید.',
        'تعداد اعداد اول کوچک‌تر یا مساوی $x$ را با $\\pi(x)$ نشان می‌دهند. در جدول زیر با هر بار ده برابر شدن بازه تا یک میلیون، تعداد اعداد اول بالا می‌رود، اما سهمشان از کل اعداد به‌ترتیب از ۲۵٪ به ۱۶٫۸٪، حدود ۱۲٫۳٪، ۹٫۶٪ و سرانجام ۷٫۸۵٪ می‌رسد. پس هرچه جلوتر می‌رویم، اعداد اول در مجموع کمیاب‌تر می‌شوند. با چه سرعتی؟',
        'کارل فریدریش گاوس بعدها در نامه‌ای به یوهان اِنکه نوشت که در نوجوانی اعداد اول را در بازه‌های هزارتایی می‌شمرد و نتیجه را یادداشت می‌کرد. گاوس به الگویی لگاریتمی رسید: اگر $x$ عدد بزرگی باشد، سهم اعداد اول در حوالی آن تقریباً $\\frac{1}{\\ln x}$ است. لگاریتم طبیعی هزار تقریباً ۶٫۹ است، پس در حوالی هزار از هر هفت عدد حدود یکی اول است؛ لگاریتم طبیعی یک میلیون تقریباً ۱۳٫۸ است، پس در حوالی یک میلیون از هر چهارده عدد حدود یکی اول است. از هزار تا یک میلیون، خود عدد هزار برابر شده، ولی فاصله‌ی متوسط مورد انتظار میان اعداد اول فقط دو برابر شده است.',
        'اما یک میلیون تقسیم بر چهارده تقریباً ۷۱٬۴۰۰ است؛ پس چرا تا یک میلیون ۷۸٬۴۹۸ عدد اول داریم؟ پاسخ در کلمه‌ی «حوالی» است. نسبت یک به چهارده فراوانی را نزدیک انتهای مسیر تخمین می‌زند، حال‌آنکه در بخش‌های قبلی مسیر اعداد اول فراوان‌تر بوده‌اند. با جمع زدن سهم هر بخش به زبان حسابان به «انتگرال لگاریتمی» $\\mathrm{Li}(x)$ می‌رسیم. برای یک میلیون، تخمین گاوس حدود ۷۸٬۶۲۸ و شمارش واقعی ۷۸٬۴۹۸ است؛ اختلافی حدود ۱۳۰ عدد، یعنی کمتر از دو دهم درصد. اما اگر تا یک تریلیون یا بسیار دورتر برویم، این اختلاف تا چه اندازه می‌تواند بزرگ شود؟',
        'دو نمودار را روی یک کاغذ تصور کنید: اولی شمارش واقعی $\\pi(x)$ است که از ۱۰۹ تا ۱۱۲ ارتفاعش ثابت می‌ماند، در ۱۱۳ یک پله بالا می‌رود و تا رسیدن به ۱۲۷ پله‌ی تازه‌ای ندارد—شبیه یک پلکان نامنظم. دومی منحنی هموار گاوس $\\mathrm{Li}(x)$ است. از دور تقریباً یک مسیر را می‌پیمایند، اما از نزدیک فاصله‌ای میان آن‌ها می‌بینیم که مدام تغییر می‌کند. برای فهم فرضیه‌ی ریمان، باید چشم از روند کلی برداریم و همین فاصله‌ی متغیر را دنبال کنیم.',
        'ریمان در مقاله‌ی ۱۸۵۹ خود با کشفی از لئونارد اویلر آغاز کرد. از آنجا که هر عدد صحیح بزرگ‌تر از یک تجزیه‌ای یکتا به عامل‌های اول دارد، اگر برای هر عدد اول مجموع معکوس توان‌های آن را در پرانتزهایی مثل $(1 + \\frac{1}{2^s} + \\frac{1}{4^s} + \\cdots)(1 + \\frac{1}{3^s} + \\frac{1}{9^s} + \\cdots)$ بنویسیم و ضرب کنیم، معکوس توان $s$ هر عدد طبیعی ($\\frac{1}{n^s}$) دقیقاً یک بار ظاهر می‌شود. به این ترتیب ضرب روی همه‌ی اعداد اول برابر می‌شود با تابع زتای ریمان: $\\zeta(s) = 1 + \\frac{1}{2^s} + \\frac{1}{3^s} + \\frac{1}{4^s} + \\cdots$، تابعی که از یک سو با همه‌ی اعداد طبیعی و از سوی دیگر با تک‌تک اعداد اول پیوند دارد.',
        'ریمان تابع زتا را برای ورودی‌های مختلط گسترش داد و سراغ «صفرهای تابع» رفت؛ همان‌گونه که فرمول $\\frac{1}{1-x}$ برای جمع هندسی $1 + x + x^2 + \\cdots$ حتی بیرون از بازه‌ی همگرایی (مثلاً در $x = 2$ با مقدار $1-$) معنای دقیقی دارد، گسترش تحلیلی نیز تابع زتا را به کل صفحه‌ی مختلط تعمیم می‌دهد. در این گسترش، علاوه بر صفرهای بدیهی در اعداد زوج منفی ($s = -2, -4, -6, \\dots$)، صفرهای غیربدیهی در نوار بحرانی $0 < \\operatorname{Re}(s) < 1$ قرار دارند.',
        'چرا جای این صفرها مهم است؟ ریمان فرمولی به دست آورد که در آن صفرهای زتا در محاسبه‌ی تعداد اعداد اول ظاهر می‌شوند. مانند یک نت موسیقی که می‌توان در آن چند نوسان با بسامدهای مختلف تشخیص داد، در فرمول ریمان نیز هر صفر در یک نوسان پیرامون منحنی هموار گاوس سهم دارد. بنا بر فرضیه‌ی ریمان، همه‌ی صفرهای غیربدیهی روی خط بحرانی $\\operatorname{Re}(s) = \\frac{1}{2}$ قرار می‌گیرند و در نتیجه خطای تخمین گاوس در کرانی دقیق از مرتبه‌ی $\\pm\\frac{\\sqrt{x}\\ln x}{8\\pi}$ مهار می‌ماند.',
      ],
    },
  },
];
