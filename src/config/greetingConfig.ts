/**
 * ISA 2027 New Year Greeting — editable content.
 *
 * Change copy, cards, event details, and contact info here.
 * Components read from `greetingConfig` and should not hard-code partner-facing text.
 *
 * Personalization:
 *   /?to=Байгууллагын+нэр&note=Нэмэлт+мэндчилгээ
 *
 * Event invitation:
 *   Keep `event.enabled` false unless a real partner invitation is confirmed.
 *
 * Greeting cards / video:
 *   Drop a YouTube or MP4 URL into `cards[].videoUrl`. Leave empty to show the written greeting.
 */

export interface OrganizationConfig {
  shortName: string
  legalName: string
  abbreviation: string
  englishName: string
  tagline: string
  website: string
  trainingsUrl: string
  email: string
  phone?: string
  address: string
  mapsUrl: string
  foundedNote: string
}

export interface BrandAssets {
  logoDark: string
  logoLight: string
  logoAlt: string
}

export interface HeroConfig {
  kicker: string
  title: string
  year: string
  subtitle: string
  defaultSalutation: string
  personalizedSalutation: string
  scrollCta: string
  celebrateCta: string
  countdownLabel: string
  welcomeBanner: string
  welcomeLead: string
  treeHint: string
}

export interface CountdownConfig {
  /** ISO-8601 instant. Default: 2027-01-01 00:00:00 in Ulaanbaatar (UTC+8). */
  targetIso: string
  units: {
    days: string
    hours: string
    minutes: string
    seconds: string
  }
}

export interface SignatureConfig {
  closing: string
  teamName: string
  organizationName: string
  title: string
  directorName: string
  directorTitle: string
  photoUrl: string
  photoAlt: string
  signatureUrl: string
}

export interface LetterConfig {
  kicker: string
  title: string
  paragraphs: string[]
  noteLabel: string
  signature: SignatureConfig
}

export interface GreetingCardConfig {
  id: string
  number: string
  kicker: string
  title: string
  summary: string
  body: string[]
  /** YouTube watch/share/embed URL, or a direct MP4 URL. Empty = written greeting only. */
  videoUrl: string
  posterUrl: string
  statusLabel: string
  openLabel: string
}

export interface HighlightConfig {
  id: string
  value: number
  suffix: string
  label: string
  detail: string
}

export interface EventStepConfig {
  time: string
  title: string
  detail: string
}

export interface EventConfig {
  enabled: boolean
  kicker: string
  title: string
  intro: string
  dateLabel: string
  timeLabel: string
  venueName: string
  venueAddress: string
  mapsUrl: string
  mapsLabel: string
  programTitle: string
  program: EventStepConfig[]
}

export interface ShareConfig {
  pageTitle: string
  headerCta: string
  kicker: string
  title: string
  intro: string
  singleLabel: string
  singlePlaceholder: string
  noteLabel: string
  notePlaceholder: string
  bulkLabel: string
  voucherLabel: string
  voucherNone: string
  bulkPlaceholder: string
  bulkHint: string
  generateLabel: string
  copyLabel: string
  copiedLabel: string
  copyAllLabel: string
  previewLabel: string
  openLabel: string
  emptyState: string
  backLabel: string
  publicOrigin: string
  copySubjectLabel: string
  copyEmailLabel: string
  emailCopiedLabel: string
  emailPreviewLabel: string
  claims: {
    kicker: string
    title: string
    refreshLabel: string
    tokenLabel: string
    tokenNeeded: string
    tokenLatinHint: string
    openLabel: string
    searchPlaceholder: string
    exportLabel: string
    empty: string
    loadError: string
      active: string
      used: string
      issued: string
    columns: {
      code: string
      organization: string
      recipient: string
      contact: string
      amount: string
      date: string
      status: string
    }
  }
  email: {
    subjectDefault: string
    subjectWithName: string
    salutation: string
    defaultRecipient: string
    defaultBody: string
    voucherMention: string
    ctaWithVoucher: string
    ctaWithoutVoucher: string
    signatureName: string
    signatureEmail: string
    signatureWebsite: string
    signatureAddress: string
    directorName: string
    directorTitle: string
    signatureImageUrl: string
  }
}

export interface FooterConfig {
  blessing: string
  copyright: string
  shareLinkLabel: string
  websiteLabel: string
  emailLabel: string
}

export type VoucherTierId = '100' | '300' | '400'

export interface VoucherTierConfig {
  id: VoucherTierId
  amountLabel: string
  amountShort: string
  backImage: string
  backAlt: string
}

export interface VoucherConfig {
  kicker: string
  title: string
  intro: string
  switcherLabel: string
  rotateHint: string
  spinLabel: string
  frontTitle: string
  kindLabel: string
  courseLabel: string
  kindShort: string
  validity: string
  recipientLabel: string
  stubAddress: string
  qrUrl: string
  qrAlt: string
  qrSocialUrl: string
  qrSocialAlt: string
  revealLabel: string
  replayLabel: string
  trainingsLabel: string
  claim: {
    title: string
    organizationLabel: string
    recipientLabel: string
    contactLabel: string
    noteLabel: string
    submitLabel: string
    submitting: string
    confirmed: string
    copyCode: string
    copied: string
    codeHint: string
    error: string
  }
  frontImage: string
  frontAlt: string
  backTagline: string
  backDescription: string
  defaultTier: VoucherTierId
  tiers: VoucherTierConfig[]
}

export interface NavConfig {
  letter: string
  greetings: string
  highlights: string
  about: string
  invitation: string
  voucher: string
  trainings: string
  contact: string
}

export interface UiLabels {
  close: string
  videoGreeting: string
  date: string
  time: string
  venue: string
}

export interface GreetingConfig {
  meta: {
    title: string
    description: string
    themeColor: string
  }
  organization: OrganizationConfig
  brand: BrandAssets
  nav: NavConfig
  ui: UiLabels
  hero: HeroConfig
  countdown: CountdownConfig
  letter: LetterConfig
  cardsSection: {
    kicker: string
    title: string
    intro: string
  }
  cards: GreetingCardConfig[]
  highlightsSection: {
    kicker: string
    title: string
    intro: string
  }
  highlights: HighlightConfig[]
  event: EventConfig
  voucher: VoucherConfig
  share: ShareConfig
  footer: FooterConfig
  musicUrl: string
}

export const greetingConfig: GreetingConfig = {
  meta: {
    title: 'ISA — 2027 оны шинэ жилийн мэндчилгээ',
    description:
      'ISA — Олон Улсын Стандартын Академиас хамтрагч байгууллага, түншүүддээ 2027 оны шинэ жилийн мэнд хүргэж байна.',
    themeColor: '#030B16',
  },

  musicUrl: '',


  organization: {
    shortName: 'ISA',
    legalName: 'Олон Улсын Стандартын Академи',
    abbreviation: 'ОУСА',
    englishName: 'International Standards Academy',
    tagline: '',
    website: 'https://www.isa.edu.mn/',
    trainingsUrl: 'https://www.isa.edu.mn/#trainings',
    email: 'info@isa.edu.mn',
    address:
      'Монгол Улс, Улаанбаатар хот 15149, Чингэлтэй дүүрэг, 6-р хороо, Д.Сүхбаатарын гудамж 14 дүгээр байр, 8 давхар, 802 тоот',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Олон+Улсын+Стандартын+Академи+Д.Сүхбаатарын+гудамж+14+Улаанбаатар',
    foundedNote: '2016 оноос эхлэлтэй · 2017 оноос ОУСА нэрээр',
  },

  brand: {
    logoDark: '/logos/isa-logo-dark.svg',
    logoLight: '/logos/isa-logo-light.svg',
    logoAlt: 'ISA — Олон Улсын Стандартын Академи',
  },

  nav: {
    letter: 'Мэндчилгээ',
    greetings: 'Баярын үг',
    highlights: 'Онцлох амжилт',
    about: 'ОУСА',
    invitation: 'Урилга',
    voucher: 'Эрхийн бичиг',
    trainings: 'Сургалтууд',
    contact: 'Холбоо барих',
  },

  ui: {
    close: 'Хаах',
    videoGreeting: 'Видео мэндчилгээ',
    date: 'Огноо',
    time: 'Цаг',
    venue: 'Байршил',
  },

  hero: {
    kicker: 'HAPPY NEW YEAR · 2027',
    title: 'Шинэ оны мэнд хүргэе!',
    year: '2027',
    subtitle: '',
    defaultSalutation: 'Эрхэм хүндэт хамтрагч байгууллага, түншүүд ээ,',
    personalizedSalutation: 'Эрхэм хүндэт {org} хамт олондоо,',
    scrollCta: 'Мэндчилгээ нээх',
    celebrateCta: 'Баярын мэндчилгээ',
    countdownLabel: 'Шинэ он гарахад',
    welcomeBanner: '2027 оны мэнд хүргэе',
    welcomeLead: 'Шинэ оныг хамтдаа угтаж, олон улсын стандартын амжилтаа үргэлжлүүлье.',
    treeHint: 'Нарыг хаанаас ч чирж гэрлээ тохируулна уу · Модыг эргүүлж харна уу',
  },

  countdown: {
    targetIso: '2027-01-01T00:00:00+08:00',
    units: {
      days: 'Өдөр',
      hours: 'Цаг',
      minutes: 'Минут',
      seconds: 'Секунд',
    },
  },

  letter: {
    kicker: 'Албан ёсны мэндчилгээ',
    title: 'Шинэ жилийн мэндчилгээ',
    paragraphs: [
      'ISA — Олон Улсын Стандартын Академийн хамт олны өмнөөс Та бүхэнд айлчлан ирж буй 2027 оны шинэ жилийн мэндийг өргөн дэвшүүлье!',
      '2026 онд бидэнд итгэл хүлээлгэн, ISO менежментийн тогтолцоог нэвтрүүлэх, хүний нөөцийн чадавхаа бэхжүүлэх, үйл ажиллагаагаа тасралтгүй сайжруулах замд хамт алхсан Та бүхэндээ чин сэтгэлийн талархал илэрхийлье. Та бүхний хүчин чармайлт, бидний хамтын ажиллагаа "Дэлхийн стандартыг Монголдоо түгээх" эрхэм зорилгыг маань бодит үр дүн болгож байна.',
      'Ирж буй 2027 он бол Академийн маань 10 жилийн ой тохиох, бидний хувьд онцгой жил юм. Өдий хүртэл бидэнтэй хамт алхсан Та бүхэнтэйгээ ойн жилээ угтаж байгаадаа баяртай байна. Бид цаашид ч сургалт, зөвлөх үйлчилгээгээрээ Та бүхний хөгжлийн найдвартай түнш байх болно.',
      'Шинэ ондоо танай байгууллага олон улсын стандартад нийцсэн тогтолцоо, чанартай үйлчилгээ, тогтвортой өсөлтөөрөө манлайлж, хамт олон тань эрүүл, аюулгүй, бүтээмжтэй орчинд ажиллахыг хүсэн ерөөе.',
      'Айл өрх бүрд аз жаргал, байгууллага бүрд амжилт бүтээл, эх оронд маань энх амгалан, сайн сайхан бүхэн дэлгэрэх болтугай!',
      'Шинэ жилийн баярын мэнд хүргэе!',
    ],
    noteLabel: 'Танд зориулсан нэмэлт мэндчилгээ',
    signature: {
      closing: 'Хүндэтгэсэн,',
      teamName: 'ISA — Олон Улсын Стандартын Академи',
      organizationName: 'ISA — Олон Улсын Стандартын Академи',
      title: 'Хамтын ажиллагааны түнш',
      directorName: 'Н. Уранчимэг',
      directorTitle: 'Гүйцэтгэх захирал',
      photoUrl: '',
      photoAlt: 'Н. Уранчимэг — Гүйцэтгэх захирал',
      signatureUrl: '/images/director-signature-light.png',
    },
  },

  cardsSection: {
    kicker: 'Баярын мэндчилгээ',
    title: 'Хамт олны баярын үг',
    intro:
      'Удирдлага, багш аудитор, ISO Club болон 2027 оны зорилтоо илэрхийлсэн мэндчилгээг нээж уншина уу. Видео холбоосыг тохиргоонд нэмэхэд энд шууд тоглогдоно.',
  },

  cards: [
    {
      id: 'leadership',
      number: '01',
      kicker: 'Удирдлага',
      title: 'Удирдлагын мэндчилгээ',
      summary: 'Хамтрагч байгууллагууддаа шинэ оны хүндэтгэл, талархал.',
      body: [
        'Эрхэм хүндэт хамтрагч байгууллага, түншүүд ээ,',
        '2026 онд ISO стандартын сургалт, зөвлөх үйлчилгээ, байгууллагын өсөлтийн хөтөлбөрөөр бидэнтэй мөр зэрэгцэн ажилласан Та бүхэнд гүн талархал илэрхийлье.',
        'ISA нь 2016 оноос эхлэлтэй, 2017 оноос Олон Улсын Стандартын Академи нэрээр Монгол Улсад олон улсын менежментийн тогтолцооны мэдлэгийг түгээж ирлээ. Энэ замд Та бүхэн бидний хамгийн үнэ цэнтэй түнш байсаар ирсэн.',
        '2027 онд байгууллага бүрийн удирдлага, хамт олон олон улсын стандартын шаардлагыг өдөр тутмын ажиллагаандаа шингээж, чанар, эрсдэл, тогтвортой байдлаараа илүү өндөр түвшинд хүрэхийг хүсэн ерөөе.',
      ],
      videoUrl: '',
      posterUrl: '',
      statusLabel: 'Бичгээр мэндчилгээ',
      openLabel: 'Мэндчилгээ унших',
    },
    {
      id: 'trainers',
      number: '02',
      kicker: 'Багш, аудитор',
      title: 'Багш, аудиторуудын мэндчилгээ',
      summary: 'Сургалт, аудитын танхимаас хүргэх шинэ оны ерөөл.',
      body: [
        'Эрхэм суралцагч, дотоод аудитор, тэргүүлэх аудитор, хамтрагч байгууллагын мэргэжилтнүүд ээ,',
        'Танхим, цахим болон захиалгат сургалтаар дамжуулан мэдлэгээ бататгаж, байгууллагынхаа тогтолцоог сайжруулахад хувь нэмэр оруулсан Та бүхэнд баярлалаа.',
        'Стандарт бол зөвхөн баримт бичиг биш. Энэ бол ажилтны ур чадвар, үйл явцын сахилга, хэрэглэгчийн итгэлийг хамгаалдаг өдөр тутмын соёл юм.',
        '2027 онд шинэ мэдлэг, шинэ гэрчилгээ, шинэ аудитын туршлагаар мэргэжлийн карьераа дараагийн түвшинд гаргахыг хүсье.',
      ],
      videoUrl: '',
      posterUrl: '',
      statusLabel: 'Бичгээр мэндчилгээ',
      openLabel: 'Мэндчилгээ унших',
    },
    {
      id: 'iso-club',
      number: '03',
      kicker: 'ISO Club',
      title: 'ISO Club-ийн мэндчилгээ',
      summary: 'Туршлага солилцох талбараас хамт олондоо.',
      body: [
        'ISO Club-ийн гишүүд, төгсөгчид, хамтрагч байгууллагууд аа,',
        '2023 онд үүсгэн байгуулагдсан ISO Club нь ISO стандарт хэрэгжүүлэгч байгууллага, мэргэжилтнүүдийн тэргүүний туршлага солилцох талбар болж ирлээ.',
        'Шинэ онд ч бид уулзалт, хэлэлцүүлэг, менторшип, туршлага судлах аяллаар дамжуулан мэдлэгээ хуваалцаж, Монголын байгууллагуудын чадавхыг хамтдаа өсгөнө.',
        'ISO Club-ийн хамт олон Та бүхэнд эрүүл энх, тогтвортой амжилт, үр бүтээлтэй хамтын ажиллагаа хүсэн ерөөе.',
      ],
      videoUrl: '',
      posterUrl: '',
      statusLabel: 'Бичгээр мэндчилгээ',
      openLabel: 'Мэндчилгээ унших',
    },
    {
      id: 'goals-2027',
      number: '04',
      kicker: '2027',
      title: '2027 оны онцлох зорилт',
      summary: 'Олон улсын стандартаар байгууллагын өсөлтийг үргэлжлүүлнэ.',
      body: [
        '2027 онд ISA нь хамтрагч байгууллагуудтайгаа хамт дараах зорилтыг эрхэмлэнэ.',
        'Нэгдүгээрт, ISO 9001, ISO 14001, ISO 45001, ISO/IEC 27001, ISO 21001 зэрэг менежментийн тогтолцооны сургалтыг илүү хүртээмжтэй, практикт ойр хэлбэрээр хүргэнэ.',
        'Хоёрдугаарт, байгууллагын өсөлтийн хөтөлбөрөөр стандарт нэвтрүүлэлт, захиалгат сургалт, дотоод аудит, аудитор бэлтгэлийг нэг мөр уялдуулна.',
        'Гуравдугаарт, ISO 9001 AFNOR APAC гэрчилгээ, Exemplar Global итгэмжлэл, ISO Club-ийн хамтын ажиллагаанд тулгуурлан хамтын ажиллагаагаа шинэ түвшинд хүргэнэ.',
      ],
      videoUrl: '',
      posterUrl: '',
      statusLabel: 'Бичгээр мэндчилгээ',
      openLabel: 'Зорилт унших',
    },
  ],

  highlightsSection: {
    kicker: '2026 оны онцлох',
    title: 'ISA-ийн нөлөө ба итгэмжлэл',
    intro:
      '2016 оноос эхлэлтэй, 2017 оноос ОУСА нэрээр өргөжсөн бидний замнал хамтрагч байгууллагуудын итгэлээр бэхэжсэн.',
  },

  highlights: [
    {
      id: 'graduates',
      value: 9500,
      suffix: '+',
      label: 'Төгсөгч',
      detail: 'ISO сургалтаар мэргэшсэн мэргэжилтнүүд',
    },
    {
      id: 'programs',
      value: 30,
      suffix: '+',
      label: 'Сургалтын хөтөлбөр',
      detail: 'ISO хэрэгжүүлэгч, аудитор, менежерийн хөтөлбөр',
    },
    {
      id: 'years',
      value: 10,
      suffix: '',
      label: 'Жил',
      detail: '2017 оноос ОУСА нэрээр',
    },
    {
      id: 'accreditation',
      value: 2,
      suffix: '',
      label: 'ISO 9001 & Exemplar Global',
      detail: 'AFNOR APAC гэрчилгээ · Олон улсын итгэмжлэл',
    },
  ],

  event: {
    // Set to false to hide the invitation block. Update date, program, and venue here.
    enabled: false,
    kicker: 'Хамтрагч байгууллагын урилга',
    title: '2027 оныг хамтдаа угтъя',
    intro:
      'ISA — Олон Улсын Стандартын Академи хамтрагч байгууллага, түншүүдээ шинэ оны хамтын ажиллагааны уулзалтад хүндэтгэн урьж байна.',
    dateLabel: '2026 оны 12 сарын 30',
    timeLabel: '18:00–21:00',
    venueName: 'ISA — Олон Улсын Стандартын Академи',
    venueAddress:
      'Монгол Улс, Улаанбаатар хот 15149, Чингэлтэй дүүрэг, 6-р хороо, Д.Сүхбаатарын гудамж 14 дүгээр байр, 8 давхар, 802 тоот',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Олон+Улсын+Стандартын+Академи+Д.Сүхбаатарын+гудамж+14+Улаанбаатар',
    mapsLabel: 'Google Maps дээр нээх',
    programTitle: 'Хөтөлбөр',
    program: [
      {
        time: '17:30',
        title: 'Зочдыг угтах',
        detail: 'Хамтрагч байгууллагын төлөөллийг хүлээн авч, бүртгэнэ.',
      },
      {
        time: '18:00',
        title: 'Нээлт ба мэндчилгээ',
        detail: 'ISA-ийн удирдлага шинэ жилийн мэндчилгээ дэвшүүлнэ.',
      },
      {
        time: '18:30',
        title: 'Хамтын ажиллагааны тойм',
        detail: '2026 оны үр дүн, 2027 оны хамтын зорилтыг танилцуулна.',
      },
      {
        time: '19:30',
        title: 'Хүндэтгэлийн үдэш',
        detail: 'Түншлэлээ бататгаж, шинэ оноо хамтдаа угтана.',
      },
    ],
  },

  voucher: {
    kicker: 'Баярын бэлэг',
    title: 'Сургалтын эрхийн бичиг',
    intro:
      'Хамтын ажиллагаанд тань талархаж, шинэ жилийн бэлэг болгон танай хамт олонд сургалтын эрхийн бичиг гардуулж байна. Хүндэтгэн хүлээн авна уу.',
    switcherLabel: 'Эрхийн бичгийн дүн',
    rotateHint: 'Картаа чирж 360° эргүүлж харна уу',
    spinLabel: 'Эргүүлэх',
    frontTitle: 'ЭРХИЙН БИЧИГ',
    kindLabel: 'Сургалтын эрхийн бичиг',
    courseLabel: 'Сургалтын',
    kindShort: 'Эрхийн бичиг',
    validity: '2027 оны 12-р сарын 25-ныг хүртэл хүчинтэй',
    recipientLabel: 'Хэнд:',
    stubAddress: 'Чингэлтэй дүүрэг, 6-р хороо, 14-р байр, 8 давхар, 802 тоот',
    qrUrl: 'https://www.isa.edu.mn/',
    qrAlt: 'ISA вебсайт руу орох QR код',
    qrSocialUrl: 'https://www.facebook.com/ISAMongolia/',
    qrSocialAlt: 'ISA Facebook хуудас руу орох QR код',
    revealLabel: 'Бэлгийн эрхийн бичиг нээх',
    replayLabel: 'Салют дахин асаах',
    trainingsLabel: 'Сургалтуудын хөтөлбөр үзэх',
    claim: {
      title: 'Хүлээн авснаа баталгаажуулах',
      organizationLabel: 'Байгууллагын нэр',
      recipientLabel: 'Хүлээн авсан хүний нэр',
      contactLabel: 'Утас эсвэл имэйл',
      noteLabel: 'Баярын мэндчилгээ / тэмдэглэл',
      submitLabel: 'Хүлээн авснаа баталгаажуулах',
      submitting: 'Илгээж байна…',
      confirmed: 'Хүлээн авснаа баталгаажууллаа',
      copyCode: 'Код хуулах',
      copied: 'Хууллаа',
      codeHint: 'Сургалтад бүртгүүлэхдээ энэ кодоо хэлнэ үү',
      error: 'Баталгаажуулалт амжилтгүй боллоо.',
    },
    frontImage: '/vouchers/voucher-front.png?v=2',
    frontAlt: 'ISA сургалтын эрхийн бичиг, нүүр тал',
    backTagline: 'МЭДЛЭГ БОЛ ӨӨРТӨӨ ӨГӨХ ХАМГИЙН ҮНЭ ЦЭНЭТЭЙ БЭЛЭГ',
    backDescription:
      'Олон улсын стандартын академитай хамтран мэдлэг, менежментийн ур чадвараа хөгжүүлж, ирээдүйн амжилтад хүрэх алхмаа өнөөдрөөс эхлүүлээрэй.',
    defaultTier: '100',
    tiers: [
      {
        id: '100',
        amountLabel: '100,000₮',
        amountShort: '100,000₮',
        backImage: '/vouchers/voucher-back-100.png?v=2',
        backAlt: 'ISA 100,000₮ сургалтын эрхийн бичиг, ар тал',
      },
      {
        id: '300',
        amountLabel: '300,000₮',
        amountShort: '300,000₮',
        backImage: '/vouchers/voucher-back-300.png?v=2',
        backAlt: 'ISA 300,000₮ сургалтын эрхийн бичиг, ар тал',
      },
      {
        id: '400',
        amountLabel: '400,000₮',
        amountShort: '400,000₮',
        backImage: '/vouchers/voucher-back-400.png?v=2',
        backAlt: 'ISA 400,000₮ сургалтын эрхийн бичиг, ар тал',
      },
    ],
  },

  share: {
    pageTitle: 'ISA — Хамтрагчийн холбоос үүсгэх',
    headerCta: 'Хувийн линк',
    kicker: 'ISA багт зориулав',
    title: 'Хувийн мэндчилгээний холбоос',
    intro:
      'Байгууллагын нэр, эрхийн бичгийн дүн, өөрийн мэндчилгээний текстээ оруулаад хувийн холбоосыг үүсгэж, хуулж эсвэл шинэ цонхонд нээнэ үү.',
    singleLabel: 'Байгууллагын нэр',
    singlePlaceholder: 'Жишээ: Монгол Банк',
    noteLabel: 'Мэндчилгээний өөрийн текст',
    notePlaceholder: 'Тухайн байгууллагад зориулсан мэндчилгээгээ энд бичнэ үү.',
    voucherLabel: 'Эрхийн бичгийн дүн',
    voucherNone: 'Байхгүй',
    bulkLabel: 'Олон байгууллагын жагсаалт',
    bulkPlaceholder: 'Монгол Банк\nГоломт Банк\nЭрдэнэс Тавантолгой',
    bulkHint: 'Мөр бүрт нэг байгууллагын нэр бичнэ үү.',
    generateLabel: 'Эрхийн бичиг ба линк үүсгэх',
    copyLabel: 'Линк хуулах',
    copiedLabel: 'Хууллаа',
    copyAllLabel: 'Бүх холбоосыг хуулах',
    previewLabel: 'Урьдчилан харах',
    openLabel: 'Нээх',
    emptyState: 'Байгууллагын нэр оруулаад холбоос үүсгэнэ үү.',
    backLabel: 'Мэндчилгээ рүү буцах',
    publicOrigin: 'https://inetrnational-standar-academy.apps.grok.bot',
    copySubjectLabel: 'Гарчиг хуулах',
    copyEmailLabel: 'Имэйл загвар хуулах',
    emailCopiedLabel: 'Хуулагдлаа — имэйл дотроо Ctrl+V дарж оруулна уу',
    emailPreviewLabel: 'Имэйлийн загвар',
    claims: {
      kicker: 'Хүлээн авсан байгууллагууд',
      title: 'Хүлээн авсан эрхийн бичгүүд',
      refreshLabel: 'Шинэчлэх',
      tokenLabel: 'Ажилтны түлхүүр',
      tokenNeeded: 'Жагсаалтыг нээхийн тулд ажилтны түлхүүрийг оруулна уу.',
      tokenLatinHint: 'Ажилтны түлхүүрт зөвхөн латин үсэг, тоо, тэмдэгт ашиглана уу.',
      openLabel: 'Жагсаалт нээх',
      searchPlaceholder: 'Код эсвэл байгууллагаар хайх',
      exportLabel: 'Excel (CSV) татах',
      empty: 'Одоогоор хүлээн авсан эрхийн бичиг алга.',
      loadError: 'Жагсаалтыг уншиж чадсангүй.',
      active: 'Идэвхтэй',
      used: 'Ашигласан',
      issued: 'Олгосон',
      columns: {
        code: 'Код',
        organization: 'Байгууллага',
        recipient: 'Хүлээн авсан хүн',
        contact: 'Холбоо барих',
        amount: 'Дүн',
        date: 'Огноо',
        status: 'Төлөв',
      },
    },
    email: {
      subjectDefault: 'Шинэ жилийн мэндчилгээ ба сургалтын эрхийн бичиг — ISA',
      subjectWithName:
        'Хүндэт {org} хамт олонд шинэ оны мэнд хүргэе — Олон Улсын Стандартын Академи',
      salutation: 'Эрхэм хүндэт {org} хамт олондоо,',
      defaultRecipient: 'хамтрагч байгууллагын',
      defaultBody:
        'ISA — Олон Улсын Стандартын Академийн хамт олны өмнөөс Та бүхэнд айлчлан ирж буй 2027 оны шинэ жилийн мэндийг өргөн дэвшүүлье!',
      voucherMention:
        'Танд зориулан сургалтын эрхийн бичиг бэлэг болгон илгээлээ. Доорх товчоор мэндчилгээ болон бэлгээ нээнэ үү.',
      ctaWithVoucher: 'Мэндчилгээ ба эрхийн бичгээ нээх',
      ctaWithoutVoucher: 'Шинэ жилийн мэндчилгээ нээх',
      signatureName: 'ISA — Олон Улсын Стандартын Академи',
      signatureEmail: 'training@isa.edu.mn',
      signatureWebsite: 'https://www.isa.edu.mn',
      signatureAddress: 'Чингэлтэй дүүрэг, 6-р хороо, 14-р байр, 8 давхар, 802 тоот',
      directorName: 'Н. Уранчимэг',
      directorTitle: 'Гүйцэтгэх захирал',
      signatureImageUrl: '/images/director-signature-dark.png',
    },
  },

  footer: {
    blessing: 'Шинэ оноо хамтдаа угтъя',
    copyright: '© 2026 ISA — Олон Улсын Стандартын Академи. Бүх эрх хуулиар хамгаалагдсан.',
    shareLinkLabel: 'Холбоос үүсгэх',
    websiteLabel: 'isa.edu.mn',
    emailLabel: 'И-мэйл',
  },
}

export function formatPersonalizedSalutation(organizationName: string): string {
  return greetingConfig.hero.personalizedSalutation.replace('{org}', organizationName)
}
