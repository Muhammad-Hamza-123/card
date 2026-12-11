export const RELATION_OPTIONS = [
  {
    id: "partner",
    label: "💖 Romantic Partner",
    defaultTheme: "rose",
    defaultBackground: "romantic",
    defaultFont: "romantic",
  },
  {
    id: "friend",
    label: "🎂 Best Friend",
    defaultTheme: "royal",
    defaultBackground: "friend",
    defaultFont: "playful",
  },
  {
    id: "parent",
    label: "🌸 Mom / Dad / Parent",
    defaultTheme: "emerald",
    defaultBackground: "family",
    defaultFont: "classic",
  },
  {
    id: "sibling",
    label: "🎉 Brother / Sister",
    defaultTheme: "sunset",
    defaultBackground: "friend",
    defaultFont: "modern",
  },
  {
    id: "custom",
    label: "✨ Custom Relation",
    defaultTheme: "ocean",
    defaultBackground: "family",
    defaultFont: "classic",
  },
];

// `tier` metadata lets you lock selected modules behind a paid plan later without rewriting schemas.
// Order matches CardExperience & CardCreator 1-to-1!
export const MODULE_CATALOG = [
  {
    key: "countdown",
    order: 1,
    name: "1. Birthday Countdown & Date Reveal",
    desc: "Live Days/Hours/Mins/Secs timer and optional midnight lock.",
    tier: "free",
  },
  {
    key: "scratchCard",
    order: 2,
    name: "2. Scratch-to-Unveil Secret Note",
    desc: "Interactive foil card the recipient rubs with their finger/mouse.",
    tier: "free",
  },
  {
    key: "memoryReel",
    order: 3,
    name: "3. Memory & Nickname Reel",
    desc: "Tap-through carousel of personalized memories or nicknames.",
    tier: "free",
  },
  {
    key: "coupons",
    order: 4,
    name: "4. Birthday Treat / Favor Vouchers",
    desc: "Redeemable custom birthday coupons or gift promises.",
    tier: "free",
  },
  {
    key: "gratitudeCards",
    order: 5,
    name: "5. Appreciation Story Cards",
    desc: "Highlighted cards sharing why they mean so much to you.",
    tier: "free",
  },
  {
    key: "secretDrawer",
    order: 6,
    name: "6. Secret Message Jar / Drawer",
    desc: "Draw a random heartfelt or funny note with confetti.",
    tier: "free",
  },
  {
    key: "loveMeter",
    order: 7,
    name: "7. Bond / Appreciation Meter",
    desc: "Animated 0% -> Infinity% meter celebrating your bond.",
    tier: "free",
  },
  {
    key: "timeline",
    order: 8,
    name: "8. Milestone Memory Timeline",
    desc: "Vertical glowing timeline of your best moments together.",
    tier: "plus",
  },
  {
    key: "openWhen",
    order: 9,
    name: "9. Open-When Secret Envelopes",
    desc: "Sealed envelopes (e.g. 'Open when you need a smile') that flip open.",
    tier: "plus",
  },
  {
    key: "quiz",
    order: 10,
    name: "10. Birthday Mini-Quiz Game",
    desc: "Fun multiple-choice trivia questions with instant celebration.",
    tier: "plus",
  },
  {
    key: "cake",
    order: 11,
    name: "11. Interactive Candle & Birthday Wish",
    desc: "Tap the flickering candle flame to blow it out and reveal a wish.",
    tier: "free",
  },
];

export const DEFAULT_ENABLED_MODULES = {
  countdown: true,
  scratchCard: true,
  memoryReel: true,
  coupons: true,
  gratitudeCards: true,
  secretDrawer: true,
  loveMeter: true,
  timeline: false,
  openWhen: false,
  quiz: false,
  cake: true,
};

export function buildRelationTemplate(
  relationType,
  rawRecipient,
  rawSender,
  rawDateLabel,
  customRelationName = ""
) {
  const r = (rawRecipient || "").trim() || "Friend";
  const s = (rawSender || "").trim() || "Someone Special";
  const d = (rawDateLabel || "").trim() || "Your Special Day";
  const relLabel = (customRelationName || "").trim() || "Special Person";

  if (relationType === "friend") {
    return {
      relationLabel: "Best Friend",
      lockHeading: `Hold On, ${r}...`,
      confessionTitle: "A Quick Secret Challenge",
      confessionText: `"Hey ${r}! Before you open your birthday surprise from ${s}, crack these 3 inside-joke words. Nobody else knows them—only you! 🎉"`,
      heroTitle: "A BIRTHDAY SURPRISE IS WAITING",
      heroMessage: `To my favorite human ${r}, thank you for every laugh, late-night hangout, and unforgettable memory. Here is to celebrating you in style! 🎂✨`,
      scratchHeading: "Scratch To Unveil",
      scratchSubheading: "Rub your finger over the silver coat to reveal your birthday letter!",
      scratchTitle: `Happy Birthday ${r}!`,
      scratchMessage: `"Happy Birthday ${r}!\n\nThank you for being the kind of friend everyone wishes they had. No matter how chaotic life gets, you always bring good energy, loyalty, and real laughs. Wishing you your best year yet! 🎉💛"`,
      nicknameReelTitle: "✨ Our Friendship Memory Reel ✨",
      nicknames: [
        `${r} — Official partner in chaos and late-night food runs! 🍕`,
        `The Realest Friend — Always shows up when it counts! 🤝`,
        `Birthday Legend — Making every year unforgettable! ✨`,
        `My Go-To Human — Nobody makes me laugh harder than ${r}! 😂`,
      ],
      couponsTitle: "Birthday Hangout Vouchers",
      couponsSubtitle: `Tap to claim a birthday treat from ${s}!`,
      couponsButtonText: "Redeem Voucher 🎟️",
      coupons: [
        `🎟️ Valid for 1 Free Coffee or Boba Run on ${s}! ☕`,
        `🎟️ Valid for 1 Movie or Game Night (Your Pick)! 🎮🍿`,
        `🎟️ Valid for 1 Spontaneous Birthday Dinner Treat! 🍕✨`,
        `🎟️ Valid for 1 Guilt-Free Favor Anytime You Call! 🤝`,
      ],
      gratitudeHeading: "Why You're The Best Friend Ever",
      gratitudeCards: [
        {
          title: "Thank You For Being Real",
          tag: `To ${r}`,
          body: "Through every high and low, you've been steady, kind, and hilarious. True friends like you are rare.",
        },
        {
          title: "Unforgettable Inside Jokes",
          tag: "Best Memories",
          body: "Every random hangout and late-night conversation turns into a memory I wouldn't trade for anything.",
        },
        {
          title: "Big Year Ahead",
          tag: "Birthday Wish",
          body: `Cheering for your success, happiness, and every dream you're chasing this year, ${r}!`,
        },
      ],
      drawerTitle: "Inside Joke & Appreciation Vault",
      drawerSubtitle: `Tap to pull a fresh birthday note written for ${r}`,
      drawerButtonText: "Draw Birthday Note 💌",
      loveNotes: [
        `Happy Birthday ${r}! Keep shining like you always do.`,
        `Grateful to have a friend like ${r} in my corner!`,
        `May this new chapter bring endless wins and good vibes! ✨`,
        `Nobody else could survive our weird conversations like you, ${r}! 😂`,
      ],
      loveMeterTitle: "Our Friendship Level",
      loveMeterButtonText: "Measure Friendship ⚡",
      loveMeterResult: "1000% Legendary 🏆",
      timelineTitle: "Our Favorite Milestones",
      timelineItems: [
        {
          date: "Chapter 1",
          title: "The Day We Clicked",
          detail: `Who knew one conversation would turn ${r} into my favorite person to hang out with?`,
        },
        {
          date: "Best Day",
          title: "Unstoppable Laughs",
          detail: "That one memory we still bring up every time we meet.",
        },
        {
          date: d,
          title: `Celebrating ${r}!`,
          detail: "Here is to leveling up and making even bigger memories ahead!",
        },
      ],
      openWhenTitle: "Open-When Envelopes",
      openWhenSubtitle: `Tap a sealed envelope whenever you need a boost, ${r}!`,
      openWhenEnvelopes: [
        {
          label: "Open when you need a laugh",
          message: `Remember you're officially iconic, ${r}. Text ${s} right now for instant chaos! 😂`,
        },
        {
          label: "Open when life gets stressful",
          message: `You've crushed 100% of your tough days so far, ${r}. Take a breath—I'm always rooting for you! 💪`,
        },
        {
          label: "Open when you want a treat",
          message: `Screenshot this and send it to ${s}—you just unlocked a coffee or dessert run! ☕🍰`,
        },
      ],
      quizTitle: "Friendship Mini-Quiz",
      quizSubtitle: `Quick trivia just for ${r}!`,
      quizQuestions: [
        {
          question: `Who appreciates ${r}'s friendship the most?`,
          options: [`Obviously ${s}!`, "A random stranger", "Nobody"],
          correctIndex: 0,
          funReply: `100% ${s}! Thanks for being the best friend ever! 🎉`,
        },
        {
          question: "What does today call for?",
          options: ["A quiet nap", "Cake, laughs & celebrating!", "Homework"],
          correctIndex: 1,
          funReply: "Cake and celebrating—no excuses today! 🎂✨",
        },
      ],
      cakeTitle: `Make A Wish, ${r}!`,
      cakeSubtitle: "Tap the candle flame to blow it out and send your wish!",
      cakeLabel: `Happy Birthday ${r}`,
      cakeWishTitle: "✨ Your Wish Is Sent!",
      cakeWishText: `May your year be packed with joy, health, success, and unforgettable adventures, ${r}! 🎂🎉`,
      footerText: `Made for my best friend ${r} by ${s} • ${d} 🎉`,
    };
  }

  if (relationType === "parent") {
    return {
      relationLabel: "Beloved Parent",
      lockHeading: `Before You Open, ${r}...`,
      confessionTitle: "A Heartfelt Note From Your Family",
      confessionText: `"Dearest ${r}, ${s} created this special locked birthday card to thank you for everything you do. Enter the 3 family clues below to open your surprise! 🌸"`,
      heroTitle: "A SPECIAL BLESSING FOR YOU",
      heroMessage: `To dearest ${r}, our home and our lives are brighter, safer, and warmer because of your endless love, patience, and care. Wishing you peace and happiness always! 💖✨`,
      scratchHeading: "Scratch To Unveil",
      scratchSubheading: "Rub your finger over the silver coat to read your heartfelt letter!",
      scratchTitle: `Dearest ${r}...`,
      scratchMessage: `"Dearest ${r},\n\nWords are never enough to thank you for every sacrifice, every comforting word, and every prayer you've made for us. May every blessing you've given return to you multiplied with health, peace, and joy. Happy Birthday! 🌸❤️"`,
      nicknameReelTitle: "✨ Cherished Family Moments ✨",
      nicknames: [
        `Dearest ${r} — The heart, warmth, and strength of our family! 🏡`,
        `Always Selfless — Giving love in ways both big and small! 💐`,
        `Our Guiding Light — Your wisdom always shows us the way! 🌟`,
        `Forever Grateful — Thank you for every smile you gave us, ${r}! ❤️`,
      ],
      couponsTitle: "Family Care & Treat Vouchers",
      couponsSubtitle: `Tap to claim a special treat from ${s}!`,
      couponsButtonText: "Claim Family Treat 🎟️",
      coupons: [
        `🎟️ Valid for 1 Special Family Dinner of Your Choice! 🍽️❤️`,
        `🎟️ Valid for 1 Full Day of Zero Chores & Complete Relaxation! 👑`,
        `🎟️ Valid for 1 Thoughtful Surprise Gift from ${s}! 🎁`,
        `🎟️ Valid for Unlimited Tea, Conversations & Quality Time! ☕💐`,
      ],
      gratitudeHeading: `Why We Appreciate You, ${r}`,
      gratitudeCards: [
        {
          title: "Thank You For Your Endless Care",
          tag: `For ${r}`,
          body: "Your patience, kindness, and quiet sacrifices built the warmth we carry every day.",
        },
        {
          title: "Always In Our Prayers",
          tag: "Warmest Blessings",
          body: `Every single day we pray for your good health, comfort, and lasting happiness, ${r}.`,
        },
        {
          title: "Our Greatest Role Model",
          tag: "With Deep Respect",
          body: "Everything good in us started with the values and love you shared with us.",
        },
      ],
      drawerTitle: "Heartfelt Gratitude Jar",
      drawerSubtitle: `Tap to pull a note of appreciation written for ${r}`,
      drawerButtonText: "Draw Gratitude Note 💌",
      loveNotes: [
        `Happy Birthday ${r}! We are endlessly grateful for you every day.`,
        `May peace, strong health, and joy surround you always, ${r}.`,
        `Thank you for being our anchor and our safe place. 💐`,
        `Sending all our love and respect on ${d} and always! ❤️`,
      ],
      loveMeterTitle: "How Much Are You Appreciated?",
      loveMeterButtonText: "Measure Gratitude 🌟",
      loveMeterResult: "Beyond Measure ❤️",
      timelineTitle: "Cherished Family Chapters",
      timelineItems: [
        {
          date: "Always",
          title: "Your Unconditional Love",
          detail: `From day one, ${r} has made every house feel like home.`,
        },
        {
          date: "Every Day",
          title: "Little Moments Together",
          detail: "Shared meals, warm advice, and laughter around the table.",
        },
        {
          date: d,
          title: `Celebrating ${r}`,
          detail: "Today is all about honoring you and wishing you pure joy!",
        },
      ],
      openWhenTitle: "Open-When Family Notes",
      openWhenSubtitle: `Tap an envelope anytime you want a smile, ${r}!`,
      openWhenEnvelopes: [
        {
          label: "Open when you feel tired",
          message: `Please rest today, ${r}! You've worked hard enough—let ${s} take care of everything. 🌸`,
        },
        {
          label: "Open when you wonder how much you matter",
          message: `You mean the entire world to us, ${r}. Thank you for everything you are! ❤️`,
        },
      ],
      quizTitle: "Family Appreciation Quiz",
      quizSubtitle: `A sweet little quiz for ${r}!`,
      quizQuestions: [
        {
          question: `Who deserves to relax like royalty on ${d}?`,
          options: [`${r}, of course!`, "The neighbor's cat", "Nobody"],
          correctIndex: 0,
          funReply: `${r} wins! Today you don't lift a finger! 👑💐`,
        },
      ],
      cakeTitle: `Make A Wish, ${r}!`,
      cakeSubtitle: "Tap the candle flame to blow it out and send your prayer!",
      cakeLabel: `Happy Birthday ${r}`,
      cakeWishTitle: "✨ Blessing & Wish Sent!",
      cakeWishText: `May this new year bring abundant health, peace, and happiness to your heart, ${r}! Ameen! 🤲🎂`,
      footerText: `Made with deep love & gratitude for ${r} by ${s} • ${d} 🌸`,
    };
  }

  if (relationType === "sibling") {
    return {
      relationLabel: "Awesome Sibling",
      lockHeading: `Unlock First, ${r}...`,
      confessionTitle: "A Message From Your Sibling",
      confessionText: `"Hey ${r}! Even if I act annoying sometimes, ${s} actually put together a whole locked birthday card for you. Crack the 3 secret clues below! 😄"`,
      heroTitle: "BIRTHDAY SURPRISE FOR THE BEST SIBLING",
      heroMessage: `Happy Birthday ${r}! Growing up with you meant endless teasing, shared secrets, and having a built-in teammate for life. Wouldn't trade you for anyone! 🎉✨`,
      scratchHeading: "Scratch To Unveil",
      scratchSubheading: "Rub your finger over the foil to read what I don't say out loud!",
      scratchTitle: `Dear ${r}...`,
      scratchMessage: `"Hey ${r},\n\nI joke around a lot, so here's the honest truth for once: I'm genuinely proud of you and grateful to have you as my sibling. Thank you for always having my back! ❤️🎂"`,
      nicknameReelTitle: "✨ Sibling Chronicles ✨",
      nicknames: [
        `${r} — Favorite person to annoy and defend at the same time! 😂`,
        `Partner in Chaos — Surviving family moments together since day one! 🤝`,
        `Secret Keeper — Knows too much to ever let go! 🤫✨`,
      ],
      couponsTitle: "Sibling Favor Passes",
      couponsSubtitle: `Tap to claim a real favor from ${s}!`,
      couponsButtonText: "Claim Sibling Pass 🎟️",
      coupons: [
        `🎟️ Valid for 1 Free Snack/Dessert Delivery from ${s}! 🍫🍦`,
        `🎟️ Valid for 1 Win in Any Sibling Debate (No Arguing)! 🏆`,
        `🎟️ Valid for 1 Chore Swap—${s} covers for you once! 🧹✨`,
        `🎟️ Valid for 1 Late-Night Food Run! 🍔🚗`,
      ],
      gratitudeHeading: `Why You're The Best Sibling, ${r}`,
      gratitudeCards: [
        {
          title: "Built-In Best Friend",
          tag: `To ${r}`,
          body: "No matter how much we tease each other, nobody has my back faster than you do.",
        },
        {
          title: "Childhood & Today",
          tag: "Our Story",
          body: "From silly fights over nothing to cheering for each other's real dreams—grateful for every chapter.",
        },
      ],
      drawerTitle: "Secret Sibling Stash",
      drawerSubtitle: `Tap to pull a hidden message written for ${r}`,
      drawerButtonText: "Pull Sibling Note 💌",
      loveNotes: [
        `Happy Birthday ${r}! Don't tell anyone I wrote something this nice! 😂❤️`,
        `Proud of the person you're becoming every year, ${r}!`,
        `Always on your team, no matter what—from ${s}! 🤝`,
      ],
      loveMeterTitle: "Sibling Bond Meter",
      loveMeterButtonText: "Test Sibling Bond ⚡",
      loveMeterResult: "Unbreakable % 💯",
      timelineTitle: "Sibling Timeline",
      timelineItems: [
        {
          date: "Growing Up",
          title: "Endless Arguments & Laughs",
          detail: `Who remembers how dramatic we used to be, ${r}?`,
        },
        {
          date: d,
          title: `${r}'s Birthday!`,
          detail: "Time to celebrate you properly today!",
        },
      ],
      openWhenTitle: "Open-When Sibling Envelopes",
      openWhenSubtitle: `Tap an envelope whenever you need backup, ${r}!`,
      openWhenEnvelopes: [
        {
          label: "Open when I'm annoying you",
          message: `Okay, sorry! But remember ${s} only teases you because you're the favorite sibling. 😄`,
        },
        {
          label: "Open when you need backup",
          message: `Say the word and ${s} is in your corner 100%, ${r}! Always. 🛡️`,
        },
      ],
      quizTitle: "Sibling Mini-Quiz",
      quizSubtitle: `Let's test ${r}!`,
      quizQuestions: [
        {
          question: "Who is the cooler sibling today?",
          options: [`${r} (Birthday VIP!)`, "Still debating", "Neither"],
          correctIndex: 0,
          funReply: `Fine, only because it's your birthday, ${r}! 👑🎂`,
        },
      ],
      cakeTitle: `Make A Wish, ${r}!`,
      cakeSubtitle: "Tap the candle flame to blow it out!",
      cakeLabel: `Happy Birthday ${r}`,
      cakeWishTitle: "✨ Birthday Wish Sent!",
      cakeWishText: `Wishing you huge wins, good health, and nonstop happiness this year, ${r}! 🎂🚀`,
      footerText: `Made for ${r} by your sibling ${s} • ${d} 🎉`,
    };
  }

  if (relationType === "custom") {
    return {
      relationLabel: relLabel,
      lockHeading: `Before You Enter, ${r}...`,
      confessionTitle: `A Special Note For My ${relLabel}`,
      confessionText: `"Dear ${r}, ${s} prepared a private birthday surprise just for you. Enter the 3 secret words below to unlock your card! ✨"`,
      heroTitle: "A SPECIAL CELEBRATION FOR YOU",
      heroMessage: `Wishing you the happiest birthday, ${r}! Thank you for bringing warmth, kindness, and wonderful memories into life. Celebrate big today! 🎉✨`,
      scratchHeading: "Scratch To Unveil",
      scratchSubheading: "Rub your finger over the silver coat to reveal your birthday note!",
      scratchTitle: `Dearest ${r}...`,
      scratchMessage: `"Happy Birthday ${r}!\n\nThank you for being such an inspiring, wonderful ${relLabel.toLowerCase()}. Wishing you success, health, and joy in every step ahead! 💖"`,
      nicknameReelTitle: `✨ Highlights For ${r} ✨`,
      nicknames: [
        `${r} — Someone truly unforgettable and appreciated! ✨`,
        `Warmest Energy — Always making days brighter! 🌟`,
        `Here's To ${r} — Wishing you your happiest year ahead! 🎂`,
      ],
      couponsTitle: "Birthday Treat Vouchers",
      couponsSubtitle: `Tap to claim a special treat from ${s}!`,
      couponsButtonText: "Redeem Voucher 🎟️",
      coupons: [
        `🎟️ Valid for 1 Coffee or Treat on ${s}! ☕🍰`,
        `🎟️ Valid for 1 Thoughtful Surprise Gift! 🎁✨`,
      ],
      gratitudeHeading: `Why ${r} Is So Appreciated`,
      gratitudeCards: [
        {
          title: "Grateful For You",
          tag: `For ${r}`,
          body: "Your kindness and positive spirit leave a lasting impression on everyone around you.",
        },
        {
          title: "Brightest Year Ahead",
          tag: "Birthday Wish",
          body: `Wishing you new milestones, peace, and reasons to smile every single day, ${r}!`,
        },
      ],
      drawerTitle: "Secret Message Drawer",
      drawerSubtitle: `Tap to draw a personalized wish for ${r}`,
      drawerButtonText: "Draw Wish Note 💌",
      loveNotes: [
        `Happy Birthday ${r}! Wishing you endless success and smiles.`,
        `Thank you for being such a wonderful ${relLabel.toLowerCase()}! ✨`,
        `Best wishes from ${s} on ${d}! 🎂`,
      ],
      loveMeterTitle: "Appreciation Meter",
      loveMeterButtonText: "Measure Appreciation ✨",
      loveMeterResult: "Infinity % ❤️",
      timelineTitle: "Special Milestones",
      timelineItems: [
        {
          date: d,
          title: `Celebrating ${r}`,
          detail: "Marking another wonderful year of growth, kindness, and memories!",
        },
      ],
      openWhenTitle: "Open-When Envelopes",
      openWhenSubtitle: `Tap an envelope anytime, ${r}!`,
      openWhenEnvelopes: [
        {
          label: "Open for an instant smile",
          message: `You are genuinely appreciated more than you know, ${r}! Happy Birthday! 🌟`,
        },
      ],
      quizTitle: "Birthday Mini-Quiz",
      quizSubtitle: `A quick question for ${r}!`,
      quizQuestions: [
        {
          question: `What does ${r} deserve most today?`,
          options: ["Celebration, cake & joy!", "A regular Monday", "Nothing"],
          correctIndex: 0,
          funReply: "All the cake and joy today! 🎂✨",
        },
      ],
      cakeTitle: `Make A Wish, ${r}!`,
      cakeSubtitle: "Tap the candle flame to blow it out!",
      cakeLabel: `Happy Birthday ${r}`,
      cakeWishTitle: "✨ Wish Sent!",
      cakeWishText: `May this year bring you joy, good health, and every success, ${r}! 🎂✨`,
      footerText: `Made with warmth for ${r} by ${s} • ${d} ❤️`,
    };
  }

  // Default: Romantic Partner ("partner")
  return {
    relationLabel: "Romantic Partner",
    lockHeading: `Before You Enter, My Love...`,
    confessionTitle: "A Little Confession & Note",
    confessionText: `"My dearest ${r}… ❤️\n\n${s} made this locked birthday surprise just for you. Every word inside was written from the heart—crack the 3 secret words below to step inside!"`,
    heroTitle: "A SPECIAL SURPRISE IS BREWING",
    heroMessage: `To my favorite person ${r}, you turn ordinary days into the sweetest love story. Every smile from you makes my whole world brighter. 💕✨`,
    scratchHeading: "Scratch To Unveil",
    scratchSubheading: "Rub your finger over the gold coat to reveal your romantic note!",
    scratchTitle: `My Dearest ${r}...`,
    scratchMessage: `"My Dearest ${r}… 💖\n\nIf I had a thousand hearts, every single one would choose you. Your smile is my weakness, and your happiness is everything I wish for today and always. ❤️"`,
    nicknameReelTitle: "✨ Our Cute Nickname Reel ✨",
    nicknames: [
      `My Dearest ${r} — The one who makes my heart smile effortlessly! 😊`,
      `My Safe Place — Nobody understands me like you do! 💖`,
      `My Forever Crush — Even after a lifetime, I'd still get butterflies seeing ${r}! 🦋`,
      `My Heart's Owner — Forever grateful to call you mine! 💕`,
    ],
    couponsTitle: "Birthday Love Coupons",
    couponsSubtitle: `Tap to claim a cute favor from ${s}!`,
    couponsButtonText: "Redeem Coupon 🎟️",
    coupons: [
      `🎟️ Valid for 1 Coffee or Late-Night Tea Session with ${s}! ☕❤️`,
      `🎟️ Valid for 1 Surprise Gift of Your Choice! 🎁✨`,
      `🎟️ Valid for 1 Movie Night Where ${r} Picks The Movie! 🍿🎬`,
      `🎟️ Valid for Unlimited Hugs & Spoiling On Demand! 🤗💖`,
    ],
    gratitudeHeading: "Why You Own My Heart",
    gratitudeCards: [
      {
        title: "Thank You For Existing",
        tag: `To ${r}`,
        body: "Having you in my life turns ordinary days into cozy, unforgettable memories. Thank you for being my safe space.",
      },
      {
        title: "You Are In My Prayers",
        tag: "Answered Wish",
        body: `Every day I wish for your beautiful heart to be protected, happy, and surrounded by peace, ${r}.`,
      },
      {
        title: "My Lifetime Promise",
        tag: "Forever & Always",
        body: "I promise to stand by your side, celebrate your dreams, and adore you more with each passing year.",
      },
    ],
    drawerTitle: "Secret Romantic Drawer",
    drawerSubtitle: `Tap to pull a fresh cute message written for ${r}`,
    drawerButtonText: "Draw Secret Note 💌",
    loveNotes: [
      `Your smile is my favorite reason to wake up every morning, ${r}.`,
      `You are the best decision my heart ever made.`,
      `Life is 100x sweeter with ${r} in it! 💕`,
      `Happy Birthday to the person who owns my heart! ❤️🎂`,
    ],
    loveMeterTitle: "How Much Do I Love You?",
    loveMeterButtonText: "Calculate Love ❤️",
    loveMeterResult: "Infinity % ❤️",
    timelineTitle: "Our Love Story Timeline",
    timelineItems: [
      {
        date: "Beginning",
        title: "When Everything Changed",
        detail: `The moment ${r} walked into my life and made it brighter.`,
      },
      {
        date: d,
        title: `Celebrating ${r}`,
        detail: "Here is to countless more birthdays together!",
      },
    ],
    openWhenTitle: "Open-When Love Letters",
    openWhenSubtitle: `Tap a sealed envelope whenever you need my heart near you, ${r}!`,
    openWhenEnvelopes: [
      {
        label: "Open when you miss me",
        message: `Close your eyes and smile, ${r}—you are always right here in my thoughts and prayers. ❤️`,
      },
      {
        label: "Open when you need a smile",
        message: `Remember how adorable you look when you blush! Sending you the biggest hug from ${s}. 🤗💕`,
      },
    ],
    quizTitle: "Couple Mini-Quiz",
    quizSubtitle: `Just a cute little check for ${r}!`,
    quizQuestions: [
      {
        question: `Who loves ${r} more than words can explain?`,
        options: [`${s}, always!`, "Someone else", "Nobody"],
        correctIndex: 0,
        funReply: `Always ${s}—to the moon and back! 💖`,
      },
    ],
    cakeTitle: `Make A Wish, ${r}!`,
    cakeSubtitle: "Tap the candle flame to blow it out and send your wish!",
    cakeLabel: `Happy Birthday ${r}`,
    cakeWishTitle: "✨ Your Wish Is Sent!",
    cakeWishText: `May your new year be blessed with infinite peace, happiness, and love between us, ${r}! 🤲❤️`,
    footerText: `Made with infinite love for ${r} by ${s} • ${d} ❤️`,
  };
}

export function getModuleSuggestionVariant(
  moduleKey,
  relationType,
  rawRecipient,
  rawSender,
  rawDateLabel,
  variantIndex = 1
) {
  const r = (rawRecipient || "").trim() || "Friend";
  const s = (rawSender || "").trim() || "You";
  const d = (rawDateLabel || "").trim() || "Your Special Day";
  const idx = Math.abs(variantIndex) % 3;

  const isPartner = relationType === "partner";
  const isParent = relationType === "parent";
  const isSibling = relationType === "sibling";

  if (moduleKey === "scratchCard") {
    const options = isPartner
      ? [
          `"Happy Birthday, ${r} ❤️\nEvery time I look at you, I'm reminded how lucky I am to walk through life with you. Thank you for every laugh, every quiet moment, and every smile."`,
          `"To my dearest ${r} 💖\nNo card could ever fit how proud I am of you and how deeply you're loved. Wishing you a year of peace, magic, and endless smiles with ${s}."`,
          `"My favorite person ${r} ✨\nYou make ordinary days feel like celebrations. May this birthday bring every wish in your heart straight to you!"`,
        ]
      : [
          `"Happy Birthday, ${r}! 🎉\nThank you for bringing warmth, real laughs, and good memories into every day. Wishing you your brightest, happiest year ahead!"`,
          `"To ${r} on ${d} 🌟\nHere is a small reminder of how appreciated and valued you are by ${s} and everyone lucky enough to know you!"`,
          `"Celebrate big today, ${r}! 🎂\nMay your new year open doors to joy, peace, health, and unforgettable adventures!"`,
        ];
    return { scratchMessage: options[idx] };
  }

  if (moduleKey === "memoryReel") {
    const packs = isPartner
      ? [
          [
            `${r} — My favorite notification on any screen! 📱💖`,
            `My Peace — One voice note from ${r} fixes the whole day! 🎙️`,
            `Forever Partner — Nobody makes tea & talks feel this special! ☕`,
          ],
          [
            `${r} — Still gives me butterflies every single time! 🦋`,
            `My Favorite Smile — Brighter than any star in the sky! ✨`,
            `Always In My Duas — Wishing ${r} pure happiness forever! 🤲`,
          ],
          [
            `My Sweetest Habit — Thinking about ${r} first thing every morning! ☀️`,
            `Best Teammate — Through every season with ${s} & ${r}! ❤️`,
          ],
        ]
      : [
          [
            `${r} — Always brings the best energy into any room! ✨`,
            `Unstoppable Laughs — Still smiling about our favorite memory! 😂`,
            `One of a Kind — Truly grateful to celebrate ${r} today! 🎉`,
          ],
          [
            `${r} — The friend/person everyone counts on when it matters! 🤝`,
            `Golden Memories — From random chats to unforgettable days! 🌟`,
            `Cheers to ${r} — Wishing you huge wins this year! 🏆`,
          ],
          [
            `Pure Positivity — Thank you for being genuinely yourself, ${r}! 💫`,
            `Birthday Star — Today is 100% about celebrating you! 🎂`,
          ],
        ];
    return { nicknames: packs[idx] };
  }

  if (moduleKey === "coupons") {
    const packs = isParent
      ? [
          [
            `🎟️ Valid for 1 Home-Cooked or Restaurant Dinner Treated by ${s}! 🍽️`,
            `🎟️ Valid for 1 Weekend of Zero Errands & Total Rest! 👑`,
            `🎟️ Valid for 1 Long Tea & Story Time Together! ☕🌸`,
          ],
          [
            `🎟️ Valid for 1 Surprise Gift Picked Just For ${r}! 🎁`,
            `🎟️ Valid for 1 Movie or Outing of Your Choice! 🚗💐`,
            `🎟️ Valid for Unlimited Help With Anything This Month! 🤝`,
          ],
          [
            `🎟️ Valid for Breakfast in Bed on Your Favorite Morning! 🥞❤️`,
            `🎟️ Valid for 1 Family Photo Day & Dessert Treat! 🍰`,
          ],
        ]
      : [
          [
            `🎟️ Valid for 1 Coffee, Boba, or Dessert Run on ${s}! ☕🍰`,
            `🎟️ Valid for 1 Surprise Gift of ${r}'s Choice! 🎁✨`,
            `🎟️ Valid for 1 No-Questions-Asked Favor Anytime! 🤝`,
          ],
          [
            `🎟️ Valid for 1 Late-Night Drive & Ice Cream Treat! 🍦🚗`,
            `🎟️ Valid for 1 Movie Marathon Where ${r} Picks Everything! 🍿🎬`,
            `🎟️ Valid for 1 Win in Any Friendly Debate! 🏆😂`,
          ],
          [
            `🎟️ Valid for 1 Birthday Lunch/Dinner on ${s}! 🍕❤️`,
            `🎟️ Valid for 1 Custom Voice Note or Letter Whenever You Ask! 🎙️`,
          ],
        ];
    return { coupons: packs[idx] };
  }

  if (moduleKey === "gratitudeCards") {
    const packs = isPartner
      ? [
          [
            {
              title: "Your Warm Heart",
              tag: `To ${r}`,
              body: `Thank you for caring so deeply and making every small moment feel cozy and meaningful.`,
            },
            {
              title: "My Best Friend & Partner",
              tag: "Always Us",
              body: `Whether we are laughing nonstop or sitting in comfortable silence, ${r} is my favorite place to be.`,
            },
          ],
          [
            {
              title: "How You Brighten Days",
              tag: "Pure Magic",
              body: `One smile from ${r} turns even the heaviest day around in seconds.`,
            },
            {
              title: "Every Prayer & Wish",
              tag: "For Your Future",
              body: `May every dream you carry unfold with ease, peace, and endless joy.`,
            },
          ],
          [
            {
              title: "Unforgettable Little Things",
              tag: "Cherished",
              body: `Your kindness, your humor, and the way you remember tiny details make you truly irreplaceable.`,
            },
          ],
        ]
      : [
          [
            {
              title: `Why ${r} Stands Out`,
              tag: isSibling ? "Best Sibling" : isParent ? "With Gratitude" : "Real Friendship",
              body: `Your loyalty, kindness, and presence make life genuinely brighter for everyone around you.`,
            },
            {
              title: "Moments That Stuck",
              tag: "Favorite Memories",
              body: `No matter how busy days get, our best memories together always bring an instant smile.`,
            },
          ],
          [
            {
              title: "Thank You For Being You",
              tag: `For ${r}`,
              body: `You never try to be anyone else, and that authenticity is what makes ${r} so special.`,
            },
            {
              title: "Wishing You The Best Year",
              tag: d,
              body: `Here's to peace, health, laughter, and every goal you're working toward!`,
            },
          ],
          [
            {
              title: "Always In Your Corner",
              tag: `From ${s}`,
              body: `Whatever comes next this year, remember ${s} is always cheering loudest for you!`,
            },
          ],
        ];
    return { gratitudeCards: packs[idx] };
  }

  if (moduleKey === "secretDrawer") {
    const packs = [
      [
        `Wishing ${r} a year filled with calm mornings and unforgettable nights! ✨`,
        `Reminder: You are genuinely appreciated more than words say, ${r}. 💖`,
        `Here's to new laughs, big wins, and endless smiles from ${s}! 🎉`,
      ],
      [
        `Whenever you doubt yourself, remember how proud ${s} is of you, ${r}! 🌟`,
        `May this birthday mark the start of your happiest chapter yet! 🎂`,
        `Sending a pocket-sized smile to ${r} whenever you tap this button! 😊`,
      ],
      [
        `Thank you for being a bright light in my life, ${r}! ❤️`,
        `No matter how many birthdays pass, celebrating ${r} never gets old! 🎈`,
      ],
    ];
    return { loveNotes: packs[idx] };
  }

  if (moduleKey === "timeline") {
    const packs = [
      [
        {
          date: "Chapter 1",
          title: "Where Our Story Started",
          detail: `Grateful for the moment ${r} became such a special part of life.`,
        },
        {
          date: "Highlight",
          title: "That Unforgettable Day",
          detail: "The memory we still laugh and smile about every single time.",
        },
        {
          date: d,
          title: `Happy Birthday ${r}!`,
          detail: "Here is to writing even brighter chapters ahead!",
        },
      ],
      [
        {
          date: "Looking Back",
          title: "Little Moments, Big Smiles",
          detail: `Every small conversation with ${r} turned into a memory worth keeping.`,
        },
        {
          date: "Today",
          title: "Your New Chapter Begins",
          detail: `Celebrating how far you've come and everything awesome ahead!`,
        },
      ],
      [
        {
          date: "Always",
          title: "Through Thick & Thin",
          detail: `Thank you for standing steady and bringing warmth every season, ${r}.`,
        },
        {
          date: d,
          title: "Birthday Celebration",
          detail: `Time to celebrate ${r} properly! 🎂✨`,
        },
      ],
    ];
    return { timelineItems: packs[idx] };
  }

  if (moduleKey === "openWhen") {
    const packs = [
      [
        {
          label: "Open when you need instant encouragement",
          message: `You've overcome so much already, ${r}. ${s} believes in you 100%! 💪✨`,
        },
        {
          label: "Open when you want to smile",
          message: `Just a reminder that you are someone's favorite person to celebrate! 😊💖`,
        },
      ],
      [
        {
          label: "Open on a quiet evening",
          message: `Take a deep breath, grab something warm to drink, and know you are deeply appreciated, ${r}. ☕🌙`,
        },
        {
          label: "Open when you crave cake",
          message: `Screenshot this envelope and send it to ${s} for a birthday treat! 🍰`,
        },
      ],
      [
        {
          label: "Open anytime you miss good vibes",
          message: `Sending you good energy, peace, and a big birthday hug from ${s}! 🤗🎉`,
        },
      ],
    ];
    return { openWhenEnvelopes: packs[idx] };
  }

  if (moduleKey === "quiz") {
    const packs = [
      [
        {
          question: `Who is the star of ${d}?`,
          options: [`${r}, obviously!`, "Nobody", "A mystery guest"],
          correctIndex: 0,
          funReply: `100% ${r}! Today belongs completely to you! 🎉`,
        },
      ],
      [
        {
          question: `What is ${s}'s wish for ${r} this year?`,
          options: ["Nonstop joy, peace & success!", "Only Mondays", "No dessert"],
          correctIndex: 0,
          funReply: "Joy, peace, and plenty of cake! 🎂✨",
        },
      ],
      [
        {
          question: "What's the golden rule on your birthday?",
          options: ["Zero stress & maximum celebration!", "Extra chores", "Early bedtime"],
          correctIndex: 0,
          funReply: "Zero stress—celebrate big today! 👑",
        },
      ],
    ];
    return { quizQuestions: packs[idx] };
  }

  return {};
}
