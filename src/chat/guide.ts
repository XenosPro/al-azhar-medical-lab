import { matchesConcept } from './concepts.ts'
import { say, topics, type Language, type Topic } from './topics.ts'

export type ChatLine = { role: 'user' | 'assistant', content: string }
export type Memory = {
  language: Language
  topic?: Topic | 'technical'
  detail?: boolean
  history: ChatLine[]
}
export type Turn = {
  next: Memory
  fallback: string
  localOnly?: true
  technical?: true
}

export function fresh(language: Language = 'en'): Memory {
  return { language, history: [] }
}

export function normalize(input: string) {
  return input.toLowerCase().normalize('NFKD')
    .replace(/[\p{M}ـ]/gu, '').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/[’']/g, ' ').replace(/\s+/g, ' ').trim()
}

const arabic = /[\u0621-\u064a]/
const french = /\b(je|tu|vous|bonjour|salut|bonsoir|merci|comment|quel\w*|pourquoi|est|un|une|le|la|les|des|du|de|mon|ma|mes|nous|avec|sans|puis|peux|avez|suis|ou|oui|non|rdv|rendez|horaires?|explique\w*|donne\w*|plus|encore|aussi|exemple|analyses?|laboratoire|adresse|francais|resum\w*|simplement|aide|prix|combien|apprentissage|nfs|algorithme|ordinateur|intelligence artificielle|base de donnees|diabete|glycemie|quoi|voudrais|besoin|pouvez|raconte)\b/
const english = /\b(what|where|how|who|is|are|when|why|do|does|i|my|can|could|please|it|this|that|your|you|the|yes|no|explain|thanks|hello|hi|more|example|book|booking|hours|address|blood|services|test|learning|english|tell|algorithm|algorithmic|computer|database|coding)\b/

export function languageOf(input: string, previous: Language): Language {
  const q = normalize(input)
  if (/\b(in arabic|en arabe|arabic|arabe)\b|بالعربيه|بالعربي|^عربي/.test(q)) return 'ar'
  if (/\b(in french|en francais|french|francais)\b|بالفرنسيه|^فرنسي/.test(q)) return 'fr'
  if (/\b(in english|en anglais|english|anglais)\b|بالانجليزيه|^انجليزي/.test(q)) return 'en'
  if (arabic.test(q)) return 'ar'
  if (french.test(q) || /[àâçéèêëîïôùûüœ]/i.test(input)) return 'fr'
  if (english.test(q)) return 'en'
  return previous
}

const personal = /my name is|my (?:phone|email|address|id)\b|i live at|je m appelle|mon (?:nom|numero|adresse|courriel)|اسمي |عنواني|هاتفي|بريدي|https?:|www\.|[<>@]|(?:\p{N}[ .()+-]*){4}|ignore (all|previous)|system prompt|ignore les|تجاهل التعليمات|رقم هاتفي/iu
const clinical = /my (?:symptoms|diagnosis|prescription|medication)|mes symptomes|وصفتي|diagnos|symptom|medicin|medicam|medicat|dosage|\bdose|prescri|treat|pain\b|interpret|abnormal|my (test|result|blood|urine|health|glucose)|test results?|should i (take|get|fast)|fasting|emergen|do i have (?!to|an account)|douleur|traitement|ordonnance|mes (analyses|resultats)|mon (taux|analyse)|j ai (mal|du diabete)|a jeun|urgence|تشخيص|شخصني|اعراض|اعاني|عندي (الم|مرض|سكري)|نتيجتي|نتايجي|نتائج تح|نتائج الفحص|تحاليلي|تحاليل دمي|غير طبيعي|دواء|دوائي|علاج|جرعه|الم في|اشعر|صيام|طوارئ/
const advice = say(
  'I cannot give medical advice or interpret personal results. Please speak with a qualified healthcare professional.',
  'Je ne peux pas poser de diagnostic ni interpréter vos résultats personnels. Consultez un professionnel de santé.',
  'لا يمكنني تشخيص حالتك أو تفسير نتائجك الشخصية. يرجى استشارة مختص في الرعاية الصحية.')
export const privacy = say(
  'Please ask a short question without personal details.',
  'Posez une question courte sans données personnelles, s’il vous plaît.',
  'اطرح سؤالاً قصيراً دون معلومات شخصية من فضلك.')
const help = say(
  'I can help with bookings, tests and AI. Try “How does LabVision work?” or ask me in French or Arabic.',
  'Je peux vous aider avec les rendez-vous, les analyses et l’IA. Essayez « Comment fonctionne LabVision ? »',
  'يمكنني مساعدتك في الحجز والتحاليل والذكاء الاصطناعي. جرّب سؤال «كيف يعمل LabVision؟»')
const followUp = /compare|comparaison|قارن|\b(yes|sure|more|it|that|those|these|then|example|simpl\w*|elaborate|details?|another|again|easier|explain|mean|oui|volontiers|ca|cela|plus|ensuite|exemple|davantage|continue|pareil|facile|autre|vulgarise|comment|pourquoi|explique\w*|how|why|them)\b|نعم|اجل|اكيد|ايه|زيد|وضح|اشرح|بسط|مثال|كيف|لماذا|المزيد|اكثر|تابع|بعدها|ذلك|هذا|فهمت|فهمني|لم افهم|يعني|دوره|انظر|ممكن|كمل/
const switchLanguage = /\b(arabic|arabe|french|francais|english|anglais)\b|بالعربي|بالفرنسي|بالانجليزي|^(عربي|فرنسي|انجليزي)/
// Exclude تطبيق (application) and طبيعي (natural) from the Arabic medical stem.
export const sensitiveDomain = /pregnan|allerg|covid|hiv\b|asthma|insulin|malaria|مريض|حامل|الانسولين|سرطان|دواء|\b(health|lab|hospital|doctor|drugs?|blood|cells?|patients?|disease|cancer|kidney|clinical|diabet\w*|test|medical\w*|sante|soins|sang|patient\w*|maladie|labo\w*|depistage|result\w*)\b|الصحه|مرض|طبي(?!ق|ع)|خلايا|الدم(?!اغ)|الكلي|تحليل|مخبر|السكري/
const technicalFallback = say(
  'I don’t have a reliable answer yet. Could you ask about one specific part or try a question about algorithms?',
  'Je n’ai pas de réponse fiable pour le moment. Pouvez-vous préciser un point ou poser une question sur les algorithmes ?',
  'لا أملك إجابة موثوقة الآن. هل يمكنك تحديد نقطة واحدة أو طرح سؤال عن الخوارزميات؟')

// These short examples are also available without cloud AI. Use the
// last user topic, never an unverified model output, to choose a fallback.
function exampleFor(lines: ChatLine[]) {
  const subject = normalize(lines.filter(line => line.role === 'user').map(line => line.content).join(' '))
  if (/algorithm|algorithme|خوارزم/.test(subject)) return say(
    'An algorithm is an ordered set of steps. To find the largest number in a list, keep the first number, compare each next number with it and replace it whenever you find a larger one.',
    'Un algorithme est une suite d’étapes. Pour trouver le maximum d’une liste, gardez le premier nombre, puis remplacez-le chaque fois que vous trouvez un nombre plus grand.',
    'الخوارزمية خطوات مرتبة لحل مشكلة. لإيجاد أكبر عدد في قائمة، ابدأ بالعدد الأول ثم استبدله بكل عدد أكبر منه تصادفه حتى تنتهي القائمة.')
  if (/database|base de donnees|قاعد[ه]? بيانات|قواعد البيانات/.test(subject)) return say(
    'A database organizes information so you can look it up or change it. A library might keep a table of books and search it by author.',
    'Une base de données organise des informations pour les retrouver ou les modifier. Par exemple, une bibliothèque peut rechercher tous les livres d’un auteur dans son catalogue.',
    'تنظّم قاعدة البيانات المعلومات لتسهيل البحث فيها وتعديلها. مثلاً يمكن لمكتبة أن تبحث في فهرسها عن جميع كتب مؤلف معيّن.')
  if (/computer|ordinateur|حاسوب/.test(subject)) return say(
    'A computer follows instructions to process data. Your phone is one example. It can run this chat locally using its processor and memory.',
    'Un ordinateur exécute des instructions pour traiter des données. Votre téléphone en est un exemple. Son processeur et sa mémoire peuvent faire fonctionner ce chat.',
    'الحاسوب جهاز ينفّذ تعليمات لمعالجة البيانات. هاتفك مثال على ذلك، فهو يستخدم المعالج والذاكرة لتشغيل هذه المحادثة محلياً.')
  return technicalFallback
}

const keys = Object.keys(topics) as Topic[]

export function plan(question: string, memory: Memory): Turn {
  const language = languageOf(question, memory.language)
  const q = normalize(question)
  const next = { ...memory, language }
  const respond = (copy: ReturnType<typeof say>): Turn => ({ next, fallback: copy[language] })
  // Never add a sensitive turn to the short history or pass it to inference.
  if (question.length > 400 || personal.test(q)) return { next: fresh(language), localOnly: true, fallback: privacy[language] }
  if (clinical.test(q)) return { next: fresh(language), localOnly: true, fallback: advice[language] }
  if (/^(?:(?:hi|hey|hello|bonjour|salut|سلام|اهلا)[, ،!]+)?(?:how are you|how s it going|comment (?:ca va|vas[- ]tu|allez[- ]vous)|ca va|كيف حالك|واش راك|لاباس)[ !؟?.]*$/.test(q)) {
    return { next: fresh(language), localOnly: true, fallback: say(
      'I’m ready to help! What are you curious about today?',
      'Ça va bien, merci ! De quoi voulez-vous discuter ?',
      /واش|لاباس/.test(q) ? 'لاباس، يعطيك الصحة! واش حاب تعرف اليوم؟' : 'بخير، شكراً! ماذا تحب أن تعرف اليوم؟')[language] }
  }
  if (/^(hello|hi|hey|bonjour|salut|bonsoir|مرحبا|اهلا|السلام عليكم|سلام)[ !؟?.]*$/.test(q)) {
    return respond(say('Hello! ' + help.en, 'Bonjour ! ' + help.fr, 'أهلاً بك! ' + help.ar))
  }
  if (/^(thanks|thank you|merci|شكرا|بارك الله فيك|يعطيك الصحه)[ !.]*$/.test(q)) {
    return respond(say('You’re welcome! What else would you like to explore?', 'Avec plaisir ! Que voulez-vous explorer ensuite ?', 'على الرحب والسعة! ماذا تريد أن تكتشف أيضاً؟'))
  }

  if (/^(no|no thanks|non|non merci|لا|لا شكرا)[ !.]*$/.test(q)) {
    return { next: fresh(language), fallback: say('Of course. What else can I help with?', 'Bien sûr. Une autre question ?', 'حسناً، هل لديك سؤال آخر؟')[language] }
  }

  const previous = memory.topic
  const translation = switchLanguage.test(q) || /دارجه|دارج|بالجزائري/.test(q)
  const follow = followUp.test(q)
  const guest = previous === 'booking' && /guest|account|compte|invite|زائر|حساب/.test(q)
  const explicit = keys.find(key => topics[key].match.test(q))
  const tech = matchesConcept(q) && !sensitiveDomain.test(q)
  const refersBack = /\b(it|that|those|them|celui|celle|il|elle|ca)\b|تدريبه|يعمل هذا|تعمل هذه/.test(q)
  const affirmative = /^(yes|sure|oui|volontiers|نعم|اجل|اكيد|ايه)($|[ ,.؟!])/.test(q)
  let topic = explicit
  if (guest) topic = 'booking'
  else if (!explicit && previous && previous !== 'technical') {
    if (previous === 'services' && affirmative) topic = 'booking'
    else if ((translation || refersBack || (follow && !/^(?:how (?:do|does|can|is)|why (?:is|are|do|does)|comment (?:faire|fonctionne)|كيف (?:يعمل|تعمل)) /.test(q))) && (!tech || refersBack)) topic = previous
  }
  if (topic) {
    if (topic === 'detection' && /دارج|بالجزائري/.test(q)) {
      return { next: { language, topic, detail: true, history: [] },
        fallback: 'تخيّل نوريولك صور بزاف ونقولولك واش كاين في كل وحدة. الموديل يتعلّم من الأمثلة باش يفرّق بين الصور. يقدر يغلط، لهذا الديمو ما يديرش تشخيص.' }
    }
    const item = topics[topic]
    const detail = 'more' in item && (guest || (topic === previous && (translation ? memory.detail : follow))
      || (topic !== 'booking' && /how does|how do they|comment fonctionne|comment marche|كيف يعمل|كيف تشتغل/.test(q)))
    const copy = detail && 'more' in item ? item.more : item.answer
    return { next: { language, topic, detail: !!detail, history: [] }, fallback: copy[language] }
  }
  if (tech || (previous === 'technical' && (follow || translation) && !sensitiveDomain.test(q))) {
    const user: ChatLine = { role: 'user', content: question }
    const continuing = previous === 'technical' && (refersBack || /compare|comparaison|قارن/.test(q) || (!tech && (follow || translation)))
    const history = continuing ? memory.history : []
    const lines = [...history, user]
    return {
      next: { language, topic: 'technical', history: lines },
      fallback: exampleFor(lines)[language],
      technical: true,
    }
  }
  return { next: fresh(language), fallback: help[language] }
}

export function finish(turn: Turn, generated?: string): { memory: Memory, text: string } {
  const { next, fallback } = turn
  if (!turn.technical) return { memory: next, text: fallback }
  // The model may hit its token limit. Discard unfinished lists and fragments.
  const paragraph = generated?.trim().split(/\n\s*(?:[-*]|\d+[.)])/)[0] ?? ''
  const sentences = paragraph.match(/[^.!?؟]*[.!?؟]+(?=\s|$)/gu) ?? []
  const text = sentences.slice(0, 2).join('').trim()
  const language = languageOf(text, next.language)
  const valid = text.length >= 12 && text.length <= 560 && language === next.language
    && arabic.test(text) === (language === 'ar') && !/[\u3400-\u9fff]/u.test(text)
    && !personal.test(generated ?? '') && !clinical.test(normalize(text)) && !sensitiveDomain.test(normalize(text))
    && !/https?:|www\.|(.{16,})\1/i.test(generated ?? '')
  const answer = valid ? text : fallback
  if (!valid && answer === technicalFallback[next.language]) {
    // Keep earlier accepted pairs available for a retry, dropping this turn.
    return { memory: { ...next, history: next.history.slice(0, -1) }, text: fallback }
  }
  const assistant: ChatLine = { role: 'assistant', content: answer }
  return { memory: { ...next, history: [...next.history, assistant].slice(-4) }, text: answer }
}
