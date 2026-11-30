import { BilingualText } from '../types/i18n';

export type ResearchAreaKey =
  | 'all'
  | 'solid_state'
  | 'theoretical'
  | 'atomic'
  | 'photonics';

export interface FacultyFilterOption {
  key: ResearchAreaKey;
  label: BilingualText;
}

export interface FacultyProfileLink {
  label: BilingualText;
  url: string;
}

export interface FacultyMember {
  id: string;
  initials: {
    en: string;
    fa: string;
  };
  name: BilingualText;
  nameNote?: BilingualText;
  rank: BilingualText;
  specialtyGroup: BilingualText;
  area: Exclude<ResearchAreaKey, 'all'>;
  affiliation: BilingualText;
  education?: BilingualText;
  researchInterests?: {
    en: string[];
    fa: string[];
  };
  summary?: BilingualText;
  hIndex?: {
    value: number;
    source?: BilingualText;
  };
  metrics?: BilingualText;
  keyPapers?: string[];
  collaborators?: string;
  contact: {
    emails?: string[];
    departmentUrl?: string;
    departmentLabel: BilingualText;
    profileLinks?: FacultyProfileLink[];
  };
}

export const FACULTY_PAGE_COPY = {
  backHome: {
    en: 'Back to Physics Society',
    fa: 'بازگشت به صفحه‌ی اصلی انجمن',
  },
  title: {
    en: 'Faculty Directory',
    fa: 'اعضای هیئت علمی گروه فیزیک',
  },
  lead: {
    en: 'Faculty members of the Physics Department at Islamic Azad University, Central Tehran Branch (IAUCTB), featuring their academic ranks, research interests, key publications, and contact details.',
    fa: 'اعضای هیئت علمی گروه فیزیک دانشگاه آزاد اسلامی واحد تهران مرکز به همراه مرتبه‌ی علمی، زمینه‌های پژوهشی، مقالات شاخص و اطلاعات تماس.',
  },
  searchPlaceholder: {
    en: 'Search name, research interest, or paper...',
    fa: 'جست‌وجوی نام، زمینه‌ی پژوهشی یا مقاله...',
  },
  countLabel: {
    en: 'faculty members shown',
    fa: 'عضو هیئت علمی نمایش داده شده',
  },
  researchHeading: {
    en: 'Research Interests',
    fa: 'زمینه‌های پژوهشی',
  },
  specialtyFallbackHeading: {
    en: 'Department Specialty Group',
    fa: 'گرایش تخصصی در گروه',
  },
  educationLabel: {
    en: 'Education',
    fa: 'تحصیلات',
  },
  hIndexLabel: {
    en: 'h-index',
    fa: 'شاخص h',
  },
  metricsLabel: {
    en: 'Citations & Output',
    fa: 'استنادات و آثار',
  },
  showPapers: {
    en: 'Key papers & collaborators',
    fa: 'مقالات شاخص و همکاران',
  },
  hidePapers: {
    en: 'Hide key papers',
    fa: 'بستن مقالات شاخص',
  },
  collaboratorsLabel: {
    en: 'Collaborators',
    fa: 'همکاران پژوهشی',
  },
  contactHeading: {
    en: 'Contact & Academic Profile',
    fa: 'اطلاعات تماس و نمایه‌ی علمی',
  },
  departmentPortal: {
    en: 'Faculty of Science Portal (IAUCTB)',
    fa: 'پورتال دانشکده‌ی علوم پایه (تهران مرکز)',
  },
  copyEmail: {
    en: 'Copy',
    fa: 'کپی',
  },
  copiedEmail: {
    en: 'Copied',
    fa: 'کپی شد',
  },
  emptyState: {
    en: 'No faculty members match your current filter or search query.',
    fa: 'هیچ عضو هیئت علمی با این فیلتر یا عبارت جست‌وجو یافت نشد.',
  },
  resetFilter: {
    en: 'Show all faculty',
    fa: 'نمایش همه‌ی استادان',
  },
  collabBox: {
    title: {
      en: 'Faculty & Student Mentorship',
      fa: 'همکاری علمی و راهنمایی پژوهشی',
    },
    body: {
      en: 'Interested in inviting a professor for a weekly Physics Society seminar or discussing research supervision? Reach out via the department portal or coordinate through the society.',
      fa: 'برای دعوت از استادان جهت سخنرانی‌های هفتگی انجمن فیزیک یا گفت‌وگو درباره‌ی پروژه‌ها و پایان‌نامه‌های پژوهشی، می‌توانید از طریق پورتال دانشکده یا ایمیل انجمن هماهنگ کنید.',
    },
    cta: {
      en: 'Contact the society',
      fa: 'تماس با انجمن',
    },
  },
};

export const FACULTY_FILTERS: FacultyFilterOption[] = [
  { key: 'all', label: { en: 'All Faculty', fa: 'همه‌ی استادان' } },
  { key: 'solid_state', label: { en: 'Solid State', fa: 'فیزیک حالت جامد' } },
  { key: 'theoretical', label: { en: 'Theoretical', fa: 'فیزیک نظری' } },
  { key: 'atomic', label: { en: 'Atomic & Molecular', fa: 'اتمی و مولکولی' } },
  { key: 'photonics', label: { en: 'Photonics & Laser', fa: 'فوتونیک و لیزر' } },
];

export const FACULTY_MEMBERS: FacultyMember[] = [
  {
    id: 'jamshid-sabbaghzadeh',
    initials: { en: 'JS', fa: 'ج ص' },
    name: { en: 'Jamshid Sabbaghzadeh', fa: 'جمشید صباغ‌زاده' },
    rank: { en: 'Professor', fa: 'استاد تمام' },
    specialtyGroup: { en: 'Solid State', fa: 'فیزیک حالت جامد' },
    area: 'solid_state',
    affiliation: {
      en: 'IAU Central Tehran Branch · Chancellor, IAU Science and Research Branch',
      fa: 'عضو هیئت علمی واحد تهران مرکز · رئیس دانشگاه آزاد اسلامی واحد علوم و تحقیقات',
    },
    education: {
      en: 'BSc Physics (Sharif Univ. & Ferdowsi Univ. of Mashhad); MSc (1990) & PhD (1995) in Quantum Electronics, Texas State University, USA',
      fa: 'کارشناسی فیزیک (صنعتی شریف و فردوسی مشهد)؛ کارشناسی ارشد (۱۹۹۰) و دکتری الکترونیک کوانتومی (۱۹۹۵) از دانشگاه ایالتی تگزاس آمریکا',
    },
    researchInterests: {
      en: ['Lasers', 'Atomic & Molecular Physics', 'Cold Plasma'],
      fa: ['لیزرها', 'فیزیک اتمی و مولکولی', 'پلاسمای سرد'],
    },
    summary: {
      en: 'Chancellor of IAU Science and Research Branch; founder and former head of the Iranian National Center for Laser Science and Technology; former Dean of Basic Sciences at Central Tehran and Head of the Cold Plasma Lab. Author of 150+ papers and 2 books, supervised 50+ MSc/PhD theses, and drafted Iran’s national laser document (2004).',
      fa: 'رئیس دانشگاه آزاد اسلامی واحد علوم و تحقیقات؛ بنیان‌گذار و رئیس پیشین مرکز ملی علوم و فنون لیزر ایران؛ رئیس پیشین دانشکده‌ی علوم پایه‌ی تهران مرکز و مسئول آزمایشگاه پلاسمای سرد. دارای بیش از ۱۵۰ مقاله، ۲ کتاب، راهنمایی بیش از ۵۰ پایان‌نامه‌ی ارشد و دکتری و تدوین سند ملی لیزر ایران (۱۳۸۳).',
    },
    hIndex: {
      value: 3,
    },
    keyPapers: [
      'A Highly Sensitive Spontaneous Raman Spectrometer for the Determination of Concentrations in Gas Mixtures (with Manfred Fink, Review of Scientific Instruments, 1993)',
    ],
    collaborators: 'Manfred Fink, Malihe Ranjbaran',
    contact: {
      departmentUrl: 'https://sci.iauctb.ac.ir',
      departmentLabel: {
        en: 'IAU Central Tehran · Physics Dept.',
        fa: 'واحد تهران مرکز · گروه فیزیک',
      },
    },
  },
  {
    id: 'isa-karimzadeh',
    initials: { en: 'IK', fa: 'ع ک' },
    name: { en: 'Isa Karimzadeh', fa: 'عیسی کریم‌زاده' },
    rank: { en: 'Assistant Professor', fa: 'استادیار' },
    specialtyGroup: { en: 'Solid State', fa: 'فیزیک حالت جامد' },
    area: 'solid_state',
    affiliation: {
      en: 'Physics Department, IAU Central Tehran Branch',
      fa: 'گروه فیزیک، دانشگاه آزاد اسلامی واحد تهران مرکز',
    },
    researchInterests: {
      en: [
        'Superparamagnetic Nanoparticles',
        'Electrochemical Synthesis',
        'Thin Films',
        'TiO₂ Photocatalysis',
      ],
      fa: [
        'نانوذرات سوپرپارامغناطیس',
        'سنتز الکتروشیمیایی',
        'لایه‌های نازک',
        'فوتوکاتالیز TiO₂',
      ],
    },
    summary: {
      en: 'Active researcher in magnetic nanomaterials and electrochemical deposition; author of a book analyzing problems in Jackson’s Classical Electrodynamics.',
      fa: 'پژوهشگر فعال در حوزه‌ی نانومواد مغناطیسی و لایه‌نشانی الکتروشیمیایی؛ مؤلف کتاب تحلیل مسائل الکترودینامیک کلاسیک جکسون.',
    },
    hIndex: {
      value: 26,
      source: { en: 'ScienceDirect', fa: 'ساینس‌دایرکت' },
    },
    metrics: {
      en: 'ScienceDirect: 1,805 citations · 58 documents (Google Scholar ~1,309 citations)',
      fa: 'ساینس‌دایرکت: ۱۸۰۵ استناد · ۵۸ مقاله (گوگل اسکالر حدود ۱۳۰۹ استناد)',
    },
    keyPapers: [
      'Fe3O4 coated with vitamin C and sucrose (Materials Letters, 2017 — 74 citations)',
      'Fe3O4 coated with polyethyleneimine by cathodic deposition (Current Nanoscience, 2017 — 70 citations)',
      'Mn2+-doped Fe3O4 nanoparticles (J. Mater. Sci.: Mater. Electron., 2017 — 63 citations)',
      'Porous CoNi2O4 energy-storage electrode derived from Co,Ni-MOF (Journal of Nanostructures)',
    ],
    contact: {
      emails: ['isa.karimzadeh@gmail.com'],
      departmentUrl: 'https://sci.iauctb.ac.ir',
      departmentLabel: {
        en: 'IAU Central Tehran · Physics Dept.',
        fa: 'واحد تهران مرکز · گروه فیزیک',
      },
      profileLinks: [
        {
          label: { en: 'IAU Scimet', fa: 'علم‌سنجی' },
          url: 'https://scimet.iau.ir/ISA_Karimzadeh',
        },
        {
          label: { en: 'Google Scholar', fa: 'گوگل اسکالر' },
          url: 'https://scholar.google.com/citations?user=uuViEdQAAAAJ',
        },
        {
          label: { en: 'Scopus', fa: 'اسکوپوس' },
          url: 'https://www.scopus.com/authid/detail.url?authorId=57188515200',
        },
        {
          label: { en: 'ORCID', fa: 'ORCID' },
          url: 'https://orcid.org/0000-0001-6658-190X',
        },
        {
          label: { en: 'ResearchGate', fa: 'ریسرچ‌گیت' },
          url: 'https://www.researchgate.net/profile/Isa-Karimzadeh',
        },
      ],
    },
  },
  {
    id: 'babak-vakili',
    initials: { en: 'BV', fa: 'ب و' },
    name: { en: 'Babak Vakili', fa: 'بابک وکیلی' },
    rank: { en: 'Professor', fa: 'استاد تمام' },
    specialtyGroup: { en: 'Theoretical', fa: 'فیزیک نظری' },
    area: 'theoretical',
    affiliation: {
      en: 'Physics Department, IAU Central Tehran Branch',
      fa: 'گروه فیزیک، دانشگاه آزاد اسلامی واحد تهران مرکز',
    },
    researchInterests: {
      en: [
        'Quantum Cosmology',
        'Noncommutative & Minimal-Length Cosmology',
        'Noether Symmetry',
      ],
      fa: [
        'کیهان‌شناسی کوانتومی',
        'کیهان‌شناسی ناجابه‌جا و طول کمینه',
        'تقارن نوتر',
      ],
    },
    summary: {
      en: 'Theoretical physicist specializing in quantum cosmology, modified gravity, and generalized uncertainty principles; previously served as Head of the BSc Physics Group at Central Tehran.',
      fa: 'فیزیک‌دان نظری متخصص در کیهان‌شناسی کوانتومی، گرانش تعمیم‌یافته و اصل عدم قطعیت تعمیم‌یافته؛ مدیر پیشین گروه کارشناسی فیزیک واحد تهران مرکز.',
    },
    hIndex: {
      value: 20,
      source: { en: 'ScienceDirect', fa: 'ساینس‌دایرکت' },
    },
    metrics: {
      en: 'Google Scholar ~1,530 citations · ScienceDirect: 1,071 citations · 62 documents',
      fa: 'گوگل اسکالر حدود ۱۵۳۰ استناد · ساینس‌دایرکت: ۱۰۷۱ استناد · ۶۲ مقاله',
    },
    keyPapers: [
      'Noether symmetry in f(R) cosmology (Phys. Lett. B, 2008 — 140 citations)',
      'Noether symmetric f(R) quantum cosmology and its classical correlations (88 citations)',
      'Dilaton cosmology, noncommutativity, and generalized uncertainty principle (Phys. Rev. D, 2008 — 64 citations)',
      'Generalized uncertainty principle in Bianchi type I quantum cosmology (with H. R. Sepangi — 61 citations)',
    ],
    collaborators: 'H. R. Sepangi, N. Khosravi (Shahid Beheshti University)',
    contact: {
      emails: ['b.vakili@iauctb.ac.ir'],
      departmentUrl: 'https://sci.iauctb.ac.ir',
      departmentLabel: {
        en: 'IAU Central Tehran · Physics Dept.',
        fa: 'واحد تهران مرکز · گروه فیزیک',
      },
      profileLinks: [
        {
          label: { en: 'IAU Scimet', fa: 'علم‌سنجی' },
          url: 'https://scimet.iau.ir/Babak_Vakili',
        },
        {
          label: { en: 'Google Scholar', fa: 'گوگل اسکالر' },
          url: 'https://scholar.google.com/citations?user=go7awpUAAAAJ',
        },
        {
          label: { en: 'Scopus', fa: 'اسکوپوس' },
          url: 'https://www.scopus.com/authid/detail.url?authorId=6601998162',
        },
        {
          label: { en: 'ORCID', fa: 'ORCID' },
          url: 'https://orcid.org/0000-0003-4316-0234',
        },
        {
          label: { en: 'ResearchGate', fa: 'ریسرچ‌گیت' },
          url: 'https://www.researchgate.net/profile/Babak-Vakili-2',
        },
      ],
    },
  },
  {
    id: 'salimeh-kimiagar',
    initials: { en: 'SK', fa: 'س ک' },
    name: { en: 'Salimeh Kimiagar', fa: 'سلیمه کیمیاگر' },
    rank: { en: 'Professor', fa: 'استاد تمام' },
    specialtyGroup: { en: 'Solid State', fa: 'فیزیک حالت جامد' },
    area: 'solid_state',
    affiliation: {
      en: 'Nano Research Lab Lead, Physics Department, IAU Central Tehran Branch',
      fa: 'مسئول آزمایشگاه تحقیقاتی نانو، گروه فیزیک واحد تهران مرکز',
    },
    education: {
      en: 'BSc Physics (1989) & MSc Physics (1993), University of Tehran; PhD Physics (2007), IAU Science and Research Branch',
      fa: 'کارشناسی (۱۳۶۸) و کارشناسی ارشد فیزیک (۱۳۷۲) از دانشگاه تهران؛ دکتری فیزیک (۱۳۸۶) از واحد علوم و تحقیقات',
    },
    researchInterests: {
      en: ['Graphene Oxide', 'MoS₂ Nanosheets', 'Nonlinear Optics', 'Gas Sensors'],
      fa: ['گرافن اکساید', 'نانورقه‌های MoS₂', 'اپتیک غیرخطی', 'حسگرهای گازی'],
    },
    summary: {
      en: 'Joined IAU Central Tehran full-time in 1997; leads the Nano Research Lab and served on the Graduate Studies Council. Named Top Researcher in 2013 (1392); translated 3 books and led multiple funded projects.',
      fa: 'عضو هیئت علمی تمام‌وقت تهران مرکز از ۱۳۷۶؛ مسئول آزمایشگاه پژوهشی نانو و عضو شورای تحصیلات تکمیلی. پژوهشگر برتر سال ۱۳۹۲، مترجم ۳ کتاب و مجری طرح‌های پژوهشی متعدد.',
    },
    hIndex: {
      value: 11,
      source: { en: 'IAU Scimet', fa: 'علم‌سنجی دانشگاه آزاد' },
    },
    metrics: {
      en: 'Google Scholar ~1,266 citations · IAU Scimet: 487 citations · 47 papers',
      fa: 'گوگل اسکالر حدود ۱۲۶۶ استناد · علم‌سنجی دانشگاه آزاد: ۴۸۷ استناد · ۴۷ مقاله',
    },
    keyPapers: [
      'UV-activated coal-mine gas sensor (Scientific Reports, 2018)',
      'Few-layer MoS2 by laser irradiation (Crystals, 2020)',
      'Laser-assisted hydrothermal MoS2 nanosheets (Optik, 2023)',
      'Pulsed-laser reduction of graphene oxide suspensions',
      'Tetracycline adsorption onto graphene oxide',
    ],
    collaborators: 'Naser Zare Dehnavi',
    contact: {
      emails: ['s_kimiagar@iauctb.ac.ir'],
      departmentUrl: 'https://sci.iauctb.ac.ir',
      departmentLabel: {
        en: 'IAU Central Tehran · Physics Dept.',
        fa: 'واحد تهران مرکز · گروه فیزیک',
      },
      profileLinks: [
        {
          label: { en: 'IAU Scimet', fa: 'علم‌سنجی' },
          url: 'https://scimet.iau.ir/Salimeh_Kimiagar',
        },
        {
          label: { en: 'Google Scholar', fa: 'گوگل اسکالر' },
          url: 'https://scholar.google.com/citations?user=jhlec8AAAAAJ',
        },
        {
          label: { en: 'Scopus', fa: 'اسکوپوس' },
          url: 'https://www.scopus.com/authid/detail.url?authorId=23972730900',
        },
        {
          label: { en: 'Web of Science', fa: 'وب آو ساینس' },
          url: 'https://www.webofscience.com/wos/author/record/X-5772-2018',
        },
        {
          label: { en: 'ORCID', fa: 'ORCID' },
          url: 'https://orcid.org/0000-0002-5818-0337',
        },
        {
          label: { en: 'ResearchGate', fa: 'ریسرچ‌گیت' },
          url: 'https://www.researchgate.net/profile/Salimeh-Kimiagar',
        },
      ],
    },
  },
  {
    id: 'mohammad-reza-tanhaei-ahari',
    initials: { en: 'MT', fa: 'م ت' },
    name: { en: 'Mohammad Reza Tanhaei Ahari', fa: 'محمدرضا تنهایی اهری' },
    rank: { en: 'Professor', fa: 'استاد تمام' },
    specialtyGroup: { en: 'Theoretical', fa: 'فیزیک نظری' },
    area: 'theoretical',
    affiliation: {
      en: 'IAU Central Tehran Branch · Resident Researcher, IPM School of Physics (2014–2022)',
      fa: 'واحد تهران مرکز · پژوهشگر مقیم پژوهشکده‌ی فیزیک پژوهشگاه دانش‌های بنیادی (IPM) ۱۳۹۳–۱۴۰۱',
    },
    researchInterests: {
      en: [
        'Holographic Entanglement & Complexity',
        'de Sitter Space',
        'Black Hole Interiors',
      ],
      fa: [
        'درهم‌تنیدگی و پیچیدگی هولوگرافیک',
        'فضای دوسیتر',
        'درون سیاه‌چاله‌ها',
      ],
    },
    summary: {
      en: 'Theoretical physicist working on AdS/CFT holography, quantum information in gravity, and quasinormal modes; long-term Resident Researcher at IPM School of Physics.',
      fa: 'فیزیک‌دان نظری در زمینه‌ی هولوگرافی AdS/CFT، اطلاعات کوانتومی در گرانش و مدهای شبه‌بهنجار؛ پژوهشگر مقیم دیرینه در پژوهشکده‌ی فیزیک IPM.',
    },
    hIndex: {
      value: 17,
      source: { en: 'Google Scholar', fa: 'گوگل اسکالر' },
    },
    metrics: {
      en: 'Google Scholar ~782 citations',
      fa: 'گوگل اسکالر حدود ۷۸۲ استناد',
    },
    keyPapers: [
      'On the time evolution of holographic n-partite information (JHEP, 2015 — 62 citations)',
      'On the monogamy of holographic n-partite information (Phys. Rev. D, 2016 — 33 citations)',
      'Complexity and near extremal charged black branes (Annals of Physics, 2021 — 31 citations)',
      'Quasinormal modes in de Sitter space: plane wave method (Phys. Rev. D, 2014)',
      'Complexity growth following multiple shocks (Phys. Lett. B, 2019)',
    ],
    collaborators: 'Tahereh Hamedi, H. Bagheri, F. Tavakoli, M. Salem, F. Nooralishahi',
    contact: {
      emails: ['mtanhayi@ipm.ir', 'm_tanhayi@iauctb.ac.ir'],
      departmentUrl: 'https://sci.iauctb.ac.ir',
      departmentLabel: {
        en: 'IAU Central Tehran · Physics Dept.',
        fa: 'واحد تهران مرکز · گروه فیزیک',
      },
      profileLinks: [
        {
          label: { en: 'IAU Scimet', fa: 'علم‌سنجی' },
          url: 'https://scimet.iau.ir/MohammadReza_Tanhayi',
        },
        {
          label: { en: 'Google Scholar', fa: 'گوگل اسکالر' },
          url: 'https://scholar.google.com/citations?user=vSJBe74AAAAJ',
        },
        {
          label: { en: 'ORCID', fa: 'ORCID' },
          url: 'https://orcid.org/0000-0003-0907-4842',
        },
      ],
    },
  },
  {
    id: 'hassan-zeinali',
    initials: { en: 'HZ', fa: 'ح ز' },
    name: { en: 'Hassan (Hossein) Zeinali', fa: 'حسن (حسین) زینلی' },
    rank: { en: 'Assistant Professor', fa: 'استادیار' },
    specialtyGroup: { en: 'Solid State', fa: 'فیزیک حالت جامد' },
    area: 'solid_state',
    affiliation: {
      en: 'Physics Department, IAU Central Tehran Branch',
      fa: 'گروه فیزیک، دانشگاه آزاد اسلامی واحد تهران مرکز',
    },
    researchInterests: {
      en: [
        'FePt Magnetic Nanoparticles & Core-Shell Structures',
        'Semiconductor Nanostructures for Solar Cells',
        'Uranyl & Copper-Ion Sensors',
      ],
      fa: [
        'نانوذرات مغناطیسی FePt و ساختارهای هسته-پوسته',
        'نانوساختارهای نیمه‌رسانا برای سلول‌های خورشیدی',
        'حسگرهای یونی اورانیل و مس',
      ],
    },
    summary: {
      en: 'Synthesizes FePt/Fe₃O₄/Cu₂O/ZnO magnetic core-shell nanoparticles via polyol and sol-gel routes, as well as sulfide nanostructures for photovoltaic and chemical sensing applications.',
      fa: 'پژوهشگر سنتز نانوذرات مغناطیسی هسته-پوسته (FePt و اکسیدهای فلزی) به روش پلی‌ال و سل-ژل، و نانوساختارهای نیمه‌رسانا برای سلول‌های خورشیدی و حسگرها.',
    },
    hIndex: {
      value: 8,
      source: { en: 'Scopus', fa: 'اسکوپوس' },
    },
    metrics: {
      en: 'Scopus: 22 documents · 261 citations · G-index 15 · i10-index 7 (WoS: 18 docs · Scholar: 23 docs)',
      fa: 'اسکوپوس: ۲۲ مقاله · ۲۶۱ استناد · شاخص G معادل ۱۵ · i10 معادل ۷',
    },
    keyPapers: [
      'Uranyl sensor based on FePt/ZnIn2S4 core-shell nanostructures (Arabian J. Chem., 2020)',
      'FePt/CuInS2 magneto-optical core-shell nanostructures in copper ion sensing (Sensors and Actuators B, 2018)',
      'Electro-magneto temperature-dependent vibration analysis of FG-CNT-reinforced piezoelectric shells (Mech. Adv. Mater. Struct., 2018)',
      'ZnIn2S4 and CdIn2S4 nanostructures for solar cells (Materials Letters, 2017)',
      'Bi/Bi2S3 nanocomposite through polyol method (Materials Letters, 2015)',
    ],
    collaborators: 'S. A. Sebt, S. M. Hosseinpour-Mashkani, H. Arabi, Y. Azizian-Kalandaragh',
    contact: {
      departmentUrl: 'https://sci.iauctb.ac.ir',
      departmentLabel: {
        en: 'IAU Central Tehran · Physics Dept.',
        fa: 'واحد تهران مرکز · گروه فیزیک',
      },
      profileLinks: [
        {
          label: { en: 'IAU Scimet', fa: 'علم‌سنجی' },
          url: 'https://scimet.iau.ir/Hossein_Zeinali',
        },
        {
          label: { en: 'Google Scholar', fa: 'گوگل اسکالر' },
          url: 'https://scholar.google.com/citations?user=pQIRw5kAAAAJ',
        },
        {
          label: { en: 'ORCID', fa: 'ORCID' },
          url: 'https://orcid.org/0009-0001-1634-6394',
        },
        {
          label: { en: 'Scopus', fa: 'اسکوپوس' },
          url: 'https://www.scopus.com/authid/detail.uri?authorId=36941582600',
        },
      ],
    },
  },
  {
    id: 'naser-zare-dehnavi',
    initials: { en: 'NZ', fa: 'ن ز' },
    name: { en: 'Naser Zare Dehnavi', fa: 'ناصر زارع دهنوی' },
    rank: {
      en: 'Assistant Professor · Head of BSc Physics Group',
      fa: 'استادیار · مدیر گروه کارشناسی فیزیک',
    },
    specialtyGroup: { en: 'Solid State', fa: 'فیزیک حالت جامد' },
    area: 'solid_state',
    affiliation: {
      en: 'Head of BSc Physics Group, IAU Central Tehran Branch',
      fa: 'مدیر گروه کارشناسی فیزیک، دانشگاه آزاد اسلامی واحد تهران مرکز',
    },
    education: {
      en: 'PhD in Solid State Physics',
      fa: 'دکتری فیزیک حالت جامد',
    },
    researchInterests: {
      en: ['Solid State Physics (DFT)', 'Dark Energy Models'],
      fa: ['فیزیک حالت جامد (DFT)', 'مدل‌های انرژی تاریک'],
    },
    summary: {
      en: 'Head of the undergraduate Physics Group at IAU Central Tehran; conducts density functional theory (DFT) studies of doped nanotubes alongside cosmological dark energy modeling.',
      fa: 'مدیر گروه کارشناسی فیزیک واحد تهران مرکز؛ پژوهش در حوزه‌ی محاسبات نظریه‌ی تابعی چگالی (DFT) برای نانولوله‌ها و مدل‌های انرژی تاریک.',
    },
    hIndex: {
      value: 11,
    },
    keyPapers: [
      'DFT study of hydrogen in SiC:Mn nanotubes (Silicon, 2020 — with Salimeh Kimiagar)',
      'A Modified Dark Energy Model and Quintessence (Int. J. Theor. Phys., 2013 — with Fathi and Tavakoli)',
    ],
    collaborators: 'Salimeh Kimiagar, Farhad Tavakoli, Fathi',
    contact: {
      emails: ['Nas.Zaredehnavi@iauctb.ac.ir'],
      departmentUrl: 'https://sci.iauctb.ac.ir',
      departmentLabel: {
        en: 'IAU Central Tehran · Physics Dept.',
        fa: 'واحد تهران مرکز · گروه فیزیک',
      },
      profileLinks: [
        {
          label: { en: 'IAU Scimet', fa: 'علم‌سنجی' },
          url: 'https://scimet.iau.ir/Nasser_ZareDehnavi',
        },
        {
          label: { en: 'Google Scholar', fa: 'گوگل اسکالر' },
          url: 'https://scholar.google.com/citations?user=OU4bBZwAAAAJ',
        },
        {
          label: { en: 'Scopus', fa: 'اسکوپوس' },
          url: 'https://www.scopus.com/authid/detail.url?authorId=55779249200',
        },
        {
          label: { en: 'ORCID', fa: 'ORCID' },
          url: 'https://orcid.org/0000-0003-4432-5133',
        },
        {
          label: { en: 'ResearchGate', fa: 'ریسرچ‌گیت' },
          url: 'https://www.researchgate.net/profile/Nasser-Dehnavi',
        },
      ],
    },
  },
  {
    id: 'mahsa-fakharpour',
    initials: { en: 'MF', fa: 'م ف' },
    name: { en: 'Mahsa Fakharpour', fa: 'مهسا فخارپور' },
    rank: { en: 'Assistant Professor', fa: 'استادیار' },
    specialtyGroup: { en: 'Solid State', fa: 'فیزیک حالت جامد' },
    area: 'solid_state',
    affiliation: {
      en: 'Physics Department, IAU Central Tehran Branch',
      fa: 'گروه فیزیک، دانشگاه آزاد اسلامی واحد تهران مرکز',
    },
    researchInterests: {
      en: ['Nanostructures', 'Thin Films', 'Solid-State Physics'],
      fa: ['نانوساختارها', 'لایه‌های نازک', 'فیزیک حالت جامد'],
    },
    hIndex: {
      value: 10,
    },
    metrics: {
      en: 'Google Scholar ~202 citations',
      fa: 'گوگل اسکالر حدود ۲۰۲ استناد',
    },
    keyPapers: [
      'Fractal analysis of sculptured Mn-based nanostructures (Phys. Lett. A, 2023)',
      'Manganese oxide pyramidal nanostructure band gap (J. Modern Optics, 2022)',
      'Self-cleaning Ag-TiO2 nanofilms on ceramic tiles (2022)',
      'Al zigzag thin films (Applied Physics A, 2020)',
    ],
    contact: {
      departmentUrl: 'https://sci.iauctb.ac.ir',
      departmentLabel: {
        en: 'IAU Central Tehran · Physics Dept.',
        fa: 'واحد تهران مرکز · گروه فیزیک',
      },
    },
  },
  {
    id: 'ali-asghar-khakpour',
    initials: { en: 'AK', fa: 'ع خ' },
    name: { en: 'Ali Asghar Khakpour', fa: 'علی‌اصغر خاکپور' },
    rank: { en: 'Instructor / Lecturer', fa: 'مربی' },
    specialtyGroup: { en: 'Atomic & Molecular', fa: 'اتمی و مولکولی' },
    area: 'atomic',
    affiliation: {
      en: 'Physics Department, IAU Central Tehran Branch',
      fa: 'گروه فیزیک، دانشگاه آزاد اسلامی واحد تهران مرکز',
    },
    researchInterests: {
      en: ['Nanophysics', 'Nano-Optics', 'Lasers'],
      fa: ['نانوفیزیک', 'نانواپتیک', 'لیزر'],
    },
    hIndex: {
      value: 7,
    },
    metrics: {
      en: '~83 citations',
      fa: 'حدود ۸۳ استناد',
    },
    contact: {
      departmentUrl: 'https://sci.iauctb.ac.ir',
      departmentLabel: {
        en: 'IAU Central Tehran · Physics Dept.',
        fa: 'واحد تهران مرکز · گروه فیزیک',
      },
    },
  },
  {
    id: 'farhad-tavakoli',
    initials: { en: 'FT', fa: 'ف ت' },
    name: { en: 'Farhad Tavakoli', fa: 'فرهاد توکلی' },
    rank: { en: 'Instructor / Lecturer', fa: 'مربی' },
    specialtyGroup: { en: 'Solid State', fa: 'فیزیک حالت جامد' },
    area: 'solid_state',
    affiliation: {
      en: 'Physics Department, IAU Central Tehran Branch',
      fa: 'گروه فیزیک، دانشگاه آزاد اسلامی واحد تهران مرکز',
    },
    researchInterests: {
      en: ['Condensed Matter', 'Spintronics', 'Casimir Effects'],
      fa: ['ماده‌ی چگال', 'اسپینترونیک', 'اثر کازیمیر'],
    },
    hIndex: {
      value: 3,
    },
    metrics: {
      en: '~22 citations',
      fa: 'حدود ۲۲ استناد',
    },
    keyPapers: [
      'Spin polarization via the Rashba effect (J. Comput. Electron., 2021)',
      'Spin-resolved transport in an MoS2 superlattice (Eur. Phys. J. B, 2019)',
      'A Modified Dark Energy Model and Quintessence (Int. J. Theor. Phys., 2013 — with Zare Dehnavi and Fathi)',
    ],
    collaborators: 'M. R. Tanhaei Ahari, Naser Zare Dehnavi, Fathi',
    contact: {
      emails: ['f_tavakoli@iauctb.ac.ir'],
      departmentUrl: 'https://sci.iauctb.ac.ir',
      departmentLabel: {
        en: 'IAU Central Tehran · Physics Dept.',
        fa: 'واحد تهران مرکز · گروه فیزیک',
      },
      profileLinks: [
        {
          label: { en: 'IAU Scimet', fa: 'علم‌سنجی' },
          url: 'https://scimet.iau.ir/Farhad_Tavakoli',
        },
        {
          label: { en: 'Google Scholar', fa: 'گوگل اسکالر' },
          url: 'https://scholar.google.com/citations?user=kP6sjD8AAAAJ',
        },
        {
          label: { en: 'Scopus', fa: 'اسکوپوس' },
          url: 'https://www.scopus.com/authid/detail.url?authorId=55778199200',
        },
        {
          label: { en: 'Web of Science', fa: 'وب آو ساینس' },
          url: 'https://www.webofscience.com/wos/author/record/AK-1001-2021',
        },
        {
          label: { en: 'ORCID', fa: 'ORCID' },
          url: 'https://orcid.org/0000-0003-2692-1222',
        },
        {
          label: { en: 'ResearchGate', fa: 'ریسرچ‌گیت' },
          url: 'https://www.researchgate.net/profile/Farhad-Tavakoli',
        },
      ],
    },
  },
  {
    id: 'babak-zamani',
    initials: { en: 'BZ', fa: 'ب ز' },
    name: { en: 'Babak Zamani', fa: 'بابک زمانی' },
    rank: { en: 'Instructor / Lecturer', fa: 'مربی' },
    specialtyGroup: { en: 'Theoretical', fa: 'فیزیک نظری' },
    area: 'theoretical',
    affiliation: {
      en: 'IAU Central Tehran Branch (Technical & Engineering / Physics)',
      fa: 'دانشگاه آزاد اسلامی واحد تهران مرکز',
    },
    researchInterests: {
      en: ['Neutron Physics', 'Philosophy of Physics'],
      fa: ['فیزیک نوترون', 'فلسفه‌ی فیزیک'],
    },
    hIndex: {
      value: 2,
    },
    metrics: {
      en: '7 citations',
      fa: '۷ استناد',
    },
    contact: {
      departmentUrl: 'https://sci.iauctb.ac.ir',
      departmentLabel: {
        en: 'IAU Central Tehran · Physics Dept.',
        fa: 'واحد تهران مرکز · گروه فیزیک',
      },
    },
  },
  {
    id: 'hamid-reza-shirvani-mahdavi',
    initials: { en: 'HS', fa: 'ح ش' },
    name: { en: 'Hamid Reza Shirvani Mahdavi', fa: 'حمیدرضا شیروانی مهدوی' },
    rank: { en: 'Assistant Professor', fa: 'استادیار' },
    specialtyGroup: { en: 'Photonics', fa: 'فوتونیک' },
    area: 'photonics',
    affiliation: {
      en: 'Physics Department, IAU Central Tehran Branch',
      fa: 'گروه فیزیک، دانشگاه آزاد اسلامی واحد تهران مرکز',
    },
    researchInterests: {
      en: ['Lasers', 'UV Sensors', 'Laser Plasma Spectroscopy'],
      fa: ['لیزرها', 'حسگرهای فرابنفش', 'طیف‌سنجی پلاسمای لیزری'],
    },
    keyPapers: [
      'UV sensors based on Ti/Zr-doped ZnO (JTAP, 2021)',
      'Combined laser dyes in cholesteric liquid crystal lasers (JTAP, 2019)',
      'Calcium evaluation of fingernails by laser plasma spectroscopy (JTAP, 2018)',
      'He-Ne laser frequency stabilization (JTAP, 2016)',
    ],
    collaborators: 'Nader Madani Mashaei, Asl Soleimani',
    contact: {
      departmentUrl: 'https://sci.iauctb.ac.ir',
      departmentLabel: {
        en: 'IAU Central Tehran · Physics Dept.',
        fa: 'واحد تهران مرکز · گروه فیزیک',
      },
    },
  },
  {
    id: 'malihe-ranjbaran',
    initials: { en: 'MR', fa: 'م ر' },
    name: { en: 'Malihe Ranjbaran', fa: 'ملیحه رنجبران' },
    rank: { en: 'Assistant Professor', fa: 'استادیار' },
    specialtyGroup: { en: 'Photonics', fa: 'فوتونیک' },
    area: 'photonics',
    affiliation: {
      en: 'Physics Department, IAU Central Tehran Branch',
      fa: 'گروه فیزیک، دانشگاه آزاد اسلامی واحد تهران مرکز',
    },
    researchInterests: {
      en: ['Nanoparticles', 'Laser Biomedical Applications'],
      fa: ['نانوذرات', 'کاربردهای زیست‌پزشکی لیزر'],
    },
    keyPapers: [
      'Silver nanoparticles plus green laser against MRSA (first author, with J. Sabbaghzadeh)',
    ],
    collaborators: 'Jamshid Sabbaghzadeh',
    contact: {
      departmentUrl: 'https://sci.iauctb.ac.ir',
      departmentLabel: {
        en: 'IAU Central Tehran · Physics Dept.',
        fa: 'واحد تهران مرکز · گروه فیزیک',
      },
    },
  },
  {
    id: 'farshid-nooralishahi',
    initials: { en: 'FN', fa: 'ف ن' },
    name: { en: 'Farshid Nooralishahi', fa: 'فرشید نورعلیشاهی' },
    rank: { en: 'Instructor / Lecturer', fa: 'مربی' },
    specialtyGroup: { en: 'Solid State', fa: 'فیزیک حالت جامد' },
    area: 'solid_state',
    affiliation: {
      en: 'IAU Central Tehran Branch · Plasma Physics Research Center (SRBIAU)',
      fa: 'واحد تهران مرکز · مرکز تحقیقات فیزیک پلاسما (علوم و تحقیقات)',
    },
    researchInterests: {
      en: ['Plasma Physics', 'Atomic Physics'],
      fa: ['فیزیک پلاسما', 'فیزیک اتمی'],
    },
    keyPapers: [
      'Stark effect and numerical method in sodium’s atom (2015)',
      'Magnetized electron-positron plasma, new mode, stability conditions (with M. Salem and M. R. Tanhayi, J. Theor. Appl. Phys.)',
    ],
    collaborators: 'Mohammad Salem, M. R. Tanhaei Ahari',
    contact: {
      departmentUrl: 'https://sci.iauctb.ac.ir',
      departmentLabel: {
        en: 'IAU Central Tehran · Physics Dept.',
        fa: 'واحد تهران مرکز · گروه فیزیک',
      },
    },
  },
  {
    id: 'vahid-ghaffari',
    initials: { en: 'VG', fa: 'و غ' },
    name: { en: 'Vahid Ghaffari', fa: 'وحید غفاری' },
    rank: { en: 'Instructor / Lecturer', fa: 'مربی' },
    specialtyGroup: { en: 'Atomic & Molecular', fa: 'اتمی و مولکولی' },
    area: 'atomic',
    affiliation: {
      en: 'Physics Department, IAU Central Tehran Branch',
      fa: 'گروه فیزیک، دانشگاه آزاد اسلامی واحد تهران مرکز',
    },
    researchInterests: {
      en: ['First-Principles Electronic Structure', 'Graphene & 2D Materials'],
      fa: ['محاسبات اصول اولیه ساختار الکترونی', 'گرافن و مواد دوبعدی'],
    },
    keyPapers: [
      'First-principles study comparing graphene on hBN with graphane (Eur. Phys. J. B, 2013)',
    ],
    contact: {
      departmentUrl: 'https://sci.iauctb.ac.ir',
      departmentLabel: {
        en: 'IAU Central Tehran · Physics Dept.',
        fa: 'واحد تهران مرکز · گروه فیزیک',
      },
    },
  },
  {
    id: 'nader-madani-mashaei',
    initials: { en: 'NM', fa: 'ن م' },
    name: { en: 'Nader Madani Mashaei', fa: 'نادر مدنی مشائی' },
    rank: { en: 'Instructor / Lecturer', fa: 'مربی' },
    specialtyGroup: { en: 'Solid State', fa: 'فیزیک حالت جامد' },
    area: 'solid_state',
    affiliation: {
      en: 'Physics Department, IAU Central Tehran Branch',
      fa: 'گروه فیزیک، دانشگاه آزاد اسلامی واحد تهران مرکز',
    },
    researchInterests: {
      en: ['ZnO UV Sensors', 'Solid-State Devices'],
      fa: ['حسگرهای فرابنفش ZnO', 'ادوات حالت جامد'],
    },
    keyPapers: [
      'ZnO UV sensor study (2021, with Asl Soleimani and Shirvani-Mahdavi)',
    ],
    collaborators: 'Asl Soleimani, Hamid Reza Shirvani Mahdavi',
    contact: {
      departmentUrl: 'https://sci.iauctb.ac.ir',
      departmentLabel: {
        en: 'IAU Central Tehran · Physics Dept.',
        fa: 'واحد تهران مرکز · گروه فیزیک',
      },
    },
  },
  {
    id: 'fahimeh-abri-tani',
    initials: { en: 'FA', fa: 'ف ا' },
    name: { en: 'Fahimeh Abri Tani', fa: 'فهیمه ابری تانی' },
    rank: { en: 'Associate Professor', fa: 'دانشیار' },
    specialtyGroup: { en: 'Solid State', fa: 'فیزیک حالت جامد' },
    area: 'solid_state',
    affiliation: {
      en: 'Physics Department, IAU Central Tehran Branch',
      fa: 'گروه فیزیک، دانشگاه آزاد اسلامی واحد تهران مرکز',
    },
    contact: {
      departmentUrl: 'https://sci.iauctb.ac.ir',
      departmentLabel: {
        en: 'IAU Central Tehran · Physics Dept.',
        fa: 'واحد تهران مرکز · گروه فیزیک',
      },
    },
  },
  {
    id: 'vahideh-mohaddesi',
    initials: { en: 'VM', fa: 'و م' },
    name: { en: 'Vahideh Mohaddesi', fa: 'وحیده محدثی' },
    rank: { en: 'Assistant Professor', fa: 'استادیار' },
    specialtyGroup: { en: 'Photonics', fa: 'فوتونیک' },
    area: 'photonics',
    affiliation: {
      en: 'Physics Department, IAU Central Tehran Branch',
      fa: 'گروه فیزیک، دانشگاه آزاد اسلامی واحد تهران مرکز',
    },
    contact: {
      departmentUrl: 'https://sci.iauctb.ac.ir',
      departmentLabel: {
        en: 'IAU Central Tehran · Physics Dept.',
        fa: 'واحد تهران مرکز · گروه فیزیک',
      },
    },
  },
  {
    id: 'saeed-azadian',
    initials: { en: 'SA', fa: 'س آ' },
    name: { en: 'Saeed Azadian', fa: 'سعید آزادیان' },
    rank: { en: 'Assistant Professor', fa: 'استادیار' },
    specialtyGroup: { en: 'Photonics', fa: 'فوتونیک' },
    area: 'photonics',
    affiliation: {
      en: 'Physics Department, IAU Central Tehran Branch',
      fa: 'گروه فیزیک، دانشگاه آزاد اسلامی واحد تهران مرکز',
    },
    contact: {
      departmentUrl: 'https://sci.iauctb.ac.ir',
      departmentLabel: {
        en: 'IAU Central Tehran · Physics Dept.',
        fa: 'واحد تهران مرکز · گروه فیزیک',
      },
    },
  },
  {
    id: 'hamid-akhratdoust',
    initials: { en: 'HA', fa: 'ح آ' },
    name: { en: 'Hamid Akhratdoust', fa: 'حمید آخرت‌دوست' },
    rank: { en: 'Assistant Professor', fa: 'استادیار' },
    specialtyGroup: { en: 'Optics & Laser', fa: 'اپتیک و لیزر' },
    area: 'photonics',
    affiliation: {
      en: 'Physics Department, IAU Central Tehran Branch',
      fa: 'گروه فیزیک، دانشگاه آزاد اسلامی واحد تهران مرکز',
    },
    contact: {
      departmentUrl: 'https://sci.iauctb.ac.ir',
      departmentLabel: {
        en: 'IAU Central Tehran · Physics Dept.',
        fa: 'واحد تهران مرکز · گروه فیزیک',
      },
    },
  },
  {
    id: 'reza-bashirian',
    initials: { en: 'RB', fa: 'ر ب' },
    name: { en: 'Reza Bashirian', fa: 'رضا بشیریان' },
    rank: { en: 'Instructor / Lecturer', fa: 'مربی' },
    specialtyGroup: { en: 'Solid State', fa: 'فیزیک حالت جامد' },
    area: 'solid_state',
    affiliation: {
      en: 'Physics Department, IAU Central Tehran Branch',
      fa: 'گروه فیزیک، دانشگاه آزاد اسلامی واحد تهران مرکز',
    },
    contact: {
      departmentUrl: 'https://sci.iauctb.ac.ir',
      departmentLabel: {
        en: 'IAU Central Tehran · Physics Dept.',
        fa: 'واحد تهران مرکز · گروه فیزیک',
      },
    },
  },
  {
    id: 'amirsina-mojir-sheibani',
    initials: { en: 'AS', fa: 'ا م' },
    name: { en: 'Amirsina Mojir Sheibani', fa: 'امیرسینا مجیر شیبانی' },
    rank: { en: 'Instructor / Lecturer', fa: 'مربی' },
    specialtyGroup: { en: 'Solid State', fa: 'فیزیک حالت جامد' },
    area: 'solid_state',
    affiliation: {
      en: 'Physics Department, IAU Central Tehran Branch',
      fa: 'گروه فیزیک، دانشگاه آزاد اسلامی واحد تهران مرکز',
    },
    contact: {
      departmentUrl: 'https://sci.iauctb.ac.ir',
      departmentLabel: {
        en: 'IAU Central Tehran · Physics Dept.',
        fa: 'واحد تهران مرکز · گروه فیزیک',
      },
    },
  },
  {
    id: 'babak-siami',
    initials: { en: 'BS', fa: 'ب ص' },
    name: { en: 'Babak Siami', fa: 'بابک صیامی' },
    rank: { en: 'Instructor / Lecturer', fa: 'مربی' },
    specialtyGroup: { en: 'Atomic & Molecular', fa: 'اتمی و مولکولی' },
    area: 'atomic',
    affiliation: {
      en: 'Physics Department, IAU Central Tehran Branch',
      fa: 'گروه فیزیک، دانشگاه آزاد اسلامی واحد تهران مرکز',
    },
    contact: {
      departmentUrl: 'https://sci.iauctb.ac.ir',
      departmentLabel: {
        en: 'IAU Central Tehran · Physics Dept.',
        fa: 'واحد تهران مرکز · گروه فیزیک',
      },
    },
  },
];
