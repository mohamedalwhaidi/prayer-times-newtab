/* Local, offline reminders. Arabic text is the original; English is a meaning translation.
   Hadith numbers follow the common numbering (Bukhari/Muslim: Fuad Abd al-Baqi; Sunan: Dar al-Salam).
   Quran verses are always complete verses (never cut). */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.PTContent = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const joinRefs = (refs, lang) => (refs || []).map((r) => r[lang]).join(lang === "ar" ? "، " : "; ");
  const withSrc = (item) => ({
    ...item,
    refs: item.refs || [],
    srcAr: joinRefs(item.refs, "ar"),
    srcEn: joinRefs(item.refs, "en"),
  });
  const verseUrl = (v) => `https://quran.com/${v.s}/${v.a}`;
  const verseRef = (v) => ({
    ar: `${v.surAr} ${v.a}`,
    en: `${v.surEn} ${v.s}:${v.a}`,
    url: verseUrl(v),
  });

  // when: "m" morning, "e" evening, "me" both. n: repetitions.
  const ADHKAR = [
    {
      id: "asbahna", when: "m", n: 1,
      ar: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ",
      en: "We have reached the morning and all dominion belongs to Allah. Praise be to Allah. None has the right to be worshipped but Allah alone, without partner; His is the dominion and His is the praise, and He is able to do all things. My Lord, I ask You for the good of this day and what follows it, and I seek refuge in You from the evil of this day and what follows it. My Lord, I seek refuge in You from laziness and the misery of old age; I seek refuge in You from punishment in the Fire and in the grave.",
      noteAr: "إقرار بأن الملك كله لله في بداية اليوم، وسؤاله خير اليوم والاستعاذة من شره.",
      refs: [{ ar: "صحيح مسلم 2723", en: "Sahih Muslim 2723", url: "https://sunnah.com/muslim:2723" }],
    },
    {
      id: "amsayna", when: "e", n: 1,
      ar: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ",
      en: "We have reached the evening and all dominion belongs to Allah. Praise be to Allah. None has the right to be worshipped but Allah alone, without partner; His is the dominion and His is the praise, and He is able to do all things. My Lord, I ask You for the good of this night and what follows it, and I seek refuge in You from the evil of this night and what follows it. My Lord, I seek refuge in You from laziness and the misery of old age; I seek refuge in You from punishment in the Fire and in the grave.",
      noteAr: "إقرار بأن الملك كله لله عند دخول المساء، وسؤاله خير الليلة والاستعاذة من شرها.",
      refs: [{ ar: "صحيح مسلم 2723", en: "Sahih Muslim 2723", url: "https://sunnah.com/muslim:2723" }],
    },
    {
      id: "bika-m", when: "m", n: 1,
      ar: "اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ",
      en: "O Allah, by You we enter the morning and by You we enter the evening, by You we live and by You we die, and to You is the resurrection.",
      noteAr: "كل أحوالنا بتوفيق الله وتدبيره، وإليه المرجع يوم البعث.",
      refs: [{ ar: "الأدب المفرد للبخاري 1199", en: "Al-Adab al-Mufrad 1199", url: "https://sunnah.com/adab:1199" }],
    },
    {
      id: "bika-e", when: "e", n: 1,
      ar: "اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ",
      en: "O Allah, by You we enter the evening and by You we enter the morning, by You we live and by You we die, and to You is the final return.",
      noteAr: "كل أحوالنا بتوفيق الله وتدبيره، وإليه المصير.",
      refs: [{ ar: "الأدب المفرد للبخاري 1199", en: "Al-Adab al-Mufrad 1199", url: "https://sunnah.com/adab:1199" }],
    },
    {
      id: "sayyid", when: "me", n: 1,
      ar: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ لَكَ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",
      en: "O Allah, You are my Lord; none has the right to be worshipped but You. You created me and I am Your servant, and I keep Your covenant and promise as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your favour upon me and I acknowledge my sin, so forgive me, for none forgives sins but You.",
      noteAr: "سيّد الاستغفار: اعتراف بنعمة الله وبالتقصير، وطلب المغفرة منه وحده.",
      refs: [{ ar: "صحيح البخاري 6306", en: "Sahih al-Bukhari 6306", url: "https://sunnah.com/bukhari:6306" }],
    },
    {
      id: "bismillah", when: "me", n: 3,
      ar: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
      en: "In the name of Allah, with whose name nothing on earth or in the heavens can cause harm, and He is the All-Hearing, the All-Knowing.",
      noteAr: "استعانة باسم الله وتحصّن به من كل ضرر.",
      refs: [
        { ar: "سنن أبي داود 5088", en: "Sunan Abi Dawud 5088", url: "https://sunnah.com/abudawud:5088" },
        { ar: "سنن الترمذي 3388", en: "Jami' al-Tirmidhi 3388", url: "https://sunnah.com/tirmidhi:3388" },
      ],
    },
    {
      id: "afw", when: "me", n: 1,
      ar: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ وَمِنْ خَلْفِي وَعَنْ يَمِينِي وَعَنْ شِمَالِي وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي",
      en: "O Allah, I ask You for well-being in this world and the Hereafter. O Allah, I ask You for pardon and well-being in my religion, my worldly affairs, my family and my wealth. O Allah, conceal my faults and calm my fears. O Allah, guard me from before me and behind me, from my right and my left, and from above me, and I seek refuge in Your greatness from being taken unawares from beneath me.",
      noteAr: "دعاء جامع لم يكن النبي ﷺ يدعه حين يصبح وحين يمسي، بسؤال العفو والعافية والستر والأمن والحفظ من كل جهة.",
      refs: [{ ar: "سنن أبي داود 5074", en: "Sunan Abi Dawud 5074", url: "https://sunnah.com/abudawud:5074" }],
    },
    {
      id: "hayy", when: "me", n: 1,
      ar: "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ",
      en: "O Ever-Living, O Sustainer of all, by Your mercy I seek help: set right all my affairs and do not leave me to myself even for the blink of an eye.",
      noteAr: "طلب العون من الله في كل الأمور وعدم الاعتماد على النفس وحدها.",
      refs: [{ ar: "النسائي في عمل اليوم والليلة، والحاكم في المستدرك (حصن المسلم 88)", en: "al-Nasa'i, 'Amal al-Yawm wa al-Laylah; al-Hakim, al-Mustadrak (Hisn al-Muslim 88)", url: "https://sunnah.com/hisn:88" }],
    },
    {
      id: "afini", when: "me", n: 3,
      ar: "اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ",
      en: "O Allah, grant me well-being in my body. O Allah, grant me well-being in my hearing. O Allah, grant me well-being in my sight. None has the right to be worshipped but You.",
      noteAr: "سؤال الله العافية في البدن والسمع والبصر.",
      refs: [{ ar: "سنن أبي داود 5090", en: "Sunan Abi Dawud 5090", url: "https://sunnah.com/abudawud:5090" }],
    },
    {
      id: "fatir", when: "me", n: 1,
      ar: "اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ، فَاطِرَ السَّمَاوَاتِ وَالْأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي، وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ",
      en: "O Allah, Knower of the unseen and the seen, Creator of the heavens and the earth, Lord and Sovereign of all things: I bear witness that none has the right to be worshipped but You. I seek refuge in You from the evil of my own self, and from the evil of Satan and his call to associating partners with You.",
      noteAr: "دعاء علّمه النبي ﷺ لأبي بكر الصديق رضي الله عنه ليقوله صباحًا ومساءً وعند النوم، استعاذةً من شر النفس والشيطان.",
      refs: [{ ar: "سنن الترمذي 3392", en: "Jami' al-Tirmidhi 3392", url: "https://sunnah.com/tirmidhi:3392" }],
    },
    {
      id: "adada", when: "m", n: 3,
      ar: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ",
      en: "Glory and praise be to Allah, as many times as the number of His creation, as much as pleases Him, as much as the weight of His Throne and the ink of His words.",
      noteAr: "تسبيح جامع عظيم الأجر علّمه النبي ﷺ أم المؤمنين جويرية رضي الله عنها.",
      refs: [{ ar: "صحيح مسلم 2726", en: "Sahih Muslim 2726", url: "https://sunnah.com/muslim:2726" }],
    },
    {
      id: "tahlil", when: "m", n: 100,
      ar: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
      en: "None has the right to be worshipped but Allah alone, without partner; His is the dominion and His is the praise, and He is able to do all things.",
      noteAr: "من قالها في يوم مئة مرة كانت له حرزًا من الشيطان يومه ذلك حتى يمسي.",
      refs: [
        { ar: "صحيح البخاري 3293", en: "Sahih al-Bukhari 3293", url: "https://sunnah.com/bukhari:3293" },
        { ar: "صحيح مسلم 2691", en: "Sahih Muslim 2691", url: "https://sunnah.com/muslim:2691" },
      ],
    },
    {
      id: "subhan", when: "me", n: 100,
      ar: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
      en: "Glory and praise be to Allah.",
      noteAr: "من قالها حين يصبح وحين يمسي مئة مرة لم يأتِ أحد يوم القيامة بأفضل مما جاء به إلا أحد قال مثل ما قال أو زاد عليه.",
      refs: [{ ar: "صحيح مسلم 2692", en: "Sahih Muslim 2692", url: "https://sunnah.com/muslim:2692" }],
    },
    {
      id: "kalimat", when: "e", n: 3,
      ar: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
      en: "I seek refuge in the perfect words of Allah from the evil of what He has created.",
      noteAr: "تحصّن بكلمات الله الكاملة من شر كل مخلوق ثلاث مرات عند المساء.",
      refs: [{ ar: "سنن الترمذي 3604b", en: "Jami' al-Tirmidhi 3604b", url: "https://sunnah.com/tirmidhi:3604b" }],
    },
    {
      id: "qul", when: "me", n: 3,
      ar: "قراءة سورة الإخلاص والمعوّذتين (الفلق والناس) ثلاث مرات",
      en: "Recite Surat al-Ikhlas, al-Falaq and al-Nas, three times each.",
      noteAr: "قال النبي ﷺ: «تكفيك من كل شيء».",
      refs: [
        { ar: "سنن أبي داود 5082", en: "Sunan Abi Dawud 5082", url: "https://sunnah.com/abudawud:5082" },
        { ar: "سنن الترمذي 3575", en: "Jami' al-Tirmidhi 3575", url: "https://sunnah.com/tirmidhi:3575" },
      ],
      instruction: true,
    },
  ].map(withSrc);

  // Complete verses only. s: surah number, a: verse number(s).
  const VERSES = [
    { s: 2, a: "152", surAr: "البقرة", surEn: "Al-Baqarah",
      ar: "فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ",
      en: "So remember Me; I will remember you. And be grateful to Me and do not deny Me.",
      noteAr: "من ذكر الله ذكره الله، والشكر سبب لدوام النعمة.", noteEn: "Whoever remembers Allah is remembered by Him; gratitude keeps blessings." },
    { s: 2, a: "153", surAr: "البقرة", surEn: "Al-Baqarah",
      ar: "يَا أَيُّهَا الَّذِينَ آمَنُوا اسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ ۚ إِنَّ اللَّهَ مَعَ الصَّابِرِينَ",
      en: "O you who believe, seek help through patience and prayer. Indeed, Allah is with the patient.",
      noteAr: "الصبر والصلاة أعظم ما يُستعان به على أمور الدنيا والدين.", noteEn: "Patience and prayer are the greatest help in every affair." },
    { s: 2, a: "186", surAr: "البقرة", surEn: "Al-Baqarah",
      ar: "وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ ۖ فَلْيَسْتَجِيبُوا لِي وَلْيُؤْمِنُوا بِي لَعَلَّهُمْ يَرْشُدُونَ",
      en: "And when My servants ask you about Me, I am near. I respond to the call of the caller when he calls upon Me. So let them respond to Me and believe in Me, that they may be rightly guided.",
      noteAr: "الله قريب يجيب الدعاء، فليكثر العبد من دعائه وطاعته.", noteEn: "Allah is near and answers prayers; respond to Him with obedience." },
    { s: 2, a: "201", surAr: "البقرة", surEn: "Al-Baqarah",
      ar: "وَمِنْهُم مَّن يَقُولُ رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
      en: "And among them are those who say: Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.",
      noteAr: "دعاء جامع لخيري الدنيا والآخرة، وكان أكثر دعاء النبي ﷺ.", noteEn: "A comprehensive prayer for good in both worlds; the Prophet ﷺ made it often." },
    { s: 3, a: "8", surAr: "آل عمران", surEn: "Al Imran",
      ar: "رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً ۚ إِنَّكَ أَنتَ الْوَهَّابُ",
      en: "Our Lord, do not let our hearts deviate after You have guided us, and grant us mercy from Yourself. Indeed, You are the Bestower.",
      noteAr: "سؤال الثبات على الهداية، فالقلوب بيد الله.", noteEn: "Asking for steadfastness, since hearts are in Allah's hand." },
    { s: 3, a: "139", surAr: "آل عمران", surEn: "Al Imran",
      ar: "وَلَا تَهِنُوا وَلَا تَحْزَنُوا وَأَنتُمُ الْأَعْلَوْنَ إِن كُنتُم مُّؤْمِنِينَ",
      en: "So do not weaken and do not grieve, for you will be superior if you are believers.",
      noteAr: "الإيمان مصدر القوة والعزة، فلا ضعف ولا حزن مع الثقة بالله.", noteEn: "Faith is a source of strength; do not lose heart." },
    { s: 13, a: "28", surAr: "الرعد", surEn: "Ar-Ra'd",
      ar: "الَّذِينَ آمَنُوا وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ اللَّهِ ۗ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
      en: "Those who believe and whose hearts find rest in the remembrance of Allah. Surely, in the remembrance of Allah hearts find rest.",
      noteAr: "طمأنينة القلب الحقيقية في ذكر الله.", noteEn: "True peace of heart is found in remembering Allah." },
    { s: 14, a: "7", surAr: "إبراهيم", surEn: "Ibrahim",
      ar: "وَإِذْ تَأَذَّنَ رَبُّكُمْ لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ ۖ وَلَئِن كَفَرْتُمْ إِنَّ عَذَابِي لَشَدِيدٌ",
      en: "And remember when your Lord proclaimed: If you are grateful, I will surely increase you; but if you deny, indeed My punishment is severe.",
      noteAr: "الشكر سبب لزيادة النعم، وكفرها متوعَّد بالعذاب الشديد.", noteEn: "Gratitude brings increase; ingratitude carries the warning of severe punishment." },
    { s: 17, a: "24", surAr: "الإسراء", surEn: "Al-Isra",
      ar: "وَاخْفِضْ لَهُمَا جَنَاحَ الذُّلِّ مِنَ الرَّحْمَةِ وَقُل رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا",
      en: "And lower to them the wing of humility out of mercy, and say: My Lord, have mercy on them as they raised me when I was small.",
      noteAr: "التواضع للوالدين والرحمة بهما والدعاء لهما.", noteEn: "Be humble and merciful to your parents and pray for them." },
    { s: 20, a: "25-28", surAr: "طه", surEn: "Taha",
      ar: "قَالَ رَبِّ اشْرَحْ لِي صَدْرِي ۝ وَيَسِّرْ لِي أَمْرِي ۝ وَاحْلُلْ عُقْدَةً مِّن لِّسَانِي ۝ يَفْقَهُوا قَوْلِي",
      en: "He said: My Lord, expand my chest for me, ease my task for me, and untie the knot from my tongue, so they may understand my speech.",
      noteAr: "دعاء موسى عليه السلام بتيسير الأمر وانشراح الصدر وحسن البيان.", noteEn: "Moses' prayer for ease, confidence and clear speech." },
    { s: 33, a: "41-42", surAr: "الأحزاب", surEn: "Al-Ahzab",
      ar: "يَا أَيُّهَا الَّذِينَ آمَنُوا اذْكُرُوا اللَّهَ ذِكْرًا كَثِيرًا ۝ وَسَبِّحُوهُ بُكْرَةً وَأَصِيلًا",
      en: "O you who believe, remember Allah with much remembrance, and glorify Him morning and evening.",
      noteAr: "الأمر بالإكثار من ذكر الله وتسبيحه في الصباح والمساء.", noteEn: "A call to remember Allah often, especially morning and evening." },
    { s: 39, a: "53", surAr: "الزمر", surEn: "Az-Zumar",
      ar: "قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنفُسِهِمْ لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ ۚ إِنَّ اللَّهَ يَغْفِرُ الذُّنُوبَ جَمِيعًا ۚ إِنَّهُ هُوَ الْغَفُورُ الرَّحِيمُ",
      en: "Say: O My servants who have transgressed against themselves, do not despair of the mercy of Allah. Indeed, Allah forgives all sins. He is the Forgiving, the Merciful.",
      noteAr: "باب التوبة مفتوح، ورحمة الله أوسع من كل ذنب.", noteEn: "The door of repentance is open; Allah's mercy is greater than any sin." },
    { s: 40, a: "60", surAr: "غافر", surEn: "Ghafir",
      ar: "وَقَالَ رَبُّكُمُ ادْعُونِي أَسْتَجِبْ لَكُمْ ۚ إِنَّ الَّذِينَ يَسْتَكْبِرُونَ عَنْ عِبَادَتِي سَيَدْخُلُونَ جَهَنَّمَ دَاخِرِينَ",
      en: "And your Lord says: Call upon Me; I will respond to you. Indeed, those who are too proud to worship Me will enter Hell, humbled.",
      noteAr: "الدعاء عبادة، والله وعد بالإجابة.", noteEn: "Supplication is worship, and Allah promises to answer." },
    { s: 50, a: "16", surAr: "ق", surEn: "Qaf",
      ar: "وَلَقَدْ خَلَقْنَا الْإِنسَانَ وَنَعْلَمُ مَا تُوَسْوِسُ بِهِ نَفْسُهُ ۖ وَنَحْنُ أَقْرَبُ إِلَيْهِ مِنْ حَبْلِ الْوَرِيدِ",
      en: "We created man and We know what his soul whispers to him, and We are closer to him than his jugular vein.",
      noteAr: "علم الله محيط بكل خاطر، فليراقب العبد ربه.", noteEn: "Allah knows every thought; be mindful of Him." },
    { s: 94, a: "5-6", surAr: "الشرح", surEn: "Ash-Sharh",
      ar: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا",
      en: "For indeed, with hardship comes ease. Indeed, with hardship comes ease.",
      noteAr: "وعد من الله بأن الفرج يأتي مع الشدة.", noteEn: "Allah's promise that relief accompanies hardship." },
    { s: 103, a: "1-3", surAr: "العصر", surEn: "Al-Asr",
      ar: "وَالْعَصْرِ ۝ إِنَّ الْإِنسَانَ لَفِي خُسْرٍ ۝ إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ",
      en: "By time, indeed mankind is in loss, except those who believe, do righteous deeds, and urge one another to truth and to patience.",
      noteAr: "النجاة في الإيمان والعمل الصالح والتواصي بالحق والصبر.", noteEn: "Success lies in faith, good deeds, truth and patience." },
    { s: 112, a: "1-4", surAr: "الإخلاص", surEn: "Al-Ikhlas",
      ar: "قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ",
      en: "Say: He is Allah, the One. Allah, the Eternal Refuge. He neither begets nor is born, and there is none comparable to Him.",
      noteAr: "سورة التوحيد، تعدل ثلث القرآن.", noteEn: "The surah of pure monotheism, equal to a third of the Quran." },
  ].map((v) => ({ ...v, url: verseUrl(v), refs: [verseRef(v)] }));

  // Shown when the Hijri date or weekday matches (see PT.specialDays).
  const SPECIAL = Object.fromEntries(Object.entries({
    ramadan: {
      titleAr: "رمضان مبارك", titleEn: "Ramadan Mubarak",
      ar: "«مَنْ صَامَ رَمَضَانَ إِيمَانًا وَاحْتِسَابًا غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ»",
      en: "“Whoever fasts Ramadan out of faith and seeking reward will have his past sins forgiven.”",
      refs: [
        { ar: "صحيح البخاري 38", en: "Sahih al-Bukhari 38", url: "https://sunnah.com/bukhari:38" },
        { ar: "صحيح مسلم 760", en: "Sahih Muslim 760", url: "https://sunnah.com/muslim:760" },
      ],
    },
    lastTen: {
      titleAr: "العشر الأواخر", titleEn: "The last ten nights",
      ar: "«تَحَرَّوْا لَيْلَةَ الْقَدْرِ فِي الْوِتْرِ مِنَ الْعَشْرِ الْأَوَاخِرِ مِنْ رَمَضَانَ»",
      en: "“Seek Laylat al-Qadr in the odd nights of the last ten nights of Ramadan.”",
      refs: [{ ar: "صحيح البخاري 2017", en: "Sahih al-Bukhari 2017", url: "https://sunnah.com/bukhari:2017" }],
    },
    eidFitr: {
      titleAr: "عيد الفطر", titleEn: "Eid al-Fitr",
      ar: "تقبّل الله منا ومنكم، وكل عام وأنتم بخير.", en: "May Allah accept from us and from you. Eid Mubarak!",
      refs: [],
    },
    dhulhijjah: {
      titleAr: "عشر ذي الحجة", titleEn: "First ten days of Dhul-Hijjah",
      ar: "«مَا الْعَمَلُ فِي أَيَّامٍ أَفْضَلَ مِنْهَا فِي هَذِهِ»",
      en: "“No deeds are better than those done in these days.”",
      refs: [{ ar: "صحيح البخاري 969", en: "Sahih al-Bukhari 969", url: "https://sunnah.com/bukhari:969" }],
    },
    arafah: {
      titleAr: "يوم عرفة", titleEn: "Day of Arafah",
      ar: "«صِيَامُ يَوْمِ عَرَفَةَ أَحْتَسِبُ عَلَى اللَّهِ أَنْ يُكَفِّرَ السَّنَةَ الَّتِي قَبْلَهُ وَالسَّنَةَ الَّتِي بَعْدَهُ»",
      en: "“Fasting the Day of Arafah, I hope from Allah, expiates the year before it and the year after it.”",
      refs: [{ ar: "صحيح مسلم 1162", en: "Sahih Muslim 1162", url: "https://sunnah.com/muslim:1162" }],
    },
    eidAdha: {
      titleAr: "عيد الأضحى", titleEn: "Eid al-Adha",
      ar: "تقبّل الله منا ومنكم، وكل عام وأنتم بخير.", en: "May Allah accept from us and from you. Eid Mubarak!",
      refs: [],
    },
    tashreeq: {
      titleAr: "أيام التشريق", titleEn: "Days of Tashreeq",
      ar: "«أَيَّامُ التَّشْرِيقِ أَيَّامُ أَكْلٍ وَشُرْبٍ وَذِكْرٍ لِلَّهِ»",
      en: "“The days of Tashreeq are days of eating, drinking and remembering Allah.”",
      refs: [
        { ar: "صحيح مسلم 1141a", en: "Sahih Muslim 1141a", url: "https://sunnah.com/muslim:1141a" },
        { ar: "صحيح مسلم 1141b", en: "Sahih Muslim 1141b", url: "https://sunnah.com/muslim:1141b" },
      ],
    },
    tasua: {
      titleAr: "تاسوعاء · غدًا عاشوراء", titleEn: "Tasu'a · Ashura tomorrow",
      ar: "«لَئِنْ بَقِيتُ إِلَى قَابِلٍ لَأَصُومَنَّ التَّاسِعَ»",
      en: "“If I live until next year, I will surely fast the ninth.”",
      refs: [{ ar: "صحيح مسلم 1134b", en: "Sahih Muslim 1134b", url: "https://sunnah.com/muslim:1134b" }],
    },
    ashura: {
      titleAr: "يوم عاشوراء", titleEn: "Day of Ashura",
      ar: "«صِيَامُ يَوْمِ عَاشُورَاءَ أَحْتَسِبُ عَلَى اللَّهِ أَنْ يُكَفِّرَ السَّنَةَ الَّتِي قَبْلَهُ»",
      en: "“Fasting the Day of Ashura, I hope from Allah, expiates the year before it.”",
      refs: [{ ar: "صحيح مسلم 1162", en: "Sahih Muslim 1162", url: "https://sunnah.com/muslim:1162" }],
    },
    whiteDays: {
      titleAr: "الأيام البيض", titleEn: "The White Days",
      ar: "«يَا أَبَا ذَرٍّ إِذَا صُمْتَ مِنَ الشَّهْرِ ثَلَاثَةَ أَيَّامٍ فَصُمْ ثَلَاثَ عَشْرَةَ وَأَرْبَعَ عَشْرَةَ وَخَمْسَ عَشْرَةَ»",
      en: "“O Abu Dharr, if you fast three days of the month, fast the 13th, 14th and 15th.”",
      refs: [{ ar: "سنن الترمذي 761", en: "Jami' al-Tirmidhi 761", url: "https://sunnah.com/tirmidhi:761" }],
    },
    kahf: {
      titleAr: "يوم الجمعة · سورة الكهف", titleEn: "Friday · Surat al-Kahf",
      ar: "تذكير بقراءة سورة الكهف في يوم الجمعة.",
      en: "A reminder to read Surat al-Kahf on Friday.",
      refs: [{ ar: "سورة الكهف", en: "Surat al-Kahf (Quran 18)", url: "https://quran.com/18" }],
    },
  }).map(([k, v]) => [k, withSrc(v)]));

  const adhkarFor = (w) => ADHKAR.filter((x) => x.when.includes(w === "morning" ? "m" : "e"));

  return { ADHKAR, VERSES, SPECIAL, adhkarFor, verseUrl, verseRef };
});
