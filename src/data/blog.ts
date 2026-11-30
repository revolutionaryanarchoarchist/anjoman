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
  body: {
    en: string[];
    fa: string[];
  };
}

export const BLOG_PAGE_COPY = {
  backHome: {
    en: 'Back to Physics Society',
    fa: 'بازگشت به صفحه‌ی اصلی انجمن',
  },
  backToPosts: {
    en: 'All articles',
    fa: 'همه‌ی نوشته‌ها',
  },
  title: {
    en: 'Physics Society Blog',
    fa: 'وبلاگ انجمن فیزیک',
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
    author: { en: 'Physics Society · Mathematical Physics', fa: 'انجمن فیزیک · فیزیک ریاضی' },
    title: {
      en: 'From Counting Prime Numbers to the Riemann Hypothesis',
      fa: 'از شمردن اعداد اول تا فرضیۀ ریمان',
    },
    excerpt: {
      en: 'How shifting from asking “where is the next prime?” to “how many primes have we seen so far?” leads from Gauss’s logarithmic integral and Euler’s prime product to the zeros of the Riemann zeta function.',
      fa: 'چگونه تغییر پرسش از «عدد اول بعدی کجاست؟» به «تا اینجا چند عدد اول دیده‌ایم؟» ما را از انتگرال لگاریتمی گاوس و ضرب اول اویلر به صفرهای تابع زتای ریمان می‌رساند.',
    },
    keyEquation: 'ζ(s) = Σ_{n=1}^∞ (1 / nˢ) = Π_{p prime} 1 / (1 − p⁻ˢ)',
    pdfUrl: '/assets/aistudio/riemann_7fcd78b3.pdf',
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
        'The count of primes less than or equal to x is written π(x), where π is the prime-counting function. In each tenfold step in the table—from 100 to 1,000,000—the total number of primes rises, yet their share of all numbers drops from 25% to 16.8%, roughly 12.3%, 9.6%, and finally 7.85%. Primes grow rarer overall, but how slowly?',
        'Carl Friedrich Gauss later wrote to Johann Encke that in his youth he counted primes in blocks of a thousand and recorded the results. Near a large number x, the fraction of primes is roughly 1 / ln(x). Since ln(1,000) ≈ 6.9, around a thousand roughly one in seven numbers is prime; since ln(1,000,000) ≈ 13.8, around a million roughly one in fourteen is prime. Going from a thousand to a million increases x a thousandfold, yet only doubles the expected average gap between primes.',
        'Why, then, are there 78,498 primes up to a million rather than 1,000,000 / 14 ≈ 71,400? Because 1/14 estimates the density only near the end of the interval; earlier along the way, primes were denser. Summing each segment’s contribution via calculus gives the logarithmic integral Li(x). Up to one million, Gauss’s estimate Li(1,000,000) is about 78,628—within roughly 130 primes, or less than 0.2%, of the true count 78,498. Yet how large can this discrepancy grow at a trillion or beyond?',
        'Picture two graphs on one sheet of paper: the true prime-counting function π(x), an irregular staircase that stays flat from 109 to 112 and steps up at 113 before resting until 127; and Gauss’s smooth curve Li(x). From afar they trace the same path, but up close the gap between staircase and curve constantly fluctuates. Understanding the Riemann Hypothesis means looking past the overall trend to track those oscillations.',
        'In his 1859 paper, Bernhard Riemann began with a discovery by Leonhard Euler. Using only 2 and 3, multiplication builds 12 = 2 × 2 × 3 or 18 = 2 × 3 × 3; with all primes, every integer greater than 1 has a unique prime factorization. Writing geometric series of inverse s-th powers for each prime—(1 + 1/2ˢ + 1/4ˢ + ⋯)(1 + 1/3ˢ + 1/9ˢ + ⋯)⋯—expands so that every natural number 1/nˢ appears exactly once. Thus the prime product equals the zeta series ζ(s) = 1 + 1/2ˢ + 1/3ˢ + 1/4ˢ + ⋯, linking all natural numbers on one side to every prime number on the other.',
        'Riemann extended ζ(s) to complex inputs and studied its zeros. Just as 1 + x + x² + x³ + ⋯ equals 1/(1 − x) for |x| < 1 while 1/(1 − x) still assigns a definite value (−1) at x = 2 outside the series’ convergence region, analytic continuation defines ζ(s) across the complex plane (aside from a simple pole at s = 1). There, ζ(s) has trivial zeros at negative even integers s = −2, −4, −6, …, and non-trivial zeros inside the critical strip 0 < Re(s) < 1.',
        'Why do the locations of these zeros matter? Riemann derived an explicit formula in which the zeros of ζ(s) directly determine the prime count. Like a musical note whose single sound can be decomposed into component frequencies, each zero contributes a wave oscillating around Gauss’s smooth Li(x) curve. If all non-trivial zeros lie on the critical line Re(s) = 1/2—the Riemann Hypothesis—those oscillations remain tightly bounded (within ±(√x ln x)/(8π)), keeping Gauss’s smooth estimate remarkably close to the true prime staircase forever.',
      ],
      fa: [
        'از ۹۰ تا ۱۰۰ فقط یک عدد اول داریم، یعنی ۹۷. از ۱۰۰ تا ۱۱۰ چهار عدد اول داریم: ۱۰۱، ۱۰۳، ۱۰۷ و ۱۰۹. کمی جلوتر، از ۱۱۴ تا ۱۲۶، حتی یک عدد اول هم پیدا نمی‌شود. در دل این بی‌نظمی چه قانونی می‌توان پیدا کرد؟ به جای اینکه بپرسیم «عدد اول بعدی کجاست؟»، بپرسیم «تا اینجا چند عدد اول دیده‌ایم؟» تا ۱۰ چهار عدد اول داریم: ۲، ۳، ۵ و ۷. تا ۱۰۰ تعدادشان به ۲۵ می‌رسد. با همین تغییر پرسش، الگویی پیدا می‌شود که در فاصله‌ی میان دو عدد اول به چشم نمی‌آید.',
        'تعداد اعداد اول کوچک‌تر یا مساوی x را با π(x) نشان می‌دهند. در جدول زیر با هر بار ده برابر شدن بازه تا یک میلیون، تعداد اعداد اول بالا می‌رود، اما سهمشان از کل اعداد به‌ترتیب از ۲۵٪ به ۱۶٫۸٪، حدود ۱۲٫۳٪، ۹٫۶٪ و سرانجام ۷٫۸۵٪ می‌رسد. پس هرچه جلوتر می‌رویم، اعداد اول در مجموع کمیاب‌تر می‌شوند. با چه سرعتی؟',
        'کارل فریدریش گاوس بعدها در نامه‌ای به یوهان اِنکه نوشت که در نوجوانی اعداد اول را در بازه‌های هزارتایی می‌شمرد و نتیجه را یادداشت می‌کرد. گاوس به الگویی لگاریتمی رسید: اگر x عدد بزرگی باشد، سهم اعداد اول در حوالی آن تقریباً ۱ تقسیم بر لگاریتم طبیعی x است. لگاریتم طبیعی هزار تقریباً ۶٫۹ است، پس در حوالی هزار از هر هفت عدد حدود یکی اول است؛ لگاریتم طبیعی یک میلیون تقریباً ۱۳٫۸ است، پس در حوالی یک میلیون از هر چهارده عدد حدود یکی اول است. از هزار تا یک میلیون، خود عدد هزار برابر شده، ولی فاصله‌ی متوسط مورد انتظار میان اعداد اول فقط دو برابر شده است.',
        'اما یک میلیون تقسیم بر چهارده تقریباً ۷۱٬۴۰۰ است؛ پس چرا تا یک میلیون ۷۸٬۴۹۸ عدد اول داریم؟ پاسخ در کلمه‌ی «حوالی» است. نسبت یک به چهارده فراوانی را نزدیک انتهای مسیر تخمین می‌زند، حال‌آنکه در بخش‌های قبلی مسیر اعداد اول فراوان‌تر بوده‌اند. با جمع زدن سهم هر بخش به زبان حسابان به «انتگرال لگاریتمی» Li(x) می‌رسیم. برای یک میلیون، تخمین گاوس حدود ۷۸٬۶۲۸ و شمارش واقعی ۷۸٬۴۹۸ است؛ اختلافی حدود ۱۳۰ عدد، یعنی کمتر از دو دهم درصد. اما اگر تا یک تریلیون یا بسیار دورتر برویم، این اختلاف تا چه اندازه می‌تواند بزرگ شود؟',
        'دو نمودار را روی یک کاغذ تصور کنید: اولی شمارش واقعی π(x) است که از ۱۰۹ تا ۱۱۲ ارتفاعش ثابت می‌ماند، در ۱۱۳ یک پله بالا می‌رود و تا رسیدن به ۱۲۷ پله‌ی تازه‌ای ندارد—شبیه یک پلکان نامنظم. دومی منحنی هموار گاوس Li(x) است. از دور تقریباً یک مسیر را می‌پیمایند، اما از نزدیک فاصله‌ای میان آن‌ها می‌بینیم که مدام تغییر می‌کند. برای فهم فرضیه‌ی ریمان، باید چشم از روند کلی برداریم و همین فاصله‌ی متغیر را دنبال کنیم.',
        'ریمان در مقاله‌ی ۱۸۵۹ خود با کشفی از لئونارد اویلر آغاز کرد. از آنجا که هر عدد صحیح بزرگ‌تر از یک تجزیه‌ای یکتا به عامل‌های اول دارد، اگر برای هر عدد اول مجموع معکوس توان‌های آن را در پرانتزهایی مثل (1 + 1/2ˢ + 1/4ˢ + ⋯)(1 + 1/3ˢ + 1/9ˢ + ⋯) بنویسیم و ضرب کنیم، معکوس توان s هر عدد طبیعی دقیقاً یک بار ظاهر می‌شود. به این ترتیب ضرب روی همه‌ی اعداد اول برابر می‌شود با تابع زتای ریمان: ζ(s) = 1 + 1/2ˢ + 1/3ˢ + 1/4ˢ + ⋯، تابعی که از یک سو با همه‌ی اعداد طبیعی و از سوی دیگر با تک‌تک اعداد اول پیوند دارد.',
        'ریمان تابع زتا را برای ورودی‌های مختلط گسترش داد و سراغ «صفرهای تابع» رفت؛ همان‌گونه که فرمول ۱/(۱−x) برای جمع هندسی 1 + x + x² + ⋯ حتی بیرون از بازه‌ی همگرایی (مثلاً در x = 2 با مقدار ۱−) معنای دقیقی دارد، گسترش تحلیلی نیز تابع زتا را به کل صفحه‌ی مختلط تعمیم می‌دهد. در این گسترش، علاوه بر صفرهای بدیهی در اعداد زوج منفی (۲−، ۴−، ۶−، ...)، صفرهای غیربدیهی در نوار بحرانی بین بخش حقیقی ۰ و ۱ قرار دارند.',
        'چرا جای این صفرها مهم است؟ ریمان فرمولی به دست آورد که در آن صفرهای زتا در محاسبه‌ی تعداد اعداد اول ظاهر می‌شوند. مانند یک نت موسیقی که می‌توان در آن چند نوسان با بسامدهای مختلف تشخیص داد، در فرمول ریمان نیز هر صفر در یک نوسان پیرامون منحنی هموار گاوس سهم دارد. بنا بر فرضیه‌ی ریمان، همه‌ی صفرهای غیربدیهی روی خط بحرانی Re(s) = 1/2 قرار می‌گیرند و در نتیجه خطای تخمین گاوس در کرانی دقیق (از مرتبه‌ی √x ln x / 8π) مهار می‌ماند.',
      ],
    },
  },
  {
    id: 'lithium-quantum-shell',
    category: 'essays',
    categoryLabel: { en: 'Essay', fa: 'یادداشت علمی' },
    date: { en: 'Nov 18, 2026', fa: '۲۷ آبان ۱۴۰۵' },
    readTime: { en: '4 min read', fa: '۴ دقیقه مطالعه' },
    author: { en: 'Editorial Team · Physics Society', fa: 'تحریریه‌ی انجمن فیزیک' },
    title: {
      en: 'Why the Lithium Atom on Our Front Page Behaves Like It Does',
      fa: 'چرا اتم لیتیم صفحه‌ی نخست ما چنین رفتاری دارد؟',
    },
    excerpt: {
      en: 'From two tightly bound 1s electrons forced into opposite spins to the lone 2s valence electron at −5.39 eV, lithium is the simplest window into the Pauli exclusion principle.',
      fa: 'از دو الکترون درونی ۱s با اسپین‌های مخالف تا تک‌الکترون ظرفیت ۲s با انرژی ۵٫۳۹- الکترون‌ولت؛ لیتیم ساده‌ترین دریچه برای دیدن اصل طرد پاولی در عمل است.',
    },
    keyEquation: 'Li (Z = 3): 1s² 2s¹  |  E₁ = −5.39 eV',
    body: {
      en: [
        'If you clicked the electrons in the lithium model on our home page, you saw a quiet rule governing all of chemistry: two electrons in the 1s orbital share the same spatial state, so the Pauli exclusion principle forces one to carry spin +½ and its partner −½.',
        'Because that inner 1s shell is already filled, lithium’s third electron cannot join it. Instead, it occupies the 2s orbital farther from the lithium-7 nucleus, partially screened by the two inner electrons.',
        'That screening drops its binding energy dramatically—from roughly −67 eV for a 1s electron down to just −5.39 eV for the 2s valence electron. In one small atom, quantum statistics explains reactivity, atomic size, and why classical planetary rings are only a useful visual shorthand for probability clouds.',
      ],
      fa: [
        'اگر روی الکترون‌های مدل لیتیم در صفحه‌ی اصلی کلیک کرده باشید، قانون ساده‌ای را دیده‌اید که تمام شیمی را شکل می‌دهد: دو الکترون در اوربیتال 1s حالت فضایی یکسانی دارند، بنابراین اصل طرد پاولی یکی را ناچار به داشتن اسپین ۱/۲+ و دیگری را ناچار به داشتن اسپین ۱/۲− می‌کند.',
        'از آنجا که لایه‌ی درونی 1s کاملاً پر شده است، الکترون سوم لیتیم نمی‌تواند وارد آن شود و ناچار به اوربیتال 2s در فاصله‌ی دورتر از هسته‌ی لیتیم-۷ می‌رود؛ جایی که دو الکترون درونی بخش مهمی از بار هسته را غربال می‌کنند.',
        'همین اثر غربالگری باعث می‌شود انرژی بستگی الکترون سوم از حدود ۶۷− الکترون‌ولت (در تراز 1s) به تنها ۵٫۳۹− الکترون‌ولت کاهش یابد. بدین ترتیب یک اتم کوچک نشان می‌دهد که چگونه آمار کوانتومی واکنش‌پذیری و اندازه‌ی اتم را تعیین می‌کند و چرا مدارهای کلاسیک صرفاً تصویر ساده‌شده‌ای از ابرهای احتمال هستند.',
      ],
    },
  },
  {
    id: 'arduino-accelerometer-lab',
    category: 'lab',
    categoryLabel: { en: 'Lab Notes', fa: 'یادداشت آزمایشگاهی' },
    date: { en: 'Nov 12, 2026', fa: '۲۱ آبان ۱۴۰۵' },
    readTime: { en: '5 min read', fa: '۵ دقیقه مطالعه' },
    author: { en: 'Lab Workshop Group', fa: 'گروه کارگاه آزمایشگاهی' },
    title: {
      en: 'Preparing the Arduino Accelerometer Rig for Dec 6 Workshop',
      fa: 'آماده‌سازی آزمایش شتاب‌سنج آردوینو برای کارگاه ۶ آذر',
    },
    excerpt: {
      en: 'Notes on calibrating a 3-axis MEMS accelerometer, choosing sampling intervals over I²C, and extracting damping constants from a physical pendulum.',
      fa: 'نکاتی درباره‌ی کالیبراسیون شتاب‌سنج سه‌محوره‌ی MEMS، انتخاب نرخ نمونه‌برداری روی باس I²C و استخراج ثابت میرایی از نوسان یک آونگ واقعی.',
    },
    keyEquation: 'x(t) = A e^(−γt) cos(ωt + φ)',
    body: {
      en: [
        'Textbook harmonic oscillators rarely lose energy; real springs and pendulums always do. For our upcoming lab workshop, we wanted every participant to capture clean time-series acceleration data using inexpensive sensors.',
        'By mounting a lightweight MPU-6050 breakout board to a rigid pendulum arm and logging over serial at 100 Hz, raw integer counts convert cleanly into m/s² once you measure the zero-g offset on a level bench.',
        'Plotting the envelope of successive peaks immediately reveals whether friction is dominated by linear air drag or dry pivot friction—turning a 15-minute Arduino build into a genuine experimental mechanics exercise.',
      ],
      fa: [
        'نوسانگرهای هماهنگ کتاب‌های درسی به‌ندرت انرژی تلف می‌کنند، اما فنرها و آونگ‌های واقعی همیشه میرایی دارند. هدف ما در کارگاه آزمایشگاهی پیش رو این است که هر شرکت‌کننده بتواند با حسگرهای ارزان‌قیمت، داده‌های زمانی دقیق شتاب را ثبت کند.',
        'با نصب ماژول سبک MPU-6050 روی بازوی یک آونگ و ثبت داده از طریق پورت سریال با بسامد ۱۰۰ هرتز، مقادیر خام حسگر پس از کالیبراسیون نقطه‌ی صفر روی سطح تراز، به‌راحتی به متر بر مجذور ثانیه تبدیل می‌شوند.',
        'رسم پوش قله‌های متوالی بلافاصله نشان می‌دهد که اصطکاک غالب از نوع مقاومت خطی هواست یا اصطکاک خشک محور؛ و این‌گونه یک مدار ساده با آردوینو به یک آزمایش واقعی مکانیک تبدیل می‌شود.',
      ],
    },
  },
  {
    id: 'noether-symmetry-notes',
    category: 'seminars',
    categoryLabel: { en: 'Seminar Recap', fa: 'گزارش سخنرانی' },
    date: { en: 'Nov 4, 2026', fa: '۱۳ آبان ۱۴۰۵' },
    readTime: { en: '6 min read', fa: '۶ دقیقه مطالعه' },
    author: { en: 'Theory Study Circle', fa: 'حلقه‌ی مطالعه‌ی فیزیک نظری' },
    title: {
      en: 'Noether’s Theorem: Why Symmetries Rule Everything from Mechanics to Cosmology',
      fa: 'قضیه‌ی نوتر: چرا تقارن‌ها از مکانیک تا کیهان‌شناسی حکم‌فرما هستند؟',
    },
    excerpt: {
      en: 'A student recap of how continuous symmetries of the action produce conserved quantities—and how modern modified-gravity models still rely on Noether’s 1918 insight.',
      fa: 'مروری دانشجویی بر این‌که چگونه تقارن‌های پیوسته‌ی کنش به کمیت‌های پایسته می‌انجامند و چرا مدل‌های امروزی گرانش تعمیم‌یافته همچنان از ایده‌ی ۱۹۱۸ امی نوتر بهره می‌برند.',
    },
    keyEquation: 'δS = 0  ⇒  dQ / dt = 0',
    body: {
      en: [
        'In introductory physics, energy and momentum conservation often look like separate bookkeeping tricks. Emmy Noether proved in 1918 that every differentiable symmetry of a physical system’s action yields a conserved current.',
        'Time-translation invariance gives conservation of energy; spatial translation gives linear momentum; rotational invariance gives angular momentum. Suddenly conservation laws are not arbitrary rules—they are geometric consequences of how the universe looks the same from here to there.',
        'Even in contemporary theoretical cosmology—such as f(R) gravity models studied by faculty in our own department—searching for Noether symmetries remains one of the sharpest analytical tools for finding exact solutions.',
      ],
      fa: [
        'در فیزیک مقدماتی، پایستگی انرژی و تکانه گاهی شبیه چند قاعده‌ی جداگانه به نظر می‌رسند. اما امی نوتر در سال ۱۹۱۸ ثابت کرد که هر تقارن پیوسته‌ی دیفرانسیل‌پذیر در کنش یک سامانه‌ی فیزیکی، یک کمیت یا جریان پایسته می‌سازد.',
        'ناوردایی نسبت به انتقال زمانی به پایستگی انرژی، انتقال مکانی به پایستگی تکانه‌ی خطی و دوران به پایستگی تکانه‌ی زاویه‌ای می‌انجامد. این‌گونه قوانین پایستگی دیگر قواعدی تصادفی نیستند، بلکه پیامدهای هندسی یکنواختی فضا و زمان‌اند.',
        'حتی در کیهان‌شناسی نظری معاصر—از جمله در مدل‌های گرانش f(R) که در گروه خودمان نیز پژوهش می‌شود—جست‌وجوی تقارن‌های نوتر همچنان یکی از کارآمدترین ابزارهای تحلیلی برای یافتن پاسخ‌های دقیق است.',
      ],
    },
  },
  {
    id: 'holographic-entanglement-club',
    category: 'papers',
    categoryLabel: { en: 'Paper Club', fa: 'باشگاه مقاله' },
    date: { en: 'Oct 26, 2026', fa: '۴ آبان ۱۴۰۵' },
    readTime: { en: '5 min read', fa: '۵ دقیقه مطالعه' },
    author: { en: 'Paper Club · Physics Society', fa: 'باشگاه مقاله‌ی انجمن فیزیک' },
    title: {
      en: 'Paper Club Notes: When Entanglement Builds Geometry',
      fa: 'گزارش باشگاه مقاله: وقتی درهم‌تنیدگی هندسه‌ی فضازمان را می‌سازد',
    },
    excerpt: {
      en: 'An accessible walkthrough of holographic entanglement entropy, Ryu–Takayanagi surfaces, and why black hole interiors motivate complexity conjectures.',
      fa: 'آشنایی ساده با آنتروپی درهم‌تنیدگی هولوگرافیک، رویه‌های ریو–تاکایاناگی و این‌که چرا درون سیاه‌چاله‌ها پژوهشگران را به مفهوم پیچیدگی کوانتومی رساند.',
    },
    keyEquation: 'S(A) = Area(γ_A) / (4 G_N ħ)',
    body: {
      en: [
        'At our biweekly Paper Club, we asked a question that sounds like science fiction: could spacetime geometry emerge from quantum entanglement?',
        'Through the Ryu–Takayanagi formula in AdS/CFT holography, the entanglement entropy of a boundary region equals the minimal area of a surface dipping into the higher-dimensional bulk—linking quantum information directly to geometry.',
        'Yet entanglement alone reaches equilibrium too quickly to track what keeps growing inside a black hole’s interior. That gap sparked modern studies of holographic complexity and multipartite information, topics explored right here in Central Tehran’s theory group.',
      ],
      fa: [
        'در نشست دوهفتگی باشگاه مقاله به پرسشی پرداختیم که در نگاه نخست شبیه داستان علمی‌تخیلی است: آیا هندسه‌ی فضازمان می‌تواند از درهم‌تنیدگی کوانتومی برآمده باشد؟',
        'در چارچوب هولوگرافی AdS/CFT و فرمول ریو–تاکایاناگی، آنتروپی درهم‌تنیدگی یک ناحیه روی مرز برابر با مساحت کمینه‌ی رویه‌ای است که به درون حجم فضازمان خم می‌شود؛ پیوندی مستقیم میان اطلاعات کوانتومی و هندسه.',
        'با این حال، آنتروپی درهم‌تنیدگی برای توصیف رشد مداوم درون افق سیاه‌چاله‌ها خیلی زود به تعادل می‌رسد. همین شکاف انگیزه‌ی پژوهش‌های جدید درباره‌ی پیچیدگی هولوگرافیک و اطلاعات چندبخشی شد؛ موضوعاتی که در گروه فیزیک نظری دانشگاه خودمان نیز دنبال می‌شوند.',
      ],
    },
  },
];
