import crypto from "node:crypto";
import { encryptJson, hashPasscodeWord } from "./crypto.mts";
import type { PrivateCardContent, StoredCardRecord } from "./types.mts";

export function buildJaveriaCardRecord(): StoredCardRecord {
  const salt = crypto.randomBytes(16).toString("hex");
  const words: [string, string, string] = ["hamzey", "love", "jav"];
  const wordHashes: [string, string, string] = [
    hashPasscodeWord(salt, words[0], 0),
    hashPasscodeWord(salt, words[1], 1),
    hashPasscodeWord(salt, words[2], 2),
  ];

  const hints: [string[], string[], string[]] = [
    [
      "What is my nickname that you love to call me?",
      "What am I to you?",
      "What do you call me with love?",
    ],
    [
      "What holds us together forever?",
      "The magical feeling that never ends...",
      "Four letters that explain how I feel about you!",
    ],
    [
      "Who owns my heart?",
      "My adorable little Boni...",
      "What your man loves to call you!",
    ],
  ];

  const content: PrivateCardContent = {
    heroEyebrow: "✨ 6th December • Your Special Day",
    heroTitle: "A SPECIAL SURPRISE IS BREWING",
    heroName: "For Javeria",
    heroMessage:
      "To my sweetest Boni, my adorable little Churaail, my blushing princess, and the girl who has turned my ordinary world into the most beautiful love story. Every time I see your name, my heart smiles; every time you blush, I fall for you all over again. You're my favorite notification, my sweetest thought, and the one person who makes love feel like magic. 💕✨",
    countdownTitle: "Waiting For Your Special Day...",
    midnightLockTitle: "Waiting For Your Day...",
    midnightLockMessage:
      '"The scratch card, birthday cake, love calculator, and secret notes are wrapped with love! They will unlock automatically at 12:00 AM on 6th December!"',
    midnightLockBadge: "Hold tight, my Jav!",
    scratchHeading: "Scratch To Unveil",
    scratchSubheading: "Rub your finger over the gold coat to reveal your romantic note!",
    scratchTitle: "My Dearest Jav...",
    scratchMessage: `"My Dearest Javeria, my Blushing Boni… 💖

If I had a thousand hearts, every single one would fall in love with you. If I had a thousand lifetimes, I'd still search for you in every one of them. Your smile is my weakness, your blush is my favorite masterpiece, and your happiness is the sweetest thing my heart could ever wish for. I love your cute little moods, your adorable attitude, your innocent blushes, and even the moments when you pretend not to care. You're the girl I want to tease endlessly, adore silently, protect sincerely, and love eternally. My heart has one favorite name — JAVERIA. 💋❤️"`,
    nicknameReelTitle: "✨ Our Cute Nickname Reel ✨",
    nicknames: [
      "My Little Boni — The one who blushes at my texts! 🙈",
      "My Sweet Churaail — My favorite headache & safest place! 💖",
      "My Only Wifey-to-Be — My answered Dua in every prayer! 🤲",
      "My Favorite Teasing Partner — Nobody makes me smile like you do! 😊",
      "My Heart's Owner — Forever and always yours, Jav! 💕",
      "My Blushing Princess — One smile from you, and my heart forgets everything else. 🙈👑",
      "My Pinky Love — The cutest reason behind my uncontrollable smiles. 💗",
      "My Heart's Favorite Girl — The one who makes my heartbeat act silly. ❤️",
      "My Shy Little Boni — I wonder how many more blushes I can steal today. 😘",
      "My Forever Crush — Even after a lifetime, I'd still get butterflies seeing you. 🦋",
      "My Sweetest Addiction — Your smile is my favorite habit. 💋",
      "My Rose of Love — Beautiful, precious, and forever cherished. 🌹",
      "My Cute Little Drama Queen — The only drama I would happily choose forever. 😂💕",
      "My Moonlight Jav — You make even my darkest nights feel beautiful. 🌙",
      "My Forever Blush — The girl who owns every soft corner of my heart. 💖",
    ],
    couponsTitle: "Birthday Love Coupons",
    couponsSubtitle: "Tap to claim a cute favor from Hamzey!",
    coupons: [
      "🎟️ Valid for 1 Free Late-Night Tea & Chat Session with Hamzey! ☕❤️",
      "🎟️ Valid for 24 Hours of Zero Teasing & 100% Pampering! 👑",
      "🎟️ Valid for 1 Surprise Gift of Your Choice! 🎁✨",
      "🎟️ Valid for Unlimited Hugs & Spoiling On Demand! 🤗💖",
      "🎟️ Valid for 1 Midnight Drive or Ice Cream Treat! 🍦🚗",
      "🎟️ Valid for 1 Win in Any Argument (No Questions Asked)! 🏆😂",
      "🎟️ Valid for 1 Custom Romantic Voice Note Whenever You Wish! 🎙️💕",
      "🎟️ Valid for 1 Movie Night Where You Pick The Movie! 🍿🎬",
      "🎟️ Valid for Infinite Love & Adoration Forever! 💗 infinity",
    ],
    gratitudeHeading: "Why You Own My Heart",
    gratitudeCards: [
      {
        title: "Thank You For Existing",
        tag: "To My Jav",
        body: "Having you in my life turns ordinary days into cozy memories. Your laughter, your presence, and even your cute little attitude make my life complete. Thank you for being my safe space.",
      },
      {
        title: "My Favorite Partner-in-Crime",
        tag: "Boni & Churaail Chronicles",
        body: "No matter how much we tease each other, nobody else gets me the way you do. You're my best friend, my sweetest headache, and the only Churaail I'll ever love!",
      },
      {
        title: "You Are In My Prayers",
        tag: "Answered Dua",
        body: "Every single day, I ask Allah (SWT) to protect your beautiful heart, keep you happy, and bless our bond. You are not just in my thoughts; you are in every prayer I make.",
      },
      {
        title: "My Future Wifey",
        tag: "Futuristic Wish",
        body: "I look forward to all the years ahead—building our home, traveling together, having late-night tea, and growing old together. You are my only wifey-to-be!",
      },
      {
        title: "Late Night Texting & Giggles",
        tag: "Our Favorite Moments",
        body: "From random funny memes to deep late-night conversations, texting you is the highlight of my day. Your double-texts and cute audio notes make my screen light up!",
      },
      {
        title: "My Lifetime Promise",
        tag: "Forever & Always",
        body: "I promise to always stand by your side, support your dreams, make you laugh when you're down, and adore you more with each passing year.",
      },
    ],
    drawerTitle: "Secret Romantic Drawer",
    drawerSubtitle: "Tap to pull a fresh cute message written for Jav",
    loveNotes: [
      "Your smile is my favorite reason to wake up every morning.",
      "Even when you tease me, my heart skips a beat for you.",
      "You are the best decision my heart ever made.",
      "Forever isn't long enough to love you, my Boni!",
      "You make my universe warmer, sweeter, and infinitely brighter.",
      "You are always in my daily prayers, my sweet wifey-to-be.",
      "No matter how far we are, my eyes only search for your texts.",
      "I love the way you laugh when I call you Churaail!",
      "You are my safe space, my comfort zone, and my home.",
      "Thank you for loving me even when I act silly.",
      "I promise to hold your hand through every chapter of life.",
      "Your voice is my favorite melody in the world.",
      "You are my answered Dua from Allah (SWT).",
      "I blush every single time I see your name pop up on my phone!",
      "Life is 100x better with you by my side.",
      "My heart belongs to Jav, today and forever.",
      "Can't wait for all our future tea dates and midnight giggles!",
      "You're not just my love; you're my best friend.",
      "My cute little princess, if blushing were a language, your cheeks would tell the world how much I adore you. 🙈💕",
      "Jav, your smile is the kind of magic that makes my heart forget how to behave. ❤️",
      "You're dangerously cute, ridiculously lovable, and unfairly capable of making me fall harder every day. 💋",
      "If I could steal one thing from you, it would be every little blush you hide from me. 😘",
      "My favorite hobby is making my Boni blush and then pretending I have no idea why. 🙈",
      "You're the pink in my cheeks, the butterflies in my stomach, and the heartbeat I never want to lose. 💗",
      "Dear Jav, even the stars would feel jealous of the way you light up my little universe. ✨",
      "I don't need a perfect love story. I just need my adorable Churaail in every chapter. ❤️",
      "Your cute expressions deserve their own museum, and I'd be the most devoted visitor. 😍",
      "My wifey-to-be, your happiness is the most beautiful thing my heart could ever celebrate. 💍",
      "Every time you call me by my nickname, I secretly fall in love all over again. 💕",
      "You are my fi duniya wal akhirah in sha ALLAH as happiest and full energetic couples and family 🤲❤️",
      "Happy birthday to the girl who makes my heart beat in poetry, my cheeks smile in silence, and my soul whisper Alhamdulillah. ❤️🎂",
    ],
    loveMeterTitle: "How Much Do I Love You?",
    loveMeterResult: "Infinity % ❤️",
    cakeTitle: "Make A Wish, Jav!",
    cakeSubtitle: "Tap the candle flame to blow it out and send your prayer!",
    cakeLabel: "Happy Birthday Jav",
    cakeWishTitle: "✨ Your Wish Is Sent To Allah (SWT)!",
    cakeWishText:
      "May Allah bless your new year with infinite peace, success, good health, and everlasting love between us. Ameen! 🤲❤️",
    footerText: "Made with infinite love for Javeria • Dec 6th ❤️",
    theme: "rose",
  };

  return {
    version: 1,
    slug: "javeria",
    createdAt: "2026-12-05T00:00:00.000Z",
    isReserved: true,
    specialDate: {
      month: 12,
      day: 6,
      label: "6th December",
      lockUntilDate: true,
    },
    lockPublic: {
      eyebrow: "Private Birthday Vault",
      heading: "Before You Enter, My Love...",
      confessionTitle: "A Little Confession & Apology",
      confessionText: `"My sweetest Jav, my adorable Boni, and my beautiful little Churaail… ❤️

I know I tease you, annoy you, make you blush, and sometimes act like the silliest person alive. But beneath every joke, every playful nickname, and every little argument is a heart that loves you more than words could ever explain. I'm sorry for every moment I made you upset, for every time I failed to express how precious you are to me. If I could give you one gift, it would be the ability to see yourself through my eyes because then you'd understand why my heart chooses you, again and again, without hesitation. You are my sweetest blessing, my favorite person, my peace, and my forever love. 💗"`,
      wordCount: 3,
    },
    salt,
    wordHashes,
    encryptedHints: encryptJson(hints),
    encryptedContent: encryptJson(content),
  };
}
