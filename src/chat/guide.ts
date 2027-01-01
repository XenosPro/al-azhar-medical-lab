// Only public portfolio facts belong here. No profile, form data or chat history.
const topics = {
  booking: {
    match: /\b(book\w*|appointment\w*|visit|reserv\w*|schedul\w*|time slot\w*)\b/i,
    fact: 'Choose Book Appointment and select a service, date and time.',
    anchors: ['book appointment', 'service', 'date', 'time'],
  },
  vision: {
    match: /\b(lab\s?vision|classif\w*|microscop\w*|image\w*)\b/i,
    fact: 'LabVision runs an image classifier in your browser. Use only nonclinical sample images.',
    anchors: ['labvision', 'image', 'browser'],
  },
  screening: {
    match: /\b(lab\s?ai|screening|ckd|kidney|prediction\w*)\b/i,
    fact: 'Lab AI lets you compare two fictional screening examples with simulated results.',
    anchors: ['lab ai', 'fictional', 'simulated'],
  },
  account: {
    match: /\b(sign\s?in|log\s?in|dashboard|account|register|password|credentials)\b/i,
    fact: 'Choose Patient Sign In and select Enter demo to explore a fictional dashboard.',
    anchors: ['patient sign in', 'enter demo'],
  },
  hours: {
    match: /\b(hours|open\w*|clos\w*|weekend\w*|when)\b/i,
    fact: 'Check with the laboratory directly for current opening hours.',
    anchors: ['laboratory', 'hours'],
  },
  location: {
    match: /\b(location|located|address|directions|where are you|where is the lab|street|city|find (you|the lab))\b/i,
    fact: 'Al-Azhar Medical Lab is on Rue Frères Saadoun in Cherchell, Algeria.',
    anchors: ['rue frères saadoun', 'cherchell', 'algeria'],
  },
  services: {
    match: /\b(service\w*|test\w*|offer\w*|blood|urine)\b/i,
    fact: 'The demo lists blood tests, urine tests and routine laboratory tests.',
    anchors: ['demo', 'blood', 'urine', 'routine'],
  },
  overview: {
    match: /\b(demo|project|website|features|portfolio|overview)\b/i,
    fact: 'This portfolio demo includes simulated appointments, a sample dashboard, Lab AI and LabVision.',
    anchors: ['demo', 'appointments', 'labvision'],
  },
}

type Topic = typeof topics[keyof typeof topics]

export function scriptedReply(question: string) {
  if (/book|appointment|visit/i.test(question))
    return 'Choose Book Appointment, select a service and time, then try a demo booking. No request goes to the lab.'
  if (/location|located|address|where/i.test(question))
    return 'The laboratory is on Rue Frères Saadoun in Cherchell, Algeria.'
  if (/service|test|offer/i.test(question)) return 'The demo includes blood tests, urine tests and routine laboratory tests.'
  if (/hours|open/i.test(question)) return topics.hours.fact
  return 'I can explain the demo, services, location and booking steps. Please keep personal and medical details private.'
}

export function guide(question: string) {
  if (/diagnos|symptom|medicin|treat|prescri|medicat|dosage|\bdose|pain|emergen|interpret|abnormal|my (test|result|blood|urine|health)|test results?|what (does|do) .* mean|should i (take|get|fast)|fasting/i.test(question))
    return 'This demo cannot give medical advice or interpret results. Please contact a qualified healthcare professional.'
  if (question.length > 400 || /[<>@]|\d{4}|ignore (all|previous)|system prompt/i.test(question))
    return 'Please ask a short question about this demo without personal details.'
  const topic = Object.values(topics).find(t => t.match.test(question))
  return topic ?? 'I can help with demo bookings, sign-in, services, location, Lab AI and LabVision.'
}

// Constrain the model to paraphrasing the chosen fact. Never render arbitrary
// generated content (including URLs, contact details or invented medical terms).
export function checkedReply(topic: Topic, output: string) {
  const answer = output.trim()
  const words = (s: string) => s.toLowerCase().match(/[\p{L}]+/gu) ?? []
  const allowed = new Set(words(topic.fact + ' a an the and or in on at of for with to from by is are it this that you your can will here there as our we use click go select selecting choose choosing then first next just please simply available listed located offers includes lets get started access view explore open page menu option button demo website'))
  const valid = answer.length <= 230 && /^[\p{L}\s.,!'-]+[.!]$/u.test(answer)
    && topic.anchors.every(key => answer.toLowerCase().includes(key))
    && words(answer).every(word => allowed.has(word))
    && !/(.{12,})\1/i.test(answer)
  const text = valid ? answer : topic.fact
  return topic === topics.booking ? text + ' This is a demo. No booking reaches the lab.' : text
}
