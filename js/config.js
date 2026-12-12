/**
 * ============================================================================
 *  BIRTHDAY WEBSITE CONFIGURATION
 *  Edit this single file to personalize every name, message, memory, wish,
 *  candle count, and color accent across the entire website.
 * ============================================================================
 */
window.BIRTHDAY_CONFIG = {
  // Core recipient details
  recipientName: "Sugar Ball",
  senderName: "Your Bestie",
  pageTitle: "Happy Birthday, Sugar Ball 💗",
  eyebrowText: "✦ a day made for my favorite human ✦",
  heroHeadlinePrefix: "Happy Birthday,",
  heroSubtitle:
    "Today deserves a little extra sparkle, a whole lot of happiness, and a reminder of just how wonderful you are. This tiny corner of the internet is all yours.",

  // Optional birthday date (YYYY-MM-DD) for a subtle badge/counter; leave "" to hide
  birthdayBadge: "Celebrating You Today",

  // Interactive Birthday Cake settings
  cake: {
    candleCount: 5, // Number of interactive candles (3 to 7 looks best)
    wishPrompt: "Close your eyes, make a birthday wish, and blow out the candles!",
    celebrationTitle: "Wish locked in the stars ✨",
    celebrationMessage:
      "Every single candle is out! May your secret wish come true in the sweetest, most unexpected way this year.",
    flavorLabel: "Strawberry Vanilla Dream",
  },

  // Polaroid Memory Scrapbook
  // Tip: Set `image` to a relative path like "assets/photo1.jpg" to display a real photo!
  // If `image` is empty, a dreamy illustrated card with the emoji & gradient is rendered.
  memories: [
    {
      id: "random-talks",
      title: "The Random Talks",
      caption: "Hours that felt like minutes",
      tag: "Core Memory",
      emoji: "☁️",
      gradient: "linear-gradient(135deg, #ffd8e8 0%, #e7dcff 100%)",
      image: "",
      description:
        "From the silliest hypothetical questions to the deep conversations that somehow go on forever — I wouldn't trade a single second of them.",
    },
    {
      id: "uncontrollable-laughs",
      title: "The Uncontrollable Laughs",
      caption: "Zero oxygen, maximum joy",
      tag: "Always Iconic",
      emoji: "😂",
      gradient: "linear-gradient(135deg, #ffe7c7 0%, #ffd2e2 100%)",
      image: "",
      description:
        "The kind of laughter where even the smallest, most chaotic thing becomes the funniest moment in the entire universe.",
    },
    {
      id: "career-motivation",
      title: "Random Career Motivation Talks",
      caption: "Dream big, work hard",
      tag: "Future CEO Era 🚀",
      emoji: "💼",
      gradient: "linear-gradient(135deg, #d9eaff 0%, #e8dcff 100%)",
      image: "",
      description:
        "Those random conversations about careers, dreams, ambitions, and the future. From motivating each other to chasing big goals, reminding each other that we're capable of achieving amazing things. Here's to becoming everything we've ever dreamed of!",
    },
    {
      id: "random-flirting",
      title: "Those Random Flirty Moments",
      caption: "Flirting like it's our full-time job 😉",
      tag: "Flirty Era 💗",
      emoji: "😘",
      gradient: "linear-gradient(135deg, #ffd6e7 0%, #f5d8f0 100%)",
      image: "",
      description:
        "Those unexpected compliments, playful teasing, cheeky replies, and little moments when we pretend we're just joking. But honestly, some of those flirty conversations were a little too convincing! Here's to more butterflies, blushes, and endless teasing. 💕",
    },
    {
      id: "butterfly-moments",
      title: "The Blushy Conversations",
      caption: "Making each other smile for no reason",
      tag: "Butterfly Era 🦋",
      emoji: "🦋",
      gradient: "linear-gradient(135deg, #e0c3fc 0%, #f9d5e5 100%)",
      image: "",
      description:
        "Those unexpectedly sweet messages, little compliments, and conversations that leave us smiling at our screens. Some moments are just too cute to forget! 💕",
    },
    {
      id: "safe-space",
      title: "My Forever Safe Space",
      caption: "Always in each other's corner",
      tag: "Grateful",
      emoji: "🌙",
      gradient: "linear-gradient(135deg, #e1dcff 0%, #ffdce8 100%)",
      image: "",
      description:
        "Thank you for always listening without judgment, cheering the loudest for my wins, and making hard days feel lighter.",
    },
  ],

  // Wax-Seal Envelope Letter
  letter: {
    kicker: "sealed with affection",
    heading: "A note from me to you",
    subtext: "Tap the wax seal to break it open and read your birthday letter.",
    salutation: "Dear Sugar Ball,",
    paragraphs: [
      "Happy birthday to one of the sweetest, brightest, most irreplaceable people in my life! 💕",
      "I'm genuinely grateful for every single moment we've shared — the uncontrollable laughs, the late-night voice notes, the tiny adventures, and all the times you made an ordinary day feel warm and bright.",
      "I hope this new chapter brings you the kind of happiness that stays, the courage to chase every wild dream on your vision board, people who cherish you deeply, and countless reasons to smile.",
      "Never stop being your wonderfully unique, kind, and radiant self. Keep shining, keep laughing, and keep collecting beautiful memories. And here's to making many more unforgettable ones together!",
      "Today, tomorrow, and always — you deserve all the good things. 🌸",
    ],
    signature: "With endless love & good wishes, Your One and Only Friend ABHI ♡",
  },

  // Interactive Wish Jar / Compliment Generator
  compliments: [
    "You have the rare superpower of making every room feel warmer the moment you walk in.",
    "Your laugh is genuinely contagious — 10/10 instant serotonin boost.",
    "You're the kind of friend people write books and songs about.",
    "Your kindness, style, and main-character energy are completely unmatched.",
    "Anyone lucky enough to be in your inner circle has already won at life.",
    "You handle everything with so much grace — I'm endlessly proud of you.",
    "This year is officially your glow-up, soft-life, dream-come-true era.",
    "Reminder: You are deeply loved, wildly appreciated, and irreplaceable. 💗",
  ],

  // 3D Gift Box Surprise
  gift: {
    kicker: "one last surprise",
    heading: "There's a little gift for you",
    subtext: "Go on — tap the present to unwrap your birthday voucher & wish.",
    surpriseTitle: "Your Birthday Wish & Bestie Voucher ✨",
    surpriseMessage:
      "May your days be soft, your dreams be bold, your heart be light, and your camera roll be full of happy memories. You deserve the whole universe and a little extra sparkle!",
    voucherText: "🎟️ Redeemable for: A Lifetime Supply of Laughter, Support & Beautiful Memories (No Expiration)",
  },

  // Finale
  finale: {
    heading: "Keep being you, Sugar Ball.",
    body:
      "Thank you for being part of so many lovely moments. Here's to another chapter filled with laughter, adventures, and memories we'll still be laughing about years from now.",
    closingLine: "Happy Birthday once again! 🎂",
    footerText: "made with ♡, just for Sugar Ball",
  },
};
