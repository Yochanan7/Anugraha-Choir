// Temporary demonstration songs. All lyrics are original illustrative Nepali text.
// Scripture entries are illustrative summaries, not quotations from a Bible translation.
const paraphraseLabel = 'नमुना नेपाली भावार्थ'

const songs = [
  {
    id: 'bihan-ko-jyoti',
    categorySlug: 'chorus',
    title: 'बिहानको ज्योति',
    englishTitle: 'Morning Light',
    lyrics: [
      'बिहानको उज्यालोमा नयाँ दिन खुल्छ\nतपाईंको दयाले मन फेरि उठ्छ',
      'हाम्रा स्वरहरू एउटै गीतमा मिलून्\nयो सानो धन्यवाद तपाईंमा पुगून्',
    ],
    scriptures: [
      {
        id: 'psalm-118-24',
        reference: 'भजनसंग्रह ११८:२४',
        text: 'आजको दिन परमप्रभुले दिनुभएको हो। हामी यस दिनमा खुसी मनाऔँ।',
        label: paraphraseLabel,
      },
    ],
  },
  {
    id: 'eutai-swar',
    categorySlug: 'chorus',
    title: 'एउटै स्वर',
    englishTitle: 'One Voice',
    lyrics: [
      'फरक स्वर लिएर हामी भेला भयौँ\nतपाईंको प्रेममा एउटै गीत बन्यौँ',
      'मेरो स्वर थाक्दा साथीले सम्हालोस्\nहाम्रो गीतले सबैलाई ठाउँ दिओस्',
    ],
    scriptures: [
      {
        id: 'ephesians-4-3',
        reference: 'एफिसी ४:३',
        text: 'पवित्र आत्माले दिनुभएको एकता कायम राख्न शान्तिसँग एकअर्कामा बाँधिएर बसौँ।',
        label: paraphraseLabel,
      },
    ],
  },
  {
    id: 'ananda-ko-dhun',
    categorySlug: 'chorus',
    title: 'आनन्दको धुन',
    lyrics: [
      'आनन्दको धुन आज आँगनभरि फैलियो\nथाकेको मुहारमा फेरि हाँसो पलायो',
      'परमप्रभु, तपाईंको काम सम्झन्छौँ\nखुसीका स्वरमा धन्यवाद चढाउँछौँ',
    ],
    scriptures: [
      {
        id: 'psalm-100-1-2',
        reference: 'भजनसंग्रह १००:१–२',
        text: 'सारा पृथ्वीले परमप्रभुको जयजयकार गरोस्। खुसीसाथ उहाँको सेवा गरौँ र गीत गाउँदै उहाँकहाँ जाऔँ।',
        label: paraphraseLabel,
      },
    ],
  },
  {
    id: 'nirab-prarthana',
    categorySlug: 'bhajan',
    title: 'नीरव प्रार्थना',
    lyrics: [
      'साँझको शान्तिमा म तपाईंलाई खोज्छु\nभन्न नसकेका कुरा पनि सुम्पन्छु',
      'शब्द थोरै छन्, तर मन खुला छ\nतपाईं नजिक हुँदा मौनमा पनि आशा छ',
    ],
    scriptures: [
      {
        id: 'psalm-62-8',
        reference: 'भजनसंग्रह ६२:८',
        text: 'हरेक समयमा परमेश्वरमा भरोसा गर। आफ्नो मनको कुरा उहाँलाई भन, किनकि उहाँ हाम्रो आश्रय हुनुहुन्छ।',
        label: paraphraseLabel,
      },
    ],
  },
  {
    id: 'goreto-ko-diyo',
    categorySlug: 'bhajan',
    title: 'गोरेटोको दियो',
    lyrics: [
      'कुहिरो लाग्दा गोरेटो हराउँछ\nतपाईंको वचनले पाइला देखाउँछ',
      'टाढाको बाटो आजै देख्नुपर्दैन\nअर्को पाइला चाल्न यति उज्यालो पुग्छ',
    ],
    scriptures: [
      {
        id: 'psalm-119-105',
        reference: 'भजनसंग्रह ११९:१०५',
        text: 'परमेश्वरको वचनले दियोले झैँ हाम्रो बाटो देखाउँछ र पाइला चाल्न उज्यालो दिन्छ।',
        label: paraphraseLabel,
      },
    ],
  },
  {
    id: 'khola-kinar',
    categorySlug: 'bhajan',
    title: 'खोलाको किनार',
    lyrics: [
      'खोलाको किनारमा रोपिएको बिरुवा\nतपाईंको वचनमा जरा गाडोस् मेरो मन',
      'चर्को घाम लागे पनि धैर्यले पर्खूँ\nसमय आएपछि मिठो फल फलोस्',
    ],
    scriptures: [
      {
        id: 'psalm-1-2-3',
        reference: 'भजनसंग्रह १:२–३',
        text: 'परमप्रभुको शिक्षामा रमाउँदै दिनरात त्यसमा मन लगाउने मानिस पानीको छेउमा रोपिएको रूखजस्तै हुन्छ। उसले ठीक समयमा फल दिन्छ।',
        label: paraphraseLabel,
      },
    ],
  },
  {
    id: 'khula-hridaya',
    categorySlug: 'worship-song',
    title: 'खुला हृदय',
    lyrics: [
      'तपाईंको सामु मेरो हृदय खोल्छु\nमन थाकेको बेला पनि तपाईंलाई खोज्छु',
      'प्रशंसा मेरो ओठमा मात्र नरहोस्\nमेरो काम र बोलीमा पनि देखियोस्',
    ],
    scriptures: [
      {
        id: 'romans-12-1',
        reference: 'रोमी १२:१',
        text: 'परमेश्वरको दया सम्झेर आफ्नो जीवन उहाँलाई अर्पण गर। यसरी जिउनु नै उहाँको आराधना हो।',
        label: paraphraseLabel,
      },
    ],
  },
  {
    id: 'asrayako-chhaya',
    categorySlug: 'worship-song',
    title: 'आश्रयको छाया',
    lyrics: [
      'आकाश गर्जिँदा बाटो सुनसान हुन्छ\nतपाईंको छायामा मेरो डर थामिन्छ',
      'आँधी रोकिएला भनी कुर्नु पर्दैन\nतपाईं नजिक हुँदा म यहीँ पनि गाउन सक्छु',
    ],
    scriptures: [
      {
        id: 'psalm-46-1',
        reference: 'भजनसंग्रह ४६:१',
        text: 'परमेश्वर हाम्रो आश्रय र बल हुनुहुन्छ। सङ्कटको बेला उहाँको सहायता सधैँ पाइन्छ।',
        label: paraphraseLabel,
      },
    ],
  },
  {
    id: 'raata-pachhiko-aasha',
    categorySlug: 'worship-song',
    title: 'रातपछिको आशा',
    lyrics: [
      'लामो रातमा थाकेका आँखा\nटाढाको उज्यालोतिर अझै हेर्छन्',
      'बिहान नयाँ दया लिएर आउँछ\nतपाईंमा मेरो भरोसा फेरि पलाउँछ',
    ],
    scriptures: [
      {
        id: 'lamentations-3-22-23',
        reference: 'विलाप ३:२२–२३',
        text: 'परमप्रभुको दया सकिँदैन। हरेक बिहान उहाँको करुणा नयाँ हुन्छ। उहाँ विश्वासयोग्य हुनुहुन्छ।',
        label: paraphraseLabel,
      },
    ],
  },
  {
    id: 'khusi-sanga-dinchhu',
    categorySlug: 'bheti',
    title: 'खुसीसँग दिन्छु',
    lyrics: [
      'आफ्ना हात खुला राखेर आज दिन्छु\nतपाईंले दिनुभएको सम्झेर खुसी हुन्छु',
      'ठूलो होस् वा सानो, यो मेरो धन्यवाद\nस्वीकार्नुहोस् प्रभु, प्रेमले दिएको भेटी',
    ],
    scriptures: [
      {
        id: '2-corinthians-9-7',
        reference: '२ कोरिन्थी ९:७',
        text: 'आफ्नो मनले ठानेअनुसार देऊ। कर वा मन नलागी दिनुभन्दा खुसीले दिने मानिसलाई परमेश्वर प्रेम गर्नुहुन्छ।',
        label: paraphraseLabel,
      },
    ],
  },
  {
    id: 'baadeko-roti',
    categorySlug: 'bheti',
    title: 'बाँडेको रोटी',
    lyrics: [
      'मेरो थालको रोटी दुई भाग पार्छु\nभोकाएको साथीलाई आफ्नै छेउमा राख्छु',
      'उसको कुरा सुन्न केही बेर बस्छु\nहामीसँग भएको दुवैले बाँडेर खान्छौँ',
    ],
    scriptures: [
      {
        id: 'isaiah-58-7',
        reference: 'यशैया ५८:७',
        text: 'भोकाएकासँग आफ्नो खाना बाँड, आश्रय नभएकालाई ठाउँ देऊ र लुगा चाहिनेलाई लुगा देऊ। आफ्ना मानिसको खाँचोबाट मुख नफर्काऊ।',
        label: paraphraseLabel,
      },
    ],
  },
  {
    id: 'samayako-bheti',
    categorySlug: 'bheti',
    title: 'समयको भेटी',
    lyrics: [
      'आजको केही समय अरूका लागि राख्छु\nथाकेका हातलाई मेरो हात दिन्छु',
      'कसैले नदेखे पनि सेवा जारी राखूँ\nसाना कामबाट तपाईंको प्रेम बाँडूँ',
    ],
    scriptures: [
      {
        id: 'galatians-5-13',
        reference: 'गलाती ५:१३',
        text: 'पाएको स्वतन्त्रता आफ्नै इच्छा पूरा गर्न मात्र प्रयोग नगर। प्रेमले एकअर्काको सेवा गर।',
        label: paraphraseLabel,
      },
    ],
  },
  {
    id: 'shantima-farkaun',
    categorySlug: 'closing-hymn',
    title: 'शान्तिमा फर्कौँ',
    lyrics: [
      'आजको गीत सकियो, घर जाने बेला भयो\nतपाईंको शान्ति हाम्रो मनमा रहिरहोस्',
      'भोलिको बाटोमा फेरि डर लागे पनि\nतपाईंको शान्ति सम्झेर अघि सर्न सकौँ',
    ],
    scriptures: [
      {
        id: 'john-14-27',
        reference: 'यूहन्ना १४:२७',
        text: 'येशूले आफ्ना चेलाहरूलाई संसारले दिनेभन्दा फरक शान्ति दिनुभयो। उहाँले उनीहरूलाई चिन्ता नगर्न र नडराउन भन्नुभयो।',
        label: paraphraseLabel,
      },
    ],
  },
  {
    id: 'gharsamma-aashish',
    categorySlug: 'closing-hymn',
    title: 'घर सम्म आशीष',
    lyrics: [
      'आशीष यो कोठाभित्र मात्र नरहोस्\nघरको ढोकासम्म हामीसँग जाओस्',
      'बाटोमा भेटेका र घरमा पर्खेकालाई\nपरमप्रभुको कृपा र शान्ति मिलोस्',
    ],
    scriptures: [
      {
        id: 'numbers-6-24-26',
        reference: 'गन्ती ६:२४–२६',
        text: 'परमप्रभुले तिमीलाई आशीष दिऊन् र रक्षा गरून्। उहाँले तिमीमाथि कृपा गरून् र तिमीलाई शान्ति दिऊन्।',
        label: paraphraseLabel,
      },
    ],
  },
  {
    id: 'farkine-batoma',
    categorySlug: 'closing-hymn',
    title: 'फर्किने बाटोमा',
    lyrics: [
      'फर्किने बाटोमा तपाईं हाम्रो साथमा हुनुहोस्\nथाकेका पाइलालाई अघि बढ्न बल दिनुहोस्',
      'आउने र जाने हरेक घडीमा\nतपाईंको हेरचाह हामी सम्झिरहौँ',
    ],
    scriptures: [
      {
        id: 'psalm-121-8',
        reference: 'भजनसंग्रह १२१:८',
        text: 'अहिलेदेखि सधैँभरि तिमी जाँदा र फर्कँदा परमप्रभुले तिम्रो हेरचाह गर्नुहुनेछ।',
        label: paraphraseLabel,
      },
    ],
  },
]

export function getSongsByCategory(categorySlug) {
  return songs.filter((song) => song.categorySlug === categorySlug)
}

export function getSongById(categorySlug, songId) {
  return songs.find((song) => song.categorySlug === categorySlug && song.id === songId)
}
