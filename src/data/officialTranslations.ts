import { ipipNeo120French } from '@/data/ipipNeo120French';
import type { Locale } from '@/i18n/messages';

/**
 * Published wording of screeners, copied verbatim from the publishers' own files (read 2026-12-25 and 26).
 * Do not "improve" these strings: the scores are only comparable with the published text.
 *
 * - PHQ and GAD: phqscreeners.com, "French for France" and "Arabic for Tunisia". No permission needed to
 *   reproduce, translate, display or distribute. PHQ-8/2 and GAD-2 are the first items of the full forms.
 * - WHO-5 French and Arabic: cdn.who.int (who.int/publications/m/item/WHO-UCN-MSD-MHE-2024.01), published by
 *   WHO under CC BY-NC-SA 3.0. The Arabic file is a scan of the 1999 translation (read 2026-12-28); its
 *   tick-the-box directions are left out, and the time frame is its column heading.
 * - SWLS: labs.psychology.illinois.edu/~ediener, free to use with credit.
 * - AUDIT French and Arabic: auditscreen.org/translations. WHO allows the AUDIT to be reproduced and
 *   translated for non-commercial use (WHO/MSD/MSB/01.6a). AUDIT-C is its first three questions. The paper
 *   form's skip and tick-the-box directions are left out because the app asks every question.
 * - IPIP-NEO-120 French: see ipipNeo120French.ts. That file has no answer scale, so the app's labels are used.
 *
 * - K10 and K6: rckessler.scholars.harvard.edu, free to use with citation, translations "posted for
 *   unrestricted use". French exists for the K6 only (Mapi Institute); Arabic for both. Circle-the-number
 *   directions are left out.
 * - ASRS v1.1 screener: nyulangone.org/files/adhd-screener.pdf, free with attribution, no changes allowed.
 *   French and Arabic: the authors' own files, hcp.med.harvard.edu/ncs/asrs.php (6Q_French_final.pdf and
 *   6Q_Arabic_final.pdf, read 2026-12-28 from the Internet Archive's copy while the server answered 503). That
 *   page says the 6-question screener is free with no permission needed, with the citation and copyright
 *   notice, unaltered, including "the two levels of shading within the response categories". The Arabic was
 *   typed from the page image because the file's text layer is unreadable. Tick-the-box and hand-to-your-doctor
 *   directions are left out, as in English.
 *
 * Oddities in the published files, kept as printed (a native reader should look at them):
 * - GAD Arabic, item 1, says "anger" where the English says "nervous".
 * - AUDIT Arabic, question 6, prints "الشراع" (sail) where "الشروع" (to start) is meant.
 * - WHO-5 Arabic, item 5, prints "مليئا" where "مليئة" is expected.
 * - ASRS Arabic is printed with informal spelling ("اى", "ابدا") and "أجزاءه" for "أجزائه".
 * - AUDIT French prints "vous -a-t-il" in question 5 and "du boire" for "dû boire" in question 6.
 */

export type TranslatedLocale = Exclude<Locale, 'en'>;

export interface OfficialWording {
  instructions?: string;
  prompts: string[];
  /**
   * Answer labels from the lowest score to the highest: one list for every question, or `choicesByQuestion`
   * when they differ. With neither, the publication has no answer scale and the app's labels are translated.
   */
  choices?: string[];
  choicesByQuestion?: string[][];
}

export interface OfficialQuestionnaire {
  englishInstructions?: string;
  credit: Record<Locale, string>;
  translations: Partial<Record<TranslatedLocale, OfficialWording>>;
}

const phqCredit = {
  en: 'Developed by Drs. Robert L. Spitzer, Janet B.W. Williams, Kurt Kroenke and colleagues, with an educational grant from Pfizer Inc. No permission required to reproduce, translate, display or distribute.',
  fr: 'Développé par les Dr Robert L. Spitzer, Janet B.W. Williams, Kurt Kroenke et leurs collègues grâce à une allocation d’études de Pfizer Inc. La reproduction, la traduction, l’affichage ou la distribution de ce document sont autorisés.',
  ar: 'إعداد الأطباء روبرت إل سبيتزر، جانيت بي دبليو وليامز، كيرت كرونك والزملاء، بمنحة تعليمية من شركة Pfizer Inc. لا يلزم الحصول على إذن لإعادة النسخ أو الترجمة أو العرض أو التوزيع.',
};

const phqPrompts = {
  fr: [
    'Peu d’intérêt ou de plaisir à faire les choses',
    'Être triste, déprimé(e) ou désespéré(e)',
    'Difficultés à s’endormir ou à rester endormi(e), ou dormir trop',
    'Se sentir fatigué(e) ou manquer d’énergie',
    'Avoir peu d’appétit ou manger trop',
    'Avoir une mauvaise opinion de soi-même, ou avoir le sentiment d’être nul(le), ou d’avoir déçu sa famille ou s’être déçu(e) soi-même',
    'Avoir du mal à se concentrer, par exemple, pour lire le journal ou regarder la télévision',
    'Bouger ou parler si lentement que les autres auraient pu le remarquer. Ou au contraire, être si agité(e) que vous avez eu du mal à tenir en place par rapport à d’habitude',
    'Penser qu’il vaudrait mieux mourir ou envisager de vous faire du mal d’une manière ou d’une autre',
  ],
  ar: [
    'قلة الاهتمام أو الاستمتاع بممارسة الأشياء.',
    'الشعور بالحزن أو ضيق الصدر أو اليأس.',
    'الصعوبة في الركون إلى النوم أو النوم بانتظام أو النوم أكثر من العادة.',
    'الشعور بالتعب أو بقلة الحيوية.',
    'قلة الشهية أو كثرة الأكل.',
    'الشعور بعدم الرضا عن النفس أو بالفشل أو الإحباط تجاه ذويك.',
    'الصعوبة في التركيز على الأشياء، مثل قراءة الصحف أو مشاهدة التليفزيون.',
    'بطء في الحركة أو الكلام بدرجة ملحوظة من الآخرين؟ أو على العكس من ذلك كثرة التململ والتحرك إلى درجة فوق العادة.',
    'الشعور بتفضيل الموت عن الحياة أو بإيذاء النفس بطريقة ما.',
  ],
};

const gadPrompts = {
  fr: [
    'Un sentiment de nervosité, d’anxiété ou de tension',
    'Une incapacité à arrêter de s’inquiéter ou à contrôler ses inquiétudes',
    'Une inquiétude excessive à propos de différentes choses',
    'Des difficultés à se détendre',
    'Une agitation telle qu’il est difficile à tenir en place',
    'Une tendance à être facilement contrarié(e) ou irritable',
    'Un sentiment de peur comme si quelque chose de terrible risquait de se produire',
  ],
  ar: [
    'الشعور بالغضب أو القلق أو الانفعال الشديد.',
    'عدم القدرة على إنهاء القلق أو التحكّم فيه.',
    'القلق المفرط على أشياء مختلفة.',
    'الصعوبة في الاسترخاء.',
    'شدة الاضطراب لدرجة صعوبة البقاء في هدوء.',
    'السرعة في الانزعاج أو الانفعال.',
    'الشّعور بالخوف كما لو أن شيئا فضيعا قد يحدث.',
  ],
};

const phqChoices = {
  fr: ['Jamais', 'Plusieurs jours', 'Plus de la moitié du temps', 'Presque tous les jours'],
  ar: ['أبداً', 'بعض الأيام', 'أكثر من نصف الأيام', 'كل يوم تقريباً'],
};

function phqFamily(prompts: typeof phqPrompts, count: number, stems: Record<TranslatedLocale, string>): OfficialQuestionnaire {
  return {
    englishInstructions: 'Over the last 2 weeks, how often have you been bothered by any of the following problems?',
    credit: phqCredit,
    translations: {
      fr: { instructions: stems.fr, prompts: prompts.fr.slice(0, count), choices: phqChoices.fr },
      ar: { instructions: stems.ar, prompts: prompts.ar.slice(0, count), choices: phqChoices.ar },
    },
  };
}

const phqStems = {
  fr: 'Au cours des 2 dernières semaines, selon quelle fréquence avez-vous été gêné(e) par les problèmes suivants ?',
  ar: 'كم عانيت من المشاكل التالية خلال الأسبوعين الماضيين؟',
};

const gadStems = {
  fr: phqStems.fr,
  ar: 'خلال الأسبوعين الماضيين، كم مرّة أقلقتك المشاكل التّالية؟',
};

const swls: OfficialQuestionnaire = {
  englishInstructions: 'Below are five statements that you may agree or disagree with.',
  credit: {
    en: 'Diener, Emmons, Larsen & Griffin (1985), Journal of Personality Assessment, 49(1), 71–75.',
    fr: 'Diener, Emmons, Larsen et Griffin (1985), Journal of Personality Assessment, 49(1), 71–75.',
    ar: 'Diener, Emmons, Larsen & Griffin (1985), Journal of Personality Assessment, 49(1), 71–75.',
  },
  translations: {
    fr: {
      instructions: 'Nous vous prions d’être ouvert et honnête dans vos réponses.',
      prompts: [
        'En général, ma vie correspond de près à mes idéaux.',
        'Mes conditions de vie sont excellentes.',
        'Je suis satisfait(e) de ma vie.',
        'Jusqu’à maintenant, j’ai obtenu les choses importantes que je voulais de la vie.',
        'Si je pouvais recommencer ma vie, je n’y changerais presque rien.',
      ],
      choices: ['Fortement en désaccord', 'En désaccord', 'Légèrement en désaccord', 'Ni en désaccord ni en accord', 'Légèrement en accord', 'En accord', 'Fortement en accord'],
    },
    ar: {
      instructions: 'من فضلك كن صريح وصادق في اجابتك.',
      prompts: [
        'في معظم الاتجاهات حياتي تتفق مع أهدافي.',
        'ظروف حياتي ممتازة.',
        'أنا راض عن حياتي',
        'حتى الآن حققت الأشياء المهمة التي أريدها في الحياة.',
        'لو كان يمكن أن أعيد حياتي ، ما كنت لأغير شيئاً منها.',
      ],
      choices: ['أختلف بشدة', 'أختلف', 'أختلف قليلا', 'لاأتفق ولا أختلف', 'أوافق قليلا', 'أوافق', 'أوافق بشدة'],
    },
  },
};

const who5: OfficialQuestionnaire = {
  englishInstructions: 'Please indicate for each of the five statements which is closest to how you have been feeling over the last two weeks.',
  credit: {
    en: 'WHO-5 Well-Being Index, World Health Organization, CC BY-NC-SA 3.0.',
    fr: 'Indice (en cinq points) de bien-être de l’OMS, CC BY-NC-SA 3.0. WHO is not responsible for the content or accuracy of this translation; the English version is the binding one.',
    ar: 'WHO-5 Well-Being Index, World Health Organization, CC BY-NC-SA 3.0. WHO is not responsible for the content or accuracy of this translation; the English version is the binding one.',
  },
  translations: {
    fr: {
      instructions: 'Veuillez indiquer, pour chacune des cinq affirmations, laquelle se rapproche le plus de ce que vous avez ressenti au cours des deux dernières semaines.',
      prompts: [
        'Je me suis senti(e) bien et de bonne humeur',
        'Je me suis senti(e) calme et tranquille',
        'Je me suis senti(e) plein(e) d’énergie et vigoureux(se)',
        'Je me suis réveillé(e) en me sentant frais(che) et dispos(e)',
        'Ma vie quotidienne a été remplie de choses intéressantes',
      ],
      choices: ['Jamais', 'De temps en temps', 'Moins de la moitié du temps', 'Plus de la moitié du temps', 'La plupart du temps', 'Tout le temps'],
    },
    ar: {
      instructions: 'في الأسبوعين الماضيين',
      prompts: [
        'كنت سعيدا و بمزاج جيد',
        'كنت أشعر بالهدوء و الاسترخاء',
        'كنت أشعر بالحيوية و النشاط',
        'كنت استيقظ نشطا و مرتاحا',
        'كانت أيامي مليئا بأشياء محببة لنفسي',
      ],
      choices: ['بتاتا', 'قليل من الوقت (نادرا)', 'أقل بقليل من نصف الوقت', 'أكثر بقليل من نصف الوقت', 'أكثر الأحيان', 'دائما'],
    },
  },
};

const auditFrenchFrequency = ['jamais', 'moins d’une fois par mois', 'une fois par mois', 'une fois par semaine', 'chaque jour ou presque'];
const auditFrenchHarm = ['non', 'oui mais pas dans l’année passée', 'oui au cours de l’année dernière'];
const auditArabicFrequency = ['لم يحصل ذلك لي أبداً', 'أقل من مرة في الشهر', 'شهرياً', 'أسبوعياً', 'يومياً أو تقريباً يومياً'];
const auditArabicHarm = ['كلا', 'نعم ولكن ليس في السنة الماضية', 'نعم، خلال السنة الماضية'];

const audit = {
  fr: {
    prompts: [
      "Combien de fois vous arrive-t-il de consommer de l'alcool ?",
      "Combien de verres standards buvez-vous au cours d’une journée ordinaire où vous buvez de l'alcool ?",
      'Au cours d’une même occasion, combien de fois vous arrive-t-il de boire six verres standards ou plus ?',
      'Dans les douze derniers mois, combien de fois avez-vous observé que vous n’étiez plus capable de vous arrêter de boire après avoir commencé ?',
      "Dans les douze derniers mois, combien de fois le fait d'avoir bu de l'alcool, vous -a-t-il empêché de faire ce qu'on attendait normalement de vous?",
      "Dans les douze derniers mois, combien de fois, après une période de forte consommation, avez-vous du boire de l'alcool dès le matin pour vous remettre en forme ?",
      'Dans les douze derniers mois, combien de fois avez-vous eu un sentiment de culpabilité ou de regret après avoir bu ?',
      "Dans les douze derniers mois, combien de fois avez-vous été incapable de vous souvenir de ce qui s'était passé la nuit précédente parce que vous aviez bu ?",
      'Vous êtes-vous blessé ou avez-vous blessé quelqu’un parce que vous aviez bu ?',
      'Est-ce qu’un parent, un ami, un médecin ou un autre professionnel de santé s’est déjà préoccupé de votre consommation d’alcool et vous a conseillé de la diminuer ?',
    ],
    choicesByQuestion: [
      ['jamais', 'une fois par mois ou moins', '2 à 4 fois par mois', '2 à 3 fois par semaine', '4 fois ou plus par semaine'],
      ['un ou deux', 'trois ou quatre', 'cinq ou six', 'sept à neuf', 'dix ou plus'],
      ...Array<string[]>(6).fill(auditFrenchFrequency),
      auditFrenchHarm,
      auditFrenchHarm,
    ],
  },
  ar: {
    prompts: [
      'ما هو معدل تناولك للمشروبات التي تحتوي على الكحول؟',
      'كم كوب من المشروبات الكحولية تتناول عادة في اليوم الذي تشرب فيه؟',
      'ما هو معدل تناولك لستة أكواب أو أكثر في مناسبة واحدة؟',
      'خلال العام الماضي كم وجدت أنك متى تبدأ بالشرب فإنك لا تستطيع التوقف؟',
      'خلال العام الماضي كم وجدت أنك وبسبب الشرب لم تتمكن من القيام بما هو متوقع منك ؟',
      'خلال العام الماضي كم كنت تحتاج إلى مشروب في الصباح لكي تتمكن من الشراع بنهارك بعد جلسة أكثرت فيها من الشرب ؟',
      'خلال العام الماضي كم حصل أنك شعرت بالذنب أو الندم بعد الشرب؟',
      'خلال العام الماضي كم حصل أنك لم تتمكن من تذكر ما حصل في الليلة السابقة لأنك كنت تشرب؟',
      'هل حصل أن تعرضت أنت أو شخص آخر لإصابة بسبب تناولك للمشروب؟',
      'هل سبق أن أبدى أحد الأقرباء أو الأصدقاء أو أي طبيب أو موظف صحي قلقاً تجاه عادة الشرب لديك أو هل اقترح عليك أحدهم التقليل من الشرب؟',
    ],
    choicesByQuestion: [
      ['لا أشرب أبداً', 'شهرياً أو أقل', '٢ إلى ٤ مرات في الشهر', 'مرتين إلى ثلاث مرات في الأسبوع', '٤ مرات أو أكثر في الأسبوع'],
      ['١ أو ٢', '٣ أو ٤', '٥ أو ٦', '٧، ٨ أو ٩', '١٠ أو أكثر'],
      ['لا أفعل ذلك أبداً', 'أقل من مرة في الشهر', 'شهرياً', 'أسبوعياً', 'يومياً أو تقريباً يومياً'],
      ...Array<string[]>(5).fill(auditArabicFrequency),
      auditArabicHarm,
      auditArabicHarm,
    ],
  },
};

const auditInstructions: Record<TranslatedLocale, string> = {
  fr: 'Ce questionnaire interroge votre consommation d’alcool des douze derniers mois. Attention à ce que vos réponses reflètent cette unité de temps et pas seulement les dernières semaines.',
  ar: 'بما أن شرب الكحول قد يؤثر على صحتك ويتفاعل مع بعض الأدوية والعلاجات التي تتبعها فمن الضروري أن نسأل بعض الأسئلة عن تناولك للكحول. ستبقى أجوبتك سرية لذا يرجى الإجابة بصدق.',
};

const auditCredit: Record<Locale, string> = {
  en: 'AUDIT, World Health Organization. Free to reproduce and translate for non-commercial use.',
  fr: 'AUDIT, Organisation mondiale de la Santé. Reproduction et traduction autorisées à des fins non commerciales.',
  ar: 'AUDIT حقوق الطبع منظمة الصحة العالمية ١٩٨٩',
};

/** The first `count` questions; only the full form carries the published introduction. */
function auditFamily(count: number): OfficialQuestionnaire {
  const wording = (locale: TranslatedLocale): OfficialWording => ({
    instructions: count === 10 ? auditInstructions[locale] : undefined,
    prompts: audit[locale].prompts.slice(0, count),
    choicesByQuestion: audit[locale].choicesByQuestion.slice(0, count),
  });
  return { credit: auditCredit, translations: { fr: wording('fr'), ar: wording('ar') } };
}

const ipipNeo120: OfficialQuestionnaire = {
  credit: {
    en: 'IPIP-NEO-120 (Johnson, 2014), items from the International Personality Item Pool, public domain.',
    fr: 'Items de l’International Personality Item Pool (domaine public). Version française : Thiry et Piolti (2023), d’après la traduction de Gravel.',
    ar: 'IPIP-NEO-120 (Johnson, 2014), items from the International Personality Item Pool, public domain.',
  },
  translations: { fr: { prompts: ipipNeo120French } },
};

const kesslerCitation = 'Kessler et al. (2003), Archives of General Psychiatry, 60(2), 184–189.';
const kesslerCredit: Record<Locale, string> = {
  en: `© Ronald C. Kessler, PhD. All rights reserved. ${kesslerCitation}`,
  fr: `© Ronald C. Kessler, PhD. Tous droits réservés. Version française : Mapi Institute. ${kesslerCitation}`,
  ar: `© Ronald C. Kessler, PhD. All rights reserved. ${kesslerCitation}`,
};

const kesslerEnglishOpening = 'The following questions ask about how you have been feeling during the past 30 days.';

/** Lowest score first: "none of the time" up to "all of the time". */
const kesslerArabicChoices = ['أبداً', 'نادراً', 'قليلاً', 'غالباً', 'دائماً'];
const k10ArabicPrompts = [
  '…متعب(ة) دون سبب حقيقي؟',
  '…متوتّر(ة)؟',
  '…شديد(ة) التوتّر لدرجة أنه لم يعد أي شيء يهدؤك؟',
  '…يائس(ة)؟',
  '…متململ (ة) أو حائص (ة)؟',
  '…كثير(ة) الحوصة/التململ لدرجة أنك عاجز(ة) عن الجلوس؟',
  '…مكتئب(ة)؟',
  '…شديد(ة) الإكتئاب لدرجة أنه لم يعد أي شيء يفرحك؟',
  '…تتطلب مجهوداً للقيام بأي شيء ؟',
  '…لا قيمة لك؟',
];
const kesslerArabicOpening = 'الهدف من الأسئلة التالية هو معرفة شعورك خلال الأيّام الثلاثين الماضية.';

const k10: OfficialQuestionnaire = {
  englishInstructions: `${kesslerEnglishOpening} During that month, how often did you feel…`,
  credit: kesslerCredit,
  translations: {
    ar: {
      instructions: `${kesslerArabicOpening} خلال الشهر السابق، كم غالباً كنت تشعر بأنك...`,
      prompts: k10ArabicPrompts,
      choices: kesslerArabicChoices,
    },
  },
};

const k6: OfficialQuestionnaire = {
  englishInstructions: `${kesslerEnglishOpening} During the past 30 days, about how often did you feel…`,
  credit: kesslerCredit,
  translations: {
    fr: {
      instructions:
        'Les questions suivantes portent sur la façon dont vous vous êtes senti(e) au cours des 30 derniers jours. Au cours des 30 derniers jours, combien de fois avez-vous eu le sentiment...',
      prompts: [
        "…d'être nerveux/nerveuse ?",
        "…d'être désespéré(e) ?",
        "…d'être agité(e) ou incapable de tenir en place ?",
        "…d'être tellement déprimé(e) que rien ne pouvait vous remonter le moral ?",
        '…que tout vous demandait un effort ?',
        "…de n'être bon(ne) à rien ?",
      ],
      choices: ['Jamais', 'Rarement', 'Quelquefois', 'La plupart du temps', 'Tout le temps'],
    },
    ar: {
      instructions: `${kesslerArabicOpening} خلال الأيّام الثلاثين الماضية، كم غالباً كنت تشعر بأنك...`,
      prompts: [1, 3, 4, 7, 8, 9].map((index) => k10ArabicPrompts[index]),
      choices: kesslerArabicChoices,
    },
  },
};

const asrsCredit =
  'ASRS-V1.1 Screener, © 2023 New York University and President and Fellows of Harvard College. All rights reserved. Kessler et al. (2005), Psychological Medicine, 35(2), 245–256.';

const asrs: OfficialQuestionnaire = {
  englishInstructions: 'Check the box that best describes how you have felt and conducted yourself over the past 6 months.',
  credit: { en: asrsCredit, fr: asrsCredit, ar: `${asrsCredit} Arabic translation: Suaad Sayed Moussa and Muhammad Nashaat, Cairo University.` },
  translations: {
    fr: {
      instructions: 'Cochez la case qui décrit le mieux ce que vous avez ressenti et comment vous vous êtes comporté au cours des 6 derniers mois.',
      prompts: [
        "A quelle fréquence vous arrive-t-il d'avoir des difficultés à finaliser les derniers détails d'un projet une fois que les parties les plus stimulantes ont été faites ?",
        "A quelle fréquence vous arrive-t-il d'avoir des difficultés à mettre les choses en ordre lorsque vous devez faire quelque chose qui demande de l'organisation ?",
        "A quelle fréquence vous arrive-t-il d'avoir des difficultés à vous rappeler vos rendez-vous ou vos obligations ?",
        "Quand vous devez faire quelque chose qui demande beaucoup de réflexion, à quelle fréquence vous arrive-t-il d'éviter de le faire ou de le remettre à plus tard ?",
        'A quelle fréquence vous arrive-t-il de remuer ou de tortiller les mains ou les pieds lorsque vous devez rester assis pendant une période prolongée ?',
        'A quelle fréquence vous arrive-t-il de vous sentir excessivement actif et contraint de faire quelque chose, comme si vous étiez entraîné malgré vous par un moteur ?',
      ],
      choices: ['Jamais', 'Rarement', 'Quelquefois', 'Souvent', 'Très souvent'],
    },
    ar: {
      instructions: 'ضع علامة فى المربع الذى يمثل أفضل وصف لكيف كان شعورك وحالك على مدى الـ ٦ اشهر الماضية',
      prompts: [
        'الى اى مدى تواجه مشكلة فى اختتام التفاصيل النهائية لمشروع ، بمجرد انجاز أجزاءه الصعبة؟',
        'الى اى مدى لديك صعوبة فى ترتيب الاشياء عندما يكون عليك مهمة تتطلب تنظيم ؟',
        'الى اى مدى لديك مشكلة فى تذكر المواعيد أو الالتزامات ؟',
        'عندما يكون لديك مهمة تتطلب الكثير من التفكير ، الى أى مدى تتجنب أو تأخر البدء فيها؟',
        'الى أى مدى ما تتململ أوتفرك بيدك أوقدميك عندما يكون عليك الجلوس لفترة طويلة ؟',
        'الى اى مدى تشعر بنشاط مفرط وانك مضطر أن تفعل أشياء ، كما لو كنت مدفوع بواسطة محرك ؟',
      ],
      choices: ['ابدا', 'نادرا', 'احيانا', 'كثيرا', 'كثيرا جدا'],
    },
  },
};

/** Keyed by test id. */
export const officialQuestionnaires: Record<string, OfficialQuestionnaire> = {
  'phq-9': phqFamily(phqPrompts, 9, phqStems),
  'phq-8': phqFamily(phqPrompts, 8, phqStems),
  'phq-2': phqFamily(phqPrompts, 2, phqStems),
  'gad-7': phqFamily(gadPrompts, 7, gadStems),
  'gad-2': phqFamily(gadPrompts, 2, gadStems),
  swls,
  'who-5': who5,
  audit: auditFamily(10),
  'audit-c': auditFamily(3),
  'ipip-neo-120': ipipNeo120,
  k10,
  k6,
  'asrs-6': asrs,
};
