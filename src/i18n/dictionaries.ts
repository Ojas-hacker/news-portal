export const dictionaries = {
  en: {
    navbar: {
      world: "World",
      national: "National",
      uttarakhand: "Uttarakhand",
      dehradun: "Dehradun",
      politics: "Politics",
      editorials: "Editorials",
      sports: "Sports",
      entertainment: "Entertainment",
    },
    hero: {
      breaking: "Breaking News",
      readMore: "Read More",
      timeAgo: "2 hours ago"
    },
    sidebar: {
      trending: "Trending Now",
      latest: "Latest Updates"
    },
    categories: {
      title: "Top Categories",
      moreIn: "More in"
    },
    footer: {
      about: "About Us",
      featuresEditor: "Features Editor",
      feedback: "Feedback",
      advertise: "Advertise with us",
      contact: "Contact",
      privacy: "Privacy Policy",
      rights: "All Rights Reserved",
      evenMoreNews: "Even More News",
      desc: "GlobalNews has established itself as a credible, balanced and forward looking newspaper. Based in Uttarakhand, the daily is read by the aware, socially and culturally responsible, high-income elite of society."
    },
    newsletter: {
      title: "Subscribe to Our Newsletter",
      desc: "Get the latest news and updates delivered directly to your inbox.",
      placeholder: "Enter your email address",
      button: "Subscribe"
    },
    article: {
      publishedOn: "Published on",
      by: "By",
      related: "Related Articles",
      back: "Back to Home"
    }
  },
  hi: {
    navbar: {
      world: "विश्व",
      national: "राष्ट्रीय",
      uttarakhand: "उत्तराखंड",
      dehradun: "देहरादून",
      politics: "राजनीति",
      editorials: "संपादकीय",
      sports: "खेल",
      entertainment: "मनोरंजन",
    },
    hero: {
      breaking: "ब्रेकिंग न्यूज़",
      readMore: "और पढ़ें",
      timeAgo: "२ घंटे पहले"
    },
    sidebar: {
      trending: "ट्रेंडिंग",
      latest: "नवीनतम अपडेट"
    },
    categories: {
      title: "शीर्ष श्रेणियां",
      moreIn: "में और अधिक"
    },
    footer: {
      about: "हमारे बारे में",
      featuresEditor: "फ़ीचर्स एडिटर",
      feedback: "प्रतिक्रिया",
      advertise: "हमारे साथ विज्ञापन करें",
      contact: "संपर्क करें",
      privacy: "गोपनीयता नीति",
      rights: "सर्वाधिकार सुरक्षित",
      evenMoreNews: "और भी अधिक समाचार",
      desc: "ग्लोबल न्यूज़ ने खुद को एक विश्वसनीय, संतुलित और भविष्योन्मुखी समाचार पत्र के रूप में स्थापित किया है। उत्तराखंड में स्थित, यह दैनिक पत्र जागरूक, सामाजिक और सांस्कृतिक रूप से जिम्मेदार, उच्च आय वाले कुलीन वर्ग द्वारा पढ़ा जाता है।"
    },
    newsletter: {
      title: "हमारे न्यूज़लेटर के लिए सदस्यता लें",
      desc: "नवीनतम समाचार और अपडेट सीधे अपने इनबॉक्स में प्राप्त करें।",
      placeholder: "अपना ईमेल पता दर्ज करें",
      button: "सदस्यता लें"
    },
    article: {
      publishedOn: "प्रकाशित",
      by: "द्वारा",
      related: "संबंधित लेख",
      back: "मुख्य पृष्ठ पर वापस जाएँ"
    }
  }
};

export type Locale = keyof typeof dictionaries;
export type Dictionary = typeof dictionaries.en;
