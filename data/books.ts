// Auto-generated from legacy data — do not edit by hand.
export interface BookMeta {
  slug: string; title: string;
  testament: 'old' | 'new' | 'extra';
  description: string; image: string;
  /** Descriptive alt text for the book's cover where it renders as a
      meaningful image (book page hero, share cards). Falls back to
      "<title> cover illustration" when unset. */
  imageAlt?: string;
  videoId?: string; chapters: number;
  mood?: 'desert' | 'warm';
  /** Hidden from every listing surface (grids, search, next-book) while
      the book's data stays in place — set only by an explicit ruling.
      (Nov 6, 2026: the legacy 'parables' book, hidden so the Parables
      page stands as the app's one parables home.) */
  hidden?: boolean;
}

export const BOOKS: BookMeta[] = [
  { slug: 'genesis', title: 'Genesis', testament: 'old', description: 'In the beginning, God created the Heavens and the Earth. ... and the Spirit of God was hovering over the waters.', image: '/images/cover-genesis-housestyle-2026-12-28.jpg', videoId: undefined, mood: 'desert', chapters: 50 },
  { slug: 'exodus', title: 'Exodus', testament: 'old', description: 'Honor your father and your mother, so that you may live long in the land the Lord your God is giving you.', image: '/images/cover-exodus.jpg', videoId: 'ss25lnDTJ4w', mood: 'desert', chapters: 40 },
  { slug: 'leviticus', title: 'Leviticus', testament: 'old', description: 'Don\'t seek revenge | bear a grudge against anyone among your people, love your neighbor as yourself. I am the Lord.', image: '/images/cover-leviticus.jpg', videoId: '4vfVQcsGNcQ', mood: 'desert', chapters: 27 },
  { slug: 'numbers', title: 'Numbers', testament: 'old', description: 'The Lord is slow to anger, abounding in love and forgiving sin and rebellion. Yet he does not leave the guilty unpunished', image: '/images/cover-numbers.jpg', videoId: 'fltORYK_p2w', mood: 'desert', chapters: 36 },
  { slug: 'deuteronomy', title: 'Deuteronomy', testament: 'old', description: 'Hear, O Israel, The Lord our God, the Lord is one. Love the Lord your God with all your heart & soul & all your strength', image: '/images/cover-deuteronomy.jpg', videoId: 'YBff3QHEt78', mood: 'desert', chapters: 34 },
  { slug: 'joshua', title: 'Joshua', testament: 'old', description: 'then choose for yourselves this day whom you will serve ... as for me and my household, we will serve the Lord', image: '/images/cover-joshua.jpg', videoId: 'ZQFSLZv5Wls', mood: 'desert', chapters: 24 },
  { slug: 'judges', title: 'Judges', testament: 'old', description: 'And the Angel of the Lord appeared to him and said to him, The Lord is with you, you mighty man of courage', image: '/images/cover-judges.jpg', videoId: 'kOYy8iCfIJ4', mood: 'desert', chapters: 21 },
  { slug: 'ruth', title: 'Ruth', testament: 'old', description: 'May you be richly rewarded by the Lord, the God of Israel, under whose wings you have come to take refuge.', image: '/images/cover-ruth.jpg', videoId: '0h1eoBeR4Jk', mood: 'warm', chapters: 4 },
  { slug: 'samuel-1', title: '1 Samuel', testament: 'old', description: 'There is no one holy like the Lord; there is no one besides you;there is no Rock like our God.', image: '/images/cover-samuel-1.jpg', videoId: undefined, mood: 'desert', chapters: 31 },
  { slug: 'samuel-2', title: '2 Samuel', testament: 'old', description: 'Though you are little in your own eyes, aren\'t you the head of the tribes of Israel? The Lord anointed you king over Israel', image: '/images/cover-samuel-2.jpg', videoId: undefined, mood: 'desert', chapters: 24 },
  { slug: 'kings-1', title: '1 Kings', testament: 'old', description: 'So be strong, act like a man, and observe what the Lord your God requires: Walk in obedience to him .', image: '/images/cover-kings-1.jpg', videoId: undefined, mood: 'desert', chapters: 22 },
  { slug: 'kings-2', title: '2 Kings', testament: 'old', description: 'Don\'t be afraid. Those  with us are more than those who are with them ..., Open his eyes, LORD, so that he may see', image: '/images/cover-kings-2.jpg', videoId: undefined, mood: 'desert', chapters: 25 },
  { slug: 'chronicles-1', title: '1 Chronicles', testament: 'old', description: 'Tell of all his wonderful acts.Glory in his holy name; let the hearts of those who seek the Lord rejoice.', image: '/images/cover-chronicles-1.jpg', videoId: undefined, mood: 'desert', chapters: 29 },
  { slug: 'chronicles-2', title: '2 Chronicles', testament: 'old', description: 'He gave them these orders: “You must serve faithfully and wholeheartedly in the fear of the Lord.', image: '/images/cover-chronicles-2.jpg', videoId: undefined, mood: 'desert', chapters: 36 },
  { slug: 'ezra', title: 'Ezra', testament: 'old', description: 'Praise be to the Lord, the God of our ancestors', image: '/images/cover-ezra.jpg', videoId: undefined, mood: 'desert', chapters: 10 },
  { slug: 'nehemiah', title: 'Nehemiah', testament: 'old', description: 'Read Nehemiah online — rebuilding Jerusalem’s walls against all odds', image: '/images/cover-nehemiah-housestyle-2026-12-28.jpg', mood: 'warm', chapters: 13 },
  { slug: 'esther', title: 'Esther', testament: 'old', description: 'Read Esther online — a queen’s courage saves her people', image: '/images/cover-esther.jpg', mood: 'warm', chapters: 10 },
  { slug: 'job', title: 'Job', testament: 'old', description: 'Read Job online — suffering, faith, and God’s answer from the whirlwind', image: '/images/cover-job-housestyle-2026-12-28.jpg', mood: 'warm', chapters: 42 },
  { slug: 'psalms', title: 'Psalms', testament: 'old', description: 'Read Psalms online — 150 songs of worship, lament, and praise', image: '/images/cover-psalms.jpg', mood: 'warm', chapters: 150 },
  { slug: 'proverbs', title: 'Proverbs', testament: 'old', description: 'Read Proverbs online — timeless wisdom for everyday life', image: '/images/cover-proverbs.jpg', mood: 'warm', chapters: 31 },
  { slug: 'ecclesiastes', title: 'Ecclesiastes', testament: 'old', description: 'Read Ecclesiastes online — searching for meaning under the sun', image: '/images/cover-ecclesiastes.jpg', mood: 'warm', chapters: 12 },
  { slug: 'song-of-solomon', title: 'Song of Solomon', testament: 'old', description: 'Read the Song of Solomon online — love poetry of springtime devotion', image: '/images/cover-song-of-solomon-canon-2026-12-28.jpg', mood: 'warm', chapters: 8 },
  { slug: 'isaiah', title: 'Isaiah', testament: 'old', description: 'Read Isaiah online — the great prophet of the suffering Servant and coming King', image: '/images/cover-isaiah-no-wings-2026-12-28.jpg', mood: 'warm', chapters: 66 },
  { slug: 'jeremiah', title: 'Jeremiah', testament: 'old', description: 'Read Jeremiah online — the weeping prophet’s call to return to God', image: '/images/cover-jeremiah-canon-2026-12-28.jpg', mood: 'warm', chapters: 52 },
  { slug: 'lamentations', title: 'Lamentations', testament: 'old', description: 'Read Lamentations online — mourning Jerusalem, hope in God’s mercies', image: '/images/cover-lamentations.jpg', mood: 'warm', chapters: 5 },
  { slug: 'ezekiel', title: 'Ezekiel', testament: 'old', description: 'Read Ezekiel online — dry bones, the new heart, and God’s glory', image: '/images/cover-ezekiel-canon-2026-12-28.jpg', mood: 'warm', chapters: 48 },
  { slug: 'daniel', title: 'Daniel', testament: 'old', description: 'Read Daniel online — faith in the lions’ den and visions of coming kingdoms', image: '/images/cover-daniel-gabriel-huge-2026-12-28.jpg', mood: 'warm', chapters: 12 },
  { slug: 'hosea', title: 'Hosea', testament: 'old', description: 'Read Hosea online — God’s relentless love for His wayward people', image: '/images/cover-hosea-canon-2026-12-28.jpg', mood: 'warm', chapters: 14 },
  { slug: 'joel', title: 'Joel', testament: 'old', description: 'Read Joel online — the day of the Lord and the promise of the Spirit', image: '/images/cover-joel-canon-2026-12-28.jpg', mood: 'warm', chapters: 3 },
  { slug: 'amos', title: 'Amos', testament: 'old', description: 'Read Amos online — the shepherd-prophet’s cry for justice', image: '/images/cover-amos.jpg', mood: 'warm', chapters: 9 },
  { slug: 'obadiah', title: 'Obadiah', testament: 'old', description: 'Read Obadiah online — judgment on Edom’s pride', image: '/images/cover-obadiah.jpg', mood: 'warm', chapters: 1 },
  { slug: 'jonah', title: 'Jonah', testament: 'old', description: 'Read Jonah online — the reluctant prophet and the great fish', image: '/images/cover-jonah-canon-b2-2026-12-28.jpg', mood: 'warm', chapters: 4 },
  { slug: 'micah', title: 'Micah', testament: 'old', description: 'Read Micah online — do justice, love mercy, walk humbly with God', image: '/images/cover-micah-canon-2026-12-28.jpg', mood: 'warm', chapters: 7 },
  { slug: 'nahum', title: 'Nahum', testament: 'old', description: 'Read Nahum online — the fall of Nineveh foretold', image: '/images/cover-nahum.jpg', mood: 'warm', chapters: 3 },
  { slug: 'habakkuk', title: 'Habakkuk', testament: 'old', description: 'Read Habakkuk online — from questioning to rejoicing: the just shall live by faith', image: '/images/cover-habakkuk.jpg', mood: 'warm', chapters: 3 },
  { slug: 'zephaniah', title: 'Zephaniah', testament: 'old', description: 'Read Zephaniah online — the day of the Lord and the singing God', image: '/images/cover-zephaniah-housestyle-2026-12-28.jpg', mood: 'warm', chapters: 3 },
  { slug: 'haggai', title: 'Haggai', testament: 'old', description: 'Read Haggai online — rebuild the house of the Lord', image: '/images/cover-haggai.jpg', mood: 'warm', chapters: 2 },
  { slug: 'zechariah', title: 'Zechariah', testament: 'old', description: 'Read Zechariah online — night visions of the coming King', image: '/images/cover-zechariah.jpg', mood: 'warm', chapters: 14 },
  { slug: 'malachi', title: 'Malachi', testament: 'old', description: 'Read Malachi online — the sun of righteousness rises', image: '/images/cover-malachi-canon-2026-12-28.jpg', mood: 'warm', chapters: 4 },
  { slug: 'matthew', title: 'Matthew', testament: 'new', description: 'But seek first his kingdom and his righteousness, and all these things will be given to you as well.', image: '/images/cover-matthew-sermon.jpg', videoId: '_UubBkTvWxA', mood: 'warm', chapters: 28 },
  { slug: 'mark', title: 'Mark', testament: 'new', description: 'For even the Son of Man did not come to be served, but to serve, and to give his life as a ransom for many.', image: '/images/cover-mark-storm-v2.jpg', videoId: 'QvfQA7chtJA', mood: 'warm', chapters: 16 },
  { slug: 'luke', title: 'Luke', testament: 'new', description: 'For the Son of Man came to seek and to save the lost ... Do to others as you would have them do to you.', image: '/images/cover-luke-field-gabriel-lightning-restored-2026-12-28.jpg', videoId: '--URs_Ua24w', mood: 'warm', chapters: 24 },
  { slug: 'john', title: 'John', testament: 'new', description: 'I am the way and the truth and the life. No one comes to the Father except through me.', image: '/images/cover-john-vineyard-v2.jpg', videoId: 'qdNbQKl_B8Q', mood: 'warm', chapters: 21 },
  { slug: 'parables', title: 'Parables of Jesus', testament: 'extra', description: '', image: '/images/cover-parables.jpg', videoId: 'QCF-t91FnQE', mood: 'desert', chapters: 42, hidden: true },
  { slug: 'enoch-1', title: 'The Book of Enoch', testament: 'extra', description: 'Read the Book of Enoch online — the Watchers, the Son of Man, and the final judgment', image: '/images/cover-enoch-seven-male-2026-12-28.jpg', imageAlt: 'The Book of Enoch — Enoch the scribe with the seven holy angels who watch, each at his office', videoId: 'moyHe6xPBrY', mood: 'desert', chapters: 108 },
  { slug: 'jasher', title: 'The Book of Jasher', testament: 'extra', description: 'Read the Book of Jasher online free — the ancient record named in Joshua 10:13 and 2 Samuel 1:18', image: '/images/cover-jasher.jpg', videoId: undefined, mood: 'desert', chapters: 91 },
  { slug: 'jubilees', title: 'The Book of Jubilees', testament: 'extra', description: 'Read the Book of Jubilees online — the "Little Genesis," from creation to Moses', image: '/images/cover-jubilees-angel-male-2026-12-28.jpg', videoId: undefined, mood: 'desert', chapters: 50 },
  { slug: 'tobit', title: 'Tobit', testament: 'extra', description: 'Read Tobit online — faithfulness in exile, with an angel beside him', image: '/images/cover-tobit-raphael-male-2026-12-28.jpg', videoId: undefined, mood: 'warm', chapters: 14 },
  { slug: 'judith', title: 'Judith', testament: 'extra', description: 'Read Judith online — one widow\u2019s courage delivers Israel from a mighty army', image: '/images/cover-judith-housestyle-2026-12-28.jpg', videoId: undefined, mood: 'warm', chapters: 16 },
  { slug: 'wisdom', title: 'Wisdom of Solomon', testament: 'extra', description: 'Read the Wisdom of Solomon online — in praise of wisdom; the folly of idolatry exposed', image: '/images/cover-wisdom-canon-2026-12-28.jpg', videoId: undefined, mood: 'warm', chapters: 19 },
  { slug: 'sirach', title: 'Sirach', testament: 'extra', description: 'Read Sirach online — practical wisdom for everyday godly living', image: '/images/cover-sirach.jpg', videoId: undefined, mood: 'warm', chapters: 51 },
  { slug: 'baruch', title: 'Baruch', testament: 'extra', description: 'Read Baruch online — repentance and hope from the Babylonian exile', image: '/images/cover-baruch.jpg', videoId: undefined, mood: 'warm', chapters: 6 },
  { slug: 'maccabees-1', title: '1 Maccabees', testament: 'extra', description: 'Read 1 Maccabees online — the revolt and the rededication of the temple', image: '/images/cover-maccabees-1.jpg', videoId: undefined, mood: 'desert', chapters: 16 },
  { slug: 'maccabees-2', title: '2 Maccabees', testament: 'extra', description: 'Read 2 Maccabees online — faith under persecution: martyrs, miracles, and mercy', image: '/images/cover-maccabees-2.jpg', videoId: undefined, mood: 'desert', chapters: 15 },
  { slug: 'developer', title: 'My Testimony', testament: 'extra', description: 'Jason\'s own story — how Jesus set him free. Five short chapters; read or listen, free.', image: '/images/cover-developer.jpg', mood: 'desert', chapters: 5 },
  { slug: 'acts', title: 'Acts', testament: 'new', description: '', image: '/images/cover-acts-ascension.jpg', videoId: '8wQ72lt6so4', mood: 'warm', chapters: 28 },
  { slug: 'romans', title: 'Romans', testament: 'new', description: '', image: '/images/cover-romans-dictation.jpg', videoId: 'egkl73aftq4', mood: 'warm', chapters: 16 },
  { slug: 'corinthians-1', title: '1 Corinthians', testament: 'new', description: 'Read 1 Corinthians online — love, unity, and the resurrection', image: '/images/cover-corinthians-1-table.jpg', videoId: 'xIfwzTDCMZs', mood: 'warm', chapters: 16 },
  { slug: 'corinthians-2', title: '2 Corinthians', testament: 'new', description: 'Read 2 Corinthians online — comfort in affliction, strength in weakness', image: '/images/cover-corinthians-2-letter.jpg', videoId: '7HpSEJkWI7Q', mood: 'warm', chapters: 13 },
  { slug: 'galatians', title: 'Galatians', testament: 'new', description: 'Read Galatians online — freedom in Christ, not chains of the law', image: '/images/cover-galatians-table.jpg', videoId: '9_RMky-_Uzk', mood: 'warm', chapters: 6 },
  { slug: 'ephesians', title: 'Ephesians', testament: 'new', description: 'Read Ephesians online — the armor of God and riches of grace', image: '/images/cover-ephesians-armor.jpg', mood: 'warm', chapters: 6 },
  { slug: 'philippians', title: 'Philippians', testament: 'new', description: 'Read Philippians online — joy in every circumstance', image: '/images/cover-philippians-joy.jpg', mood: 'warm', chapters: 4 },
  { slug: 'colossians', title: 'Colossians', testament: 'new', description: 'Read Colossians online — Christ supreme over all', image: '/images/cover-colossians-christ.jpg', mood: 'warm', chapters: 4 },
  { slug: 'thessalonians-1', title: '1 Thessalonians', testament: 'new', description: 'Read 1 Thessalonians online — the return of Christ and living hope', image: '/images/cover-thessalonians-1-letter.jpg', mood: 'warm', chapters: 5 },
  { slug: 'thessalonians-2', title: '2 Thessalonians', testament: 'new', description: 'Read 2 Thessalonians online — stand firm in the faith', image: '/images/cover-thessalonians-2-firm.jpg', mood: 'warm', chapters: 3 },
  { slug: 'timothy-1', title: '1 Timothy', testament: 'new', description: 'Read 1 Timothy online — Paul’s charge to a young pastor', image: '/images/cover-timothy-1-charge.jpg', mood: 'warm', chapters: 6 },
  { slug: 'timothy-2', title: '2 Timothy', testament: 'new', description: 'Read 2 Timothy online — passing the torch: preach the word', image: '/images/cover-timothy-2-torch.jpg', mood: 'warm', chapters: 4 },
  { slug: 'titus', title: 'Titus', testament: 'new', description: 'Read Titus online — godly order for the church', image: '/images/cover-titus-charge.jpg', mood: 'warm', chapters: 3 },
  { slug: 'philemon', title: 'Philemon', testament: 'new', description: 'Read Philemon online — grace that restores a runaway', image: '/images/cover-philemon-threshold.jpg', mood: 'warm', chapters: 1 },
  { slug: 'hebrews', title: 'Hebrews', testament: 'new', description: 'Read Hebrews online — the great cloud of witnesses and heroes of faith', image: '/images/cover-hebrews-priest.jpg', mood: 'warm', chapters: 13 },
  { slug: 'james', title: 'James', testament: 'new', description: 'Read James online — faith that works: pure religion in action', image: '/images/cover-james-desk.jpg', mood: 'warm', chapters: 5 },
  { slug: 'peter-1', title: '1 Peter', testament: 'new', description: 'Read 1 Peter online — living hope for scattered exiles', image: '/images/cover-peter-1-window.jpg', mood: 'warm', chapters: 5 },
  { slug: 'peter-2', title: '2 Peter', testament: 'new', description: 'Read 2 Peter online — stand firm against false teaching', image: '/images/cover-peter-2-lamp.jpg', mood: 'warm', chapters: 3 },
  { slug: 'john-1', title: '1 John', testament: 'new', description: 'Read 1 John online — walking in the light of God’s love', image: '/images/cover-john-1-light.jpg', mood: 'warm', chapters: 5 },
  { slug: 'john-2', title: '2 John', testament: 'new', description: 'Read 2 John online — truth and love in a short letter', image: '/images/cover-john-2-seal.jpg', mood: 'warm', chapters: 1 },
  { slug: 'john-3', title: '3 John', testament: 'new', description: 'Read 3 John online — hospitality and faithfulness commended', image: '/images/cover-john-3-door.jpg', mood: 'warm', chapters: 1 },
  { slug: 'jude', title: 'Jude', testament: 'new', description: 'Read Jude online — contend earnestly for the faith', image: '/images/cover-jude-contend.jpg', mood: 'warm', chapters: 1 },
  { slug: 'revelation', title: 'Revelation', testament: 'new', description: 'Read Revelation online — the risen Christ and the New Jerusalem', image: '/images/cover-revelation-city.jpg', mood: 'warm', chapters: 22 },
];

export const bookBySlug = (slug: string) => BOOKS.find((b) => b.slug === slug);
