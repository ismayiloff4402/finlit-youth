/*
  EVENTS AND OPPORTUNITIES

  status:  "planned"   announced, details still being confirmed
           "confirmed" date and place fixed
           "open"      open now (e.g. a survey or registration)
           "completed" finished: moves to "Past events" with its outcomes

  Only add real, verified `outcomes` after an event has happened.
  `link` is optional (a registration form, survey, etc.).
*/
window.FY_EVENTS = [
  {
    id: "workshop",
    kind: { en: "Workshop", az: "Seminar" },
    status: "planned",
    title: { en: "First financial literacy workshop", az: "İlk maliyyə savadlılığı seminarı" },
    summary: {
      en: "Our first in-person workshop: an interactive introduction to managing money, built around real decisions students make.",
      az: "İlk əyani seminarımız: şagirdlərin verdiyi real qərarlar əsasında pulu idarə etməyə interaktiv giriş."
    },
    when: { en: "January 2027", az: "Yanvar 2027" },
    where: { en: "European Azerbaijan School", az: "European Azerbaijan School" },
    who: { en: "About 50 students in Grades 7–8", az: "7–8-ci siniflərdən təxminən 50 şagird" },
    details: {
      en: ["The exact date will be confirmed with the school.", "The programme will be published here before the workshop."],
      az: ["Dəqiq tarix məktəblə razılaşdırılacaq.", "Proqram seminardan əvvəl burada dərc olunacaq."]
    }
  },
  {
    id: "survey",
    kind: { en: "Research", az: "Tədqiqat" },
    status: "open",
    title: { en: "Research: how financially literate is our generation?", az: "Tədqiqat: nəslimiz maliyyə baxımından nə qədər savadlıdır?" },
    summary: {
      en: "A short survey exploring financial awareness among young people in Baku. The answers help us shape our workshops and resources.",
      az: "Bakıda gənclərin maliyyə məlumatlılığını araşdıran qısa sorğu. Cavablar seminarlarımızı və resurslarımızı formalaşdırmağa kömək edir."
    },
    when: { en: "Open now", az: "İndi açıqdır" },
    where: { en: "Online", az: "Onlayn" },
    who: { en: "Young people in Baku", az: "Bakıda gənclər" },
    link: { href: "survey", label: { en: "Take the survey", az: "Sorğuda iştirak et" } }
  }
];
