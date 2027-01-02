// Only literal keys from this dictionary may leave the page. Never pass a
// regex capture, a conversation line or a generic user-defined prompt.
export const concepts = {
  cnn: /\bcnn\b|convolution|التفاف/,
  forest: /random forest|foret|غابه/,
  network: /neural|neurones?|reseau|شبك|عصب/,
  llm: /\bllms?\b|language model|modele de langage|نموذج لغوي|نماذج اللغه/,
  nlp: /\bnlp\b|natural language|langage naturel|اللغه الطبيعيه/,
  retrieval: /\brag\b|retrieval|استرجاع/,
  transformer: /transformers?|محولات/,
  embedding: /embedding|plongement|تضمين/,
  overfitting: /overfitting|surapprentissage|فرط التكيف/,
  vision: /computer vision|vision par ordinateur|الرؤيه الحاسوبيه/,
  supervised: /\bsupervised\b|apprentissage supervise|خاضع للاشراف/,
  unsupervised: /unsupervised|non supervise|غير خاضع للاشراف/,
  deep: /deep learning|apprentissage profond|تعلم العميق/,
  learning: /machine learning|apprentissage automatique|\bml\b|تعلم الاله|تعلم الالي/,
  sorting: /sorting|\btri\b|الفرز/,
  algorithm: /algorith|خوارزم/,
  database: /database|base de donnees|قاعده بيانات|قواعد البيانات/,
  sql: /\bsql\b/,
  python: /python|بايثون/,
  javascript: /javascript|جافا سكريبت/,
  api: /\bapis?\b|واجهه برمجه/,
  cpu: /\bcpu\b|معالج مركزي|المعالجه المركزيه/,
  gpu: /\bgpu\b|معالج الرسوم/,
  wasm: /\bwasm\b|webassembly/,
  onnx: /onnx/,
  mobile: /mobilenet/,
  tensor: /tensor|موتر/,
  vector: /vector|vecteur|متجه/,
  matrix: /matri|مصفوف/,
  statistics: /statisti|احصاء/,
  probability: /probabilit|احتمال/,
  classification: /classification|تصنيف/,
  regression: /regression|انحدار/,
  clustering: /clustering|regroupement|تجميع/,
  precision: /precision|الدقه/,
  recall: /recall|rappel|استدعاء/,
  inference: /inference|استدلال/,
  training: /train|entrain|تدريب/,
  chatbot: /chatbot|robot conversationnel|روبوت/,
  automation: /automation|automatisation|اتمته/,
  computer: /computer|ordinateur|laptop|hardware|حاسوب|حاسب|كمبيوتر/,
  programming: /program|codage|\bcode\b|software|logiciel|برمجه|برمجيات/,
  data: /data|donnees|البيانات/,
  model: /model|نموذج|نماذج/,
  ai: /\b(ai|ia)\b|intelligence|ذكاء/,
}
const keys = Object.keys(concepts) as (keyof typeof concepts)[]
export function labels(text: string) {
  const selected = keys.filter(k => concepts[k].test(text))
  // A compound term like "database" or "computer vision" is a single concept.
  return selected.filter(key =>
    !(key === 'data' && selected.includes('database')) &&
    !(key === 'computer' && selected.includes('vision')) &&
    !(key === 'model' && selected.includes('llm')) &&
    !(key === 'supervised' && selected.includes('unsupervised')))
}
export const matchesConcept = (text: string) => keys.some(k => concepts[k].test(text))
