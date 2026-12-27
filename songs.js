// Add lyrics & sections to songs 2–13 in the same format as song 1.
// Each chord's `x` is its horizontal position (%) relative to its lyric line.
window.SONGS = [
  {
    id: 1,
    title: "भजन 40 — Arddha Nishama Li Susandesha",
    intro: {
      label: "Intro:",
      chords: "D G A",
      note: "(Chord 1 1 only)"
    },
    sections: [
      {
        label: "Chorus",
        lines: [
          {
            lyric: "(अर्द्ध निशामा लिई सुसन्देश,",
            chords: [
              { label: "D", x: 0 },
              { label: "G", x: 35 },
              { label: "D", x: 48 },
              { label: "A7", x: 75 }
            ]
          },
          {
            lyric: "दीन बनी आयौं हामी, तिम्रो द्वारमा) २",
            chords: [
              { label: "D", x: 60 }
            ]
          }
        ]
      },
      {
        label: "Verse 1",
        lines: [
          {
            lyric: "(दुर्दशा यो सब देखी संसारको",
            chords: [
              { label: "D", x: 0 },
              { label: "A", x: 63 }
            ]
          },
          {
            lyric: "पापको भारले मानव मिचेको) २",
            chords: [
              { label: "G", x: 0 },
              { label: "A", x: 43 },
              { label: "D", x: 69 }
            ]
          },
          {
            lyric: "(जिन्दगीको हाल सुधार्न भनी) २",
            chords: [
              { label: "D", x: 0 },
              { label: "G", x: 40 },
              { label: "A7", x: 53 },
              { label: "D", x: 73 }
            ]
          },
          {
            lyric: "ईश्वर पुत्र जगमा आए संकोच नमानी।",
            chords: [
              { label: "A7", x: 18 },
              { label: "D", x: 75 }
            ]
          }
        ]
      },
      {
        label: "Verse 2",
        lines: [
          { lyric: "(ईश्वर र मानव बीचको पर्दा", chords: [] },
          { lyric: "पापी मानवको पापले गर्दा) २", chords: [] },
          { lyric: "(तोड़ी मानवलाई लान ईश्वरकहाँ) २", chords: [] },
          { lyric: "आउनुभयो महान् ईश्वर दुष्ट संसारमा।", chords: [] }
        ]
      },
      {
        label: "Verse 3",
        lines: [
          { lyric: "(शहर येरुशलेम, गावैं बेथलेहेम", chords: [] },
          { lyric: "जन्मे गोठैमा बालक एक नरम) २", chords: [] },
          { lyric: "(ख्रीष्ट जीवनधार, येशू तारणहार) २", chords: [] },
          { lyric: "बिश्वास ल्याई आउने जति हुन्छन् मृत्युपार।", chords: [] }
        ]
      }
    ]
  },
  {
    id: 2,
    title: "भजन 480 — Haskhela Gardai Bhanideu",
    intro: {
      label: "Intro",
      chords: "C Am F G",
      note: ""
    },
    sections: [
      {
        label: "Chorus",
        lines: [
          {
            lyric: "हाँस-खेल गर्दै भनिदेऊ, संसार सबैलाई",
            chords: [
              { label: "C", x: 0 },
              { label: "Am", x: 39 },
              { label: "Em", x: 67 },
              { label: "Am", x: 91 }
            ]
          },
          {
            lyric: "धरतीको बोझ उठाइलाने, जन्मिए मुक्तिदाता",
            chords: [
              { label: "Am", x: 0 },
              { label: "G", x: 33 },
              { label: "D", x: 58 },
              { label: "C", x: 85 }
            ]
          },
          {
            lyric: "(मानिसको चोला लिएर, गरीब गोठैमा)२",
            chords: [
              { label: "C", x: 0 },
              { label: "Dm", x: 46 },
              { label: "C", x: 63 },
              { label: "G7", x: 79 },
              { label: "C", x: 89 }
            ]
          },
          {
            lyric: "हाँस-खेल गर्दै भनिदेऊ",
            chords: [
              { label: "C", x: 0 },
              { label: "Am", x: 67 },
              { label: "C", x: 93 }
            ]
          }
        ]
      },
      {
        label: "Verse 1",
        lines: [
          {
            lyric: "(गोठालाहरूलाई पहिले, दर्शन पठाए पिताले)2",
            chords: [
              { label: "C", x: 0 },
              { label: "G", x: 35 },
              { label: "C", x: 53 },
              { label: "G", x: 68 },
              { label: "C", x: 83 }
            ]
          },
          {
            lyric: "दूतगण आई भन्नलागे, साँझको बेलामा",
            chords: [
              { label: "C", x: 0 },
              { label: "G", x: 34 },
              { label: "D", x: 62 },
              { label: "C", x: 92 }
            ]
          },
          {
            lyric: "(तारणहार प्रभु जन्मिए आज, दाऊदको शहरमा)×2",
            chords: [
              { label: "C", x: 0 },
              { label: "G7", x: 31 },
              { label: "C", x: 60 },
              { label: "G", x: 68 },
              { label: "C", x: 82 }
            ]
          },
          {
            lyric: "(गई हेर तिम्रो प्रभुलाई, पहिले नजरमा)×2",
            chords: [
              { label: "C", x: 2 },
              { label: "G", x: 40 },
              { label: "Am", x: 59 },
              { label: "F", x: 73 },
              { label: "G", x: 80 },
              { label: "C", x: 89 }
            ]
          }
        ]
      },
      {
        label: "Verse 2",
        lines: [
          { lyric: "(पूर्वका ज्ञानी ज्योतिषी, आकाश हेरेर बात गर्थे)२", chords: [] },
          { lyric: "साँझको नौलो तारा देखी, हर्षले रमाए", chords: [] },
          { lyric: "(राजाहरूका राजा, जन्मेको पत्ता लगाए)×2", chords: [] },
          { lyric: "(परमपितालाई मन खोली, धन्यवाद चढाए)×2", chords: [] }
        ]
      }
    ]
  },
  {
    id: 3,
    title: "भजन 35 — Herana Akashma Tarako Ujyalo",
    intro: {
      label: "Intro",
      chords: "G Em C D",
      note: ""
    },
    sections: [
      {
        label: "Chorus",
        lines: [
          {
            lyric: "हेरन आकाशमा ताराको उज्यालो",
            chords: [
              { label: "G", x: 0 },
              { label: "D", x: 21 },
              { label: "G", x: 34 },
              { label: "D", x: 68 },
              { label: "G", x: 81 }
            ]
          },
          {
            lyric: "(नवजात प्रभुको दर्शन गर्न, नगर बियाँलो) २",
            chords: [
              { label: "D", x: 0 },
              { label: "G", x: 29 },
              { label: "D7", x: 62 },
              { label: "G", x: 73 }
            ]
          }
        ]
      },
      {
        label: "Verse 1",
        lines: [
          {
            lyric: "(ईश्वरको वचन पूरा गर्नलाई, आए प्रभु जगमा) २",
            chords: [
              { label: "G", x: 0 },
              { label: "D", x: 34 },
              { label: "D7", x: 61 },
              { label: "G", x: 88 }
            ]
          },
          {
            lyric: "मानवको सबै दुःख, बुझ्नलाई पसिए डुँडैमा",
            chords: [
              { label: "G", x: 0 },
              { label: "C", x: 35 },
              { label: "G", x: 57 },
              { label: "D7", x: 76 },
              { label: "G", x: 94 }
            ]
          },
          {
            lyric: "(गोठालाहरू छक्क परे जब) २, देखे स्वर्गदूतलाई",
            chords: [
              { label: "G", x: 0 },
              { label: "C", x: 16 },
              { label: "G", x: 24 },
              { label: "C", x: 38 },
              { label: "D7", x: 63 },
              { label: "G", x: 90 }
            ]
          },
          {
            lyric: "(ढाड़स पाई रमाई गए, खबर दिनलाई) २",
            chords: [
              { label: "D7", x: 0 },
              { label: "G", x: 32 },
              { label: "D7", x: 74 },
              { label: "G", x: 86 }
            ]
          }
        ]
      },
      {
        label: "Verse 2",
        lines: [
          { lyric: "(तारालाई आफ्नो लक्ष बनाई, बढे ज्योतिषीगण) २", chords: [] },
          { lyric: "(भेटी चढ़ाए दर्शन पाई, गराए आनन्दित मन) २", chords: [] },
          { lyric: "(पापी जनको तारणहार), मानिसको रूपमा", chords: [] },
          { lyric: "(खयाल नराखी डाँड़ा-काँड़ा, बढौं सबै प्रभुमा) २", chords: [] }
        ]
      }
    ]
  },
  {
    id: 4,
    title: "भजन 49 — Aho Kati Ramailo Khushiko Din Ayo",
    intro: {
      label: "Intro",
      chords: "G Em C D",
      note: ""
    },
    sections: [
      {
        label: "Chorus",
        lines: [
          {
            lyric: "अहो कति रमाइलो, खुशीको दिन आयो",
            chords: [
              { label: "G", x: 0 },
              { label: "D7", x: 90 }
            ]
          },
          {
            lyric: "मुक्तिदाता प्रभुको, वेथलेहेममा जन्म भो",
            chords: [
              { label: "G", x: 47 }
            ]
          },
          {
            lyric: "(छन् जो मेरो हृदयमा, ख्रीष्ट राजा बसेका)२",
            chords: [
              { label: "D", x: 33 },
              { label: "C", x: 54 },
              { label: "D", x: 69 },
              { label: "G", x: 81 }
            ]
          },
          {
            lyric: "(जय जय बालक राजाको, जय जय जय होस सदा)२",
            chords: [
              { label: "G", x: 0 },
              { label: "C", x: 20 },
              { label: "D", x: 52 },
              { label: "G", x: 92 }
            ]
          }
        ]
      },
      {
        label: "Verse 1",
        lines: [
          {
            lyric: "(ईश्वरको प्रिय पुत्र प्रभु ख्रीष्ट, स्वर्गमा महिमित)२",
            chords: [
              { label: "G", x: 0 },
              { label: "C", x: 31 },
              { label: "D", x: 66 },
              { label: "G", x: 90 }
            ]
          },
          {
            lyric: "(बालकको रूपमा पसिए डुँडमा, विश्वमा अबहेलित।)२",
            chords: [
              { label: "C", x: 0 },
              { label: "Am", x: 20 },
              { label: "D", x: 33 },
              { label: "D7", x: 60 },
              { label: "G", x: 88 }
            ]
          }
        ]
      },
      {
        label: "Verse 2",
        lines: [
          {
            lyric: "(सुनचाँदी छैन, धूप पनि होइन, सम्पूर्ण जीवन लेऊ)२",
            chords: [
              { label: "G", x: 0 },
              { label: "C", x: 32 },
              { label: "D", x: 61 },
              { label: "G", x: 90 }
            ]
          },
          {
            lyric: "(गोठरूपी हृदय धोएर आजै, प्रभुजी राज गरिदेऊ।)२",
            chords: [
              { label: "C", x: 0 },
              { label: "Am", x: 20 },
              { label: "D", x: 31 },
              { label: "D7", x: 57 },
              { label: "G", x: 88 }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 5,
    title: "भजन 530 — गोठ गाईको",
    sections: [
      {
        label: "Chorus",
        lines: [
          {
            lyric: "गोठ गाईको, पुत्र पिताको,",
            chords: [
              { label: "E", x: 0 },
              { label: "A", x: 84 }
            ]
          },
          {
            lyric: "पाप हाम्रो, क्रूस अर्कैको",
            chords: [
              { label: "F#m", x: 26 },
              { label: "E", x: 84 }
            ]
          },
          {
            lyric: "मुक्ति हामीलाई, जीवन हामीलाई,",
            chords: [
              { label: "A", x: 30 },
              { label: "F#m", x: 50 },
              { label: "E", x: 84 }
            ]
          },
          {
            lyric: "आनन्द हामीलाई, शान्ति हामीलाई।",
            chords: [
              { label: "F#m", x: 30 },
              { label: "B", x: 48 },
              { label: "E", x: 68 },
              { label: "A", x: 82 },
              { label: "E", x: 94 }
            ]
          }
        ]
      },
      {
        label: "Verse 1",
        lines: [
          {
            lyric: "(त्यस अँध्यारो चिसो रातमा,",
            chords: [
              { label: "E", x: 0 },
              { label: "D", x: 52 }
            ]
          },
          {
            lyric: "दूतगण आए ईश्वर साथमा) २",
            chords: [
              { label: "E", x: 42 }
            ]
          },
          {
            lyric: "पस्रिए येशू डुँडमा गाए दूतगण",
            chords: [
              { label: "F#", x: 23 }
            ]
          },
          {
            lyric: "मीठो स्वरमा",
            chords: [
              { label: "E", x: 0 },
              { label: "B7", x: 81 }
            ]
          },
          {
            lyric: "मीठो स्वरमा",
            chords: [
              { label: "E", x: 0 },
              { label: "A", x: 68 },
              { label: "E", x: 92 }
            ]
          }
        ]
      },
      {
        label: "Verse 2",
        lines: [
          {
            lyric: "(बेथलेहेमको एक्लो गाउँमा,",
            chords: [
              { label: "D", x: 48 }
            ]
          },
          {
            lyric: "मरियमको सानो कोखमा) २",
            chords: [
              { label: "E", x: 35 }
            ]
          },
          {
            lyric: "आगमन ईश्वरको, हर्ष, आनन्द",
            chords: [
              { label: "F#", x: 29 }
            ]
          },
          {
            lyric: "सबैलाई नै भो",
            chords: [
              { label: "E", x: 0 },
              { label: "B7", x: 81 }
            ]
          },
          {
            lyric: "सबैलाई नै भो",
            chords: [
              { label: "E", x: 0 },
              { label: "A", x: 68 },
              { label: "A", x: 92 }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 6,
    title: "भजन 531 — Premko Din Yo Khushiko Din Yo",
    intro: {
      label: "Intro",
      chords: "E A B E",
      note: ""
    },
    sections: [
      {
        label: "Chorus",
        lines: [
          {
            lyric: "प्रेमको दिन यो,",
            chords: [
              { label: "E", x: 0 }
            ]
          },
          {
            lyric: "खुशीको दिन यो,",
            chords: [
              { label: "G#m", x: 0 }
            ]
          },
          {
            lyric: "रमाउने, गाउने दिन यो",
            chords: [
              { label: "A", x: 6 },
              { label: "F#m", x: 41 },
              { label: "B", x: 88 }
            ]
          },
          {
            lyric: "येशूको जन्म दिन यो,",
            chords: [
              { label: "A", x: 6 },
              { label: "B", x: 38 },
              { label: "E", x: 84 }
            ]
          }
        ]
      },
      {
        label: "Verse 1",
        lines: [
          {
            lyric: "(अशान्तिमा बाँच्नेलाई पनि,",
            chords: [
              { label: "E", x: 4 },
              { label: "G#m", x: 62 }
            ]
          },
          {
            lyric: "शान्ति अँगाल्ने दिन यो,",
            chords: [
              { label: "C#", x: 0 },
              { label: "F#m", x: 82 }
            ]
          },
          {
            lyric: "बिछोडिएकालाई पनि,",
            chords: [
              { label: "A", x: 30 },
              { label: "F#m", x: 76 }
            ]
          },
          {
            lyric: "प्रेममा बाँध्ने दिन यो) २",
            chords: [
              { label: "A", x: 0 },
              { label: "B7", x: 28 },
              { label: "E", x: 76 }
            ]
          }
        ]
      },
      {
        label: "Verse 2",
        lines: [
          { lyric: "(निराशामा बाँच्नेलाई पनि,", chords: [] },
          { lyric: "आशाको नयाँ दिन यो,", chords: [] },
          { lyric: "लडाइँ लड्नेलाई पनि,", chords: [] },
          { lyric: "प्रेम, मिलापको दिन यो) २", chords: [] }
        ]
      }
    ]
  },
  {
    id: 7,
    title: "Siririri Hawa Chalyo Aaja Himalako",
    intro: {
      label: "Intro",
      chords: "A D E A",
      note: ""
    },
    sections: [
      {
        label: "Chorus",
        lines: [
          {
            lyric: "(लै लै लैबरी लै लै लैबरी) २",
            chords: [
              { label: "A", x: 0 },
              { label: "D", x: 34 },
              { label: "E", x: 49 },
              { label: "A", x: 79 }
            ]
          }
        ]
      },
      {
        label: "Verse 1",
        lines: [
          {
            lyric: "(सिरिरिरि हावा चल्यो, आज हिमालको",
            chords: [
              { label: "A", x: 0 },
              { label: "D", x: 27 },
              { label: "E", x: 62 },
              { label: "A", x: 89 }
            ]
          },
          {
            lyric: "सान्नानिले भन आज, कस्तो खबर ल्याको) २",
            chords: [
              { label: "A", x: 0 },
              { label: "D", x: 26 },
              { label: "E", x: 53 },
              { label: "A", x: 84 }
            ]
          },
          {
            lyric: "(आकासैको तिरमिरे तारा) २",
            chords: [
              { label: "Bm", x: 0 }
            ]
          },
          {
            lyric: "(आज जन्मे तारणहार) २",
            chords: [
              { label: "D", x: 0 },
              { label: "E", x: 53 }
            ]
          },
          {
            lyric: "हो के ? हो नि --",
            chords: [
              { label: "A", x: 0 }
            ]
          },
          {
            lyric: "(लै लै लैबरी लै लै लैबरी) २",
            chords: [
              { label: "A", x: 0 },
              { label: "D", x: 34 },
              { label: "E", x: 49 },
              { label: "A", x: 79 }
            ]
          }
        ]
      },
      {
        label: "Verse 2",
        lines: [
          { lyric: "(आ छुछुछु कस्तो जाडो मुटु पनि काम्छ", chords: [] },
          { lyric: "तारणहार प्रभु आज जन्मे भन्छ) २", chords: [] },
          { lyric: "(अन्धकार, संकष्ट जीवन) २", chords: [] },
          { lyric: "(ज्योति बनि आउनुभो हामीमा) २", chords: [] },
          { lyric: "हो के ? हो नि --", chords: [] },
          { lyric: "(लै लै लैबरी लै लै लैबरी) २", chords: [] }
        ]
      },
      {
        label: "Verse 3",
        lines: [
          { lyric: "(वरि परि सेरो फेरो अब सबै मेरो", chords: [] },
          { lyric: "बाकी सबै खबर दिने काम रह्यो तिम्रो) २", chords: [] },
          { lyric: "(घिनताङ घिनताङ घन्काईदेउ) २", chords: [] },
          { lyric: "(मादल हटाई देउन अँध्यारो बादल) २", chords: [] },
          { lyric: "हो के ? हो नि --", chords: [] },
          { lyric: "(लै लै लैबरी लै लै लैबरी) २", chords: [] }
        ]
      }
    ]
  },
  {
    id: 8,
    title: "Christmas Bada Din",
    sections: [
      {
        label: "",
        lines: [
          {
            lyric: "हिउँदको घाम झललल सगरमाथा टललल",
            chords: [
              { label: "E", x: 0 },
              { label: "B", x: 57 }
            ]
          },
          {
            lyric: "चिसो हावा बनमा सररर,",
            chords: [
              { label: "A", x: 0 },
              { label: "E", x: 89 }
            ]
          },
          {
            lyric: "चियाबारी झिलिलिलि रेलगाडी फिलिलिलि",
            chords: [
              { label: "E", x: 0 },
              { label: "B", x: 53 }
            ]
          },
          {
            lyric: "लालुपाते बनमा झररर",
            chords: [
              { label: "A", x: 0 },
              { label: "E", x: 91 }
            ]
          }
        ]
      },
      {
        label: "",
        lines: [
          {
            lyric: "आम्मममम चारैतिर कति, झिलिलिलि रातो पहेलो बत्ती",
            chords: [
              { label: "E", x: 0 },
              { label: "B", x: 49 }
            ]
          },
          {
            lyric: "आछुछुछुछु कति सारो जाडो,",
            chords: [
              { label: "A", x: 0 }
            ]
          },
          {
            lyric: "लौन आगो ताप्न आउ है सब एता चाडो...",
            chords: [
              { label: "E", x: 28 },
              { label: "B", x: 89 }
            ]
          },
          {
            lyric: "(आफ्नो आंगन आएछ है बडादिन ख्रीष्टमस फर्केर) २",
            chords: [
              { label: "A", x: 2 },
              { label: "E", x: 31 },
              { label: "B", x: 49 },
              { label: "A", x: 72 },
              { label: "E", x: 92 }
            ]
          }
        ]
      },
      {
        label: "",
        lines: [
          { lyric: "हामी सबै रमाउँदै, खुसीयाली मनाउँदै", chords: [] },
          { lyric: "मुक्तिदाता जन्म्यो भनेर,", chords: [] },
          { lyric: "सम्झनामा रम्दैछौं कति भव्य पल थियो जब", chords: [] },
          { lyric: "ईश्वर आए मानिस बनेर...", chords: [] }
        ]
      },
      {
        label: "",
        lines: [
          { lyric: "आम्मममम चारैतिर कति...", chords: [] }
        ]
      },
      {
        label: "",
        lines: [
          { lyric: "न बलले न बुद्धिले, न धनले न शक्तिले", chords: [] },
          { lyric: "मानिसको पापलाई पखाल्छ,", chords: [] },
          { lyric: "येशू ख्रीष्ट आउनुभो, मानिसलाई बचाउनलाई", chords: [] },
          { lyric: "उनमा मात्र पापको क्षमा छ...", chords: [] }
        ]
      },
      {
        label: "",
        lines: [
          { lyric: "आम्मममम चारैतिर कति...", chords: [] }
        ]
      }
    ]
  },
  {
    id: 9,
    title: "Sarara",
    sections: [
      {
        label: "",
        lines: [
          {
            lyric: "सरर सरर सरर येशूको प्रेम सररर",
            chords: [
              { label: "G", x: 0 },
              { label: "C", x: 35 },
              { label: "D", x: 47 },
              { label: "G", x: 88 }
            ]
          },
          {
            lyric: "सरर सरर सरर शीतल अनुग्रह सरर",
            chords: [
              { label: "C", x: 35 },
              { label: "D", x: 47 },
              { label: "G", x: 88 }
            ]
          }
        ]
      },
      {
        label: "",
        lines: [
          {
            lyric: "(मलाई ख्रीष्टको प्रेमले हेर तानी ल्यायो",
            chords: [
              { label: "G", x: 3 },
              { label: "C", x: 70 },
              { label: "G", x: 94 }
            ]
          },
          {
            lyric: "मलाई ख्रीष्टको प्रेमले हेर लौ बचायो) २",
            chords: [
              { label: "C", x: 65 },
              { label: "G", x: 91 }
            ]
          },
          {
            lyric: "म त अन्धकार तर्फ अनि विनाश तर्फ",
            chords: [
              { label: "D", x: 0 },
              { label: "Em", x: 54 }
            ]
          },
          {
            lyric: "लम्कीरहेको मान्छे थिए",
            chords: [
              { label: "Am", x: 0 },
              { label: "D", x: 55 }
            ]
          },
          {
            lyric: "अन्योल्तामा परेर बिना अर्थको जीवन",
            chords: [
              { label: "Em", x: 47 }
            ]
          },
          {
            lyric: "बाँचीरहेको मान्छे",
            chords: [
              { label: "Am", x: 0 },
              { label: "D", x: 78 }
            ]
          },
          {
            lyric: "तर ख्रीष्टको मायालु हातले",
            chords: [
              { label: "G", x: 16 },
              { label: "C", x: 76 }
            ]
          },
          {
            lyric: "मलाई तानेर निकाल्यो है",
            chords: [
              { label: "Am", x: 34 },
              { label: "D", x: 86 }
            ]
          },
          {
            lyric: "आज नयाँ म भएको छु ...",
            chords: [
              { label: "C", x: 24 },
              { label: "D", x: 78 },
              { label: "G", x: 96 }
            ]
          }
        ]
      },
      {
        label: "",
        lines: [
          {
            lyric: "सरर सरर सरर येशूको क्षमा करूणा बग्यो मभित्र सरर",
            chords: [
              { label: "G", x: 0 },
              { label: "C", x: 25 },
              { label: "Am", x: 33 },
              { label: "D", x: 69 },
              { label: "G", x: 93 }
            ]
          },
          {
            lyric: "फरर फरर फरर स्वतन्त्र भई आत्मामा म त उड्दैछु फरर",
            chords: [
              { label: "C", x: 25 },
              { label: "Am", x: 33 },
              { label: "D", x: 70 },
              { label: "G", x: 94 }
            ]
          },
          { lyric: "हो हो", chords: [] }
        ]
      },
      {
        label: "",
        lines: [
          { lyric: "ममा ख्रीष्टको वचनले हेर ज्योति ल्यायो", chords: [] },
          { lyric: "उनको महिमा देख्नलाई दिलले दृष्टि पायो", chords: [] },
          { lyric: "म त यस पृथ्वीको आधारभुत शिक्षाहरूमा", chords: [] },
          { lyric: "अल्झी बसेको मान्छे थिए", chords: [] },
          { lyric: "सृष्टिकर्ता पितालाई नचिन्दा आत्मामा", chords: [] },
          { lyric: "म त मरेको मान्छे", chords: [] },
          { lyric: "तर ख्रीष्टको पवित्र आत्माले", chords: [] },
          { lyric: "नयाँ जन्म मलाई दिए है", chords: [] },
          { lyric: "अब जिवीत म भएको छु", chords: [] }
        ]
      },
      {
        label: "",
        lines: [
          { lyric: "सरर सरर सरर", chords: [] },
          { lyric: "येशूको क्षमा करूणा बग्यो मभित्र सरर", chords: [] },
          { lyric: "फरर फरर फरर स्वतन्त्र भई आत्मामा म त उड्दैछु फरर", chords: [] },
          { lyric: "हो हो", chords: [] }
        ]
      }
    ]
  },
  {
    id: 10,
    title: "Ramaune Karan",
    sections: [
      {
        label: "",
        lines: [
          {
            lyric: "रमाउने कारण येशूको नाम येशूको नाम येशूको नाम",
            chords: [
              { label: "C", x: 0 },
              { label: "F", x: 24 },
              { label: "G", x: 44 },
              { label: "Am", x: 67 }
            ]
          },
          {
            lyric: "उहाँ आउनुभो मानिस भएर",
            chords: [
              { label: "F", x: 18 },
              { label: "G", x: 41 },
              { label: "Am", x: 63 }
            ]
          },
          {
            lyric: "बचाउनुभो क्रूशैमा चढेर",
            chords: [
              { label: "F", x: 25 },
              { label: "G", x: 49 },
              { label: "C", x: 81 }
            ]
          },
          {
            lyric: "डाँडाहरु खुशी भई गीत गाए र रमाए",
            chords: [
              { label: "C", x: 0 }
            ]
          },
          {
            lyric: "रुखहरू ताली बजाई तालमा ताल मिलाए",
            chords: [
              { label: "F", x: 0 },
              { label: "Dm", x: 47 }
            ]
          },
          {
            lyric: "सललल खोला बग्यो चिरी बिरी चरी गायो",
            chords: [
              { label: "C", x: 0 },
              { label: "Am", x: 42 },
              { label: "F", x: 65 }
            ]
          },
          {
            lyric: "परमेश्वरको काम देखी सारा प्रकृती रमायो",
            chords: [
              { label: "C", x: 0 },
              { label: "Am", x: 46 },
              { label: "G", x: 73 }
            ]
          },
          {
            lyric: "सिरिरिरि बतास बग्यो मनको पिर उडाई लग्यो",
            chords: [
              { label: "C", x: 0 },
              { label: "Am", x: 41 },
              { label: "F", x: 63 }
            ]
          },
          {
            lyric: "निलो आकाशैमा आज मलाई उडु उडु लाग्यो",
            chords: [
              { label: "C", x: 0 },
              { label: "Am", x: 47 },
              { label: "G", x: 78 }
            ]
          },
          {
            lyric: "उहाँ आउनुभो मानिस भएर",
            chords: [
              { label: "F", x: 18 },
              { label: "G", x: 41 },
              { label: "Am", x: 63 }
            ]
          },
          {
            lyric: "बचाउनुभो क्रूशैमा चढेर",
            chords: [
              { label: "F", x: 25 },
              { label: "G", x: 49 },
              { label: "C", x: 81 }
            ]
          }
        ]
      },
      {
        label: "",
        lines: [
          {
            lyric: "मृत्यु अनि पुनरुत्थान द्वारा आफ्नो ख्रीष्ट येशूले",
            chords: [
              { label: "C", x: 0 }
            ]
          },
          {
            lyric: "सबै थोकहरु माथि अधिकार प्राप्त गरे",
            chords: [
              { label: "F", x: 0 },
              { label: "Dm", x: 58 }
            ]
          },
          {
            lyric: "समुन्द्रका गहिरा गहिरा स्थानहरु वहाँकै हुन",
            chords: [
              { label: "C", x: 0 },
              { label: "Am", x: 53 },
              { label: "F", x: 80 }
            ]
          },
          {
            lyric: "पृथ्वीका अग्ला अग्ला हिमालहरु वहाँकै हुन",
            chords: [
              { label: "C", x: 0 },
              { label: "Am", x: 50 },
              { label: "G", x: 81 }
            ]
          },
          {
            lyric: "आकाशका ताराहरु वहाँकै गुनगान गाउँछन",
            chords: [
              { label: "C", x: 0 },
              { label: "Am", x: 52 },
              { label: "F", x: 81 }
            ]
          },
          {
            lyric: "खोला नाला जंगल झरना सबै वहाँमा रमाउँछन",
            chords: [
              { label: "C", x: 0 },
              { label: "Am", x: 60 },
              { label: "G", x: 80 }
            ]
          },
          {
            lyric: "उहाँ आउनुभो मानिस भएर बचाउनुभो क्रूशैमा चढेर",
            chords: [
              { label: "F", x: 9 },
              { label: "G", x: 29 },
              { label: "Am", x: 53 },
              { label: "F", x: 66 },
              { label: "G", x: 85 },
              { label: "C", x: 95 }
            ]
          }
        ]
      },
      {
        label: "",
        lines: [
          {
            lyric: "रमाउने कारण येशूको नाम, येशूको नाम, येशूको नाम,",
            chords: [
              { label: "C", x: 0 },
              { label: "F", x: 28 },
              { label: "G", x: 53 },
              { label: "Am", x: 78 }
            ]
          },
          {
            lyric: "उहाँ मर्नुभो पापलाई लिएर",
            chords: [
              { label: "F", x: 18 },
              { label: "G", x: 50 },
              { label: "Am", x: 86 }
            ]
          },
          {
            lyric: "बौरी उठ्नुभो विजय भएर",
            chords: [
              { label: "F", x: 24 },
              { label: "G", x: 63 },
              { label: "C", x: 88 }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 11,
    title: "Sisir Yaam ko Jaado ma",
    sections: [
      {
        label: "Chorus",
        lines: [
          {
            lyric: "सिसिर यामको जाडोमा डिसेम्बरको महिनामा",
            chords: [
              { label: "Am", x: 0 },
              { label: "Em", x: 76 }
            ]
          },
          {
            lyric: "बेथलेहेम गाउँको गोठैमा मुक्तिदाता प्रभु येशू)२ .... ....",
            chords: [
              { label: "G", x: 0 },
              { label: "Am", x: 42 },
              { label: "G", x: 60 },
              { label: "Am", x: 68 },
              { label: "F", x: 83 },
              { label: "G", x: 91 }
            ]
          },
          {
            lyric: "(जन्मनुभयो लौ सुन सबैले ....",
            chords: [
              { label: "Am", x: 0 },
              { label: "F", x: 70 },
              { label: "G", x: 82 }
            ]
          },
          {
            lyric: "डम्फुको तालमा गाउ है सबैले ....)२",
            chords: [
              { label: "Am", x: 0 },
              { label: "F", x: 72 },
              { label: "G", x: 84 }
            ]
          },
          {
            lyric: "(च्याक दुम धुम... च्याक दुम धुम...)२",
            chords: [
              { label: "Am", x: 16 },
              { label: "G", x: 55 }
            ]
          },
          {
            lyric: "च्याक दुम धुम...",
            chords: [
              { label: "Am", x: 0 }
            ]
          }
        ]
      },
      {
        label: "Verse 1",
        lines: [
          {
            lyric: "(लौ है आस्यङ् मले ज्यु लौ है नाना फुफा ज्यु) ४",
            chords: [
              { label: "Am/G", x: 0 }
            ]
          },
          {
            lyric: "(हजुरहरुलाई यो राम्रो खबर छ)२",
            chords: [
              { label: "Am", x: 0 },
              { label: "G", x: 18 },
              { label: "F", x: 35 },
              { label: "Am", x: 58 }
            ]
          },
          {
            lyric: "(जन्मनुभयो लौ सुन सबैले ....",
            chords: [
              { label: "Am", x: 0 },
              { label: "F", x: 70 },
              { label: "G", x: 82 }
            ]
          },
          {
            lyric: "डम्फुको तालमा गाउ है सबैले ....)×2",
            chords: [
              { label: "Am", x: 0 },
              { label: "F", x: 72 },
              { label: "G", x: 84 }
            ]
          },
          {
            lyric: "(च्याक दुम धुम... च्याक दुम धुम...)२",
            chords: [
              { label: "Am", x: 16 },
              { label: "G", x: 55 }
            ]
          },
          {
            lyric: "च्याक दुम धुम...",
            chords: [
              { label: "Am", x: 0 }
            ]
          }
        ]
      },
      {
        label: "Verse 2",
        lines: [
          {
            lyric: "(आगो त ताप्नु चुलाको खबर दिनु वुलाको)४",
            chords: [
              { label: "Am/G", x: 0 },
              { label: "Am", x: 64 }
            ]
          },
          {
            lyric: "(स्तुति र महिमा दिनलाइ उठन)२",
            chords: [
              { label: "G", x: 18 },
              { label: "F", x: 34 },
              { label: "Am", x: 56 }
            ]
          },
          {
            lyric: "(जन्मनुभयो लौ सुन सबैले ....",
            chords: [
              { label: "Am", x: 0 },
              { label: "F", x: 70 },
              { label: "G", x: 82 }
            ]
          },
          {
            lyric: "डम्फुको तालमा गाउ है सबैले ....)×2",
            chords: [
              { label: "Am", x: 0 },
              { label: "F", x: 72 },
              { label: "G", x: 84 }
            ]
          },
          {
            lyric: "(च्याक दुम धुम... च्याक दुम धुम...)२",
            chords: [
              { label: "Am", x: 16 },
              { label: "G", x: 55 }
            ]
          },
          {
            lyric: "च्याक दुम धुम...",
            chords: [
              { label: "Am", x: 0 }
            ]
          }
        ]
      },
      {
        label: "Verse 3",
        lines: [
          {
            lyric: "(क्या राम्रो हाम्रो बडा दिन छैन हामीलाई ठ्याम्मै ऋण)४",
            chords: [
              { label: "Am/G", x: 0 }
            ]
          },
          {
            lyric: "(महिमामा प्रभु, येशू आउनुभो)२",
            chords: [
              { label: "G", x: 18 },
              { label: "F", x: 34 },
              { label: "Am", x: 50 }
            ]
          },
          {
            lyric: "(जन्मनुभयो लौ सुन सबैले ....",
            chords: [
              { label: "Am", x: 0 },
              { label: "F", x: 70 },
              { label: "G", x: 82 }
            ]
          },
          {
            lyric: "डम्फुको तालमा गाउ है सबैले ....)×2",
            chords: [
              { label: "Am", x: 0 },
              { label: "F", x: 72 },
              { label: "G", x: 84 }
            ]
          },
          {
            lyric: "(च्याक दुम धुम... च्याक दुम धुम...)२",
            chords: [
              { label: "Am", x: 16 },
              { label: "G", x: 55 }
            ]
          },
          {
            lyric: "च्याक दुम धुम...",
            chords: [
              { label: "Am", x: 0 }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 12,
    title: "We Wish You a Merry Christmas",
    sections: [
      {
        label: "Verse 1",
        lines: [
          {
            lyric: "We wish you a Merry Christmas, we wish you a Merry Christmas.",
            chords: [
              { label: "C", x: 5 },
              { label: "F", x: 33 },
              { label: "D", x: 56 },
              { label: "G", x: 85 }
            ]
          },
          {
            lyric: "We wish you a Merry Christmas and a Happy New Year!",
            chords: [
              { label: "E7", x: 6 },
              { label: "Am", x: 40 },
              { label: "F", x: 72 },
              { label: "G", x: 83 },
              { label: "C", x: 91 }
            ]
          },
          {
            lyric: "Good tidings we bring to you and your kin.",
            chords: [
              { label: "C", x: 12 },
              { label: "G", x: 39 },
              { label: "Am", x: 60 },
              { label: "G", x: 92 }
            ]
          },
          {
            lyric: "Good tidings for Christmas and a Happy New Year!",
            chords: [
              { label: "C", x: 11 },
              { label: "Em", x: 36 },
              { label: "F", x: 70 },
              { label: "G", x: 82 },
              { label: "C", x: 91 }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 13,
    title: "Bethlehem nagar ma daud ko sahar ma",
    sections: [
      {
        label: "Chorus",
        lines: [
          {
            lyric: "(बेथलेहेम नगरमा, दाउद्को शहरमा) 2",
            chords: [
              { label: "F", x: 0 }
            ]
          },
          {
            lyric: "(सुन सुन दिदिबहिनी, येशु आए शान्ति दिनलाइ",
            chords: [
              { label: "A#", x: 41 },
              { label: "C7", x: 69 },
              { label: "F", x: 93 }
            ]
          },
          {
            lyric: "सुन सुन दाजुभाइ, येशु आए मुक्ति दिनलाइ) 2",
            chords: [
              { label: "A#", x: 34 },
              { label: "C7", x: 62 },
              { label: "F", x: 84 }
            ]
          }
        ]
      },
      {
        label: "Verse 1",
        lines: [
          {
            lyric: "(गोठाला गौशला छोडेर, ज्योतिषी गाउँ शहर छोडेर) 2",
            chords: [
              { label: "F", x: 0 },
              { label: "A#", x: 40 },
              { label: "C7", x: 68 },
              { label: "F", x: 93 }
            ]
          },
          {
            lyric: "(खोला नाला पहाड काटेर, आ हा हा... यो मिठो भाका बोकेर) 2",
            chords: [
              { label: "A#", x: 40 },
              { label: "C7", x: 53 },
              { label: "A#", x: 66 },
              { label: "F", x: 94 }
            ]
          }
        ]
      },
      {
        label: "Chorus",
        lines: [
          {
            lyric: "(बेथलेहेम नगरमा, दाउद्को शहरमा) 2",
            chords: [
              { label: "F", x: 0 }
            ]
          },
          {
            lyric: "(सुन सुन दिदिबहिनी, येशु आए शान्ति दिनलाइ",
            chords: [
              { label: "A#", x: 41 },
              { label: "C7", x: 69 },
              { label: "F", x: 93 }
            ]
          },
          {
            lyric: "सुन सुन दाजुभाइ, येशु आए मुक्ति दिनलाइ) 2",
            chords: [
              { label: "A#", x: 34 },
              { label: "C7", x: 62 },
              { label: "F", x: 84 }
            ]
          }
        ]
      },
      {
        label: "Verse 2",
        lines: [
          { lyric: "(लालुपाते फुलै फुलेर, सन्सारलाई के भन्छ?) 2", chords: [] },
          { lyric: "(त्यो नौलो तारा आकाशमा, आ हा हा... यो चिसो हावाले के भन्छ?) 2", chords: [] }
        ]
      },
      {
        label: "Chorus",
        lines: [
          {
            lyric: "(बेथलेहेम नगरमा, दाउद्को शहरमा) 2",
            chords: [
              { label: "F", x: 0 }
            ]
          },
          {
            lyric: "(सुन सुन दिदिबहिनी, येशु आए शान्ति दिनलाइ",
            chords: [
              { label: "A#", x: 41 },
              { label: "C7", x: 69 },
              { label: "F", x: 93 }
            ]
          },
          {
            lyric: "सुन सुन दाजुभाइ, येशु आए मुक्ति दिनलाइ) 2",
            chords: [
              { label: "A#", x: 34 },
              { label: "C7", x: 62 },
              { label: "F", x: 84 }
            ]
          }
        ]
      },
      {
        label: "Verse 3",
        lines: [
          { lyric: "(हामी पनि गाउँ शहर छोडेर, आइपुग्यौ हजुरको घरैमा) 2", chords: [] },
          { lyric: "(खुशी र आनन्द मनाउदै, आ हा हा... यो मिठो शुसन्देस सुनाउदै) 2", chords: [] }
        ]
      },
      {
        label: "Chorus",
        lines: [
          {
            lyric: "(बेथलेहेम नगरमा, दाउद्को शहरमा) 2",
            chords: [
              { label: "F", x: 0 }
            ]
          },
          {
            lyric: "(सुन सुन दिदिबहिनी, येशु आए शान्ति दिनलाइ",
            chords: [
              { label: "A#", x: 41 },
              { label: "C7", x: 69 },
              { label: "F", x: 93 }
            ]
          },
          {
            lyric: "सुन सुन दाजुभाइ, येशु आए मुक्ति दिनलाइ) 2",
            chords: [
              { label: "A#", x: 34 },
              { label: "C7", x: 62 },
              { label: "F", x: 84 }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 14,
    title: "Hosanna Yeshu Rajalai",
    sections: [
      {
        label: "Verse 1",
        lines: [
          {
            lyric: "(होसन्ना, होसन्ना,",
            chords: [
              { label: "G", x: 6 },
              { label: "D", x: 52 }
            ]
          },
          {
            lyric: "होसन्ना येशू राजालाई) २",
            chords: [
              { label: "C", x: 8 },
              { label: "D", x: 56 }
            ]
          },
          {
            lyric: "उहाँको नाउँ उचालौं",
            chords: [
              { label: "C", x: 0 },
              { label: "G", x: 63 }
            ]
          },
          {
            lyric: "र प्रशंसा चढाऔं,",
            chords: [
              { label: "C", x: 0 },
              { label: "G", x: 56 }
            ]
          },
          {
            lyric: "हाम्रो प्रभुलाई स्तुति होस्,",
            chords: [
              { label: "C", x: 0 },
              { label: "G", x: 56 },
              { label: "D", x: 66 },
              { label: "Em", x: 82 }
            ]
          },
          {
            lyric: "होसन्ना येशू राजालाई",
            chords: [
              { label: "Am", x: 0 },
              { label: "D", x: 54 },
              { label: "G", x: 72 }
            ]
          }
        ]
      },
      {
        label: "Verse 2",
        lines: [
          {
            lyric: "(महिमा, महिमा,",
            chords: [
              { label: "G", x: 6 },
              { label: "D", x: 52 }
            ]
          },
          {
            lyric: "महिमा येशू राजालाई) २",
            chords: [
              { label: "C", x: 8 },
              { label: "D", x: 56 }
            ]
          },
          {
            lyric: "उहाँको नाउँ उचालौं",
            chords: [
              { label: "C", x: 0 },
              { label: "G", x: 63 }
            ]
          },
          {
            lyric: "र प्रशंसा चढाऔं,",
            chords: [
              { label: "C", x: 0 },
              { label: "G", x: 56 }
            ]
          },
          {
            lyric: "हाम्रो प्रभुलाई स्तुति होस्,",
            chords: [
              { label: "C", x: 0 },
              { label: "G", x: 56 },
              { label: "D", x: 66 },
              { label: "Em", x: 82 }
            ]
          },
          {
            lyric: "महिमा येशू राजालाई",
            chords: [
              { label: "Am", x: 0 },
              { label: "D", x: 54 },
              { label: "G", x: 72 }
            ]
          }
        ]
      },
      {
        label: "Verse 3",
        lines: [
          {
            lyric: "(प्रशंसा, प्रशंसा,",
            chords: [
              { label: "G", x: 6 },
              { label: "D", x: 52 }
            ]
          },
          {
            lyric: "प्रशंसा येशू राजालाई) २",
            chords: [
              { label: "C", x: 8 },
              { label: "D", x: 56 }
            ]
          },
          {
            lyric: "उहाँको नाउँ उचालौं",
            chords: [
              { label: "C", x: 0 },
              { label: "G", x: 63 }
            ]
          },
          {
            lyric: "र प्रशंसा चढाऔं,",
            chords: [
              { label: "C", x: 0 },
              { label: "G", x: 56 }
            ]
          },
          {
            lyric: "हाम्रो प्रभुलाई स्तुति होस्,",
            chords: [
              { label: "C", x: 0 },
              { label: "G", x: 56 },
              { label: "D", x: 66 },
              { label: "Em", x: 82 }
            ]
          },
          {
            lyric: "प्रशंसा येशू राजालाई",
            chords: [
              { label: "Am", x: 0 },
              { label: "D", x: 54 },
              { label: "G", x: 72 }
            ]
          }
        ]
      },
      {
        label: "Ending",
        lines: [
          {
            lyric: "होसन्ना येशू राजालाई",
            chords: [
              { label: "Am", x: 0 },
              { label: "D", x: 54 },
              { label: "G", x: 72 }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 15,
    title: "कोरस 79 — Dhanyabad Chadhau Riday Dekhi",
    sections: [
      {
        label: "",
        lines: [
          {
            lyric: "(धन्यवाद चढाऔं हृदयदेखि,",
            chords: [
              { label: "G", x: 2 },
              { label: "D", x: 40 }
            ]
          },
          {
            lyric: "धन्यवाद पवित्र परमेश्वरलाई,",
            chords: [
              { label: "Em", x: 16 },
              { label: "Bm", x: 44 }
            ]
          },
          {
            lyric: "धन्यवाद उहाँले दिनुभो",
            chords: [
              { label: "C", x: 20 },
              { label: "G", x: 55 }
            ]
          },
          {
            lyric: "येशू ख्रीष्ट आफ्नो पुत्र) २",
            chords: [
              { label: "F", x: 15 },
              { label: "D", x: 52 }
            ]
          }
        ]
      },
      {
        label: "Chorus",
        lines: [
          {
            lyric: "(भन निर्बलले 'म बलियो छु',",
            chords: [
              { label: "Bm", x: 4 },
              { label: "Em", x: 32 },
              { label: "C", x: 72 }
            ]
          },
          {
            lyric: "गरीबले 'म धनी छु'",
            chords: [
              { label: "Am", x: 16 },
              { label: "D", x: 38 },
              { label: "G", x: 58 },
              { label: "B", x: 74 }
            ]
          },
          {
            lyric: "कारण उहाँले जे गर्नुभो",
            chords: [
              { label: "Em", x: 38 },
              { label: "F", x: 60 }
            ]
          },
          {
            lyric: "हाम्रो लागि )×२",
            chords: [
              { label: "D7", x: 42 }
            ]
          },
          {
            lyric: "( धन्यवाद )×३",
            chords: [
              { label: "G", x: 16 }
            ]
          }
        ]
      }
    ]
  }
];
