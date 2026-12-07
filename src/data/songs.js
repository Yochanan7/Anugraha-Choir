// Temporary demonstration songs. All lyrics are original illustrative Nepali text.
const songs = [
  {
    id: 'bihan-ko-jyoti',
    categorySlug: 'chorus',
    title: 'बिहानको ज्योति',
    lyrics: [
      'बिहानको उज्यालोमा नयाँ दिन खुल्छ\nतपाईंको दयाले मन फेरि उठ्छ',
      'हाम्रा स्वरहरू एउटै गीतमा मिलून्\nयो सानो धन्यवाद तपाईंमा पुगून्',
    ],
  },
  {
    id: 'eutai-swar',
    categorySlug: 'chorus',
    title: 'एउटै स्वर',
    lyrics: [
      'फरक स्वर लिएर हामी भेला भयौँ\nतपाईंको प्रेममा एउटै गीत बन्यौँ',
      'मेरो स्वर थाक्दा साथीले सम्हालोस्\nहाम्रो गीतले सबैलाई ठाउँ दिओस्',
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
  },
  {
    id: 'nirab-prarthana',
    categorySlug: 'bhajan',
    title: 'नीरव प्रार्थना',
    lyrics: [
      'साँझको शान्तिमा म तपाईंलाई खोज्छु\nभन्न नसकेका कुरा पनि सुम्पन्छु',
      'शब्द थोरै छन्, तर मन खुला छ\nतपाईं नजिक हुँदा मौनमा पनि आशा छ',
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
  },
  {
    id: 'khola-kinar',
    categorySlug: 'bhajan',
    title: 'खोलाको किनार',
    lyrics: [
      'खोलाको किनारमा रोपिएको बिरुवा\nतपाईंको वचनमा जरा गाडोस् मेरो मन',
      'चर्को घाम लागे पनि धैर्यले पर्खूँ\nसमय आएपछि मिठो फल फलोस्',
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
  },
  {
    id: 'asrayako-chhaya',
    categorySlug: 'worship-song',
    title: 'आश्रयको छाया',
    lyrics: [
      'आकाश गर्जिँदा बाटो सुनसान हुन्छ\nतपाईंको छायामा मेरो डर थामिन्छ',
      'आँधी रोकिएला भनी कुर्नु पर्दैन\nतपाईं नजिक हुँदा म यहीँ पनि गाउन सक्छु',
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
  },
  {
    id: 'khusi-sanga-dinchhu',
    categorySlug: 'bheti',
    title: 'खुसीसँग दिन्छु',
    lyrics: [
      'आफ्ना हात खुला राखेर आज दिन्छु\nतपाईंले दिनुभएको सम्झेर खुसी हुन्छु',
      'ठूलो होस् वा सानो, यो मेरो धन्यवाद\nस्वीकार्नुहोस् प्रभु, प्रेमले दिएको भेटी',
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
  },
  {
    id: 'samayako-bheti',
    categorySlug: 'bheti',
    title: 'समयको भेटी',
    lyrics: [
      'आजको केही समय अरूका लागि राख्छु\nथाकेका हातलाई मेरो हात दिन्छु',
      'कसैले नदेखे पनि सेवा जारी राखूँ\nसाना कामबाट तपाईंको प्रेम बाँडूँ',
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
  },
  {
    id: 'gharsamma-aashish',
    categorySlug: 'closing-hymn',
    title: 'घर सम्म आशीष',
    lyrics: [
      'आशीष यो कोठाभित्र मात्र नरहोस्\nघरको ढोकासम्म हामीसँग जाओस्',
      'बाटोमा भेटेका र घरमा पर्खेकालाई\nपरमप्रभुको कृपा र शान्ति मिलोस्',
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
  },
]

export function getSongsByCategory(categorySlug) {
  return songs.filter((song) => song.categorySlug === categorySlug)
}

export function getSongById(categorySlug, songId) {
  return songs.find((song) => song.categorySlug === categorySlug && song.id === songId)
}
