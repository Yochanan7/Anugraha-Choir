// Temporary original Nepali lyrics and illustrative Scripture paraphrases.
const paraphraseLabel = 'नमुना नेपाली भावार्थ'
const titleCollator = new Intl.Collator('ne-NP')

const songs = [
  {
    id: 'bethlehemko-raat',
    title: 'बेथलेहेमको रात',
    englishTitle: 'Night in Bethlehem',
    lyrics: [
      'बेथलेहेमको रातमा शान्ति ओर्लियो\nसानो बालकमा ठूलो आशा पलायो',
      'गोठको कुनामा माया भेट्यौँ\nखाली हात भए पनि गीत लिएर आयौँ',
    ],
    scriptures: [{
      id: 'christmas-luke-2-7',
      reference: 'लूका २:७',
      text: 'मरियमले आफ्नो पहिलो छोरा जन्माइन्। बस्ने ठाउँ नपाएकाले उनले बालकलाई कपडामा बेरेर डुँडमा राखिन्।',
      label: paraphraseLabel,
    }],
  },
  {
    id: 'aashako-bihan',
    title: 'आशाको बिहान',
    englishTitle: 'Morning of Hope',
    lyrics: [
      'अँध्यारो बाटोमा आशाको बिहान खुल्यो\nयेशू आउनुभयो, थाकेको मन उठ्यो',
      'घरघरमा हामी यो खुसी बाँडौँ\nएक्लो मनलाई साथ दिँदै गीत गाऔँ',
    ],
    scriptures: [{
      id: 'christmas-isaiah-9-2',
      reference: 'यशैया ९:२',
      text: 'अँध्यारोमा हिँडिरहेका मानिसहरूले ठूलो उज्यालो देखे। गहिरो छायामा बाँचिरहेका मानिसहरूमाथि ज्योति चम्कियो।',
      label: paraphraseLabel,
    }],
  },
  {
    id: 'charwaha-ko-khusi',
    title: 'चरवाहाको खुसी',
    englishTitle: 'The Shepherd’s Joy',
    lyrics: [
      'चिसो मैदानमा खबर मीठो सुनियो\nडराएका चरवाहाको मुहार उज्यालियो',
      'हामी पनि खुसी बोकेर अघि बढौँ\nसबैलाई प्रभुको प्रेम सुनाऔँ',
    ],
    scriptures: [{
      id: 'christmas-luke-2-10-11',
      reference: 'लूका २:१०–११',
      text: 'स्वर्गदूतले चरवाहाहरूलाई नडराउन भने। उनले सबैका लागि खुसीको खबर सुनाए। दाऊदको सहरमा मुक्तिदाता जन्मनुभएको थियो।',
      label: paraphraseLabel,
    }],
  },
]

export function getChristmasSongs(additionalSongs = []) {
  return [...songs, ...additionalSongs].sort((first, second) => titleCollator.compare(first.title, second.title))
}

export function getChristmasSong(songId) {
  return songs.find(({ id }) => id === songId)
}
