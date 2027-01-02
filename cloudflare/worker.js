// Standalone module for the Al-Azhar branch preview. No external credentials.
const origin = 'https://al-azhar-medical-lab-git-feature-hybrid-local-chatbot-brainer-x.vercel.app'
const languages = { en: 'English', fr: 'French', ar: 'Modern Standard Arabic' }
const concepts = {
  algorithm: 'algorithms', database: 'databases', computer: 'computers', network: 'neural networks',
  cnn: 'convolutional neural networks', forest: 'random forests', learning: 'machine learning',
  python: 'Python', javascript: 'JavaScript', programming: 'programming', sql: 'SQL',
  data: 'data science', training: 'model training', inference: 'AI inference', model: 'AI models',
  ai: 'artificial intelligence', llm: 'large language models', nlp: 'natural language processing',
  transformer: 'transformer models', embedding: 'embeddings', vector: 'vectors', matrix: 'matrices',
  statistics: 'statistics', probability: 'probability', regression: 'regression', classification: 'classification',
  overfitting: 'overfitting', deep: 'deep learning', chatbot: 'chatbots', automation: 'automation',
  api: 'web APIs', cpu: 'CPUs', gpu: 'GPUs', wasm: 'WebAssembly', onnx: 'ONNX', mobile: 'MobileNet',
  tensor: 'tensors', vision: 'computer vision', retrieval: 'retrieval augmented generation',
  clustering: 'clustering', precision: 'precision in classification', recall: 'recall in classification',
  supervised: 'supervised learning', unsupervised: 'unsupervised learning', sorting: 'sorting algorithms',
}
const styles = {
  explain: 'Define in simple terms', example: 'Give a concrete everyday example of',
  simpler: 'Use an analogy to explain', detail: 'Explain how it works in a little more depth',
  why: 'Explain why it is useful', limits: 'Describe a practical limitation of',
  compare: 'Contrast these concepts', use: 'Explain a practical way to use',
}
const allowed = (dict, key) => typeof key === 'string' && Object.hasOwn(dict, key)

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const headers = {
      'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
      'Access-Control-Allow-Origin': origin, 'Vary': 'Origin',
      'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type',
    }
    const empty = status => new Response(null, { status, headers })
    if (url.pathname !== '/chat' || url.search) return empty(404)
    if (request.headers.get('Origin') !== origin) return empty(403)
    if (request.method === 'OPTIONS') return empty(204)
    if (request.method !== 'POST') return empty(405)
    if (request.headers.get('Content-Type') !== 'application/json') return empty(415)
    const size = Number(request.headers.get('Content-Length'))
    if (!size || size > 192) return empty(413)
    let body
    try { body = await request.json() } catch { return empty(400) }
    if (!body || Object.keys(body).sort().join() !== 'language,related,style,topic') return empty(400)
    const { language, topic, related, style } = body
    if (!allowed(languages, language) || !allowed(concepts, topic) || !allowed(styles, style)
        || (related !== null && (!allowed(concepts, related) || related === topic))
        || (style === 'compare' && !related)) return empty(400)
    try {
      // Shared per-location budget. No visitor identifiers or conversation logs.
      const { success } = await env.LIMITER.limit({ key: 'azhar-preview' })
      if (!success) return empty(429)
      const subject = concepts[topic] + (related ? ' and ' + concepts[related] : '')
      const result = await env.AI.run('@cf/mistralai/mistral-small-3.1-24b-instruct', {
        messages: [
          { role: 'system', content: 'Teach computing to a beginner. Reply only in ' + languages[language] +
            '. Use two short complete sentences in plain text. No lists, links, personal details, health topics or medical advice.' },
          { role: 'user', content: styles[style] + ' (' + subject + ').' },
        ],
        temperature: 0.3, max_tokens: 180,
      })
      const text = result?.response ?? result?.choices?.[0]?.message?.content
      if (typeof text !== 'string' || !text.trim() || text.length > 1200) return empty(502)
      return Response.json({ text }, { headers })
    } catch {
      return empty(503)
    }
  }
}
