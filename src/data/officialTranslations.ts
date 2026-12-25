import type { Locale } from '@/i18n/messages';

/**
 * Published wording of screeners, copied verbatim from the rights holder's own files (read 2026-12-25).
 * Do not "improve" these strings: the scores are only comparable with the published text.
 *
 * - PHQ and GAD: phqscreeners.com, "French for France" and "Arabic for Tunisia". No permission needed to
 *   reproduce, translate, display or distribute. PHQ-8/2 and GAD-2 are the first items of the full forms.
 * - WHO-5 French: cdn.who.int, published by WHO under CC BY-NC-SA 3.0.
 * - SWLS: labs.psychology.illinois.edu/~ediener, free to use with credit.
 */

export type TranslatedLocale = Exclude<Locale, 'en'>;

export interface OfficialWording {
  instructions: string;
  prompts: string[];
  /** Answer labels from the lowest score to the highest. */
  choices: string[];
}

export interface OfficialQuestionnaire {
  englishInstructions: string;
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
    ar: 'WHO-5 Well-Being Index, World Health Organization, CC BY-NC-SA 3.0.',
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
};
