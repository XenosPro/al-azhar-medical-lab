// All three versions describe the same public demo. A follow-up can change
// language without translating or resending the visitor's original question.
export type Language = 'en' | 'fr' | 'ar'
export const say = (en: string, fr: string, ar: string) => ({ en, fr, ar })

export const topics = {
  booking: {
    match: /\b(book|booking\w*|appointments?|visit|reserv\w*|schedul\w*|rendez[ -]?vous|rdv|creneau)\b|حجز|احجز|موعد|مواعيد/,
    answer: say(
      'Choose Book Appointment, then pick a service, date and time. No request goes to the lab. Would you like to try it as a guest?',
      'Ouvrez « Book Appointment », puis choisissez une analyse, une date et une heure. Rien n’est envoyé au laboratoire. Voulez-vous essayer sans compte ?',
      'افتح «Book Appointment» واختر التحليل والتاريخ والوقت. الحجز تجريبي ولا يصل إلى المخبر. هل تريد تجربته دون حساب؟'),
    more: say(
      'You can book as a guest without signing in. Choose a sample service and a time, then confirm the demo. Reload the page to reset it.',
      'Vous pouvez continuer sans compte. Choisissez une analyse et un créneau, puis confirmez la simulation. Rechargez la page pour la réinitialiser.',
      'يمكنك المتابعة كزائر دون تسجيل الدخول. اختر تحليلاً ووقتاً ثم أكّد الحجز التجريبي. أعد تحميل الصفحة لمسحه.'),
  },
  vision: {
    match: /lab\s?vision|microscop|malaria|paludisme|blood cell image|image de cellule|ملاريا|صور خلايا الدم|مجهر/,
    answer: say(
      'LabVision runs MobileNetV2 in your browser to classify a single blood cell image. Try a nonclinical sample. Want to know how the model works?',
      'LabVision utilise MobileNetV2 dans votre navigateur pour classer l’image d’une cellule sanguine. Utilisez une image de démonstration. Voulez-vous comprendre le modèle ?',
      'يستعمل LabVision نموذج MobileNetV2 داخل متصفحك لتصنيف صورة خلية دم واحدة. استخدم صورة تجريبية فقط. هل تريد معرفة كيف يعمل؟'),
    more: say(
      'The browser resizes the image to 160 × 160 pixels. MobileNetV2 looks for visual patterns and scores two labels, parasitized and uninfected. The image stays on your device. The scores are educational.',
      'Le navigateur redimensionne l’image à 160 × 160 pixels. MobileNetV2 repère des motifs visuels et attribue un score à deux classes, cellule parasitée et cellule non infectée. L’image reste sur votre appareil. Les scores sont pédagogiques.',
      'يغيّر المتصفح حجم الصورة إلى 160 × 160 بكسل. يبحث النموذج عن أنماط بصرية ثم يعطي درجتين لفئتين، خلية مصابة بالطفيلي وخلية غير مصابة. تبقى الصورة على جهازك والنتائج للتوضيح فقط.'),
  },
  detection: {
    match: /(?:ai|artificial intelligence).*(?:detect|recogniz).*(?:disease|illness)|(?:ia|intelligence artificielle).*detect.*maladie|الذكاء.*(?:كشف|اكتشاف).*مرض|الذكاء.*اكتشاف.*امراض/,
    answer: say(
      'AI can learn patterns from labeled examples. In this demo, LabVision classifies sample images and Lab AI shows fictional screening cases. Would you like a simple example?',
      'L’IA apprend à reconnaître des motifs à partir d’exemples annotés. LabVision classe des images et Lab AI présente des cas fictifs. Vous voulez un exemple simple ?',
      'يتعلم الذكاء الاصطناعي تمييز الأنماط من أمثلة مصنّفة. يعرض Lab AI حالات افتراضية ويصنّف LabVision صوراً تجريبية. هل تريد مثالاً بسيطاً؟'),
    more: say(
      'Imagine learning to sort photos by studying examples. The model does something similar with pixels. It can make mistakes, so the demo cannot diagnose anyone.',
      'Imaginez apprendre à trier des photos en regardant des exemples. Le modèle fait de même avec les pixels. Il peut se tromper et la démo ne pose aucun diagnostic.',
      'تخيّل أنك تتعلم ترتيب الصور من أمثلة. يتعلم النموذج بطريقة مشابهة من نقاط الصورة. قد يخطئ ولا يمكن استخدام العرض للتشخيص.'),
  },
  screening: {
    match: /lab\s?ai|screening|\bckd\b|kidney|depistage|renal|الكلي|الكليتين|الكشف المبكر/,
    answer: say(
      'Lab AI lets you compare two fictional kidney screening cases with simulated results. The original project used a Random Forest. Want to see how that works?',
      'Lab AI compare deux cas fictifs de dépistage rénal avec des résultats simulés. Le projet initial utilisait une forêt aléatoire. Voulez-vous savoir comment elle fonctionne ?',
      'يعرض Lab AI حالتين افتراضيتين لفحص الكليتين بنتائج محاكاة. استخدم المشروع الأصلي نموذج الغابة العشوائية. هل تريد شرح طريقة عمله؟'),
    more: say(
      'Each decision tree makes a prediction from a subset of features. The forest combines their predictions. This demo shows fixed examples, so it cannot assess anyone’s health.',
      'Chaque arbre de décision produit une prédiction à partir de certaines variables. La forêt combine ces prédictions. Les exemples sont fixes et ne permettent aucune évaluation médicale.',
      'تتنبأ كل شجرة قرار بالاعتماد على بعض الخصائص، ثم يجمع النموذج توقعات الأشجار. الأمثلة هنا ثابتة ولا تقيّم صحة أي شخص.'),
  },
  account: {
    match: /sign\s?in|log\s?in|dashboard|account|register|password|compte|connexion|connecter|inscri|tableau de bord|حساب|تسجيل|لوحة التحكم/,
    answer: say(
      'Choose Patient Sign In and then Enter demo to open a fictional dashboard. No password is needed.',
      'Cliquez sur « Patient Sign In », puis sur « Enter demo » pour voir un tableau de bord fictif. Aucun mot de passe n’est nécessaire.',
      'اضغط على «Patient Sign In» ثم «Enter demo» لفتح لوحة تحكم تجريبية دون كلمة مرور.'),
    more: say(
      'Explore the sample appointments and status changes. Reloading the page restores the original examples.',
      'Explorez les rendez-vous fictifs et leurs statuts. Rechargez la page pour retrouver les exemples de départ.',
      'يمكنك استكشاف المواعيد التجريبية وتغيّر حالتها. أعد تحميل الصفحة لاسترجاع الأمثلة الأصلية.'),
  },
  assistant: {
    match: /this (chat|assistant)|how (does the chatbot|do you) work|who are you|qui es[- ]tu|qui etes[- ]vous|ce (chatbot|robot)|comment (fonctionne le chatbot|fonctionnes|marchez)|من انت|^كيف تعمل[ ؟!]*$|هذا المساعد/,
    answer: say(
      'I’m the Al-Azhar demo guide. Ask about the lab in English, French or Arabic. Enable cloud AI for open-ended questions.',
      'Je suis le guide de la démo Al-Azhar. Activez l’IA en ligne pour discuter d’autres sujets en français, arabe ou anglais.',
      'أنا مساعد النسخة التجريبية لمخبر الأزهر. فعّل الذكاء السحابي لطرح أسئلة عامة بالعربية أو الفرنسية أو الإنجليزية.'),
    more: say(
      'I answer lab questions locally. With permission, I send screened general questions to Cloudflare Workers AI.',
      'Je réponds localement sur le laboratoire. Avec votre accord, je transmets les questions générales filtrées à Cloudflare Workers AI.',
      'أجيب عن أسئلة المخبر على جهازك. بموافقتك أرسل الأسئلة العامة بعد فحصها إلى Cloudflare Workers AI.'),
  },
  privacy: {
    match: /privacy|private|offline|upload|sent to|stored|save my|confidential|mes donnees|donnees personnelles|hors ligne|envoi|stocke|خصوصي|بياناتي|بيانات شخصيه|ترسل|تخزن|انترنت|ترفع/,
    answer: say(
      'Guided replies run here. With cloud AI enabled, Cloudflare receives your screened question, language, up to two earlier AI replies and your IP. Filters can miss details. Keep personal and medical information private.',
      'Les réponses guidées sont locales. En mode IA, Cloudflare reçoit votre question filtrée, la langue, jusqu’à deux réponses IA précédentes et votre IP. Évitez toute donnée personnelle ou médicale.',
      'الردود الإرشادية محلية. عند التفعيل يتلقى Cloudflare سؤالك بعد الفحص واللغة وآخر ردّين للذكاء الاصطناعي وعنوان IP. لا تشارك بيانات شخصية أو طبية.'),
    more: say(
      'Cloudflare can see your IP address when you request an AI explanation. Choose guided replies to keep chat processing on this device.',
      'Cloudflare peut voir votre adresse IP quand vous demandez une explication par IA. Les réponses guidées fonctionnent sur votre appareil.',
      'يمكن أن يرى Cloudflare عنوان IP عند طلب شرح بالذكاء السحابي. اختر الردود الإرشادية لمعالجة الأسئلة على جهازك.'),
  },
  hours: {
    match: /\b(hours?|open(?! source)|opening|closed?|weekend|horaires?|ouvert\w*|ferm\w*|heures?)\b|ساعات|اوقات|وقيت|تفتح|تغلق|مفتوح|تخدمو/,
    answer: say(
      'Please check with the laboratory directly for current opening hours. The booking times here are examples.',
      'Vérifiez les horaires auprès du laboratoire. Les créneaux affichés ici sont fictifs.',
      'تواصل مع المخبر مباشرة للتأكد من أوقات العمل. الأوقات المعروضة هنا أمثلة فقط.'),
  },
  location: {
    match: /location|located|address|directions|where are you|where is the lab|street|city|adresse|situe|ou se trouve|ou etes|ou est|cherchell|(?:^| )و?(?:اين|وين)(?: |$)|العنوان|موقع المخبر|شرشال/,
    answer: say(
      'The demo lists Al-Azhar Medical Lab on Rue Frères Saadoun in Cherchell, Algeria.',
      'La démo situe le laboratoire Al-Azhar rue Frères Saadoun à Cherchell, en Algérie.',
      'العنوان المعروض في النسخة التجريبية هو شارع الإخوة سعدون، شرشال، الجزائر.'),
  },
  glucose: {
    match: /diabet|glycem|glucose|blood sugar|السكري|سكر الدم|الغلوكوز|الجلوكوز/,
    answer: say(
      'A glucose test measures sugar in the blood. Diabetes involves persistently high blood sugar. Would you like to know how insulin fits in?',
      'La glycémie mesure la concentration de glucose dans le sang. Le diabète se caractérise par une glycémie durablement élevée. Voulez-vous connaître le rôle de l’insuline ?',
      'يقيس تحليل سكر الدم كمية الغلوكوز في الدم. يتميّز مرض السكري بارتفاع مستمر في سكر الدم. هل تريد معرفة دور الإنسولين؟'),
    more: say(
      'Insulin helps glucose move from the blood into cells for energy. In diabetes, the body makes too little insulin or has trouble using it effectively.',
      'L’insuline aide le glucose à passer du sang vers les cellules qui l’utilisent comme source d’énergie. En cas de diabète, le corps produit trop peu d’insuline ou l’utilise mal.',
      'يساعد الإنسولين الغلوكوز على الانتقال من الدم إلى الخلايا لتوليد الطاقة. في مرض السكري لا ينتج الجسم ما يكفي من الإنسولين أو لا يستعمله بكفاءة.'),
  },
  hematology: {
    match: /hematolog|blood count|\b(cbc|nfs)\b|numeration|علم الدم|صورة الدم|تعداد الدم|خلايا الدم|blood cells|cellules sanguines/,
    answer: say(
      'A complete blood count (CBC) measures several components of blood, including red cells, white cells and platelets. Want a quick explanation of their roles?',
      'La numération formule sanguine (NFS) mesure notamment les globules rouges, les globules blancs et les plaquettes. Voulez-vous connaître leur rôle ?',
      'يقيس تعداد الدم الكامل عدة مكوّنات، منها كريات الدم الحمراء والبيضاء والصفائح الدموية. هل تريد معرفة وظيفة كلّ منها؟'),
    more: say(
      'Red cells carry oxygen, white cells help defend against infection, and platelets help blood clot. A clinician can explain individual results.',
      'Les globules rouges transportent l’oxygène, les globules blancs participent aux défenses immunitaires et les plaquettes à la coagulation. Un professionnel de santé peut expliquer vos résultats.',
      'تنقل الكريات الحمراء الأكسجين، وتساهم الكريات البيضاء في الدفاع ضد العدوى، وتساعد الصفائح على تخثّر الدم. تفسير النتائج الفردية من اختصاص الطبيب.'),
  },
  services: {
    match: /\b(services?|tests?|offer|blood|urine|analyses?|examens?|prestations?|sang|proposez)\b|خدمات|تحاليل|تحليل|فحوص|فحص|بول/,
    answer: say(
      'The demo includes blood tests, urine tests and routine laboratory tests. Would you like to see how booking works?',
      'La démo propose des analyses de sang, d’urine et des analyses courantes. Voulez-vous essayer la prise de rendez-vous ?',
      'تشمل النسخة التجريبية تحاليل الدم والبول والتحاليل الروتينية. هل تريد معرفة كيفية حجز موعد؟'),
  },
  ai: {
    match: /^(what is|what s|define|explain|c est quoi|qu est[- ]ce que|explique|ما هو|ماهو|اشرح لي|واش هو) (the |l )?(ai|ia|artificial intelligence|intelligence artificielle|الذكاء الاصطناعي)[ ?.؟!]*$/,
    answer: say(
      'Artificial intelligence is software that can perform tasks such as recognizing images or understanding language. This site demonstrates both. Want an example?',
      'L’intelligence artificielle permet à un logiciel de reconnaître des images ou de traiter le langage, par exemple. Ce site illustre les deux. Voulez-vous un exemple ?',
      'يتيح الذكاء الاصطناعي للبرامج أداء مهام مثل التعرّف على الصور وفهم اللغة. يوضح هذا الموقع المهمتين. هل تريد مثالاً؟'),
    more: say(
      'LabVision finds visual patterns in images on your device. The optional cloud model answers general questions.',
      'LabVision repère des motifs dans les images sur votre appareil. L’IA en ligne génère des réponses aux questions générales.',
      'يبحث LabVision عن أنماط في الصور على جهازك. ويولّد النموذج السحابي إجابات عن أسئلة عامة.'),
  },
  learning: {
    match: /machine learning|apprentissage automatique|apprentissage machine|تعلم الالي|تعلم الاله|تعلم الالات/,
    answer: say(
      'Machine learning lets a program learn patterns from examples. For instance, a classifier can learn from labeled images and predict a label for a new one.',
      'En apprentissage automatique, un programme apprend à repérer des motifs à partir d’exemples. Un classificateur peut apprendre sur des images étiquetées puis proposer une classe pour une nouvelle image.',
      'يتعلّم البرنامج في التعلّم الآلي أنماطاً من الأمثلة. فمثلاً يتدرّب مصنّف على صور تحمل تسميات ثم يتوقّع فئة صورة جديدة.'),
    more: say(
      'Imagine sorting photos of cats and dogs. You show the model labeled photos, then test it on photos it has never seen. This checks whether it learned useful patterns.',
      'Imaginez un tri de photos de chats et de chiens. On montre au modèle des exemples étiquetés, puis on le teste sur des photos inédites pour voir s’il généralise.',
      'تخيّل نموذجاً يفرّق بين القطط والكلاب. ندرّبه على صور مع تسمياتها ثم نختبره بصور لم يرها من قبل لنعرف إن كان قد تعلّم التمييز بينها.'),
  },
  overview: {
    match: /demo|(?:this|your|the|this portfolio) (?:project|website|portfolio)|features|overview|(?:ce|votre|le) (?:projet|site web)|fonctionnalites|المشروع|الموقع|المزايا/,
    answer: say(
      'This portfolio demo includes sample bookings, a dashboard, Lab AI and LabVision. Which one would you like to explore?',
      'Cette démo propose des rendez-vous fictifs, un tableau de bord, Lab AI et LabVision. Que souhaitez-vous explorer ?',
      'يمكنك تجربة حجز موعد ولوحة التحكم واستكشاف Lab AI وLabVision. بأيّ ميزة تريد أن نبدأ؟'),
  },
}
export type Topic = keyof typeof topics
