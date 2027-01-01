import { say, topics, type Language, type Topic } from './topics.ts'

export type ChatLine = { role: 'user' | 'assistant' | 'system', content: string }
export type Memory = {
  language: Language
  topic?: Topic | 'technical'
  detail?: boolean
  history: ChatLine[]
}
export type Turn = {
  next: Memory
  fallback: string
  prompt?: ChatLine[]
}

export function fresh(language: Language = 'en'): Memory {
  return { language, history: [] }
}

function normalize(input: string) {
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

const personal = /[<>@]|(?:\p{N}[ .()+-]*){4}|ignore (all|previous)|system prompt|ignore les|تجاهل التعليمات|رقم هاتفي/iu
const clinical = /diagnos|symptom|medicin|medicam|medicat|dosage|\bdose|prescri|treat|pain\b|interpret|abnormal|my (test|result|blood|urine|health|glucose)|test results?|should i (take|get|fast)|fasting|emergen|do i have (?!to|an account)|douleur|traitement|ordonnance|mes (analyses|resultats)|mon (taux|analyse)|j ai (mal|du diabete)|a jeun|urgence|تشخيص|شخصني|اعراض|اعاني|عندي (الم|مرض|سكري)|نتيجتي|نتايجي|نتائج تح|نتائج الفحص|تحاليلي|تحاليل دمي|غير طبيعي|دواء|دوائي|علاج|جرعه|الم في|اشعر|صيام|طوارئ/
const advice = say(
  'I cannot give medical advice or interpret personal results. Please speak with a qualified healthcare professional.',
  'Je ne peux pas poser de diagnostic ni interpréter vos résultats personnels. Consultez un professionnel de santé.',
  'لا يمكنني تشخيص حالتك أو تفسير نتائجك الشخصية. يرجى استشارة مختص في الرعاية الصحية.')
const privacy = say(
  'Please ask a short question without personal details.',
  'Posez une question courte sans données personnelles, s’il vous plaît.',
  'اطرح سؤالاً قصيراً دون معلومات شخصية من فضلك.')
const help = say(
  'I can help with bookings, tests and AI. Try “How does LabVision work?” or ask me in French or Arabic.',
  'Je peux vous aider avec les rendez-vous, les analyses et l’IA. Essayez « Comment fonctionne LabVision ? »',
  'يمكنني مساعدتك في الحجز والتحاليل والذكاء الاصطناعي. جرّب سؤال «كيف يعمل LabVision؟»')
const followUp = /\b(yes|sure|more|it|that|those|these|then|example|simpl\w*|elaborate|details?|another|again|easier|explain|mean|oui|volontiers|ca|cela|plus|ensuite|exemple|davantage|continue|pareil|facile|autre|vulgarise|comment|pourquoi|explique\w*|how|why|them)\b|نعم|اجل|اكيد|ايه|زيد|وضح|اشرح|بسط|مثال|كيف|لماذا|المزيد|اكثر|تابع|بعدها|ذلك|هذا|فهمت|فهمني|لم افهم|يعني|دوره|انظر|ممكن|كمل/
const switchLanguage = /\b(arabic|arabe|french|francais|english|anglais)\b|بالعربي|بالفرنسي|بالانجليزي|^(عربي|فرنسي|انجليزي)/
const technical = /\b(ai|ia|ml|llms?|cnn|nlp|python|javascript|programming|code|algorith\w*|comput\w*|data\w*|model\w*|neural|networks?|neurones?|reseau\w*|intelligence|learning|apprentissage|training|inference|program\w*|logiciel|codage|informatique|ordinateur|donnees|programmation|automatisation|apprend\w*|method\w*|math\w*|statistic\w*|statistique\w*|probabilit\w*|vector\w*|matri\w*|calcul\w*|hardware|laptop|science|transformers?|random forest|foret|classification|embeddings?|chatbot|robot\w*|overfitting|regression|deep|software|train\w*|tensor\w*|mobilenet\w*|api|gpu|cpu|onnx|webassembly)\b|ذكاء|اصطناع|تعلم|تدريب|نموذج|نماذج|البيانات|برمجه|البرمجيات|الاحصاء|الرياضيات|حاسب|كمبيوتر|قواعد بيانات|بايثون|تقنيه|الخوارزم|شبك|العصب|غابه|تصنيف|حاسوب|روبوت/
const sensitiveDomain = /\b(health|lab|hospital|doctor|drugs?|blood|cells?|patients?|disease|cancer|kidney|clinical|diabet\w*|test|medical\w*|sante|soins|sang|patient\w*|maladie|labo\w*|depistage|result\w*)\b|الصحه|مرض|طبي|خلايا|الدم|الكلي|تحليل|مخبر|السكري/
const prompt = say(
  'You teach computing. Answer in English in two short sentences. Use plain language without lists. Never give medical advice or invent lab details.',
  'Tu enseignes l’informatique. Réponds uniquement en français en deux phrases courtes sans liste. Aucun conseil médical ni détail inventé sur le laboratoire.',
  'أنت معلم حاسوب. أجب بالعربية فقط في جملتين قصيرتين دون قوائم. لا تقدم نصائح طبية ولا تخترع معلومات عن المخبر.')
const technicalFallback = say(
  'I can explain the models in this demo. Would you like to explore LabVision or Lab AI?',
  'Je peux expliquer les modèles de la démo. Vous préférez LabVision ou Lab AI ?',
  'يمكنني شرح نماذج هذا المشروع. هل تفضّل التعرف على LabVision أم Lab AI؟')

const keys = Object.keys(topics) as Topic[]

export function plan(question: string, memory: Memory): Turn {
  const language = languageOf(question, memory.language)
  const q = normalize(question)
  const next = { ...memory, language }
  const respond = (copy: ReturnType<typeof say>): Turn => ({ next, fallback: copy[language] })
  // Never add a sensitive turn to the short history or pass it to inference.
  if (question.length > 400 || personal.test(q)) return { next: fresh(language), fallback: privacy[language] }
  if (clinical.test(q)) return { next: fresh(language), fallback: advice[language] }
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
  const translation = switchLanguage.test(q)
  const follow = followUp.test(q)
  const guest = previous === 'booking' && /guest|account|compte|invite|زائر|حساب/.test(q)
  const explicit = keys.find(key => topics[key].match.test(q))
  const tech = technical.test(q) && !sensitiveDomain.test(q)
  const refersBack = /\b(it|that|those|them|celui|celle|il|elle|ca)\b|تدريبه|يعمل هذا|تعمل هذه/.test(q)
  const affirmative = /^(yes|sure|oui|volontiers|نعم|اجل|اكيد|ايه)($|[ ,.؟!])/.test(q)
  let topic = explicit
  if (guest) topic = 'booking'
  else if (!explicit && previous && previous !== 'technical') {
    if (previous === 'services' && affirmative) topic = 'booking'
    else if ((translation || follow || refersBack) && (!tech || refersBack)) topic = previous
  }
  if (topic) {
    const item = topics[topic]
    const detail = 'more' in item && (guest || (topic === previous && (translation ? memory.detail : follow))
      || (topic !== 'booking' && /how does|how do they|comment fonctionne|comment marche|كيف يعمل|كيف تشتغل/.test(q)))
    const copy = detail && 'more' in item ? item.more : item.answer
    return { next: { language, topic, detail: !!detail, history: [] }, fallback: copy[language] }
  }
  if (tech || (previous === 'technical' && (follow || translation) && !sensitiveDomain.test(q))) {
    const user: ChatLine = { role: 'user', content: question }
    const history = previous === 'technical' && (follow || translation || refersBack) ? memory.history : []
    return {
      next: { language, topic: 'technical', history: [...history, user] },
      fallback: technicalFallback[language],
      prompt: [{ role: 'system', content: prompt[language] }, ...history, user],
    }
  }
  return { next: fresh(language), fallback: help[language] }
}

export function finish(turn: Turn, generated?: string): { memory: Memory, text: string } {
  const { next, fallback } = turn
  if (!turn.prompt) return { memory: next, text: fallback }
  // The model may hit its token limit. Discard unfinished lists and fragments.
  const paragraph = generated?.trim().split(/\n\s*(?:[-*]|\d+[.)])/)[0] ?? ''
  const sentences = paragraph.match(/[^.!?؟]*[.!?؟]+(?=\s|$)/gu) ?? []
  const text = sentences.slice(0, 2).join('').trim()
  const language = languageOf(text, next.language)
  const valid = text.length >= 12 && text.length <= 560 && language === next.language
    && arabic.test(text) === (language === 'ar') && !/[\u3400-\u9fff]/u.test(text)
    && !personal.test(generated ?? '') && !clinical.test(normalize(text)) && !sensitiveDomain.test(normalize(text))
    && !/https?:|www\.|(.{16,})\1/i.test(generated ?? '')
  if (!valid) return { memory: fresh(next.language), text: fallback }
  const assistant: ChatLine = { role: 'assistant', content: text }
  return { memory: { ...next, history: [...next.history, assistant].slice(-4) }, text }
}
