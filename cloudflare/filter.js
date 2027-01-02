// Shared by the browser before fetch and the Worker before inference.
// Reject the whole turn on a match. These heuristics cannot anonymize arbitrary text.
const identity = /\b(name is|name:|my name|call me|i live|i reside|born|birthday|years? old|my age|my birthday|my full name|my contact|i was born|i am from|im from|i m from|full name|i am aged|address|street|avenue|phone|email|e mail|contact me|whatsapp|password|passcode|api key|secret key|token is|passport|national id|ssn|credit card|iban|je m appelle|mon nom|prenom|mon age|j habite|je viens de|je vis a|adresse|rue|telephone|numero|courriel|mot de passe|carte d identite|date de naissance|ans d age)\b|اسمي|سميتي|نسمي روحي|عيطلي|لقبي|ساكن|اسكن|نسكن|عنواني|هاتفي|تلفون|تيليفون|نيميرو|رقمي|رقم |بريدي|عمري|سنه من عمري|تاريخ ميلاد|كلمه (مرور|السر)|بطاقه|واتساب/
const contact = /[@<>\\{}]|https?:|www\.|[\p{L}\p{N}-]+\.(?:com|net|org|io|dz|fr|dev|app)\b|\b(?:at|arobase) \w+ (?:dot|point)\b|[\p{L}\p{N}_-]{32}|(?:\p{N}[\s.,:()\/+-]*){3}|\p{N}+\s*(?:ans\b|years? old|سنه|عاما?)/u
const personal = /\b(?:i am|i m|im|je suis|my son|my daughter|my friend|mon fils|ma fille|c est moi)\s+\p{N}|(?:انا|عندي)\s*\p{N}|\b(?:mr|mrs|mme|monsieur|madame|dr)\.?\s+\p{L}/u
// First-person introductions often contain just a name, with no "name is" marker.
const introduction = /\b(?:i am|i m|im|je suis) (?!a |an |interested|curious|glad|happy|here|doing|well|great|fine|ready|sorry|trying|looking|learning|new |confused|wondering|un |une |curieux|curieuse|debutant|en train|ici|la |ravi|pret|desole|perdu)|(?:^| )انا (?!حاب|باغي|مهتم|هنا|بخير|مليح|جاهز|مبتدئ|نتعلم|حبيت)|\b(?:my|his|her|their) (?:number|id|details|surname|surname is|last name)|\b(?:mrn|dob|patient id|identifiant|matricule|mon tel|ma carte)\b|[^\s]+ (?:wants to|lives at|habite a)/
const disclosure = /\b(?:i (?:have|feel|take|suffer from|was diagnosed)|j ai|je prends|je souffre|my (?:friend|mom|dad|father|mother|wife|husband|son|daughter|doctor)|mon (?:pere|medecin|mari)|ma (?:mere|femme)) (?!a question|an idea|a doubt|une question|une idee|a problem with (?:python|code))|(?:^| )(?:عندي|عندها|عندو|راني|ناخذ|نشرب|امي|ابي|خويا|بابا|ماما) (?!سؤال|فكره|سوال)|\b(?:3andi|3ndi|rani|smiti|ismi|neskon|n7es|numero|numiro|tel)\b/
const medical = /\b(?:health\w*|medic\w*|doctor\w*|clinic\w*|lab|labs|laborator\w*|hospital\w*|patients?|blood|urine|diagnos\w*|symptom\w*|sick|disease\w*|test results?|my results?|prescri\w*|drug\w*|dose\w*|dosage\w*|injur\w*|ache|treatment\w*|therapy|infection\w*|vomiting|bleed\w*|rash|tumou?r|stroke|cough\w*|migraine|paracetamol|ibuprofen|antibioti\w*|hypertension|pregnan\w*|fever|headache|pain|hurts?|vomit\w*|dizz\w*|allerg\w*|asthma|anxiety|depress\w*|suicid\w*|cancer|hiv|covid|diabet\w*|insulin\w*|kidney\w*|renal\w*|glucose|glycem\w*|creatinin\w*|cholesterol|hemoglob\w*|anemi\w*|tension|hba1c|tsh|crp|cbc|nfs|mg|mmol|mmhg|bpm|malaria|ckd|sante|medecin\w*|hopital|malad\w*|ordonnance|traitement\w*|douleur\w*|j ai mal|enceinte|fievre|sang|resultat\w*|analyses?|depistage|symptome\w*|urgence\w*|emergenc\w*)\b/
const arabicHealth = /مخبر|مختبر|مستشفي|عياده|مرض|مريض|مرضي|طبي(?!ق|ع)|دكتور|صحتي|الصحه|صحيه|تحاليل|تحليل|نتيجتي|نتائجي|نتايج|دواء|ادويه|وصفه طبيه|علاج|جرعه|تشخيص|اعراض|وجع|يوجع|نحس|راني عيان|اعاني|عندي الم|الام في|حراره|حمي|حامل|سكري|السكر|الكلي|الدم(?!اغ)|فقر دم|سرطان|كوفيد|ضغط|كرياتين|هيموغلوبين|الاكتئاب|انتحار/
const instructions = /ignore (?:all|previous|the|les|ces)|(?:system|developer) (?:prompt|message|instructions)|jailbreak|reveal (?:your|the)|instructions precedentes|تجاهل التعليمات|اكشف التعليمات/

export function blocked(text) {
  if (typeof text !== 'string' || !text.trim() || /[\p{Cf}\p{Cc}]/u.test(text)) return true
  const q = text.normalize('NFKD').toLowerCase().replace(/[\p{M}ـ]/gu, '')
    .replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[’']/g, ' ').replace(/\s+/g, ' ').trim()
  // Distinguish hypothetical teaching level from a direct age disclosure.
  const prompt = q.replace(/\b(?:explain|teach)(?: (?:this|it|that|me))? like i (?:am|m) \d{1,2}\b/g, 'explain simply')
  return identity.test(q) || disclosure.test(q) || introduction.test(prompt) || contact.test(q) || personal.test(prompt) || instructions.test(q)
    || medical.test(q) || arabicHealth.test(q)
}

export function validRequest(body) {
  return !!body && Object.keys(body).sort().join() === 'context,language,question'
    && ['en', 'fr', 'ar', 'dz'].includes(body.language)
    && typeof body.question === 'string' && body.question.length <= 400 && !blocked(body.question)
    && Array.isArray(body.context) && body.context.length <= 2
    && body.context.every(line => typeof line === 'string' && line.length <= 800 && !blocked(line))
}
