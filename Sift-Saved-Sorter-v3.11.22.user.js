// ==UserScript==
// @name         Sift · Instagram Saved Library
// @namespace    http://tampermonkey.net/
// @version      3.11.22
// @description  Sift Instagram Saved library with scroll-attached companions, viewport return behaviour, coordinated controls and developer-tunable Sync Lab preview.
// @match        *://*.instagram.com/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        unsafeWindow
// @run-at       document-start
// ==/UserScript==

(function () {
  'use strict';

  // Prevent duplicate hooks if the userscript is evaluated more than once.
  const pageWindow = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
  const INSTALL_FLAG = '__IG_SAVED_SORTER_STUDIO_V3__';
  if (pageWindow[INSTALL_FLAG]) return;
  pageWindow[INSTALL_FLAG] = true;

  const STORAGE_KEYS = {
    posts: 'ig_local_saved_db',
    creators: 'ig_local_creator_cache',
    rules: 'ig_local_rules'
  };
  const TAXONOMY_VERSION_KEY = 'ig_saved_sorter_taxonomy_version';
  const TAXONOMY_VERSION = 350;
  const SAVED_ONLY_RESET_VERSION_KEY = 'ig_saved_sorter_saved_only_reset_version';
  const SAVED_ONLY_RESET_VERSION = 360;
  const PRE_RESET_BACKUP_KEY = 'ig_local_saved_db_pre_saved_only_v360_backup';
  const MISC_CATEGORY = 'Miscellaneous';
  const MISC_SUBCATEGORY = 'General';
  const MAX_RESULTS_PER_RENDER = 60;
  const AUTO_SCROLL_INTERVAL = 1850;
  const AUTO_SCROLL_STEP_RATIO = 0.82;
  const IG_ORIGIN = 'https://www.instagram.com';

  const DEFAULT_RULES =   {
    "Fashion & Style": {
      "Outfits & Lookbooks": [
        "outfit",
        "outfits",
        "ootd",
        "outfit inspo",
        "outfit inspiration",
        "outfitinspo",
        "fashioninspo",
        "fashionforyou",
        "fashionweek",
        "fashiontips",
        "fashion101",
        "fashionadvice",
        "fit check",
        "fitcheck",
        "lookbook",
        "streetstyle",
        "street style",
        "daily fit",
        "fits",
        "kako fits",
        "style inspo",
        "styleinspo",
        "what i wore",
        "streetwear",
        "menswear",
        "fashion",
        "wardrobe",
        "styling",
        "sneakers"
      ],
      "Streetwear & Menswear": [
        "streetwear",
        "menswear",
        "mens fashion",
        "mensfashion",
        "mens style",
        "mensstyle",
        "sneakers",
        "sneakerhead",
        "taobao",
        "kakobuyhaul",
        "kakobuy haul",
        "clothing brand",
        "clothingbrand",
        "denim fits",
        "baggy jeans",
        "fashiongram",
        "fashionblogger",
        "moda",
        "streetwear brand",
        "summer collection",
        "clothing drop",
        "collection drop",
        "vintagesurfwear"
      ],
      "Vintage & Alternative Fashion": [
        "secondhandfashion",
        "secondhand fashion",
        "indiefashion",
        "indie fashion",
        "vintage fashion",
        "vintagefashion",
        "thrift",
        "thrifting",
        "thrifted",
        "vinted",
        "depop",
        "gothfashion",
        "goth fashion",
        "altfashion",
        "alternative fashion",
        "goth",
        "grunge",
        "punk fashion",
        "lolita fashion",
        "emo fashion",
        "alternative clothing"
      ],
      "Haircuts & Grooming": [
        "haircut",
        "haircuts",
        "haircutting",
        "haircut inspo",
        "haircutinspo",
        "hairstylemen",
        "hairinspo",
        "hair inspo",
        "spikyhair",
        "barber",
        "barbershop",
        "mens hairstyle",
        "menshair",
        "mens grooming",
        "hair style",
        "hair styling",
        "glowup",
        "hairstyle glowup"
      ],
      "Jewellery & Accessories": [
        "jewelry",
        "jewellery",
        "bracelet",
        "bracelets",
        "charmbracelets",
        "charm bracelets",
        "necklace",
        "earrings",
        "accessories",
        "valentinesdayjewelry",
        "jewelrybusiness"
      ],
      "Clothing Customisation & Upcycling": [
        "clothing upcycle",
        "upcycle clothing",
        "rework this",
        "reworking clothes",
        "custom sweatshirt",
        "custom hoodie",
        "sweatshirt rework",
        "hoodie rework",
        "sewitagainn",
        "reworked clothing"
      ]
    },
    "Gaming": {
      "Minecraft & Building": [
        "minecraft",
        "minecraftbuilds",
        "minecraftbuilddesigns",
        "minecraftinspiration",
        "redstone",
        "minecraft map",
        "minecraftmap",
        "minecraftdaily",
        "minecrafters",
        "minecraftaesthetic"
      ],
      "Star Wars & Battlefront": [
        "starwarsbattlefront",
        "star wars battlefront",
        "battlefront2",
        "battlefront",
        "clonewars",
        "clone wars",
        "starwarsgaming",
        "starwarsgames",
        "starwarsfan",
        "lightsaber",
        "prequeltrilogy"
      ],
      "Gaming Clips & Other Games": [
        "gaming",
        "gamers",
        "gameplay",
        "videogames",
        "video games",
        "fortnite",
        "fortnitememes",
        "gta6",
        "grandtheftauto",
        "rockstargames",
        "xbox",
        "ps5",
        "playstation",
        "roblox",
        "valorant",
        "clashroyale",
        "clash royale",
        "skate3",
        "skate4"
      ]
    },
    "Education & Study": {
      "Study Tips & Exam Prep": [
        "study",
        "studying",
        "studytips",
        "studytok",
        "studyhacks",
        "study hacks",
        "exam",
        "exams",
        "examprep",
        "exam prep",
        "highschool",
        "high school",
        "student",
        "students",
        "atar",
        "hsc",
        "ibdp",
        "finals",
        "college",
        "university",
        "study method",
        "studygirl",
        "academicvalidation"
      ],
      "Courses & Certifications": [
        "certificate",
        "certificates",
        "certification",
        "certifications",
        "free courses",
        "freecourses",
        "online courses",
        "onlinelearning",
        "studentresources",
        "resume building",
        "skill development",
        "udemy",
        "coursera",
        "google certificates",
        "course completion"
      ],
      "Learning Resources": [
        "learning resources",
        "learning",
        "study resources",
        "exam feedback",
        "question bank",
        "exam prep resources"
      ],
      "Books & Reading": [
        "bookstagram",
        "booklover",
        "bookworm",
        "books of instagram",
        "bookrecs",
        "readingtime",
        "read more",
        "book recommendations"
      ],
      "Science & Curiosity": [
        "astronomy",
        "universe",
        "nasa",
        "space facts",
        "science facts",
        "planetary science",
        "astrophysics",
        "future of the universe"
      ]
    },
    "Music & Audio": {
      "Music Discovery & Listening": [
        "music",
        "song",
        "songs",
        "album",
        "albums",
        "album rotation",
        "playlist",
        "nowplaying",
        "now playing",
        "ukgarage",
        "drumandbass",
        "jungle music",
        "junglemusic",
        "indiefolk",
        "indie folk",
        "macdemarco",
        "mf doom",
        "radiohead",
        "amywinehouse",
        "rapper",
        "kpop",
        "k-pop",
        "track release",
        "new music",
        "cover"
      ],
      "Music Production & Beatmaking": [
        "beatmaking",
        "musicproducer",
        "music producer",
        "musicproduction",
        "music production",
        "drumpatterns",
        "drum patterns",
        "drumprogramming",
        "drum programming",
        "producer tips",
        "producertips",
        "synth",
        "presets",
        "boom bap",
        "dancehall",
        "r&b",
        "jungle drums",
        "drum tutorial",
        "producer",
        "beatmaker"
      ],
      "Instruments & Tutorials": [
        "guitar",
        "guitartutorial",
        "guitar tutorial",
        "electricguitar",
        "electric guitar",
        "singing",
        "voiceeffects",
        "piano",
        "fingerpicking",
        "improvisation",
        "funk guitar",
        "guitartabsdaily",
        "guitar tabs"
      ],
      "DJ Sets & Mixes": [
        "dj set",
        "dj sets",
        "dj",
        "mix",
        "mixes",
        "mixing",
        "tracklist",
        "live set",
        "remix",
        "music mix"
      ]
    },
    "Mindset & Relationships": {
      "Mindset & Motivation": [
        "mindset",
        "mentality",
        "hopecore",
        "selfimprovement",
        "self improvement",
        "motivation",
        "discipline",
        "stoic",
        "stoicism",
        "entrepreneurial mindset",
        "personal growth",
        "inspiration",
        "affirmations",
        "train your mind",
        "training your mind",
        "bookrecs",
        "selfhelp",
        "psychology",
        "philosophy"
      ],
      "Relationships & Love": [
        "relationship",
        "relationships",
        "couplegoals",
        "couple goals",
        "couplequotes",
        "relationshipquotes",
        "relationshipgoals",
        "lovequotes",
        "love quotes",
        "lovestory",
        "love story",
        "soulmate",
        "romanticlines",
        "romantic quotes",
        "girlfriend",
        "forher",
        "loveher",
        "couplereels",
        "couplequizz",
        "lovequizz",
        "couplegame"
      ]
    },
    "Animals & Nature": {
      "Pets & Animals": [
        "dogsofinstagram",
        "dogs",
        "dog",
        "gooddog",
        "pets",
        "pet",
        "catmemes",
        "cat memes",
        "sillycat",
        "wildlife",
        "wildanimals",
        "animals",
        "animal",
        "turtle",
        "turtles",
        "turtlelover",
        "turtle lover",
        "snoopy",
        "goldfish"
      ],
      "Nature & Conservation": [
        "nature",
        "naturephotography",
        "naturelovers",
        "flowers",
        "plantbased",
        "plant based",
        "environment",
        "conservation",
        "protect our planet",
        "sea turtles",
        "ocean conservation",
        "wildlife rescue",
        "wildlife rescuers",
        "corals",
        "spring flowers"
      ]
    },
    "Sports & Outdoors": {
      "Surfing & Ocean": [
        "surfing",
        "surfer",
        "surfergirl",
        "surftrip",
        "surf trip",
        "surfingvibe",
        "vintagesurfwear",
        "ocean",
        "wave",
        "waves",
        "watersports",
        "surftok",
        "surfbrand"
      ],
      "Hiking & Camping": [
        "hiking",
        "backpacking",
        "outdoors",
        "outdoor",
        "outdoorlife",
        "camping",
        "adventure",
        "vanlife",
        "tinyhomeonwheels",
        "tiny home on wheels"
      ],
      "Skateboarding & Snowboarding": [
        "skateboarding",
        "skateboard",
        "kickflip",
        "snowboarding",
        "snowboard",
        "skate4",
        "skate3",
        "yutohorigome"
      ],
      "Football & Soccer": [
        "socceroos",
        "soccer",
        "football",
        "footballer",
        "footballclub"
      ],
      "FPV & Drones": [
        "fpvdrone",
        "fpv",
        "fpvfreestyle",
        "drones",
        "drone"
      ]
    },
    "Creative Technology & Visuals": {
      "TouchDesigner & Live Visuals": [
        "touchdesigner",
        "touchdesignerlearning",
        "livevisuals",
        "live visuals",
        "mediapipe",
        "vjlife",
        "vj",
        "visualartist",
        "visual artist",
        "quadtree",
        "vjing"
      ],
      "Creative Coding & Digital Experiments": [
        "digitalart",
        "digital art",
        "digitalartist",
        "3dart",
        "3d art",
        "albumcover",
        "album cover",
        "webcore",
        "visual experiment",
        "alightmotion",
        "matchcut",
        "match cuts",
        "match cut"
      ]
    },
    "Business & Entrepreneurship": {
      "Entrepreneurship & Side Hustles": [
        "sidehustle",
        "side hustle",
        "sidehustleforbeginners",
        "entrepreneurship",
        "entrepreneur",
        "smallbusiness",
        "small business",
        "business ideas",
        "startup",
        "startups",
        "dropshipping",
        "ecommerce",
        "printify",
        "printondemand",
        "buildingabrand",
        "saas",
        "mvp",
        "solo founder",
        "onlinebusiness",
        "online store",
        "faceless youtube",
        "youtube channel monetization",
        "creator starter bundle",
        "creator economy",
        "gelato"
      ]
    },
    "Photography & Film": {
      "Photography & Cameras": [
        "photography",
        "fujifilm",
        "fujifilmxm5",
        "fujifilmx100vi",
        "camera",
        "cameragear",
        "straight out of camera",
        "streetphotography",
        "street photography",
        "videography",
        "videoography"
      ],
      "Filmmaking & Cinematography": [
        "filmmaking",
        "cinematic",
        "cinematography",
        "film production",
        "video production",
        "match cuts",
        "matchcut",
        "editing community"
      ]
    },
    "Recipes & Food": {
      "Quick Meals": [
        "recipe",
        "easy meal",
        "15 minute",
        "20 minute",
        "dinner",
        "lunch",
        "pasta",
        "stir fry",
        "air fryer",
        "cooking",
        "chef",
        "foodie",
        "tofu",
        "kimbap",
        "sundried tomato",
        "ingredients",
        "plant-based meal",
        "plantbased meal",
        "plantbasedfood",
        "plant based food",
        "meal idea",
        "food",
        "pancake"
      ],
      "Baking & Desserts": [
        "baking",
        "dessert",
        "cake",
        "cookie",
        "brownie",
        "pastry",
        "sourdough",
        "chocolate",
        "sweet treat",
        "bakery"
      ],
      "Meal Prep": [
        "meal prep",
        "high protein",
        "macro",
        "batch cook",
        "weekly prep",
        "healthy meal"
      ],
      "Drinks & Cocktails": [
        "cocktail",
        "mocktail",
        "coffee",
        "espresso",
        "matcha",
        "smoothie",
        "drink recipe",
        "bartender",
        "energydrink",
        "energy drink",
        "monster energy",
        "caffeine"
      ]
    },
    "Art & Illustration": {
      "Art Ideas & Prompts": [
        "art idea",
        "sketchbook",
        "drawing prompt",
        "concept art",
        "illustration",
        "artist",
        "painting",
        "procreate"
      ],
      "Character Design": [
        "character design",
        "oc",
        "anatomy",
        "portrait",
        "figure drawing",
        "character art"
      ],
      "Color & Lighting": [
        "color palette",
        "lighting study",
        "shading",
        "composition",
        "color theory",
        "rendering"
      ],
      "Tutorials": [
        "art tutorial",
        "how to draw",
        "step by step",
        "brush pack",
        "lineart",
        "timelapse"
      ],
      "Street Art & Lettering": [
        "graffiti",
        "graffitiart",
        "graff",
        "handstyle",
        "calligraphy",
        "lettering",
        "streetart",
        "street art",
        "woodcarving",
        "posterdesign",
        "posterart",
        "poster design",
        "poster art",
        "throwie",
        "throwies"
      ],
      "Poetry & Spoken Word": [
        "poem",
        "poetry",
        "spokenword",
        "spoken word",
        "poet",
        "poetryreels"
      ]
    },
    "3D & Motion": {
      "Blender 3D": [
        "blender",
        "blender3d",
        "b3d",
        "cycles",
        "eevee",
        "sculpting",
        "3d model",
        "3d art",
        "3d artist"
      ],
      "Unreal / Game Dev": [
        "unreal engine",
        "ue5",
        "unity",
        "gamedev",
        "game dev",
        "indie dev",
        "level design"
      ],
      "Shaders & Geometry Nodes": [
        "geometry nodes",
        "geonodes",
        "shader",
        "procedural",
        "node setup",
        "substance painter",
        "material"
      ],
      "Motion Graphics": [
        "motion graphics",
        "mograph",
        "after effects",
        "cinema 4d",
        "c4d",
        "houdini",
        "vfx",
        "animation"
      ]
    },
    "Software & Tools": {
      "Figma & UI/UX": [
        "figma",
        "ui/ux",
        "ui design",
        "ux design",
        "web design",
        "wireframe",
        "design system",
        "framer",
        "webflow",
        "bookmark app",
        "bookmarking app",
        "save and organize",
        "organize bookmarks",
        "productivity app"
      ],
      "Video Editing": [
        "premiere pro",
        "davinci resolve",
        "capcut",
        "video editing",
        "color grading",
        "transitions",
        "sound design",
        "matchcut",
        "match cuts",
        "match cut",
        "videography",
        "alightmotion"
      ],
      "Coding & Scripts": [
        "coding",
        "programming",
        "javascript",
        "python",
        "react",
        "github",
        "developer",
        "webdev",
        "software engineer",
        "css"
      ],
      "AI Tools & Workflows": [
        "ai tool",
        "chatgpt",
        "comfyui",
        "stable diffusion",
        "midjourney",
        "llm",
        "automation",
        "prompt",
        "claude",
        "claudeai",
        "mcp",
        "model context protocol",
        "esp32",
        "automation workflow",
        "custom mcp",
        "ai automation",
        "ai system"
      ]
    },
    "Design & Architecture": {
      "Interior Design": [
        "interior design",
        "home decor",
        "apartment",
        "living room",
        "furniture",
        "minimalist home",
        "cozy room",
        "farmhouse",
        "farmhouses",
        "tinyhome",
        "tiny home",
        "vintageroom",
        "aestheticdecor",
        "aesthetic decor"
      ],
      "Graphic Design & Typography": [
        "graphic design",
        "typography",
        "logo design",
        "branding",
        "poster design",
        "font",
        "layout",
        "posterdesign",
        "posterart",
        "poster art",
        "graphicdesign",
        "designreel"
      ],
      "Product Design": [
        "industrial design",
        "product design",
        "cad",
        "3d printing",
        "ergonomic",
        "packaging"
      ],
      "Architecture & Buildings": [
        "architecture",
        "architecturetour",
        "architectural",
        "building design",
        "buildings",
        "conference center",
        "modernist architecture"
      ]
    },
    "Fitness & Health": {
      "Workouts": [
        "workout",
        "gym",
        "hypertrophy",
        "strength training",
        "calisthenics",
        "push pull legs",
        "dumbbell",
        "fitness"
      ],
      "Mobility & Stretching": [
        "mobility",
        "stretching",
        "flexibility",
        "posture",
        "back pain",
        "yoga",
        "physio",
        "warm up"
      ],
      "Nutrition": [
        "nutrition",
        "calories",
        "protein",
        "supplements",
        "gut health",
        "hydration",
        "wellness",
        "creatine",
        "supplement",
        "supplementsforwomen",
        "fitnesseducation",
        "digestion"
      ]
    },
    "Entertainment & Humor": {
      "Memes": [
        "meme",
        "funny",
        "comedy",
        "relatable",
        "skit",
        "humor",
        "parody",
        "lol"
      ],
      "Movies & Shows": [
        "movie",
        "cinema",
        "film",
        "series",
        "anime",
        "netflix",
        "scene",
        "trailer"
      ]
    },
    "Lifestyle & Travel": {
      "Travel Spots": [
        "travel",
        "itinerary",
        "hidden gem",
        "hotel",
        "vacation",
        "city guide",
        "bucket list",
        "japan",
        "europe",
        "nyc",
        "new york",
        "melbourne",
        "sydney",
        "greece",
        "rome",
        "cityguide",
        "travelphotography",
        "travel photography",
        "streetphotography",
        "street photography",
        "vanlife",
        "camping",
        "yosemite",
        "sequoia national park"
      ],
      "DIY & Crafts": [
        "diy",
        "woodworking",
        "handmade",
        "craft",
        "upcycle",
        "restoration",
        "sewing",
        "crochet",
        "woodcarving"
      ]
    }
  };

  // -----------------------------
  // Storage and data normalisation
  // -----------------------------
  function readStoredObject(key, fallback) {
    try {
      const raw = GM_getValue(key, null);
      if (raw == null || raw === '') return structuredCloneSafe(fallback);
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? parsed
        : structuredCloneSafe(fallback);
    } catch (error) {
      console.warn('[IG Saved Sorter] Could not read stored data:', key, error);
      return structuredCloneSafe(fallback);
    }
  }

  function structuredCloneSafe(value) {
    return JSON.parse(JSON.stringify(value));
  }

  // v3.6.0 intentionally starts with a clean, authoritative Saved-feed dataset.
  // Earlier builds could passively ingest broadly matched GraphQL responses and
  // leave stale/duplicate records behind. Archive the old local list once, then
  // rebuild from Instagram's Saved endpoint only. Categories/rules/creator cache
  // are preserved independently.
  function resetMixedSourceDatabaseOnce() {
    const applied = Number(GM_getValue(SAVED_ONLY_RESET_VERSION_KEY, 0)) || 0;
    if (applied >= SAVED_ONLY_RESET_VERSION) return { reset: false, previousCount: 0, backupSaved: false };

    const previous = readStoredObject(STORAGE_KEYS.posts, {});
    const previousCount = Object.keys(previous).length;
    let backupSaved = false;
    if (previousCount) {
      try {
        GM_setValue(PRE_RESET_BACKUP_KEY, JSON.stringify({
          version: 'pre-v3.6.0',
          backedUpAt: new Date().toISOString(),
          savedPosts: previous
        }));
        backupSaved = true;
      } catch (error) {
        console.warn('[IG Saved Sorter] Could not archive previous post database before clean rebuild:', error);
      }
    }

    // Clearing is intentional: the following sync repopulates this database only
    // from /api/v1/feed/saved/posts/ (or Instagram's legacy Saved-feed route).
    GM_setValue(STORAGE_KEYS.posts, '{}');
    GM_setValue(SAVED_ONLY_RESET_VERSION_KEY, SAVED_ONLY_RESET_VERSION);
    return { reset: previousCount > 0, previousCount, backupSaved };
  }

  function normaliseRules(input) {
    const source = input && typeof input === 'object' && !Array.isArray(input) ? input : DEFAULT_RULES;
    const result = {};
    for (const [rawCategory, rawSubcategories] of Object.entries(source)) {
      const category = String(rawCategory || '').trim();
      if (!category || category === MISC_CATEGORY || !rawSubcategories || typeof rawSubcategories !== 'object') continue;
      const subcategories = {};
      for (const [rawSubcategory, rawKeywords] of Object.entries(rawSubcategories)) {
        const subcategory = String(rawSubcategory || '').trim();
        if (!subcategory || !Array.isArray(rawKeywords)) continue;
        const keywords = [...new Set(rawKeywords.map(value => String(value || '').trim().toLowerCase()).filter(Boolean))];
        subcategories[subcategory] = keywords;
      }
      if (Object.keys(subcategories).length) result[category] = subcategories;
    }
    return Object.keys(result).length ? result : structuredCloneSafe(DEFAULT_RULES);
  }

  // On the taxonomy upgrade only, merge the new curated defaults with saved custom rules.
  // The previous Fashion & Style and Music buckets are promoted to top-level collections.
  function mergeRulesWithDefaults(savedRules) {
    const merged = structuredCloneSafe(DEFAULT_RULES);
    const source = savedRules && typeof savedRules === 'object' && !Array.isArray(savedRules) ? savedRules : {};
    const append = (category, subcategory, keywords) => {
      if (!Array.isArray(keywords)) return;
      if (!merged[category]) merged[category] = {};
      if (!merged[category][subcategory]) merged[category][subcategory] = [];
      const existing = new Set(merged[category][subcategory].map(value => String(value).toLowerCase()));
      for (const raw of keywords) {
        const keyword = String(raw || '').trim().toLowerCase();
        if (keyword && !existing.has(keyword)) {
          merged[category][subcategory].push(keyword);
          existing.add(keyword);
        }
      }
    };

    for (const [category, subcategories] of Object.entries(source)) {
      if (!subcategories || typeof subcategories !== 'object') continue;
      for (const [subcategory, keywords] of Object.entries(subcategories)) {
        if (category === 'Lifestyle & Travel' && subcategory === 'Fashion & Style') {
          append('Fashion & Style', 'Outfits & Lookbooks', keywords);
          continue;
        }
        if (category === 'Entertainment & Humor' && subcategory === 'Music') {
          const instrumentTerms = new Set(['guitar', 'piano']);
          const productionTerms = new Set(['producer', 'beatmaker', 'synth']);
          append('Music & Audio', 'Instruments & Tutorials', keywords.filter(value => instrumentTerms.has(String(value).toLowerCase())));
          append('Music & Audio', 'Music Production & Beatmaking', keywords.filter(value => productionTerms.has(String(value).toLowerCase())));
          append('Music & Audio', 'Music Discovery & Listening', keywords.filter(value => !instrumentTerms.has(String(value).toLowerCase()) && !productionTerms.has(String(value).toLowerCase())));
          continue;
        }
        append(category, subcategory, keywords);
      }
    }
    return normaliseRules(merged);
  }

  function normalisePosts(input) {
    const result = {};
    for (const [key, value] of Object.entries(input || {})) {
      if (!value || typeof value !== 'object') continue;
      const rawCode = String(value.code || value.shortcode || '').trim();
      const mediaId = String(value.mediaId || value.media_id || extractLegacyMediaId(value) ||
        (/^\d{10,22}(?:_\d+)?$/.test(rawCode) ? rawCode.split('_')[0] : '') || shortcodeToMediaId(rawCode) || '').trim();
      const code = isInstagramShortcode(rawCode) ? rawCode : mediaIdToShortcode(mediaId);
      const storageKey = String(value.storageKey || code || (mediaId ? `id-${mediaId}` : key)).trim();
      if (!storageKey) continue;
      const username = String(value.username || value.owner?.username || value.user?.username || 'unknown').trim() || 'unknown';
      const caption = String(value.caption || '').slice(0, 1200);
      const hashtags = Array.isArray(value.hashtags)
        ? value.hashtags.map(tag => String(tag)).filter(Boolean)
        : (caption.match(/#[\w\u00C0-\u017F]+/g) || []);
      result[storageKey] = {
        storageKey,
        code,
        mediaId,
        creatorId: String(value.creatorId || value.owner?.id || value.user?.id || ''),
        username,
        fullName: String(value.fullName || value.owner?.full_name || value.user?.full_name || ''),
        caption,
        hashtags,
        category: String(value.category || MISC_CATEGORY),
        subcategory: String(value.subcategory || MISC_SUBCATEGORY),
        categoryOverride: Boolean(value.categoryOverride || value.manualCategory),
        manualCategory: String(value.manualCategory || ''),
        manualSubcategory: String(value.manualSubcategory || ''),
        url: safePostURL(value.url || value.permalink) || (code ? makePostUrl(code, value.mediaType || value.media_type) : ''),
        thumbnailUrl: safeMediaURL(value.thumbnailUrl || value.thumbnail_url || value.displayUrl || ''),
        mediaType: normaliseMediaType(value.mediaType || value.media_type || (value.isVideo || value.is_video ? 'reel' : 'image')),
        isVideo: Boolean(value.isVideo || value.is_video),
        carouselCount: Math.max(0, Number(value.carouselCount || value.carousel_count) || 0),
        postedAt: Number(value.postedAt || value.takenAt || value.taken_at_timestamp) || 0,
        mediaInfoAttempts: Math.max(0, Number(value.mediaInfoAttempts) || 0),
        source: String(value.source || 'saved-feed'),
        savedAt: Number(value.savedAt) || Date.now()
      };
    }
    return result;
  }

  function normaliseCreators(input) {
    const result = {};
    for (const [key, value] of Object.entries(input || {})) {
      if (!value || typeof value !== 'object') continue;
      const username = String(value.username || key || '').trim();
      if (!username) continue;
      result[username] = {
        username,
        fullName: String(value.fullName || ''),
        bio: String(value.bio || ''),
        niche: String(value.niche || ''),
        fetched: Boolean(value.fetched)
      };
    }
    return result;
  }

  const sourceResetSummary = resetMixedSourceDatabaseOnce();
  const storedTaxonomyVersion = Number(GM_getValue(TAXONOMY_VERSION_KEY, 0)) || 0;
  const storedRules = readStoredObject(STORAGE_KEYS.rules, DEFAULT_RULES);
  let rules = normaliseRules(storedTaxonomyVersion < TAXONOMY_VERSION ? mergeRulesWithDefaults(storedRules) : storedRules);
  let savedStore = normalisePosts(readStoredObject(STORAGE_KEYS.posts, {}));
  let creatorCache = normaliseCreators(readStoredObject(STORAGE_KEYS.creators, {}));

  let autoScrollRunning = false;
  let autoScrollTimer = null;
  let autoScrollStalledRounds = 0;
  let fullSyncRunning = false;
  let fullSyncCancelRequested = false;
  let bioQueueRunning = false;
  let selectedCategory = 'ALL';
  let selectedSubcategory = 'ALL';
  let searchQuery = '';
  let visibleResultLimit = MAX_RESULTS_PER_RENDER;
  let uiHost = null;
  let ui = null;
  let libraryWindowRef = null;
  let libraryMessageToken = '';
  let origFetch = pageWindow.fetch.bind(pageWindow);

  const saveDB = () => safeStore(STORAGE_KEYS.posts, savedStore);
  const saveCreators = () => safeStore(STORAGE_KEYS.creators, creatorCache);
  const saveRules = () => safeStore(STORAGE_KEYS.rules, rules);


  // -----------------------------
  // Procedural crawler bridge
  // -----------------------------
  function getCrawlerAPI() {
    return window.IGSavedCrawler || null;
  }

  function relayCrawlerMessage(type, payload = {}) {
    if (!libraryWindowRef || libraryWindowRef.closed || !libraryMessageToken) return;
    try {
      libraryWindowRef.postMessage({ type, token: libraryMessageToken, ...payload }, '*');
    } catch (error) {
      console.debug('[IG Saved Sorter] Crawler viewer message skipped:', error);
    }
  }

  function crawlerStart(label) {
    const crawler = getCrawlerAPI();
    if (crawler) crawler.startTask(label);
    relayCrawlerMessage('IGSS_CRAWLER_START', { label: String(label || 'SAVED FEED SCAN') });
  }

  function crawlerFinish() {
    const crawler = getCrawlerAPI();
    if (crawler) crawler.finishTask();
    relayCrawlerMessage('IGSS_CRAWLER_FINISH');
  }

  function classifyCrawlerElement(element) {
    if (!element || element.nodeType !== 1) return 'surface';
    const tag = String(element.tagName || '').toLowerCase();
    if (['img', 'video', 'picture', 'canvas'].includes(tag) || element.matches('figure') || element.querySelector('img,video,picture,figure,canvas')) return 'image';
    if (tag === 'a' || element.closest('a[href]')) return 'link';
    if (['button', 'input', 'textarea', 'select'].includes(tag) || element.getAttribute('role') === 'button' || element.getAttribute('role') === 'textbox') return 'control';
    if (/^h[1-6]$/.test(tag) || ['p', 'blockquote', 'li', 'label'].includes(tag)) return 'text';
    if (element.matches('.igs-card,article,[role="article"]')) return 'card';
    return 'surface';
  }

  function crawlerScanElement(element, label = 'SAVED ITEM', options = {}) {
    if (!element || !element.getBoundingClientRect) return;
    const rect = element.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    const safeLabel = String(label || 'SAVED ITEM').replace(/[\r\n]+/g, ' ').slice(0, 42);
    const kind = classifyCrawlerElement(element);
    const crawler = getCrawlerAPI();
    if (crawler) crawler.scanElement(element, safeLabel, options);
    relayCrawlerMessage('IGSS_CRAWLER_SCAN', {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      label: safeLabel,
      kind,
      rect: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
      focusU: Number.isFinite(Number(options.focusU)) ? options.focusU : 0.44,
      focusV: Number.isFinite(Number(options.focusV)) ? options.focusV : 0.42,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight
    });
  }

  function crawlerScanRenderedCards(limit = 8) {
    // During Instagram sync, only scan actual media tiles in the central Saved grid.
    return captureVisiblePostThumbnails({ scanOnly: true, limit });
  }

  function safeStore(key, value) {
    try {
      GM_setValue(key, JSON.stringify(value));
    } catch (error) {
      console.error('[IG Saved Sorter] Could not save local data:', key, error);
      updateStatus('Could not save locally. Check Tampermonkey storage permissions.');
    }
  }

  const INSTAGRAM_SHORTCODE_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

  function isInstagramShortcode(value) {
    const code = String(value || '').trim();
    return /^[A-Za-z0-9_-]{5,20}$/.test(code) && !/^\d+$/.test(code);
  }

  // Instagram's strong media identifier is normally `<legacy_media_id>_<owner_id>`.
  // Keep it as a string: media IDs are larger than Number's safe integer range.
  function extractLegacyMediaId(source) {
    if (!source || typeof source !== 'object') return '';
    const candidates = [source.strong_id__, source.id, source.pk, source.pk_id,
      source.media_id, source.mediaId, source.legacy_media_id];
    for (const candidate of candidates) {
      if (candidate === null || candidate === undefined) continue;
      const match = String(candidate).trim().match(/^(\d{10,22})(?:_\d+)?$/);
      if (match) return match[1];
    }
    return '';
  }

  function mediaIdToShortcode(mediaId) {
    const clean = String(mediaId || '').trim().split('_')[0];
    if (!/^\d{10,22}$/.test(clean) || typeof BigInt !== 'function') return '';
    try {
      let value = BigInt(clean);
      if (value <= 0n) return '';
      let code = '';
      while (value > 0n) {
        const remainder = Number(value % 64n);
        code = INSTAGRAM_SHORTCODE_ALPHABET[remainder] + code;
        value /= 64n;
      }
      return code;
    } catch (_) { return ''; }
  }

  function shortcodeToMediaId(shortcode) {
    const code = String(shortcode || '').trim();
    if (!isInstagramShortcode(code) || typeof BigInt !== 'function') return '';
    try {
      let value = 0n;
      for (const character of code) {
        const digit = INSTAGRAM_SHORTCODE_ALPHABET.indexOf(character);
        if (digit < 0) return '';
        value = value * 64n + BigInt(digit);
      }
      return value.toString();
    } catch (_) { return ''; }
  }

  function makePostUrl(code, mediaType = '') {
    const safeCode = String(code || '').trim();
    if (!isInstagramShortcode(safeCode)) return '';
    const path = String(mediaType).toLowerCase() === 'reel' ? 'reel' : 'p';
    return `${IG_ORIGIN}/${path}/${safeCode}/`;
  }

  function safePostURL(value) {
    try {
      const url = new URL(String(value || ''), IG_ORIGIN);
      const host = url.hostname.toLowerCase();
      if (url.protocol !== 'https:' || !(host === 'instagram.com' || host.endsWith('.instagram.com'))) return '';
      if (!/^\/(p|reel|reels|tv)\/[A-Za-z0-9_-]+\/?$/i.test(url.pathname)) return '';
      return url.href;
    } catch (_) { return ''; }
  }

  function safeMediaURL(value) {
    try {
      const url = new URL(String(value || ''));
      const host = url.hostname.toLowerCase();
      const allowedHost = host === 'instagram.com' || host.endsWith('.instagram.com') ||
        host === 'cdninstagram.com' || host.endsWith('.cdninstagram.com') ||
        host === 'fbcdn.net' || host.endsWith('.fbcdn.net') || host === 'fbsbx.com' || host.endsWith('.fbsbx.com');
      return url.protocol === 'https:' && allowedHost ? url.href : '';
    } catch (_) {
      return '';
    }
  }

  function normaliseMediaType(value) {
    const type = String(value || '').toLowerCase();
    if (['carousel', 'sidecar', '8'].includes(type)) return 'carousel';
    if (['reel', 'video', 'clips', '2'].includes(type)) return 'reel';
    return 'image';
  }

  function getBestImageFromList(list) {
    if (!Array.isArray(list)) return '';
    const candidates = list.map(candidate => {
      if (typeof candidate === 'string') return { url: candidate, area: 0 };
      if (!candidate || typeof candidate !== 'object') return null;
      const url = candidate.url || candidate.src || candidate.display_url || '';
      const width = Number(candidate.width || candidate.config_width || candidate.original_width) || 0;
      const height = Number(candidate.height || candidate.config_height || candidate.original_height) || 0;
      return url ? { url, area: width * height } : null;
    }).filter(Boolean).sort((a, b) => b.area - a.area);
    for (const candidate of candidates) {
      const safe = safeMediaURL(candidate.url);
      if (safe) return safe;
    }
    return '';
  }

  function extractThumbnailURL(media, depth = 0) {
    if (!media || typeof media !== 'object' || depth > 2) return '';
    const versioned = getBestImageFromList(media.image_versions2?.candidates) ||
      safeMediaURL(media.image_versions2?.additional_candidates?.first_frame?.url) ||
      safeMediaURL(media.image_versions2?.additional_candidates?.igtv_first_frame?.url) ||
      getBestImageFromList(media.image_versions?.candidates) ||
      getBestImageFromList(media.display_resources) ||
      getBestImageFromList(media.thumbnail_resources) ||
      getBestImageFromList(media.thumbnails);
    if (versioned) return versioned;

    for (const direct of [media.display_url, media.thumbnail_url, media.thumbnail_src, media.image_url, media.cover_url]) {
      const safe = safeMediaURL(direct);
      if (safe) return safe;
    }

    if (Array.isArray(media.carousel_media)) {
      for (const child of media.carousel_media) {
        const safe = extractThumbnailURL(child, depth + 1);
        if (safe) return safe;
      }
    }
    return '';
  }

  function getMediaType(media) {
    const carouselCount = Array.isArray(media.carousel_media) ? media.carousel_media.length : 0;
    if (Number(media.media_type) === 8 || carouselCount > 1 || media.product_type === 'carousel_container') return 'carousel';
    if (media.is_video || Number(media.media_type) === 2 || media.product_type === 'clips' || media.product_type === 'igtv') return 'reel';
    return 'image';
  }

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
  }

  function getElement(id) {
    return ui ? ui.getElementById(id) : null;
  }

  // -----------------------------
  // Local keyword classification
  // -----------------------------
  function keywordMatches(text, keyword) {
    if (!text || !keyword) return false;
    const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const expression = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
    return expression.test(text);
  }

  function compactKeyword(value) {
    return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  }

  function keywordMatchesHashtags(hashtags, keyword) {
    const target = compactKeyword(keyword);
    if (!target) return false;
    return hashtags.some(tag => compactKeyword(String(tag || '').replace(/^#/, '')) === target);
  }

  function classifyPostLocally(item) {
    // Explicit user moves always win over automatic keyword classification.
    if (item?.categoryOverride && item.manualCategory) {
      return {
        category: item.manualCategory,
        subcategory: item.manualSubcategory || MISC_SUBCATEGORY
      };
    }
    const creator = creatorCache[item.username] || {};
    const captionText = String(item.caption || '').toLowerCase();
    const rawHashtags = Array.isArray(item.hashtags) ? item.hashtags : [];
    const captionHashtags = captionText.match(/#[\w\u00C0-\u017F]+/g) || [];
    const hashtagList = [...new Set([...rawHashtags, ...captionHashtags])];
    const hashtagText = hashtagList.join(' ').toLowerCase();
    const nicheText = String(creator.niche || '').toLowerCase();
    const bioText = String(creator.bio || '').toLowerCase();
    const identityText = `${item.username || ''} ${item.fullName || creator.fullName || ''}`.toLowerCase();

    let bestMatch = { category: MISC_CATEGORY, subcategory: MISC_SUBCATEGORY, score: 0 };

    for (const [category, subcategories] of Object.entries(rules)) {
      for (const [subcategory, keywords] of Object.entries(subcategories)) {
        let score = 0;
        for (const rawKeyword of keywords) {
          const keyword = String(rawKeyword || '').trim().toLowerCase();
          if (!keyword) continue;
          // Exact compact hashtag matching catches joined tags such as #outfitinspo,
          // #minecraftbuilds and #touchdesignerlearning.
          if (keywordMatchesHashtags(hashtagList, keyword)) score += 6;
          else if (keywordMatches(hashtagText, keyword)) score += 5;
          if (keywordMatches(captionText, keyword)) score += 3;
          if (keywordMatches(nicheText, keyword)) score += 4;
          if (keywordMatches(bioText, keyword)) score += 1;
          if (keywordMatches(identityText, keyword)) score += 1;
        }
        if (score > bestMatch.score) bestMatch = { category, subcategory, score };
      }
    }

    // A single strong hashtag match is enough; caption-only matches need two
    // independent signals. This keeps vague one-word captions in Miscellaneous.
    const confident = bestMatch.score >= 5;
    return {
      category: confident ? bestMatch.category : MISC_CATEGORY,
      subcategory: confident ? bestMatch.subcategory : MISC_SUBCATEGORY
    };
  }

  function sortAllPosts(onlyUnsorted = false) {
    crawlerStart('RE-CLASSIFY SAVES');
    let updated = 0;
    try {
      for (const item of Object.values(savedStore)) {
        if (item.categoryOverride) continue;
        if (onlyUnsorted && item.category && item.category !== MISC_CATEGORY) continue;
        const result = classifyPostLocally(item);
        item.category = result.category;
        item.subcategory = result.subcategory;
        updated++;
      }
      saveDB();
      updateUIStats();
      refreshDropdowns();
      renderResultsList();
      crawlerScanRenderedCards(10);
      return updated;
    } finally {
      crawlerFinish();
    }
  }

  function migrateTaxonomyV350() {
    const appliedVersion = Number(GM_getValue(TAXONOMY_VERSION_KEY, 0)) || 0;
    if (appliedVersion >= TAXONOMY_VERSION) return null;

    let reviewed = 0;
    let changed = 0;
    for (const item of Object.values(savedStore)) {
      if (!item || typeof item !== 'object' || item.categoryOverride) continue;
      const oldCategory = item.category || MISC_CATEGORY;
      const oldSubcategory = item.subcategory || MISC_SUBCATEGORY;
      const wasFashion = oldCategory === 'Lifestyle & Travel' && oldSubcategory === 'Fashion & Style';
      const wasMusic = oldCategory === 'Entertainment & Humor' && oldSubcategory === 'Music';
      const wasMisc = oldCategory === MISC_CATEGORY || !item.category;
      if (!wasFashion && !wasMusic && !wasMisc) continue;

      reviewed++;
      const result = classifyPostLocally(item);
      let nextCategory = result.category;
      let nextSubcategory = result.subcategory;

      // Existing membership is a reliable signal for these two legacy collections.
      if (nextCategory === MISC_CATEGORY && wasFashion) {
        nextCategory = 'Fashion & Style';
        nextSubcategory = 'Outfits & Lookbooks';
      } else if (nextCategory === MISC_CATEGORY && wasMusic) {
        nextCategory = 'Music & Audio';
        nextSubcategory = 'Music Discovery & Listening';
      }

      if (item.category !== nextCategory || item.subcategory !== nextSubcategory) changed++;
      item.category = nextCategory;
      item.subcategory = nextSubcategory;
    }

    GM_setValue(TAXONOMY_VERSION_KEY, TAXONOMY_VERSION);
    saveDB();
    saveRules();
    const remainingMisc = Object.values(savedStore).filter(item => !item.category || item.category === MISC_CATEGORY).length;
    return { reviewed, changed, remainingMisc };
  }

  function getKnownCategories() {
    return [...new Set([
      ...Object.keys(rules),
      MISC_CATEGORY,
      ...Object.values(savedStore).map(item => item.category).filter(Boolean)
    ])].sort((a, b) => a.localeCompare(b));
  }

  function getKnownSubcategories(category) {
    if (category === MISC_CATEGORY) return [MISC_SUBCATEGORY];
    const names = new Set(Object.keys(rules[category] || {}));
    for (const item of Object.values(savedStore)) {
      if (item.category === category && item.subcategory) names.add(item.subcategory);
    }
    if (!names.size) names.add('General');
    return [...names].sort((a, b) => a.localeCompare(b));
  }

  function setManualPostCategory(storageKey, category, subcategory) {
    const item = savedStore[String(storageKey || '')];
    if (!item) return { ok: false, error: 'That saved post could not be found.' };
    const cleanCategory = String(category || '').trim();
    if (!cleanCategory || !getKnownCategories().includes(cleanCategory)) {
      return { ok: false, error: 'Choose an existing collection.' };
    }
    const allowedSubcategories = getKnownSubcategories(cleanCategory);
    const cleanSubcategory = cleanCategory === MISC_CATEGORY
      ? MISC_SUBCATEGORY
      : (String(subcategory || '').trim() || allowedSubcategories[0] || 'General');
    if (!allowedSubcategories.includes(cleanSubcategory)) {
      return { ok: false, error: 'Choose a subcategory from the selected collection.' };
    }
    item.category = cleanCategory;
    item.subcategory = cleanSubcategory;
    item.categoryOverride = true;
    item.manualCategory = cleanCategory;
    item.manualSubcategory = cleanSubcategory;
    saveDB();
    updateUIStats();
    refreshDropdowns();
    renderResultsList();
    return { ok: true, category: cleanCategory, subcategory: cleanSubcategory, categoryOverride: true };
  }

  function clearManualPostCategory(storageKey) {
    const item = savedStore[String(storageKey || '')];
    if (!item) return { ok: false, error: 'That saved post could not be found.' };
    item.categoryOverride = false;
    item.manualCategory = '';
    item.manualSubcategory = '';
    const result = classifyPostLocally(item);
    item.category = result.category;
    item.subcategory = result.subcategory;
    saveDB();
    updateUIStats();
    refreshDropdowns();
    renderResultsList();
    return { ok: true, category: item.category, subcategory: item.subcategory, categoryOverride: false };
  }

  function handleLibraryMessage(event) {
    if (!libraryWindowRef || event.source !== libraryWindowRef) return;
    const message = event.data;
    if (!message || message.token !== libraryMessageToken || typeof message !== 'object') return;
    if (!['IGSS_MOVE_POST', 'IGSS_AUTO_CLASSIFY_POST'].includes(message.type)) return;

    const result = message.type === 'IGSS_MOVE_POST'
      ? setManualPostCategory(message.storageKey, message.category, message.subcategory)
      : clearManualPostCategory(message.storageKey);
    try {
      event.source.postMessage({
        type: 'IGSS_MOVE_RESULT',
        token: libraryMessageToken,
        requestId: message.requestId || '',
        storageKey: String(message.storageKey || ''),
        ...result
      }, '*');
    } catch (error) {
      console.warn('[IG Saved Sorter] Could not confirm library category update:', error);
    }
    if (result.ok) {
      const item = savedStore[String(message.storageKey || '')];
      updateStatus(`${message.type === 'IGSS_MOVE_POST' ? 'Moved' : 'Restored automatic category for'} @${item?.username || 'saved post'} · ${result.category} / ${result.subcategory}.`);
    } else {
      updateStatus(result.error || 'Could not update that saved post.');
    }
  }

  window.addEventListener('message', handleLibraryMessage);

  // -----------------------------
  // Saved-post network capture
  // -----------------------------
  function findAuthorCandidate(...sources) {
    for (const source of sources) {
      if (!source || typeof source !== 'object') continue;
      const candidates = [
        source.user, source.owner, source.author, source.user_info,
        source.owner_info, source.owner_user, source.media_owner,
        source.user_summary, source.account
      ];
      for (const candidate of candidates) {
        if (candidate && typeof candidate === 'object' &&
            (candidate.username || candidate.handle || candidate.user_name || candidate.full_name || candidate.id || candidate.pk)) return candidate;
      }
      if (source.username || source.handle || source.user_name) return source;
    }
    return null;
  }

  function getMediaCandidate(node) {
    if (!node || typeof node !== 'object') return null;
    const nested = node.media || node.media_or_ad?.media || node.node?.media || node.carousel_media_item;
    const candidate = nested && typeof nested === 'object' ? nested : (node.node || node);
    const user = findAuthorCandidate(candidate, node);
    const permalink = candidate.permalink || candidate.url || node.permalink || node.url || '';
    const permalinkCode = String(permalink).match(/\/(?:p|reel|reels|tv)\/([A-Za-z0-9_-]+)/i)?.[1] || '';
    const mediaId = extractLegacyMediaId(candidate) || extractLegacyMediaId(node);
    const explicitCode = candidate.code || candidate.shortcode || candidate.media_code ||
      node.code || node.shortcode || permalinkCode || '';
    const code = isInstagramShortcode(explicitCode) ? String(explicitCode) :
      (permalinkCode || mediaIdToShortcode(mediaId));
    const stableReference = candidate.strong_id__ || candidate.id || candidate.pk || candidate.fbid || candidate.media_id || '';
    const hasMediaSignal = Boolean(code || mediaId || stableReference || permalink) && (
      candidate.media_type !== undefined || candidate.product_type || candidate.caption ||
      candidate.image_versions2 || candidate.thumbnail_url || candidate.display_url ||
      candidate.video_versions || candidate.carousel_media || candidate.user || candidate.owner ||
      candidate.username || candidate.strong_id__ || candidate.fbid
    );
    if (!hasMediaSignal) return null;

    const media = { ...candidate };
    if (code) media.code = code;
    if (mediaId) media.mediaId = mediaId;
    if (!media.permalink && permalink) media.permalink = permalink;
    if (!media.permalink && code) media.permalink = makePostUrl(code, getMediaType(media));
    return { media, user, mediaId };
  }

  function captureMedia(media, user) {
    if (!media || typeof media !== 'object') return { added: false, changed: false };
    const permalink = safePostURL(media.permalink || media.url || media.share_url || '');
    const permalinkCode = String(permalink).match(/\/(?:p|reel|reels|tv)\/([A-Za-z0-9_-]+)/i)?.[1] || '';
    const mediaId = extractLegacyMediaId(media) || String(media.mediaId || '').trim();
    const rawCode = media.code || media.shortcode || media.media_code || permalinkCode || '';
    const code = isInstagramShortcode(rawCode) ? String(rawCode) : mediaIdToShortcode(mediaId);
    const fbid = String(media.fbid || '').trim();
    const fallbackReference = String(media.strong_id__ || media.id || media.pk || fbid || '').trim();
    const storageKey = code || (mediaId ? `id-${mediaId}` : (fallbackReference ? `ref-${fallbackReference}` : ''));
    if (!storageKey) return { added: false, changed: false };

    const username = String(user?.username || user?.handle || user?.user_name || media.username || media.owner_username || 'unknown').trim() || 'unknown';
    const captionValue = media.caption?.text ?? media.caption_text ?? (typeof media.caption === 'string' ? media.caption : '');
    const captionText = typeof captionValue === 'string' ? captionValue : '';
    const hashtags = captionText.match(/#[\w\u00C0-\u017F]+/g) || [];
    const fullName = String(user?.full_name || user?.fullName || media.user?.full_name || media.owner?.full_name || '');
    const creatorId = String(user?.id || user?.pk || user?.pk_id || media.user?.id || media.owner?.id || '');
    const thumbnailUrl = extractThumbnailURL(media);
    const mediaType = getMediaType(media);
    const carouselCount = Array.isArray(media.carousel_media) ? media.carousel_media.length : 0;
    const postedAt = Number(media.taken_at_timestamp || media.taken_at || media.caption?.created_at || 0) || 0;

    // Sparse saved-feed records may not contain a username. Keep their owner name
    // and stable ID; the media-info enrichment pass can add the missing username.
    const existingKey = savedStore[storageKey] ? storageKey : Object.keys(savedStore).find(key =>
      (mediaId && String(savedStore[key]?.mediaId || '') === mediaId) ||
      (code && String(savedStore[key]?.code || '') === code)
    );
    const existing = existingKey ? savedStore[existingKey] : null;
    let changed = false;
    const item = existing || {
      storageKey,
      code: '',
      mediaId,
      creatorId,
      username,
      fullName,
      caption: '',
      hashtags: [],
      category: MISC_CATEGORY,
      subcategory: MISC_SUBCATEGORY,
      url: '',
      thumbnailUrl: '',
      mediaType: 'image',
      isVideo: false,
      carouselCount: 0,
      postedAt: 0,
      mediaInfoAttempts: 0,
      source: 'saved-feed',
      savedAt: Date.now()
    };

    if (!item.code && code) { item.code = code; changed = true; }
    if (!item.mediaId && mediaId) { item.mediaId = mediaId; changed = true; }
    if (!item.creatorId && creatorId) { item.creatorId = creatorId; changed = true; }
    if (item.source !== 'saved-feed') { item.source = 'saved-feed'; changed = true; }
    if ((!item.username || item.username === 'unknown') && username !== 'unknown') { item.username = username; changed = true; }
    if (!item.fullName && fullName) { item.fullName = fullName; changed = true; }
    if (!item.caption && captionText) { item.caption = captionText.slice(0, 1200); changed = true; }
    if (!item.hashtags?.length && hashtags.length) { item.hashtags = hashtags; changed = true; }
    if (!item.thumbnailUrl && thumbnailUrl) { item.thumbnailUrl = thumbnailUrl; changed = true; }
    if (permalink && item.url !== permalink) { item.url = permalink; changed = true; }
    else if (!item.url && code) { item.url = makePostUrl(code, mediaType); changed = true; }
    if (mediaType && item.mediaType !== mediaType) { item.mediaType = mediaType; changed = true; }
    if (media.is_video !== undefined && Boolean(media.is_video) !== Boolean(item.isVideo)) { item.isVideo = Boolean(media.is_video); changed = true; }
    if (Number(media.media_type) === 2 && !item.isVideo) { item.isVideo = true; changed = true; }
    if (carouselCount && item.carouselCount !== carouselCount) { item.carouselCount = carouselCount; changed = true; }
    if (postedAt && item.postedAt !== postedAt) { item.postedAt = postedAt; changed = true; }

    if (username !== 'unknown') {
      const existingCreator = creatorCache[username] || {};
      const nextCreator = {
        username,
        fullName: fullName || existingCreator.fullName || '',
        bio: existingCreator.bio || String(user?.biography || ''),
        niche: existingCreator.niche || String(user?.category_name || user?.category || ''),
        fetched: Boolean(existingCreator.fetched || user?.biography || user?.category_name || user?.category)
      };
      if (!existingCreator.username || nextCreator.fullName !== existingCreator.fullName ||
          nextCreator.bio !== existingCreator.bio || nextCreator.niche !== existingCreator.niche ||
          nextCreator.fetched !== existingCreator.fetched) {
        creatorCache[username] = nextCreator;
        changed = true;
      }
    }

    // Reclassify only unassigned/miscellaneous items when enriched caption data arrives.
    if (captionText && (!existing || !existing.category || existing.category === MISC_CATEGORY)) {
      const classification = classifyPostLocally(item);
      if (item.category !== classification.category || item.subcategory !== classification.subcategory) {
        item.category = classification.category;
        item.subcategory = classification.subcategory;
        changed = true;
      }
    }

    const targetKey = item.code || existingKey || storageKey;
    item.storageKey = targetKey;
    if (existingKey && existingKey !== targetKey) delete savedStore[existingKey];
    savedStore[targetKey] = item;
    return { added: !existing, changed: changed || !existing };
  }

  function extractSavedItems(payload, options = {}) {
    if (!payload || typeof payload !== 'object') return 0;
    const visited = new WeakSet();
    let captured = 0;
    let dataChanged = false;
    let crawlerTaskStarted = false;

    function walk(node, depth = 0) {
      if (!node || typeof node !== 'object' || depth > 40 || visited.has(node)) return;
      visited.add(node);

      const match = getMediaCandidate(node);
      if (match) {
        // Media-info is requested only to enrich a post already found in the
        // Saved feed. Never let neighbouring/recommended media in that response
        // become new library entries.
        if (options.onlyMediaId) {
          const candidateId = String(match.mediaId || extractLegacyMediaId(match.media) || '');
          const candidateCode = String(match.media.code || match.media.shortcode || '');
          const expectedId = String(options.onlyMediaId);
          const expectedCode = String(options.onlyCode || '');
          if (candidateId !== expectedId && (!expectedCode || candidateCode !== expectedCode)) return;
        }
        const result = captureMedia(match.media, match.user);
        if (result?.added) captured++;
        if (result?.changed) {
          dataChanged = true;
          if (!fullSyncRunning && !crawlerTaskStarted) {
            crawlerStart('CAPTURE SAVED FEED');
            crawlerTaskStarted = true;
          }
        }
        // A recognised post is atomic for indexing purposes. Do not recurse into
        // image renditions or carousel children and accidentally index them as posts.
        return;
      }

      if (Array.isArray(node)) {
        for (const child of node) walk(child, depth + 1);
      } else {
        for (const value of Object.values(node)) {
          if (value && typeof value === 'object') walk(value, depth + 1);
        }
      }
    }

    walk(payload);
    if (dataChanged) {
      // Persist once per response rather than once per post in a large batch.
      saveDB();
      saveCreators();
      updateUIStats();
      refreshDropdowns();
      if (isPanelOpen()) renderResultsList();
      if (crawlerTaskStarted) crawlerScanRenderedCards(5);
    }
    if (crawlerTaskStarted) crawlerFinish();
    if (dataChanged) scheduleVisibleThumbnailScan(650);
    if (captured) updateStatus(`Captured ${Object.keys(savedStore).length.toLocaleString()} saved posts · sorting locally`);
    return captured;
  }

  // -----------------------------
  // Full saved-feed synchronisation
  // -----------------------------
  // Instagram's current web Saved page uses a cursor-paginated endpoint. Passive
  // interception alone is insufficient: it only sees pages Instagram has
  // already requested. This explicit sync walks every saved-feed page and
  // persists each page as it arrives, so an interruption never loses progress.
  const SAVED_FEED_ENDPOINTS = [
    '/api/v1/feed/saved/posts/',
    '/api/v1/feed/saved/' // legacy fallback for accounts served the older route
  ];
  const SAVED_FEED_PAGE_SIZE = 50;
  const SAVED_FEED_MAX_PAGES = 100;
  const SAVED_FEED_PAGE_DELAY = 900;

  function delay(ms) {
    return new Promise(resolve => window.setTimeout(resolve, ms));
  }

  function getInstagramAppId() {
    try {
      const html = document.documentElement?.innerHTML || '';
      return html.match(/\"APP_ID\":\"(\d+)\"/)?.[1] || '936619743392459';
    } catch (_) {
      return '936619743392459';
    }
  }

  async function requestSavedFeedPage(url) {
    let lastError = null;
    for (let attempt = 1; attempt <= 3; attempt++) {
      let response;
      try {
        const csrfToken = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/)?.[1] || '';
        const requestHeaders = {
          'Accept': 'application/json, text/plain, */*',
          'X-IG-App-ID': getInstagramAppId(),
          'X-Requested-With': 'XMLHttpRequest',
          'Referer': location.href
        };
        if (csrfToken) requestHeaders['X-CSRFToken'] = decodeURIComponent(csrfToken);
        response = await origFetch(url, {
          method: 'GET',
          credentials: 'include',
          cache: 'no-store',
          headers: requestHeaders
        });
      } catch (error) {
        lastError = error;
        if (attempt < 3) {
          await delay(1200 * attempt);
          continue;
        }
        throw error;
      }

      if (response.ok) return response;
      const retryable = response.status === 429 || response.status >= 500;
      if (retryable && attempt < 3) {
        const wait = 1600 * (2 ** (attempt - 1));
        updateStatus(`Instagram is slowing requests (${response.status}). Retrying in ${Math.ceil(wait / 1000)}s…`);
        await delay(wait);
        continue;
      }
      return response;
    }
    throw lastError || new Error('Instagram saved-feed request failed.');
  }

  function getSavedFeedItems(json) {
    const candidates = [
      json?.items,
      json?.data?.items,
      json?.saved_media,
      json?.data?.saved_media,
      json?.feed_items,
      json?.saved_posts,
      json?.data?.saved_posts,
      json?.result?.items,
      json?.data?.user?.edge_saved_media?.edges,
      json?.data?.viewer?.saved_media?.edges,
      json?.edges
    ];
    for (const value of candidates) {
      if (!Array.isArray(value) || !value.length) continue;
      if (value[0]?.node) return value.map(entry => entry.node).filter(Boolean);
      return value;
    }
    return [];
  }

  function describeFeedShape(json, items = []) {
    const rootKeys = json && typeof json === 'object' ? Object.keys(json).slice(0, 18) : [];
    const first = items?.[0];
    const firstKeys = first && typeof first === 'object' ? Object.keys(first).slice(0, 18) : [];
    const media = first?.media || first?.media_or_ad?.media || first?.node?.media || first?.node || first;
    const mediaKeys = media && typeof media === 'object' ? Object.keys(media).slice(0, 22) : [];
    const owner = media?.user || media?.owner || media?.author || first?.user || first?.owner;
    const ownerKeys = owner && typeof owner === 'object' ? Object.keys(owner).slice(0, 12) : [];
    return { rootKeys, firstKeys, mediaKeys, ownerKeys, status: json?.status || json?.message || json?.error || '' };
  }

  function captureSavedFeedBatch(items) {
    const stats = { received: Array.isArray(items) ? items.length : 0, recognised: 0, added: 0, updated: 0 };
    if (!Array.isArray(items) || !items.length) return stats;
    for (const entry of items) {
      const candidate = getMediaCandidate(entry);
      if (!candidate) continue;
      stats.recognised++;
      const result = captureMedia(candidate.media, candidate.user);
      if (result?.added) stats.added++;
      else if (result?.changed) stats.updated++;
    }
    if (stats.added || stats.updated) {
      saveDB();
      saveCreators();
      updateUIStats();
      refreshDropdowns();
      if (isPanelOpen()) renderResultsList();
      scheduleVisibleThumbnailScan(250);
    }
    return stats;
  }

  async function hydrateSavedPostDetails() {
    const queue = Object.values(savedStore).filter(post => {
      const mediaId = String(post.mediaId || shortcodeToMediaId(post.code) || '');
      const needsPreview = !post.thumbnailUrl || !post.caption || post.username === 'unknown';
      return mediaId && needsPreview && (Number(post.mediaInfoAttempts) || 0) < 2;
    });
    if (!queue.length) return { attempted: 0, enriched: 0, failed: 0, rateLimited: false };

    let nextIndex = 0;
    let enriched = 0;
    let failed = 0;
    let rateLimited = false;
    const workerCount = Math.min(2, queue.length);

    async function worker() {
      while (!fullSyncCancelRequested && !rateLimited) {
        const index = nextIndex++;
        if (index >= queue.length) return;
        const post = queue[index];
        const mediaId = String(post.mediaId || shortcodeToMediaId(post.code) || '');
        const before = `${post.thumbnailUrl || ''}|${post.caption || ''}|${post.username || ''}`;
        try {
          // The media-info endpoint returns the full media card for a numeric
          // media ID; the saved-feed response on this account only has summary fields.
          const url = `${IG_ORIGIN}/api/v1/media/${encodeURIComponent(mediaId)}/info/`;
          const response = await requestSavedFeedPage(url);
          if (response.status === 429) {
            rateLimited = true;
            failed++;
            break;
          }
          if (!response.ok) {
            failed++;
            post.mediaInfoAttempts = (Number(post.mediaInfoAttempts) || 0) + 1;
            saveDB();
          } else {
            const json = await response.json();
            extractSavedItems(json, { onlyMediaId: mediaId, onlyCode: post.code });
            const current = Object.values(savedStore).find(item =>
              (mediaId && String(item.mediaId || '') === mediaId) || (post.code && item.code === post.code)
            ) || post;
            current.mediaInfoAttempts = (Number(current.mediaInfoAttempts) || 0) + 1;
            const after = `${current.thumbnailUrl || ''}|${current.caption || ''}|${current.username || ''}`;
            if (after !== before && (current.thumbnailUrl || current.caption || current.username !== 'unknown')) enriched++;
            saveDB();
            saveCreators();
          }
        } catch (error) {
          failed++;
          post.mediaInfoAttempts = (Number(post.mediaInfoAttempts) || 0) + 1;
          saveDB();
          console.warn('[IG Saved Sorter] Media preview enrichment failed:', mediaId, error);
        }
        if (index % 8 === 0 || index === queue.length - 1) {
          updateStatus(`Loading post previews · ${Math.min(index + 1, queue.length).toLocaleString()}/${queue.length.toLocaleString()} checked · ${enriched.toLocaleString()} enriched`);
          updateUIStats();
          if (isPanelOpen()) renderResultsList();
        }
        await delay(1100 + Math.random() * 500);
      }
    }

    await Promise.all(Array.from({ length: workerCount }, () => worker()));
    return { attempted: Math.min(nextIndex, queue.length), enriched, failed, rateLimited };
  }

  async function syncAllSavedPosts() {
    if (fullSyncRunning) return;
    fullSyncRunning = true;
    fullSyncCancelRequested = false;
    const button = getElement('igs-sync-all');
    if (button) {
      button.textContent = 'Stop sync';
      button.classList.add('igs-syncing');
      button.setAttribute('aria-busy', 'true');
    }

    let endpointIndex = 0;
    let page = 0;
    let totalReported = 0;
    let receivedItems = 0;
    let addedItems = 0;
    let cursor = '';
    let completed = false;

    // Crawler animation is additive: a transient canvas/DOM issue must never prevent the Saved data sync.
    try {
      crawlerStart('SYNC SAVED FEED');
      // Kick off the visible Saved-grid acquisition immediately, before network paging begins.
      crawlerScanRenderedCards(8);
      scheduleVisibleThumbnailScan(90);
    } catch (crawlerError) {
      console.debug('[IG Saved Sorter] Crawler sync animation skipped; continuing Saved import:', crawlerError);
    }
    try {
      updateStatus('Connecting to Instagram Saved…');
      while (page < SAVED_FEED_MAX_PAGES && !fullSyncCancelRequested) {
        const endpoint = SAVED_FEED_ENDPOINTS[endpointIndex];
        const url = new URL(endpoint, IG_ORIGIN);
        url.searchParams.set('count', String(SAVED_FEED_PAGE_SIZE));
        if (cursor) url.searchParams.set('max_id', cursor);

        let response = await requestSavedFeedPage(url.href);
        // A rejected optional `count` parameter should not prevent the scan.
        if (response.status === 400 && url.searchParams.has('count')) {
          url.searchParams.delete('count');
          response = await requestSavedFeedPage(url.href);
        }
        // Try the legacy endpoint only when the modern route is genuinely absent.
        if ((response.status === 404 || response.status === 405) && endpointIndex === 0 && page === 0) {
          endpointIndex = 1;
          continue;
        }
        if (!response.ok) {
          const status = response.status;
          if (status === 401 || status === 403) {
            throw new Error(`Instagram returned ${status}. Refresh the page, make sure you're logged in, then try again.`);
          }
          if (status === 429) throw new Error('Instagram rate-limited the sync. Your imported posts have been saved; wait a little before continuing.');
          throw new Error(`Saved feed returned HTTP ${status}. Instagram may have changed its private endpoint.`);
        }

        let json;
        try { json = await response.json(); }
        catch (_) { throw new Error('Instagram returned an unreadable saved-feed response.'); }

        const items = getSavedFeedItems(json);
        const shape = describeFeedShape(json, items);
        if (!page) {
          totalReported = Number(json.num_results || json.total_count || json.total || 0) || 0;
          console.info('[IG Saved Sorter] Saved-feed response diagnostic:', {
            endpoint, httpStatus: response.status, contentType: response.headers.get('content-type'),
            rootKeys: shape.rootKeys, itemCount: items.length, firstItemKeys: shape.firstKeys,
            mediaKeys: shape.mediaKeys, ownerKeys: shape.ownerKeys, apiStatus: shape.status,
            identityCheck: (() => {
              const sample = items[0]?.media || items[0]?.media_or_ad?.media || items[0];
              const extractedId = extractLegacyMediaId(sample);
              return {
                strongIdPresent: Boolean(sample?.strong_id__),
                strongIdType: typeof sample?.strong_id__,
                strongIdLength: String(sample?.strong_id__ || '').length,
                legacyMediaIdFound: Boolean(extractedId),
                shortcodeDerived: Boolean(mediaIdToShortcode(extractedId)),
                fbidPresent: Boolean(sample?.fbid),
                mediaType: sample?.media_type ?? null,
                candidateRecognised: Boolean(getMediaCandidate(items[0]))
              };
            })()
          });
        }
        if (!items.length) {
          if (endpointIndex === 0 && page === 0) {
            endpointIndex = 1;
            updateStatus(`Instagram answered HTTP ${response.status}, but the primary route contained no readable items. Trying the alternate saved-feed route…`);
            continue;
          }
          const detail = shape.status ? ` API message: ${String(shape.status).slice(0, 140)}.` : '';
          throw new Error(`Instagram returned HTTP ${response.status}, but no saved-post list was found. Response fields: ${shape.rootKeys.join(', ') || '(none)'}.${detail} Check the browser console for “Saved-feed response diagnostic”.`);
        }

        const batch = captureSavedFeedBatch(items);
        if (batch.recognised === 0 && endpointIndex === 0 && page === 0) {
          endpointIndex = 1;
          updateStatus(`Instagram returned ${items.length} entries, but their fields did not match. Trying the alternate saved-feed route…`);
          continue;
        }
        if (batch.recognised === 0) {
          throw new Error(`Instagram returned ${items.length} entries, but none looked like saved posts the sorter can read. First item fields: ${shape.firstKeys.join(', ') || '(none)'}; media fields: ${shape.mediaKeys.join(', ') || '(none)'}; owner fields: ${shape.ownerKeys.join(', ') || '(none)'}. Check the browser console for the saved-feed diagnostic.`);
        }
        receivedItems += items.length;
        addedItems += batch.added;
        page++;

        // Save after every response page. This matters for a large save library
        // and means a later rate limit cannot discard previously imported data.
        saveDB();
        saveCreators();
        updateUIStats();
        refreshDropdowns();
        if (isPanelOpen()) renderResultsList();
        crawlerScanRenderedCards(6);
        scheduleVisibleThumbnailScan(250);

        const currentCount = Object.keys(savedStore).length;
        const expectedLabel = totalReported ? ` / ${totalReported.toLocaleString()}` : '';
        updateStatus(`Syncing saved posts · page ${page} · ${currentCount.toLocaleString()} stored · ${batch.received} received / ${batch.recognised} recognised${expectedLabel}`);

        const moreAvailable = json.more_available ?? json.moreAvailable;
        const nextCursor = String(json.next_max_id || json.nextMaxId || '');
        if (moreAvailable === false || !nextCursor || nextCursor === cursor) {
          completed = true;
          break;
        }
        cursor = nextCursor;
        if (!fullSyncCancelRequested) await delay(SAVED_FEED_PAGE_DELAY);
      }

      let previewResult = null;
      if (completed && !fullSyncCancelRequested) {
        previewResult = await hydrateSavedPostDetails();
      }

      const finalCount = Object.keys(savedStore).length;
      if (fullSyncCancelRequested) {
        updateStatus(`Sync paused · ${finalCount.toLocaleString()} posts safely saved. Click Sync Saved feed to continue.`);
      } else if (completed && finalCount > 0) {
        const previewSummary = previewResult
          ? (previewResult.rateLimited
            ? `Instagram rate-limited preview loading; ${previewResult.enriched.toLocaleString()} previews updated so far. Run sync again later to continue.`
            : `${previewResult.enriched.toLocaleString()} previews enriched.`)
          : 'Preview enrichment skipped.';
        updateStatus(`Sync complete · ${finalCount.toLocaleString()} saved posts in your library (${addedItems.toLocaleString()} new this run). ${previewSummary}`);
      } else if (completed) {
        updateStatus('Instagram returned an empty saved feed. No posts were imported. Check the browser console for the Saved-feed response diagnostic; the endpoint may be returning a different response or requiring a refreshed session.');
      } else {
        updateStatus(`Sync reached the ${SAVED_FEED_MAX_PAGES}-page safety limit · ${finalCount.toLocaleString()} posts stored. Run sync again to continue if more remain.`);
      }
      renderResultsList();
      updateUIStats();
    } catch (error) {
      console.error('[IG Saved Sorter] Full saved-post sync failed:', error);
      updateStatus(`${error.message || 'Sync failed.'} ${Object.keys(savedStore).length.toLocaleString()} posts remain saved locally.`);
    } finally {
      fullSyncRunning = false;
      fullSyncCancelRequested = false;
      crawlerFinish();
      if (button) {
        button.textContent = 'Sync Saved feed';
        button.classList.remove('igs-syncing');
        button.removeAttribute('aria-busy');
      }
    }
  }

  function backupCurrentPostStore() {
    try {
      GM_setValue(PRE_RESET_BACKUP_KEY, JSON.stringify({
        version: 'pre-clean-rebuild',
        backedUpAt: new Date().toISOString(),
        savedPosts: savedStore
      }));
      return true;
    } catch (error) {
      console.error('[IG Saved Sorter] Could not back up current saved posts:', error);
      return false;
    }
  }

  async function rebuildSavedLibrary() {
    if (fullSyncRunning) {
      fullSyncCancelRequested = true;
      updateStatus('Stopping the current sync before rebuilding…');
      return;
    }
    const oldCount = Object.keys(savedStore).length;
    const confirmed = window.confirm(
      `Clean rebuild from Instagram Saved only?\n\nThis will replace the current local list of ${oldCount.toLocaleString()} posts with a fresh download from the Saved collection. Old local entries (including any accidentally captured Likes) will be removed from the active library.\n\nYour current post database will be archived in Tampermonkey storage first. Your keyword rules and creator cache will be kept.`
    );
    if (!confirmed) return;

    const backedUp = backupCurrentPostStore();
    if (!backedUp && oldCount) {
      updateStatus('Could not archive the current library, so the clean rebuild was cancelled. Export your data and try again.');
      return;
    }

    savedStore = {};
    saveDB();
    updateUIStats();
    refreshDropdowns();
    renderResultsList();
    updateStatus(`Clean rebuild started · archived ${oldCount.toLocaleString()} previous entries · importing from Instagram Saved only…`);
    await syncAllSavedPosts();
  }

  function toggleFullSync() {
    if (fullSyncRunning) {
      fullSyncCancelRequested = true;
      updateStatus('Stopping after the current page…');
      return;
    }
    syncAllSavedPosts();
  }

  let thumbnailScanTimer = null;

  function scheduleVisibleThumbnailScan(delay = 500) {
    if (thumbnailScanTimer) window.clearTimeout(thumbnailScanTimer);
    thumbnailScanTimer = window.setTimeout(captureVisiblePostThumbnails, delay);
  }

  function isInstagramSavedSurface() {
    try {
      const host = String(window.location.hostname || '').toLowerCase();
      const path = String(window.location.pathname || '');
      return (host === 'instagram.com' || host.endsWith('.instagram.com')) && /(^|\/)saved(?:\/|$)/i.test(path);
    } catch (_) { return false; }
  }

  function captureVisiblePostThumbnails(options = {}) {
    thumbnailScanTimer = null;
    if (!isInstagramSavedSurface()) return 0;
    const main = getMainContent();
    if (!main) return 0;
    const anchors = main.querySelectorAll('a[href*="/p/"], a[href*="/reel/"], a[href*="/tv/"]');
    const mainRect = main.getBoundingClientRect();
    const centerX = Math.max(window.innerWidth * .18, Math.min(window.innerWidth * .88, mainRect.left + mainRect.width * .54));
    const centerY = Math.min(window.innerHeight * .52, Math.max(100, mainRect.top + Math.min(mainRect.height, window.innerHeight - mainRect.top) * .45));
    const ranked = [];
    let changed = 0;
    let examinedAnchors = 0;
    for (const anchor of anchors) {
      if (++examinedAnchors > 160) break;
      const href = anchor.getAttribute('href') || '';
      const match = href.match(/\/(p|reel|tv)\/([A-Za-z0-9_-]+)(?:\/|$)/i);
      if (!match) continue;
      const item = savedStore[match[2]];
      if (!item) continue;
      const image = anchor.querySelector('img,video');
      if (!image) continue;
      const rect = image.getBoundingClientRect();
      if (rect.width < 64 || rect.height < 64 || rect.right < 0 || rect.left > window.innerWidth || rect.bottom < 48 || rect.top > window.innerHeight - 24) continue;
      const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
      if (cx < window.innerWidth * .16 || cx > window.innerWidth * .90) continue;
      const thumbnail = image.tagName === 'IMG' ? safeMediaURL(image.currentSrc || image.src || image.getAttribute('src') || '') : '';
      if (thumbnail && item.thumbnailUrl !== thumbnail && !options.scanOnly) {
        item.thumbnailUrl = thumbnail;
        if (match[1].toLowerCase() === 'reel' && item.mediaType === 'image') item.mediaType = 'reel';
        changed++;
      }
      ranked.push({ anchor, image, rect: { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, width: rect.width, height: rect.height },
        item, score: Math.hypot(cx - centerX, cy - centerY), code: match[2] });
    }
    ranked.sort((a,b) => a.score - b.score);
    const scanCache = captureVisiblePostThumbnails.scanCache || (captureVisiblePostThumbnails.scanCache = new WeakMap());
    const now = Date.now();
    let crawlerScanned = 0;
    const maxScan = Math.max(1, Math.min(10, Number(options.limit) || 8));
    for (const candidate of ranked) {
      if (crawlerScanned >= maxScan) break;
      const last = scanCache.get(candidate.anchor) || 0;
      if (now - last < 5200) continue;
      scanCache.set(candidate.anchor, now);
      const label = candidate.item.username && candidate.item.username !== 'unknown' ? '@' + candidate.item.username : 'SAVED IMAGE';
      crawlerScanElement(candidate.image, label, { kind: 'image', focusU: .34 + ((crawlerScanned * .19) % .32), focusV: .32 + ((crawlerScanned * .21) % .34), savedGrid: true });
      crawlerScanned++;
    }
    if (changed) {
      saveDB();
      if (isPanelOpen()) renderResultsList();
      updateStatus(`Added ${changed.toLocaleString()} visual preview${changed === 1 ? '' : 's'} from the visible Saved feed.`);
    }
    return options.scanOnly ? crawlerScanned : changed;
  }

  function isSavedRequest(url) {
    // Capture only the dedicated Saved-feed endpoints. Do not infer Saved status
    // from GraphQL request text: Instagram reuses GraphQL for Likes, Explore,
    // recommendations and other surfaces, and broad matching caused pollution.
    try {
      const parsed = new URL(String(url || ''), IG_ORIGIN);
      const host = parsed.hostname.toLowerCase();
      if (!(host === 'instagram.com' || host.endsWith('.instagram.com'))) return false;
      const path = parsed.pathname.replace(/\/+$/, '').toLowerCase();
      return path === '/api/v1/feed/saved/posts' || path === '/api/v1/feed/saved';
    } catch (_) {
      return false;
    }
  }

  function installFetchCapture() {
    const nativeFetch = pageWindow.fetch;
    if (typeof nativeFetch !== 'function') return;
    origFetch = nativeFetch.bind(pageWindow);

    pageWindow.fetch = async function (...args) {
      const request = args[0];
      const url = typeof request === 'string' ? request : request?.url || '';
      const response = await nativeFetch.apply(this, args);
      try {
        if (response.ok && isSavedRequest(url)) {
          response.clone().json().then(extractSavedItems).catch(() => {});
        }
      } catch (error) {
        console.debug('[IG Saved Sorter] Fetch capture skipped:', error);
      }
      return response;
    };
  }

  function installXHRcapture() {
    const XHRConstructor = pageWindow.XMLHttpRequest;
    if (!XHRConstructor?.prototype) return;
    const nativeOpen = XHRConstructor.prototype.open;
    const nativeSend = XHRConstructor.prototype.send;

    XHRConstructor.prototype.open = function (method, url, ...rest) {
      this.__igSorterUrl = String(url || '');
      this.__igSorterMethod = method;
      return nativeOpen.call(this, method, url, ...rest);
    };

    XHRConstructor.prototype.send = function (body) {
      if (isSavedRequest(this.__igSorterUrl)) {
        this.addEventListener('load', function () {
          try {
            if (this.status >= 200 && this.status < 300 && this.responseType !== 'blob' && this.responseType !== 'arraybuffer') {
              const text = this.responseType === 'json' ? null : this.responseText;
              const payload = this.responseType === 'json' ? this.response : JSON.parse(text);
              extractSavedItems(payload);
            }
          } catch (_) {
            // Not JSON or an unsupported XHR response type.
          }
        }, { once: true });
      }
      return nativeSend.call(this, body);
    };
  }

  // -----------------------------
  // Horizontal saved-feed navigation
  // -----------------------------
  function isVisibleElement(element) {
    if (!element || !element.isConnected) return false;
    const rect = element.getBoundingClientRect();
    if (rect.width < 80 || rect.height < 60) return false;
    const style = window.getComputedStyle(element);
    return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity || 1) > 0;
  }

  function getMainContent() {
    return document.querySelector('[role="main"]') || document.querySelector('main') || document.body;
  }

  function findHorizontalScrollTarget() {
    const main = getMainContent();
    if (!main) return null;

    const candidates = [];
    const elements = [main, ...main.querySelectorAll('div, section, article, ul, ol')];
    for (const element of elements) {
      if (!isVisibleElement(element)) continue;
      const maxScroll = element.scrollWidth - element.clientWidth;
      if (maxScroll < 36 || element.clientWidth < 180) continue;
      if (element === document.body || element === document.documentElement) continue;

      const style = window.getComputedStyle(element);
      const overflowX = style.overflowX;
      if (!['auto', 'scroll', 'overlay', 'hidden'].includes(overflowX)) continue;

      const rect = element.getBoundingClientRect();
      const postLinkCount = element.querySelectorAll('a[href*="/p/"], a[href*="/reel/"], a[href*="/tv/"]').length;
      const imageCount = element.querySelectorAll('img, video').length;
      // Avoid horizontal navigation rails and unrelated toolbars where possible.
      if (!postLinkCount && imageCount < 4) continue;

      const score = (postLinkCount * 8) + (imageCount * 2) + Math.min(maxScroll / 100, 20) + Math.min(rect.width / 100, 10);
      candidates.push({ element, score, maxScroll });
    }

    candidates.sort((a, b) => b.score - a.score);
    return candidates[0]?.element || null;
  }

  function findNextArrowButton() {
    const main = getMainContent();
    if (!main) return null;
    const selectors = [
      'button[aria-label*="next" i]',
      '[role="button"][aria-label*="next" i]',
      'button[aria-label*="right" i]',
      '[role="button"][aria-label*="right" i]',
      'button[aria-label*="forward" i]',
      '[role="button"][aria-label*="forward" i]',
      'button[title*="next" i]',
      '[role="button"][title*="next" i]',
      'button[title*="right" i]',
      'button[data-testid*="next" i]'
    ];
    const matches = main.querySelectorAll(selectors.join(','));
    for (const button of matches) {
      if (!isVisibleElement(button)) continue;
      if (button.disabled || button.getAttribute('aria-disabled') === 'true') continue;
      const rect = button.getBoundingClientRect();
      if (rect.left < window.innerWidth * 0.35) continue;
      return button;
    }
    return null;
  }

  function advanceSavedFeed() {
    const target = findHorizontalScrollTarget();
    if (target) {
      const maxLeft = Math.max(0, target.scrollWidth - target.clientWidth);
      const currentLeft = target.scrollLeft;
      if (currentLeft < maxLeft - 8) {
        const distance = Math.max(240, Math.floor(target.clientWidth * AUTO_SCROLL_STEP_RATIO));
        target.scrollTo({ left: Math.min(maxLeft, currentLeft + distance), top: target.scrollTop, behavior: 'smooth' });
        scheduleVisibleThumbnailScan(750);
        return { attempted: true, detail: 'Moving horizontally through saved posts' };
      }
    }

    // Some Instagram saved collections use arrow-controlled paging instead of
    // a native overflow scroller. Click the visible forward control as a fallback.
    const nextButton = findNextArrowButton();
    if (nextButton) {
      nextButton.click();
      scheduleVisibleThumbnailScan(750);
      return { attempted: true, detail: 'Advanced with the Saved feed arrow' };
    }

    return { attempted: false, detail: 'No horizontal Saved feed scroller or forward arrow found' };
  }

  function getFeedFingerprint() {
    const main = getMainContent();
    if (!main) return 'no-main';
    const target = findHorizontalScrollTarget();
    const scrollState = target
      ? `${Math.round(target.scrollLeft)}:${target.scrollWidth}:${target.clientWidth}`
      : 'no-horizontal-scroll';
    const links = [...main.querySelectorAll('a[href*="/p/"], a[href*="/reel/"], a[href*="/tv/"]')]
      .map(anchor => anchor.getAttribute('href') || '')
      .filter(Boolean);
    const mediaState = links.length
      ? `${links.length}|${links.slice(0, 3).join(',')}|${links.slice(-3).join(',')}`
      : [...main.querySelectorAll('img, video')].slice(0, 6).map(media => media.getAttribute('src') || media.getAttribute('alt') || '').join('|');
    return `${scrollState}::${mediaState}`;
  }

  function setAutoScrollButtonState() {
    const button = getElement('igs-autoscroll');
    if (!button) return;
    button.textContent = autoScrollRunning ? 'Pause auto-scroll' : 'Auto-scroll';
    button.classList.toggle('igs-secondary', !autoScrollRunning);
    button.setAttribute('aria-pressed', String(autoScrollRunning));
  }

  function stopAutoScroll(message) {
    autoScrollRunning = false;
    if (autoScrollTimer) clearTimeout(autoScrollTimer);
    autoScrollTimer = null;
    autoScrollStalledRounds = 0;
    setAutoScrollButtonState();
    crawlerFinish();
    if (message) updateStatus(message);
  }

  function toggleAutoScroll() {
    if (autoScrollRunning) {
      stopAutoScroll(`Auto-scroll paused · ${Object.keys(savedStore).length.toLocaleString()} posts captured`);
      return;
    }

    autoScrollRunning = true;
    autoScrollStalledRounds = 0;
    crawlerStart('AUTO-SCROLL SAVED FEED');
    setAutoScrollButtonState();
    updateStatus('Auto-scroll running · looking for the horizontal Saved feed');

    let previousFingerprint = getFeedFingerprint();
    const step = () => {
      if (!autoScrollRunning) return;
      const result = advanceSavedFeed();
      autoScrollTimer = window.setTimeout(() => {
        if (!autoScrollRunning) return;
        const nextFingerprint = getFeedFingerprint();
        const actuallyChanged = nextFingerprint !== previousFingerprint;
        previousFingerprint = nextFingerprint;

        // A click alone is not proof that the carousel moved. Verify the scroll
        // position or visible saved-post links changed before continuing.
        if (actuallyChanged) autoScrollStalledRounds = 0;
        else autoScrollStalledRounds++;

        if (autoScrollStalledRounds >= 2) {
          stopAutoScroll(`Stopped at the end of the horizontal feed · ${Object.keys(savedStore).length.toLocaleString()} posts captured`);
          return;
        }

        if (result.attempted && actuallyChanged) {
          updateStatus(`${result.detail} · ${Object.keys(savedStore).length.toLocaleString()} posts captured`);
        } else {
          updateStatus('No horizontal movement detected · checking once more…');
        }
        step();
      }, AUTO_SCROLL_INTERVAL);
    };

    step();
  }

  // -----------------------------
  // Optional creator bio enrichment
  // -----------------------------
  function sleep(milliseconds) {
    return new Promise(resolve => window.setTimeout(resolve, milliseconds));
  }

  async function processCreatorBioQueue() {
    const button = getElement('igs-fetch-bios');
    if (bioQueueRunning) {
      bioQueueRunning = false;
      if (button) button.textContent = 'Fetch creator details';
      crawlerFinish();
      updateStatus('Creator lookup paused.');
      return;
    }

    const uncachedUsers = Object.values(creatorCache).filter(creator => !creator.fetched);
    if (!uncachedUsers.length) {
      updateStatus('All captured creators already have cached profile details.');
      return;
    }

    bioQueueRunning = true;
    crawlerStart('ENRICH CREATOR DETAILS');
    if (button) button.textContent = 'Pause profile lookup';
    let fetched = 0;
    let failed = 0;
    let rateLimited = false;

    try {
      for (let index = 0; index < uncachedUsers.length; index++) {
        if (!bioQueueRunning) break;
        const creator = uncachedUsers[index];
        updateStatus(`Profile ${index + 1}/${uncachedUsers.length} · @${creator.username}`);

        try {
          const response = await origFetch(`${IG_ORIGIN}/api/v1/users/web_profile_info/?username=${encodeURIComponent(creator.username)}`, {
            credentials: 'include',
            headers: { 'x-ig-app-id': '936619743392459' }
          });

          if (response.status === 429) {
            rateLimited = true;
            bioQueueRunning = false;
            break;
          }
          if (!response.ok) {
            failed++;
          } else {
            const json = await response.json();
            const user = json?.data?.user;
            if (!user) {
              failed++;
            } else {
              creatorCache[creator.username] = {
                username: creator.username,
                fullName: String(user.full_name || creator.fullName || ''),
                bio: String(user.biography || ''),
                niche: String(user.category_name || ''),
                fetched: true
              };
              fetched++;

              // Re-evaluate all posts from this creator, not just Miscellaneous ones,
              // because new profile context can improve an existing classification.
              for (const item of Object.values(savedStore)) {
                if (item.username === creator.username) {
                  const classification = classifyPostLocally(item);
                  item.category = classification.category;
                  item.subcategory = classification.subcategory;
                }
              }
              saveCreators();
              saveDB();
              updateUIStats();
            }
          }
        } catch (error) {
          failed++;
          console.warn('[IG Saved Sorter] Creator profile lookup failed:', creator.username, error);
        }

        // Keep a deliberate delay even for errors or unavailable profiles.
        if (bioQueueRunning && index < uncachedUsers.length - 1) await sleep(3000);
      }
    } finally {
      const wasPaused = !bioQueueRunning && !rateLimited;
      bioQueueRunning = false;
      if (button) button.textContent = 'Fetch creator details';
      updateUIStats();
      refreshDropdowns();
      renderResultsList();
      crawlerScanRenderedCards(8);
      crawlerFinish();

      if (rateLimited) {
        updateStatus(`Instagram rate-limited profile lookup. Paused safely · ${fetched} fetched · ${failed} failed`);
      } else if (wasPaused) {
        updateStatus(`Profile lookup paused · ${fetched} fetched · ${failed} failed`);
      } else {
        updateStatus(`Profile lookup finished · ${fetched} fetched · ${failed} unavailable`);
      }
    }
  }

  // -----------------------------
  // UI: isolated premium glass panel
  // -----------------------------
  function injectUI() {
    if (document.getElementById('ig-sorter-root') || !document.body) return;

    uiHost = document.createElement('div');
    uiHost.id = 'ig-sorter-root';
    uiHost.style.position = 'relative';
    uiHost.style.zIndex = '2147483647';
    document.body.appendChild(uiHost);
    ui = uiHost.attachShadow({ mode: 'open' });

    ui.innerHTML = `
      <style>
        :host { all: initial; color-scheme: dark; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
        *, *::before, *::after { box-sizing: border-box; }
        button, input, select { font: inherit; }
        #igs-toggle {
          position: fixed; right: 20px; bottom: 20px; z-index: 2147483647;
          display: inline-flex; align-items: center; gap: 9px;
          min-height: 40px; padding: 9px 12px;
          border: 1px solid #414141; border-radius: 2px;
          color: #f4f4f5; background: rgba(13,13,13,.97);
          backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
          box-shadow: 0 8px 24px rgba(0,0,0,.42);
          font: 600 11px/1.1 Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          letter-spacing: .005em; cursor: pointer;
          transition: background .14s ease, border-color .14s ease, transform .14s ease;
        }
        #igs-toggle:hover { background: #202020; border-color: #777; transform: translateY(-1px); }
        #igs-toggle:focus-visible, .igs-btn:focus-visible, .igs-tab:focus-visible,
        .igs-input:focus-visible, .igs-select:focus-visible, .igs-icon-btn:focus-visible {
          outline: 2px solid #f4f4f5; outline-offset: 2px;
        }
        .igs-mark { width: 21px; height: 21px; display: grid; place-items: center; border: 1px solid #696969; border-radius: 0; color: #f4f4f5; background: #111; }
        .igs-mark svg { width: 20px; height: 20px; display: block; }
        #igs-count { min-width: 22px; padding: 3px 5px; border: 1px solid #3d3d3d; border-radius: 2px; color: #f4f4f5; background: #202020; text-align: center; font-size: 10px; font-weight: 550; font-variant-numeric: tabular-nums; }
        #igs-panel {
          position: fixed; right: 20px; bottom: 70px; z-index: 2147483647;
          display: none; flex-direction: column; width: min(430px, calc(100vw - 24px));
          max-height: min(700px, calc(100vh - 88px)); overflow: hidden;
          color: #f4f4f5; background: rgba(12,12,12,.985);
          border: 1px solid #3a3a3a; border-radius: 2px;
          box-shadow: 0 22px 64px rgba(0,0,0,.56);
          backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
          font: 12px/1.45 Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }
        #igs-panel.igs-open { display: flex; animation: igs-enter .16s ease both; }
        @keyframes igs-enter { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
        .igs-header { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 15px 16px 13px; border-bottom: 1px solid #292929; }
        .igs-brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
        .igs-brandmark { display: grid; place-items: center; flex: 0 0 34px; width: 34px; height: 34px; border-radius: 0; color: #f4f4f5; background: transparent; border: 1px solid #4b4b4b; }
        .igs-brandmark svg { width: 32px; height: 32px; display: block; }
        .igs-title { margin: 0; color: #f5f5f5; font-size: 12px; font-weight: 650; letter-spacing: -.015em; }
        .igs-subtitle { margin-top: 2px; color: #929292; font-size: 9px; letter-spacing: .025em; }
        .igs-header-right { display: flex; align-items: center; gap: 9px; }
        #igs-stats { color: #a1a1aa; font-size: 9px; white-space: nowrap; font-variant-numeric: tabular-nums; }
        .igs-icon-btn { display: grid; place-items: center; width: 28px; height: 28px; padding: 0; border: 1px solid #383838; border-radius: 2px; background: #171717; color: #d4d4d8; font-size: 17px; cursor: pointer; }
        .igs-icon-btn:hover { background: #252525; color: #fff; border-color: #666; }
        .igs-tabs { display: flex; gap: 18px; padding: 0 16px; border-bottom: 1px solid #292929; }
        .igs-tab { position: relative; padding: 12px 1px 11px; border: 0; border-radius: 0; background: transparent; color: #929292; font-size: 10px; font-weight: 550; cursor: pointer; transition: color .14s ease; }
        .igs-tab:hover { color: #f4f4f5; }
        .igs-tab.active { color: #f4f4f5; background: transparent; }
        .igs-tab.active::after { content: ""; position: absolute; bottom: -1px; left: 0; right: 0; height: 2px; border-radius: 0; background: #f4f4f5; }
        .igs-body { min-height: 0; padding: 14px 15px 15px; overflow: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: #4a4a4a transparent; }
        .igs-row { display: flex; align-items: center; gap: 7px; margin-bottom: 9px; }
        .igs-row.wrap { flex-wrap: wrap; }
        .igs-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 32px; padding: 7px 10px; border: 1px solid #555; border-radius: 2px; color: #f4f4f5; background: #202020; font-size: 10px; font-weight: 600; white-space: nowrap; cursor: pointer; transition: background .14s ease, border-color .14s ease, color .14s ease; }
        .igs-btn:hover { background: #2a2a2a; border-color: #777; }
        .igs-btn:active { transform: translateY(1px); }
        .igs-btn.igs-secondary { color: #d4d4d8; border-color: #393939; background: #141414; }
        .igs-btn.igs-secondary:hover { color: #fff; background: #202020; border-color: #666; }
        .igs-btn.igs-danger { color: #d4d4d8; border-color: #4b4b4b; background: #181818; }
        .igs-btn.igs-danger:hover { color: #fff; border-color: #8a8a8a; background: #262626; }
        .igs-input, .igs-select { width: 100%; min-width: 0; height: 35px; padding: 0 10px; color: #f4f4f5; border: 1px solid #393939; border-radius: 2px; background: #111; font-size: 10px; outline: none; }
        .igs-input::placeholder { color: #777; }
        .igs-input:focus, .igs-select:focus { border-color: #858585; background: #151515; }
        .igs-select { color-scheme: dark; flex: 1; }
        .igs-search-wrap { position: relative; flex: 1; }
        .igs-search-wrap .igs-input { padding-left: 31px; }
        .igs-search-icon { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); color: #858585; font-size: 13px; pointer-events: none; }
        .igs-overview { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1px; margin: 12px 0 13px; border: 1px solid #303030; background: #303030; }
        .igs-metric { padding: 10px 11px; background: #111; border: 0; border-radius: 0; }
        .igs-metric-value { display: block; color: #f4f4f5; font-size: 17px; font-weight: 580; letter-spacing: -.04em; font-variant-numeric: tabular-nums; }
        .igs-metric-label { display: block; margin-top: 3px; color: #929292; font-size: 9px; letter-spacing: .015em; }
        .igs-section-label { display: flex; align-items: center; justify-content: space-between; margin: 16px 1px 8px; color: #d4d4d8; font-size: 9px; font-weight: 650; letter-spacing: .09em; text-transform: uppercase; }
        #igs-result-count { color: #929292; font-size: 9px; letter-spacing: 0; text-transform: none; font-weight: 450; }
        #igs-results { display: flex; flex-direction: column; gap: 1px; border: 1px solid #2c2c2c; background: #2c2c2c; }
        .igs-card { display: flex; flex-direction: column; gap: 6px; padding: 11px 12px; border: 0; border-radius: 0; background: #111; transition: background .14s ease; }
        .igs-card:hover { background: #181818; }
        .igs-card-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
        .igs-badge { display: inline-flex; max-width: 78%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 3px 6px; border: 1px solid #383838; border-radius: 2px; color: #e4e4e7; background: #1b1b1b; font-size: 9px; font-weight: 550; }
        .igs-badge.misc { color: #a1a1aa; background: #151515; }
        .igs-post-link { flex: 0 0 auto; color: #d4d4d8; text-decoration: none; font-size: 9px; font-weight: 600; }
        .igs-post-link:hover { color: #fff; text-decoration: underline; text-underline-offset: 3px; }
        .igs-creator { color: #f0f0f0; font-size: 10px; font-weight: 600; }
        .igs-creator-meta { color: #929292; font-size: 9px; font-weight: 450; }
        .igs-caption { overflow: hidden; color: #b4b4b8; font-size: 10px; line-height: 1.45; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow-wrap: anywhere; }
        .igs-move-menu { margin-top: 2px; border-top: 1px solid #292929; padding-top: 6px; }
        .igs-move-menu summary { color: #a1a1aa; font-size: 9px; cursor: pointer; list-style: none; display: flex; justify-content: space-between; align-items: center; }
        .igs-move-menu summary::-webkit-details-marker { display: none; }
        .igs-move-menu summary::after { content: '+'; color: #d4d4d8; font-size: 13px; }
        .igs-move-menu[open] summary::after { content: '−'; }
        .igs-move-form { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; padding-top: 8px; }
        .igs-move-form .igs-select { height: 30px; font-size: 9px; }
        .igs-move-actions { grid-column: 1 / -1; display: flex; gap: 6px; }
        .igs-move-actions .igs-btn { min-height: 28px; padding: 5px 8px; font-size: 9px; }
        .igs-override-note { color: #d4d4d8; font-size: 8px; letter-spacing: .02em; }
        .igs-empty { padding: 25px 12px; text-align: center; color: #a1a1aa; border: 1px dashed #3b3b3b; border-radius: 2px; font-size: 10px; background: #111; }
        #igs-show-more { width: 100%; margin-top: 9px; }
        .igs-note { margin: 4px 1px 12px; color: #a1a1aa; font-size: 10px; line-height: 1.55; }
        .igs-tax-card { margin-bottom: 9px; padding: 11px; border: 1px solid #333; border-radius: 2px; background: #111; }
        .igs-tax-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
        .igs-tax-name { min-width: 0; color: #f1f1f1; font-size: 11px; font-weight: 650; overflow-wrap: anywhere; }
        .igs-tax-actions { display: flex; gap: 5px; flex: 0 0 auto; }
        .igs-sub-card { margin-top: 8px; padding: 9px; border: 1px solid #292929; border-radius: 2px; background: #0c0c0c; }
        .igs-sub-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 7px; }
        .igs-sub-name { color: #d4d4d8; font-size: 10px; font-weight: 620; }
        .igs-kw-list { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 7px; }
        .igs-kw-tag { display: inline-flex; align-items: center; gap: 5px; max-width: 100%; padding: 3px 6px; border: 1px solid #333; border-radius: 2px; color: #c4c4c7; background: #191919; font-size: 9px; overflow-wrap: anywhere; }
        .igs-kw-remove { padding: 0; border: 0; color: #a1a1aa; background: transparent; font-size: 13px; line-height: 1; cursor: pointer; }
        .igs-kw-remove:hover { color: #fff; }
        .igs-inline-form { display: flex; gap: 6px; }
        .igs-inline-form .igs-input { height: 30px; }
        .igs-inline-form .igs-btn { min-height: 30px; padding: 5px 8px; }
        #igs-status { display: flex; align-items: center; gap: 8px; min-height: 37px; padding: 8px 15px; border-top: 1px solid #292929; color: #a1a1aa; font-size: 9px; line-height: 1.45; }
        .igs-status-dot { flex: 0 0 5px; width: 5px; height: 5px; border-radius: 0; background: #bdbdbd; box-shadow: none; }
        .igs-btn.igs-syncing { border-color: #8a8a8a; background: #292929; color: #fff; }
        @media (max-width: 560px) {
          #igs-toggle { right: 12px; bottom: 12px; }
          #igs-panel { right: 8px; bottom: 62px; width: calc(100vw - 16px); max-height: calc(100vh - 76px); }
          .igs-header { padding: 13px 12px 11px; }
          .igs-body { padding: 11px; }
          .igs-row.primary-actions { display: grid; grid-template-columns: 1fr 1fr; }
          .igs-row.primary-actions .igs-btn { width: 100%; }
          #igs-stats { max-width: 118px; white-space: normal; text-align: right; }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; scroll-behavior: auto !important; }
        }

        /* Sift v3.11.20 — corrected control rhythm and responsive spacing */
        #igs-toggle { min-height: 43px; padding: 10px 15px; border-radius: 5px; gap: 10px; }
        #igs-panel { width: min(468px, calc(100vw - 28px)); border-radius: 7px; }
        .igs-header { padding: 18px 20px 16px; gap: 14px; }
        .igs-tabs { padding: 0 20px; gap: 23px; }
        .igs-body { padding: 18px 20px 22px; }
        .igs-row { gap: 9px; margin-bottom: 12px; }
        .igs-btn { min-height: 36px; padding: 8px 12px; border-radius: 4px; }
        .igs-input,.igs-select { height: 38px; padding: 0 12px; border-radius: 4px; }
        .igs-icon-btn { width: 32px; height: 32px; border-radius: 4px; }
        #igs-status { min-height: 42px; padding: 10px 20px; }
        @media (max-width: 520px) { #igs-panel { right: 10px; bottom: 66px; width: calc(100vw - 20px); max-height: calc(100vh - 78px); } .igs-header,.igs-body { padding-left: 15px; padding-right: 15px; } .igs-tabs { padding-left: 15px; padding-right: 15px; } }
      </style>

      <button id="igs-toggle" type="button" aria-expanded="false" aria-controls="igs-panel">
        <span class="igs-mark" aria-hidden="true"><svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="square" stroke-linejoin="miter"><path d="M14.5 14.5 8.5 8 4 7 2 3M13 18 7 14 3 15 1.5 12M13 22 7 26 3 25 1.5 29M15 25 10 32 5 33 3.5 37M25.5 14.5 31.5 8 36 7 38 3M27 18 33 14 37 15 38.5 12M27 22 33 26 37 25 38.5 29M25 25 30 32 35 33 36.5 37"/><path d="M15 12 25 12 29 18 26 26 14 26 11 18Z"/><path d="M14 26 11 30 20 35 29 30 26 26"/><path d="M17 14.5 20 12.5 23 14.5M17 25 20 27.5 23 25"/><rect x="18.35" y="16" width="3.3" height="6.5"/><path d="M14 18H10M26 18H30"/></g><g><circle cx="2" cy="3" r="1.3" fill="#ff304f"/><circle cx="38" cy="3" r="1.3" fill="#65eaff"/><circle cx="1.5" cy="29" r="1.2" fill="#bdff46"/><circle cx="38.5" cy="29" r="1.2" fill="#65eaff"/></g></svg></span><span>Sift</span><span id="igs-count">0</span>
      </button>

      <section id="igs-panel" role="dialog" aria-label="Sift library controls" aria-modal="false">
        <header class="igs-header">
          <div class="igs-brand">
            <div class="igs-brandmark" aria-hidden="true"><svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="square" stroke-linejoin="miter"><path d="M14.5 14.5 8.5 8 4 7 2 3M13 18 7 14 3 15 1.5 12M13 22 7 26 3 25 1.5 29M15 25 10 32 5 33 3.5 37M25.5 14.5 31.5 8 36 7 38 3M27 18 33 14 37 15 38.5 12M27 22 33 26 37 25 38.5 29M25 25 30 32 35 33 36.5 37"/><path d="M15 12 25 12 29 18 26 26 14 26 11 18Z"/><path d="M14 26 11 30 20 35 29 30 26 26"/><path d="M17 14.5 20 12.5 23 14.5M17 25 20 27.5 23 25"/><rect x="18.35" y="16" width="3.3" height="6.5"/><path d="M14 18H10M26 18H30"/></g><g><circle cx="2" cy="3" r="1.3" fill="#ff304f"/><circle cx="38" cy="3" r="1.3" fill="#65eaff"/><circle cx="1.5" cy="29" r="1.2" fill="#bdff46"/><circle cx="38.5" cy="29" r="1.2" fill="#65eaff"/></g></svg></div>
            <div>
              <div class="igs-title">Sift</div>
              <div class="igs-subtitle">PIP / PERSONAL LIBRARY</div>
            </div>
          </div>
          <div class="igs-header-right">
            <span id="igs-stats">0 sorted · 0 to review</span>
            <button class="igs-icon-btn" id="igs-close" type="button" aria-label="Close panel" title="Close">×</button>
          </div>
        </header>

        <nav class="igs-tabs" aria-label="Sorter sections">
          <button class="igs-tab active" data-tab="browse" type="button">Your saves</button>
          <button class="igs-tab" data-tab="categories" type="button">Categories & rules</button>
        </nav>

        <div class="igs-body" id="igs-tab-browse">
          <div class="igs-row wrap primary-actions">
            <button class="igs-btn" id="igs-open-library" type="button">Open library ↗</button>
            <button class="igs-btn igs-secondary" id="igs-sync-all" type="button">Sync Saved feed</button>
            <button class="igs-btn igs-danger" id="igs-rebuild-saved" type="button">Clean rebuild</button>
            <button class="igs-btn igs-secondary" id="igs-autoscroll" type="button" aria-pressed="false">Auto-scroll</button>
            <button class="igs-btn igs-secondary" id="igs-fetch-bios" type="button">Fetch creator details</button>
            <button class="igs-btn" id="igs-resort-all" type="button">Re-classify all</button>
            <button class="igs-btn igs-secondary" id="igs-export" type="button">Export data</button>
          </div>

          <div class="igs-overview">
            <div class="igs-metric"><span class="igs-metric-value" id="igs-total-metric">0</span><span class="igs-metric-label">Saved posts</span></div>
            <div class="igs-metric"><span class="igs-metric-value" id="igs-sorted-metric">0</span><span class="igs-metric-label">Categorised</span></div>
            <div class="igs-metric"><span class="igs-metric-value" id="igs-creator-metric">0</span><span class="igs-metric-label">Creator profiles</span></div>
          </div>

          <div class="igs-row">
            <select class="igs-select" id="igs-filter-cat" aria-label="Filter category"><option value="ALL">All categories</option></select>
            <select class="igs-select" id="igs-filter-sub" aria-label="Filter subcategory"><option value="ALL">All subcategories</option></select>
          </div>
          <div class="igs-row">
            <label class="igs-search-wrap">
              <span class="igs-search-icon">⌕</span>
              <input class="igs-input" id="igs-search" type="search" placeholder="Search creators, captions, hashtags…" autocomplete="off" />
            </label>
          </div>

          <div class="igs-section-label"><span>Your saved posts</span><span id="igs-result-count">0 results</span></div>
          <div id="igs-results" aria-live="polite"></div>
          <button class="igs-btn igs-secondary" id="igs-show-more" type="button" hidden>Show more posts</button>
        </div>

        <div class="igs-body" id="igs-tab-categories" style="display:none">
          <div class="igs-row">
            <input class="igs-input" id="igs-new-cat" type="text" maxlength="48" placeholder="Create a category…" />
            <button class="igs-btn" id="igs-add-cat" type="button">Add category</button>
          </div>
          <p class="igs-note">Rules are matched against post captions, hashtags and optional creator profile details. Stronger signals receive more weight. Posts without a match are placed in Miscellaneous.</p>
          <div id="igs-tax-editor"></div>
        </div>

        <footer id="igs-status" role="status"><span class="igs-status-dot"></span><span id="igs-status-text">Choose “Sync all saves” to import your posts, then load thumbnails and captions from Instagram media details.</span></footer>
      </section>
    `;

    const crawlerHeader = ui.querySelector('.igs-header-right');
    if (crawlerHeader && getCrawlerAPI()) getCrawlerAPI().mountToggle(crawlerHeader);

    bindUIEvents();
    updateUIStats();
    refreshDropdowns();
    renderResultsList();
  }

  function bindUIEvents() {
    const toggle = getElement('igs-toggle');
    const panel = getElement('igs-panel');
    toggle.addEventListener('click', () => setPanelOpen(!panel.classList.contains('igs-open')));
    getElement('igs-close').addEventListener('click', () => setPanelOpen(false));

    ui.querySelectorAll('.igs-tab').forEach(tab => {
      tab.addEventListener('click', () => switchTab(tab.dataset.tab));
    });

    getElement('igs-open-library').addEventListener('click', openSavedLibrary);
    getElement('igs-sync-all').addEventListener('click', toggleFullSync);
    getElement('igs-rebuild-saved').addEventListener('click', rebuildSavedLibrary);
    getElement('igs-autoscroll').addEventListener('click', toggleAutoScroll);
    getElement('igs-fetch-bios').addEventListener('click', processCreatorBioQueue);
    getElement('igs-resort-all').addEventListener('click', () => {
      const count = sortAllPosts(false);
      updateStatus(`Re-classified ${count.toLocaleString()} posts using your current collections and keyword rules.`);
    });
    getElement('igs-export').addEventListener('click', exportSavedData);

    getElement('igs-filter-cat').addEventListener('change', event => {
      selectedCategory = event.target.value;
      selectedSubcategory = 'ALL';
      visibleResultLimit = MAX_RESULTS_PER_RENDER;
      refreshDropdowns();
      renderResultsList();
    });
    getElement('igs-filter-sub').addEventListener('change', event => {
      selectedSubcategory = event.target.value;
      visibleResultLimit = MAX_RESULTS_PER_RENDER;
      renderResultsList();
    });
    getElement('igs-search').addEventListener('input', event => {
      searchQuery = event.target.value.trim().toLowerCase();
      visibleResultLimit = MAX_RESULTS_PER_RENDER;
      renderResultsList();
    });
    getElement('igs-show-more').addEventListener('click', () => {
      visibleResultLimit += MAX_RESULTS_PER_RENDER;
      renderResultsList();
    });
    getElement('igs-results').addEventListener('change', handlePostMoveSelectChange);
    getElement('igs-results').addEventListener('click', handlePostMoveAction);

    getElement('igs-add-cat').addEventListener('click', addCategory);
    getElement('igs-new-cat').addEventListener('keydown', event => {
      if (event.key === 'Enter') addCategory();
    });
    getElement('igs-tax-editor').addEventListener('click', handleTaxonomyAction);

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && isPanelOpen()) setPanelOpen(false);
    });
  }

  function setPanelOpen(open) {
    const panel = getElement('igs-panel');
    const toggle = getElement('igs-toggle');
    if (!panel || !toggle) return;
    panel.classList.toggle('igs-open', Boolean(open));
    toggle.setAttribute('aria-expanded', String(Boolean(open)));
    if (open) {
      refreshDropdowns();
      renderResultsList();
    }
  }

  function isPanelOpen() {
    return Boolean(getElement('igs-panel')?.classList.contains('igs-open'));
  }

  function switchTab(tabName) {
    const browse = getElement('igs-tab-browse');
    const categories = getElement('igs-tab-categories');
    if (!browse || !categories) return;
    const showCategories = tabName === 'categories';
    browse.style.display = showCategories ? 'none' : 'block';
    categories.style.display = showCategories ? 'block' : 'none';
    ui.querySelectorAll('.igs-tab').forEach(tab => tab.classList.toggle('active', tab.dataset.tab === tabName));
    if (showCategories) renderTaxonomyEditor();
  }

  function exportSavedData() {
    const backup = {
      version: 3,
      exportedAt: new Date().toISOString(),
      savedPosts: savedStore,
      creators: creatorCache,
      rules
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = `instagram-saved-sorter-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    updateStatus(`Exported a local backup of ${Object.keys(savedStore).length.toLocaleString()} saved posts.`);
  }

  const LIBRARY_VIEWER_HTML = "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\"><meta name=\"sift-version\" content=\"3.11.22\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"color-scheme\" content=\"dark\">\n<title>Sift — Your library</title><meta name=\"theme-color\" content=\"#080808\"><meta name=\"description\" content=\"A local visual library for your Instagram saves, with three coordinated procedural companions and continuous data foraging.\">\n<style>\n:root{color-scheme:dark;--bg:#0b0b0d;--sidebar:#0e0e10;--surface:#141416;--surface-raised:#1c1c1f;--surface-soft:#242428;--text:#f1f3ee;--muted:#a1a1aa;--quiet:#71717a;--sage:#e4e4e7;--sage-2:#fafafa;--line:rgba(235,241,232,.085);--line-2:rgba(235,241,232,.14);--radius:2px;--shadow:0 20px 54px rgba(0,0,0,.32)}\n*{box-sizing:border-box}html{background:var(--bg);scroll-behavior:smooth}body{margin:0;background:var(--bg);color:var(--text);font:14px/1.45 Inter,-apple-system,BlinkMacSystemFont,\"Segoe UI\",Roboto,Helvetica,Arial,sans-serif;letter-spacing:-.01em}button,input,select{font:inherit}button{color:inherit}\n.app{min-height:100vh;display:grid;grid-template-columns:258px minmax(0,1fr)}\n.sidebar{height:100vh;position:sticky;top:0;display:flex;flex-direction:column;overflow:hidden;padding:25px 15px 17px;background:#0b0b0c;border-right:1px solid var(--line);z-index:10}\n.brand{height:47px;display:flex;align-items:center;gap:11px;padding:0 10px;margin-bottom:34px}.brand-mark{width:34px;height:34px;border-radius:0;background:transparent;color:#f1f1f1;border:1px solid rgba(255,255,255,.17);display:grid;place-items:center}.brand-mark svg{width:31px;height:31px;display:block;overflow:visible}.brand-name{font-size:16px;font-weight:720;letter-spacing:-.055em}.brand-sub{font-size:9px;color:var(--quiet);letter-spacing:.115em;text-transform:uppercase;margin-top:1px}\n.nav-caption{font-size:9px;font-weight:680;text-transform:uppercase;letter-spacing:.13em;color:#a1a1aa;padding:0 11px;margin:0 0 9px}.nav-list{display:grid;gap:5px;margin-bottom:26px;flex:0 0 auto}.nav-item{height:43px;min-width:0;width:100%;display:flex;align-items:center;gap:11px;padding:0 12px;background:none;border:0;border-radius:2px;color:#a1a1aa;text-align:left;font-size:12px;cursor:pointer;transition:background-color .16s,color .16s}.nav-item:hover{background:rgba(255,255,255,.04);color:#f1f3ee}.nav-item.active{background:#18181b;color:#fafafa;box-shadow:inset 2px 0 #fafafa}.nav-item.active .nav-icon{color:#fafafa}.nav-icon{width:17px;height:17px;color:#a1a1aa;display:grid;place-items:center;font-size:15px}.nav-name{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.nav-count{flex:0 0 auto;margin-left:8px;padding-left:3px;font-size:10px;color:#a1a1aa;font-variant-numeric:tabular-nums}.collection-nav{display:grid;align-content:start;gap:5px;overflow-y:auto;overflow-x:hidden;min-height:0;flex:1 1 auto;padding:0 3px 10px 0;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#3f3f46 transparent}.collection-nav .nav-item{height:40px;min-height:40px;font-size:11px}.collection-nav .nav-icon{width:15px;flex:0 0 15px;font-size:12px}.sidebar-foot{flex:0 0 auto;margin-top:12px;border-top:1px solid var(--line);padding:16px 10px 0;color:#a1a1aa;font-size:10px;line-height:1.6}.privacy-dot{width:6px;height:6px;border-radius:50%;background:#e4e4e7;display:inline-block;margin-right:6px;vertical-align:1px}\n.main{min-width:0;max-width:1700px;width:100%;margin:0 auto;padding:0 clamp(28px,4vw,64px) 70px}.topbar{height:67px;border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;gap:20px}.breadcrumb{color:#a1a1aa;font-size:11px}.top-right{display:flex;align-items:center;gap:12px}.sync{display:inline-flex;align-items:center;gap:7px;color:#a1a1aa;font-size:10px}.sync-dot{width:6px;height:6px;background:#e4e4e7;border-radius:50%;box-shadow:0 0 0 3px rgba(244,244,245,.08)}.top-count{font-size:10px;color:#e4e4e7;background:#111113;border:1px solid var(--line);border-radius:2px;padding:6px 10px;font-variant-numeric:tabular-nums}.top-avatar{width:30px;height:30px;border-radius:2px;background:transparent;border:1px solid rgba(255,255,255,.16);display:grid;place-items:center;color:#f4f4f5;font-size:10px;font-weight:700}.top-avatar svg{width:28px;height:28px;display:block}\n.intro{padding:36px 0 28px;display:flex;align-items:flex-end;justify-content:space-between;gap:24px}.intro-copy{max-width:680px}.eyebrow{font-size:9px;color:#d4d4d8;font-weight:700;letter-spacing:.16em;text-transform:uppercase;margin-bottom:11px}.intro h1{font-size:clamp(35px,4.2vw,53px);line-height:1.03;letter-spacing:-.065em;font-weight:650;margin:0;color:#f1f3ee}.intro p{font-size:13px;color:#a1a1aa;margin:12px 0 0;max-width:470px;line-height:1.6}.intro-stats{display:flex;align-items:flex-end;gap:13px;padding:0 3px 4px}.stat strong{font-size:19px;display:block;font-weight:550;letter-spacing:-.055em;font-variant-numeric:tabular-nums}.stat span{font-size:9px;color:#a1a1aa;text-transform:uppercase;letter-spacing:.11em}.stat-divider{height:33px;width:1px;background:var(--line-2);margin-bottom:2px}\n.search-row{display:flex;align-items:center;gap:10px;margin-bottom:32px}.search-box{height:42px;position:relative;flex:1;max-width:520px}.search-icon{position:absolute;left:14px;top:50%;transform:translateY(-50%);color:#a1a1aa;font-size:16px}.search{width:100%;height:100%;border:1px solid rgba(255,255,255,.13);border-radius:2px;padding:0 42px 0 39px;background:#141416;color:var(--text);outline:0;font-size:12px}.search:focus{border-color:rgba(255,255,255,.3);background:#18181b}.search::placeholder{color:#a1a1aa}.keyhint{position:absolute;right:11px;top:50%;transform:translateY(-50%);font-size:9px;color:#a1a1aa;border:1px solid var(--line);border-radius:5px;padding:2px 5px}.filter-btn,.sort-select{height:40px;border:1px solid var(--line);background:#141416;color:#d4d4d8;border-radius:2px;padding:0 12px;font-size:11px;cursor:pointer}.filter-btn:hover{border-color:var(--line-2)}.sort-select{margin-left:auto}\n.section{margin-top:0;margin-bottom:40px}.section-head{display:flex;align-items:center;justify-content:space-between;gap:18px;margin-bottom:15px}.section-title{font-size:15px;font-weight:640;letter-spacing:-.025em;margin:0}.section-note{font-size:10px;color:#a1a1aa;margin-top:3px}.section-action{border:0;background:none;color:#d4d4d8;font-size:10px;cursor:pointer;padding:6px 0}.section-action:hover{color:#f4f4f5}\n.recent-row{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px}.recent-item{min-width:0;cursor:pointer;border:0;background:none;padding:0;text-align:left}.recent-image{position:relative;overflow:hidden;aspect-ratio:4/5;border-radius:2px;background:#111113;border:1px solid rgba(255,255,255,.08)}.recent-image img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .35s}.recent-item:hover .recent-image img{transform:scale(1.045)}.recent-type{position:absolute;top:7px;right:7px;background:rgba(10,10,12,.68);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.14);border-radius:2px;padding:4px 6px;font-size:8px;color:#f4f4f5}.recent-user{font-size:9px;color:#a1a1aa;font-weight:500;margin-top:8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.recent-caption{font-size:10px;color:#e4e4e7;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.collections-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:17px}.collection-card{min-width:0;padding:0;background:none;border:0;text-align:left;cursor:pointer}.collection-cover{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:1px;aspect-ratio:1.62;overflow:hidden;border-radius:2px;background:#111113;border:1px solid rgba(255,255,255,.08);transition:border-color .18s,transform .18s}.collection-card:hover .collection-cover{border-color:rgba(255,255,255,.28);transform:translateY(-2px)}.cover-cell{position:relative;min-width:0;min-height:0;overflow:hidden;background:#111113}.cover-cell img{display:block;width:100%;height:100%;object-fit:cover;transition:transform .4s}.collection-card:hover .cover-cell img{transform:scale(1.04)}.collection-details{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:11px}.collection-name{font-size:12px;font-weight:620;color:#f4f4f5;letter-spacing:-.02em}.collection-count{font-size:10px;color:#a1a1aa;font-variant-numeric:tabular-nums}.collection-sub{margin-top:4px;margin-bottom:12px;color:#71717a;font-size:10px;line-height:1.4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.post-toolbar{display:flex;align-items:center;justify-content:space-between;margin-bottom:15px}.view-switch{display:flex;gap:14px}.view-tab{background:none;border:0;padding:7px 0;color:#a1a1aa;font-size:11px;cursor:pointer;position:relative}.view-tab.active{color:#f4f4f5}.view-tab.active:after{content:\"\";position:absolute;left:0;right:0;bottom:-2px;height:2px;background:#e4e4e7;border-radius:2px}.posts-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:17px 13px}.post-card{min-width:0;background:none;border:0;padding:0;text-align:left;cursor:pointer}.post-cover{aspect-ratio:4/5;border-radius:2px;position:relative;overflow:hidden;background:#111113;border:1px solid rgba(255,255,255,.08)}.post-cover img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .35s}.post-card:hover img{transform:scale(1.04)}.post-meta{padding:8px 1px 0;display:flex;justify-content:space-between;gap:8px}.post-user{font-size:10px;font-weight:600;color:#e4e4e7;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.post-caption{font-size:9px;color:#a1a1aa;margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.load-more{grid-column:1/-1;justify-self:center;margin:16px auto 4px;padding:10px 18px;border:1px solid var(--line-2);border-radius:2px;background:#1b1b1f;color:#d4d4d8;font-size:11px;cursor:pointer}.load-more:hover{border-color:rgba(255,255,255,.28);color:#fafafa;background:#202024}.badge{position:absolute;top:8px;right:8px;border:1px solid rgba(255,255,255,.17);border-radius:2px;background:rgba(10,14,11,.68);backdrop-filter:blur(9px);font-size:8px;color:#f4f4f5;padding:4px 6px}.post-link{position:absolute;inset:0;display:block}.fallback{height:100%;display:grid;place-items:center;color:#a1a1aa;font-size:18px;background:linear-gradient(135deg,#242428,#141416)}\n.detail-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.68);backdrop-filter:blur(10px);display:none;align-items:center;justify-content:center;padding:24px;z-index:40}.detail-backdrop.open{display:flex}.detail{position:relative;width:min(1040px,96vw);max-height:92vh;display:grid;grid-template-columns:minmax(340px,1.12fr) minmax(280px,.88fr);background:#171719;border:1px solid rgba(255,255,255,.11);border-radius:16px;overflow:hidden;box-shadow:var(--shadow)}\n.detail-media{background:#0d0d0f;min-height:560px;max-height:88vh;overflow:auto;display:flex;align-items:flex-start;justify-content:center;padding:16px 12px}\n.detail-media .instagram-media{width:100%!important;max-width:540px!important;min-width:280px!important;margin:0 auto!important;border-radius:10px!important}\n.detail-media img{width:100%;height:auto;object-fit:contain;display:block;border-radius:10px}\n.detail-copy{padding:27px;display:flex;flex-direction:column;min-height:410px;overflow:auto}\n.embed-note{max-width:520px;margin:12px auto 0;color:#a1a1aa;font-size:10px;line-height:1.6;text-align:center}.embed-thumb-fallback{max-width:520px;margin:10px auto;color:#a1a1aa;font-size:10px}.embed-thumb-fallback summary{cursor:pointer;text-align:center;padding:7px}.embed-thumb-fallback img{max-width:100%;max-height:430px;object-fit:contain;display:block;margin:8px auto;border-radius:8px}\n.embed-fallback{width:100%;max-width:520px;display:flex;flex-direction:column;gap:12px;align-items:center;margin:auto;color:#d4d4d8;text-align:center;font-size:12px;line-height:1.6}\n.embed-fallback img{max-height:430px;object-fit:contain}\n.embed-fallback .fallback-action{display:inline-flex;padding:10px 14px;background:#e4e4e7;color:#09090b;border-radius:8px;text-decoration:none;font-weight:650}\n.detail-media .instagram-media-rendered{margin:0 auto!important}\n@media(max-width:760px){.detail{grid-template-columns:1fr;max-height:94vh;overflow:auto}.detail-media{min-height:420px;max-height:none}.detail-copy{min-height:280px;padding:20px}.detail-close{z-index:5}}.detail-close{position:absolute;top:12px;right:12px;width:30px;height:30px;background:rgba(8,11,9,.8);border:1px solid var(--line-2);border-radius:50%;font-size:17px;cursor:pointer}.detail-user{font-size:14px;font-weight:650}.detail-caption{margin-top:18px;white-space:pre-wrap;color:#d4d4d8;font-size:12px;line-height:1.7;overflow:auto}.detail-actions{display:flex;gap:8px;margin-top:auto;padding-top:24px}.detail-actions a,.detail-actions button{height:36px;padding:0 13px;border-radius:8px;font-size:10px;display:inline-flex;align-items:center;justify-content:center;text-decoration:none}.open-ig{background:#e4e4e7;color:#09090b;font-weight:650;border:0}.close-btn{background:#202024;color:#d4d4d8;border:1px solid var(--line)}\n.sorter-launch{position:fixed;right:24px;bottom:23px;z-index:25;border:1px solid rgba(255,255,255,.18);border-radius:2px;background:rgba(24,32,25,.86);backdrop-filter:blur(18px);padding:11px 15px;box-shadow:0 12px 36px rgba(0,0,0,.34);font-size:11px;color:#f4f4f5;cursor:pointer;display:flex;align-items:center;gap:8px}.launch-dot{width:7px;height:7px;border-radius:50%;background:#e4e4e7}.sorter-panel{position:fixed;right:24px;bottom:76px;width:310px;display:none;z-index:26;padding:17px;border-radius:2px;border:1px solid rgba(255,255,255,.14);background:rgba(22,29,23,.93);backdrop-filter:blur(24px);box-shadow:var(--shadow)}.sorter-panel.open{display:block}.panel-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:15px}.panel-title{font-size:13px;font-weight:650}.panel-sub{font-size:9px;color:#a1a1aa;margin-top:2px}.panel-close{border:0;background:none;color:#a1a1aa;font-size:17px;cursor:pointer}.panel-stat{display:flex;justify-content:space-between;padding:11px 0;border-top:1px solid var(--line);font-size:11px;color:#a1a1aa}.panel-stat strong{color:#f4f4f5;font-weight:620}.panel-buttons{display:grid;gap:7px;margin-top:12px}.panel-btn{height:36px;border-radius:2px;border:1px solid var(--line);background:#1a1a1e;color:#d4d4d8;font-size:10px;text-align:left;padding:0 11px;cursor:pointer}.panel-btn.primary{background:#f4f4f5;border-color:#f4f4f5;color:#09090b;font-weight:650}.preview-label{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:20;color:#a1a1aa;background:rgba(17,17,19,.94);border:1px solid var(--line);padding:6px 11px;border-radius:2px;font-size:9px;pointer-events:none}\n@media(max-width:1280px){.recent-row{grid-template-columns:repeat(5,minmax(0,1fr))}.recent-item:nth-child(n+6){display:none}.collections-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.main{padding-left:30px;padding-right:30px}}\n@media(max-width:980px){.app{grid-template-columns:238px minmax(0,1fr)}.recent-row{grid-template-columns:repeat(4,minmax(0,1fr))}.recent-item:nth-child(n+5){display:none}.main{padding-left:24px;padding-right:24px}}\n@media(max-width:800px){.app{grid-template-columns:1fr}.sidebar{position:relative;height:auto;padding:12px 14px;display:block;border-right:0;border-bottom:1px solid var(--line)}.brand{margin:0 0 10px;height:32px}.nav-caption,.sidebar-foot{display:none}.nav-list{display:flex;overflow:auto;margin:0}.nav-item{width:auto;flex:0 0 auto}.collection-nav{display:none}.main{padding:0 17px 55px}.topbar{height:56px}.intro{padding:27px 0 20px;display:block}.intro-stats{margin-top:18px}.recent-row{grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.recent-item:nth-child(n+5){display:none}.collections-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:15px}.posts-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:12px 8px}.detail{grid-template-columns:1fr;overflow:auto}.detail-image{min-height:240px;max-height:45vh}.detail-copy{min-height:270px;padding:19px}.preview-label{display:none}}\n@media(max-width:480px){.top-right .sync{display:none}.recent-row{grid-template-columns:repeat(3,minmax(0,1fr))}.recent-item:nth-child(n+4){display:none}.collections-grid{grid-template-columns:1fr}.posts-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.intro h1{font-size:36px}.intro-stats{gap:15px}}\n@media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;transition-duration:.01ms!important}}\n\n/* Preview 05 refinements: crisp, monochrome controls and media-led surfaces */\nbutton,input,select,textarea{border-radius:2px}\n.search-row{gap:12px;margin-bottom:30px;flex-wrap:wrap}\n.media-filter{height:40px;display:inline-flex;align-items:stretch;border:1px solid var(--line);background:#111113;padding:2px;border-radius:2px;gap:2px}\n.media-filter-btn{min-width:52px;padding:0 12px;border:0;border-radius:0;background:transparent;color:#a1a1aa;font-size:11px;cursor:pointer;transition:background-color .14s,color .14s}\n.media-filter-btn:hover{color:#fafafa;background:#1b1b1f}\n.media-filter-btn.active{background:#242428;color:#fafafa;box-shadow:inset 0 -2px #f4f4f5}\n.media-placeholder{position:absolute;inset:0;display:grid;place-items:center;background:linear-gradient(145deg,#151518,#101012);color:rgba(244,244,245,.22);pointer-events:none}\n.media-placeholder svg{width:21px;height:21px;stroke:currentColor;fill:none;stroke-width:1.35;stroke-linecap:round;stroke-linejoin:round}\n.recent-image,.post-cover,.cover-cell{position:relative}\n.recent-image img,.post-cover img,.cover-cell img{position:relative;z-index:1}\n.recent-type,.badge{z-index:2;background:rgba(9,9,11,.66);backdrop-filter:blur(8px);border-radius:2px}\n.recent-image.image-failed img,.post-cover.image-failed img,.cover-cell.image-failed img{display:none}\n.collection-card{min-width:0}\n.collection-sub{max-width:100%;padding-bottom:12px}\n.intro{align-items:flex-end}\n.intro-stats{margin-bottom:3px}\n.stat-divider{height:27px}\n.nav-item.active:before{content:\"\";position:absolute;left:0;top:0;bottom:0;width:2px;background:#fafafa}\n.nav-item{position:relative}\n.collection-nav .nav-name{padding-right:4px}\n.collection-nav .nav-count{margin-left:5px}\n.topbar{padding-inline:0}\n.detail,.detail-media,.detail-copy,.detail-close,.detail-actions a,.detail-actions button,.fallback-action{border-radius:2px!important}\n.detail-copy{background:#111113}\n.open-ig{background:#f4f4f5;color:#09090b}\n.close-btn{background:#202024}\n.sorter-launch{background:rgba(17,17,19,.94);backdrop-filter:blur(12px);box-shadow:0 8px 24px rgba(0,0,0,.32)}\n.sorter-panel{background:rgba(17,17,19,.97);backdrop-filter:blur(18px)}\n.panel-btn.primary{background:#f4f4f5;border-color:#f4f4f5;color:#09090b}\n.preview-label{backdrop-filter:blur(10px)}\n@media(max-width:1280px){.recent-row{grid-template-columns:repeat(5,minmax(0,1fr))}}\n@media(max-width:980px){.recent-row{grid-template-columns:repeat(4,minmax(0,1fr))}}\n@media(max-width:800px){.sidebar{overflow:visible}.nav-list{gap:3px}.nav-item{height:40px}.intro-stats{margin-top:14px}.search-row{gap:8px}.media-filter{max-width:100%;overflow:auto}}\n@media(max-width:480px){.media-filter{width:100%;justify-content:space-between}.media-filter-btn{flex:1;min-width:0;padding:0 6px}}\n\n/* Sift v3.11.20 — spacing and control rhythm */\n:root{--radius:5px}\n.sidebar{padding:22px 16px 18px}\n.brand{margin-bottom:28px}\n.nav-list{gap:6px;margin-bottom:22px}\n.nav-item{height:42px;border-radius:5px;padding:0 13px}\n.main{padding-left:clamp(24px,4vw,60px);padding-right:clamp(24px,4vw,60px)}\n.topbar{height:68px}\n.top-right{gap:10px}\n.search-row{gap:12px;margin-bottom:28px}\n.search-box{height:44px}\n.search,.filter-btn,.sort-select{border-radius:5px}\n.filter-btn,.sort-select{height:42px;padding:0 14px}\n.recent-row{gap:14px}\n.collections-grid{gap:18px}\n.posts-grid{gap:20px 14px}\n.post-cover,.recent-image,.collection-cover,.load-more{border-radius:5px}\n.detail{border-radius:8px}\n@media(max-width:800px){.main{padding-left:17px;padding-right:17px}.top-right{gap:7px}.search-row{gap:7px}}\n\n</style>\n<style id=\"reference-redesign\">\n:root{\n  color-scheme:dark;\n  --bg:#080808;\n  --sidebar:#090909;\n  --surface:#0d0d0d;\n  --surface-raised:#121212;\n  --surface-soft:#191919;\n  --text:#f5f5f5;\n  --muted:#a1a1a1;\n  --quiet:#737373;\n  --line:#252525;\n  --line-2:#383838;\n  --radius:0px;\n  --shadow:0 18px 50px rgba(0,0,0,.55);\n}\n*{box-sizing:border-box}\nhtml{background:var(--bg);scroll-behavior:smooth;color-scheme:dark}\nbody{margin:0;background:var(--bg);color:var(--text);font:14px/1.45 Inter,-apple-system,BlinkMacSystemFont,\"Segoe UI\",Roboto,Helvetica,Arial,sans-serif;letter-spacing:-.012em;-webkit-font-smoothing:antialiased}\nbutton,input,select{font:inherit}button{color:inherit}\n.app{min-height:100vh;display:grid;grid-template-columns:238px minmax(0,1fr)}\n.sidebar{height:100vh;position:sticky;top:0;display:flex;flex-direction:column;padding:25px 13px 17px;background:var(--sidebar);border-right:1px solid var(--line);z-index:10}\n.brand{height:43px;display:flex;align-items:center;gap:11px;padding:0 11px;margin-bottom:42px}\n.brand-mark{width:34px;height:34px;border:1px solid rgba(255,255,255,.17);background:transparent;color:#f5f5f5;display:grid;place-items:center;border-radius:0}.brand-mark svg{width:31px;height:31px}\n.brand-name{font-size:17px;font-weight:650;letter-spacing:-.055em;color:#f5f5f5;line-height:1}\n.brand-sub{font-size:8px;color:#686868;letter-spacing:.12em;margin-top:5px;font-weight:550}\n.nav-caption{font-size:9px;font-weight:650;text-transform:uppercase;letter-spacing:.12em;color:#737373;padding:0 12px;margin:0 0 10px}\n.nav-list{display:grid;gap:2px;margin-bottom:30px}\n.nav-item{height:39px;width:100%;display:flex;align-items:center;gap:12px;padding:0 12px;background:none;border:1px solid transparent;border-radius:0;color:#a2a2a2;text-align:left;font-size:12px;cursor:pointer;transition:background .14s,color .14s,border-color .14s}\n.nav-item:hover{background:#141414;color:#fff}\n.nav-item.active{background:#171717;border-color:#292929;color:#fff}\n.nav-item.active .nav-icon{color:#fff}\n.nav-icon{width:17px;height:17px;color:#858585;display:grid;place-items:center;flex:0 0 17px;font-size:14px}\n.nav-icon svg,.search-icon svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:square;stroke-linejoin:miter}\n.nav-name{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.nav-count{font-size:10px;color:#737373;font-variant-numeric:tabular-nums}\n.collection-nav{display:grid;gap:1px;overflow:auto;padding-right:1px}\n.collection-nav .nav-item{height:33px;font-size:11px;padding-left:12px;gap:11px}\n.collection-nav .nav-icon{width:6px;height:6px;flex-basis:6px;background:#555;font-size:0}\n.collection-nav .nav-item.active .nav-icon{background:#eee}\n.sidebar-foot{margin-top:auto;border-top:1px solid var(--line);padding:14px 12px 0;color:#777;font-size:10px;line-height:1.7}\n.privacy-mark{font-size:8px;letter-spacing:.12em;color:#aaa;font-weight:650}\n.privacy-dot{display:none}\n.main{min-width:0;max-width:1740px;width:100%;margin:0 auto;padding:0 clamp(28px,4vw,66px) 76px}\n.topbar{height:64px;border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;gap:20px}\n.breadcrumb{color:#929292;font-size:11px;display:flex;align-items:center;gap:10px}\n.crumb-root{color:#e9e9e9;font-size:10px;font-weight:650;letter-spacing:.1em}\n.crumb-separator{color:#555}\n.top-right{display:flex;align-items:center;gap:13px}\n.sync{display:inline-flex;align-items:center;gap:7px;color:#929292;font-size:10px}\n.sync-dot{width:5px;height:5px;background:#a6a6a6;border-radius:0;box-shadow:none;display:inline-block}\n.top-count{font-size:10px;color:#c9c9c9;background:transparent;border:1px solid var(--line-2);border-radius:0;padding:6px 9px;font-variant-numeric:tabular-nums}\n.top-avatar{width:26px;height:26px;border-radius:0;background:#171717;border:1px solid #3a3a3a;display:grid;place-items:center;color:#eee;font-size:10px;font-weight:650}\n.intro{padding:43px 0 30px;display:flex;align-items:flex-end;justify-content:space-between;gap:24px;border-bottom:1px solid var(--line)}\n.intro-copy{max-width:690px}\n.eyebrow{font-size:9px;color:#929292;font-weight:650;letter-spacing:.14em;text-transform:uppercase;margin-bottom:12px}\n.intro h1{font-size:clamp(34px,4vw,48px);line-height:1.04;letter-spacing:-.06em;font-weight:580;margin:0;color:#f5f5f5}\n.intro p{font-size:13px;color:#969696;margin:12px 0 0;max-width:470px;line-height:1.55}\n.intro-stats{display:flex;align-items:flex-end;gap:21px;padding:0 3px 3px}\n.stat strong{font-size:22px;display:block;font-weight:550;letter-spacing:-.045em;font-variant-numeric:tabular-nums;color:#eee}\n.stat span{font-size:9px;color:#777;text-transform:uppercase;letter-spacing:.1em}\n.stat-divider{height:29px;width:1px;background:#333;margin-bottom:2px}\n.search-row{display:flex;align-items:center;gap:9px;margin:20px 0 35px}\n.search-box{height:39px;position:relative;flex:1;max-width:570px}\n.search-icon{position:absolute;left:11px;top:50%;transform:translateY(-50%);color:#777;font-size:16px;display:flex;align-items:center}\n.search{width:100%;height:100%;border:1px solid #303030;border-radius:0;padding:0 39px 0 37px;background:#101010;color:#f5f5f5;outline:0;font-size:11px}\n.search:focus{border-color:#777;background:#131313;box-shadow:0 0 0 1px #333}\n.search::placeholder{color:#777}\n.keyhint{position:absolute;right:9px;top:50%;transform:translateY(-50%);font-size:9px;color:#777;border:1px solid #393939;border-radius:0;padding:2px 5px}\n.filter-btn,.sort-select{height:39px;border:1px solid #303030;background:#101010;color:#bcbcbc;border-radius:0;padding:0 11px;font-size:10px;cursor:pointer}\n.filter-btn:hover,.sort-select:hover{border-color:#686868;color:#fff}\n.filter-symbol{display:inline-flex;vertical-align:middle;margin-right:5px;color:#aaa}.filter-symbol svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:1.4;stroke-linecap:square}\n.sort-select{margin-left:auto;min-width:145px}\n.section{margin-top:0;margin-bottom:39px}\n.section-head{display:flex;align-items:center;justify-content:space-between;gap:18px;margin-bottom:15px}\n.section-title{font-size:14px;font-weight:600;letter-spacing:-.02em;margin:0;color:#eee}\n.section-note{font-size:10px;color:#777;margin-top:4px}\n.section-action{border:0;background:none;color:#aaa;font-size:10px;cursor:pointer;padding:6px 0}\n.section-action:hover{color:#fff}\n.recent-row{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:11px}\n.recent-item{min-width:0;cursor:pointer;border:0;background:none;padding:0;text-align:left}\n.recent-image{position:relative;overflow:hidden;aspect-ratio:4/5;border-radius:0;background:#161616;border:1px solid #282828}\n.recent-image img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .24s,opacity .24s}\n.recent-item:hover .recent-image img{transform:scale(1.025);opacity:.88}\n.recent-type{position:absolute;top:6px;right:6px;background:rgba(0,0,0,.78);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.25);border-radius:0;padding:3px 5px;font-size:7px;color:#f4f4f4;letter-spacing:.04em}\n.recent-user{font-size:10px;color:#ddd;font-weight:550;margin-top:7px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.recent-caption{font-size:9px;color:#777;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.collections-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:25px 17px}\n.collection-card{min-width:0;padding:0;background:none;border:0;text-align:left;cursor:pointer}\n.collection-cover{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:2px;aspect-ratio:1.62;overflow:hidden;border-radius:0;background:#171717;border:1px solid #303030;transition:border-color .15s}\n.collection-card:hover .collection-cover{border-color:#777}\n.cover-cell{min-width:0;min-height:0;overflow:hidden;background:#181818}\n.cover-cell img{display:block;width:100%;height:100%;object-fit:cover;transition:transform .28s,opacity .28s}\n.collection-card:hover .cover-cell img{transform:scale(1.025);opacity:.9}\n.collection-details{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:9px}\n.collection-name{font-size:12px;font-weight:580;color:#eee;letter-spacing:-.015em}\n.collection-count{font-size:10px;color:#8c8c8c;font-variant-numeric:tabular-nums}\n.collection-sub{margin-top:3px;color:#777;font-size:9px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.post-toolbar{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px}\n.view-switch{display:flex;gap:15px}\n.view-tab{background:none;border:0;padding:7px 0;color:#828282;font-size:10px;cursor:pointer;position:relative}\n.view-tab.active{color:#f5f5f5}\n.view-tab.active:after{content:\"\";position:absolute;left:0;right:0;bottom:-2px;height:1px;background:#eee;border-radius:0}\n.posts-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:19px 12px}\n.post-card{min-width:0;background:none;border:0;padding:0;text-align:left;cursor:pointer}\n.post-cover{aspect-ratio:4/5;border-radius:0;position:relative;overflow:hidden;background:#151515;border:1px solid #252525}\n.post-cover img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .25s,opacity .25s}\n.post-card:hover img{transform:scale(1.025);opacity:.9}\n.post-meta{padding:7px 1px 0;display:flex;justify-content:space-between;gap:8px}\n.post-user{font-size:10px;font-weight:550;color:#e2e2e2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.post-caption{font-size:9px;color:#777;margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.load-more{grid-column:1/-1;justify-self:center;margin:16px auto 4px;padding:10px 18px;border:1px solid #414141;border-radius:0;background:#111;color:#ddd;font-size:10px;cursor:pointer}\n.load-more:hover{border-color:#8b8b8b;color:#fff;background:#191919}\n.badge{position:absolute;top:7px;right:7px;border:1px solid rgba(255,255,255,.28);border-radius:0;background:rgba(0,0,0,.78);backdrop-filter:blur(8px);font-size:7px;letter-spacing:.05em;color:#f4f4f4;padding:3px 5px}\n.post-link{position:absolute;inset:0;display:block}\n.fallback{height:100%;display:grid;place-items:center;color:#aaa;font-size:16px;background:#171717}\n.detail-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.82);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;padding:22px;z-index:40}\n.detail-backdrop.open{display:flex}\n.detail{position:relative;width:min(1080px,96vw);max-height:92vh;display:grid;grid-template-columns:minmax(340px,1.12fr) minmax(280px,.88fr);background:#101010;border:1px solid #3b3b3b;border-radius:0;overflow:hidden;box-shadow:var(--shadow)}\n.detail-media{background:#080808;min-height:560px;max-height:88vh;overflow:auto;display:flex;align-items:flex-start;justify-content:center;padding:14px 10px}\n.detail-media .instagram-media{width:100%!important;max-width:540px!important;min-width:280px!important;margin:0 auto!important;border-radius:0!important}\n.detail-media img{width:100%;height:auto;object-fit:contain;display:block;border-radius:0}\n.detail-copy{padding:25px;display:flex;flex-direction:column;min-height:410px;overflow:auto;border-left:1px solid #2c2c2c}\n.embed-note{max-width:520px;margin:12px auto 0;color:#888;font-size:10px;line-height:1.6;text-align:center}\n.embed-thumb-fallback{max-width:520px;margin:10px auto;color:#aaa;font-size:10px}\n.embed-thumb-fallback summary{cursor:pointer;text-align:center;padding:7px}\n.embed-thumb-fallback img{max-width:100%;max-height:430px;object-fit:contain;display:block;margin:8px auto;border-radius:0}\n.embed-fallback{width:100%;max-width:520px;display:flex;flex-direction:column;gap:12px;align-items:center;margin:auto;color:#c9c9c9;text-align:center;font-size:12px;line-height:1.6}\n.embed-fallback img{max-height:430px;object-fit:contain}\n.embed-fallback .fallback-action{display:inline-flex;padding:10px 14px;background:#eee;color:#111;border-radius:0;text-decoration:none;font-weight:600}\n.detail-media .instagram-media-rendered{margin:0 auto!important}\n.detail-close{position:absolute;top:10px;right:10px;width:30px;height:30px;background:#111;border:1px solid #444;border-radius:0;font-size:17px;cursor:pointer;z-index:5;color:#eee}\n.detail-close:hover{background:#242424}\n.detail-user{font-size:14px;font-weight:620;color:#f5f5f5}\n.detail-caption{margin-top:17px;white-space:pre-wrap;color:#bdbdbd;font-size:12px;line-height:1.7;overflow:auto}\n.category-move{margin-top:22px;padding-top:16px;border-top:1px solid #292929}.category-move-title{font-size:10px;font-weight:650;color:#e4e4e7;margin-bottom:10px;letter-spacing:.03em}.category-move-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.category-move label{display:grid;gap:5px;color:#929292;font-size:9px}.category-move select{width:100%;height:34px;padding:0 9px;background:#151515;color:#eee;border:1px solid #3a3a3a;border-radius:0;font-size:10px}.category-move select:focus{outline:1px solid #888;outline-offset:1px}.category-move-actions{display:flex;gap:7px;margin-top:9px}.category-move-actions button{height:32px;padding:0 11px;background:#eee;color:#111;border:1px solid #eee;border-radius:0;font-size:10px;font-weight:620;cursor:pointer}.category-move-actions button.secondary{background:#111;color:#ccc;border-color:#444}.category-move-actions button:disabled{opacity:.55;cursor:wait}.category-move-status{margin-top:7px;color:#8f8f8f;font-size:9px;line-height:1.45;min-height:13px}.manual-flag{color:#d4d4d8;margin-left:6px;font-size:8px;text-transform:uppercase;letter-spacing:.08em}\n.detail-actions{display:flex;gap:7px;margin-top:auto;padding-top:24px}\n.detail-actions a,.detail-actions button{height:35px;padding:0 13px;border-radius:0;font-size:10px;display:inline-flex;align-items:center;justify-content:center;text-decoration:none}\n.open-ig{background:#eee;color:#111;font-weight:620;border:1px solid #eee}\n.close-btn{background:#111;color:#ccc;border:1px solid #454545}\n.close-btn:hover{background:#222;color:#fff}\n.sorter-launch{position:fixed;right:20px;bottom:20px;z-index:25;border:1px solid #494949;border-radius:0;background:rgba(15,15,15,.96);backdrop-filter:blur(14px);padding:10px 13px;box-shadow:0 8px 24px rgba(0,0,0,.45);font-size:10px;color:#eee;cursor:pointer;display:flex;align-items:center;gap:9px}\n.sorter-launch:hover{background:#202020;border-color:#777}\n.launch-mark{width:17px;height:17px;border:1px solid #666;display:grid;place-items:center;font-size:8px;font-weight:650}\n.launch-dot{display:none}\n.sorter-panel{position:fixed;right:20px;bottom:64px;width:300px;display:none;z-index:26;padding:15px;border-radius:0;border:1px solid #414141;background:rgba(13,13,13,.98);backdrop-filter:blur(18px);box-shadow:var(--shadow)}\n.sorter-panel.open{display:block}\n.panel-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;padding-bottom:11px;border-bottom:1px solid #292929}\n.panel-title{font-size:12px;font-weight:620;color:#f4f4f4}\n.panel-sub{font-size:9px;color:#777;margin-top:3px}\n.panel-close{border:0;background:none;color:#999;font-size:17px;cursor:pointer}\n.panel-stat{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #242424;font-size:10px;color:#999}\n.panel-stat strong{color:#eee;font-weight:580}\n.panel-buttons{display:grid;gap:6px;margin-top:12px}\n.panel-btn{height:35px;border-radius:0;border:1px solid #383838;background:#151515;color:#d2d2d2;font-size:10px;text-align:left;padding:0 10px;cursor:pointer}\n.panel-btn:hover{border-color:#707070;background:#1d1d1d;color:#fff}\n.panel-btn.primary{background:#eee;border-color:#eee;color:#111;font-weight:620}\n.panel-btn.primary:hover{background:#fff}\n.preview-label{position:fixed;left:20px;bottom:17px;transform:none;z-index:20;color:#777;background:rgba(10,10,10,.95);border:1px solid #292929;padding:6px 8px;border-radius:0;font-size:8px;letter-spacing:.09em;pointer-events:none}\n.preview-label span{color:#aaa;padding:0 3px}\n#toast-preview{background:#161616!important;border:1px solid #484848!important;border-radius:0!important;color:#eee!important;box-shadow:0 8px 30px rgba(0,0,0,.4)}\nbutton:focus-visible,input:focus-visible,select:focus-visible,a:focus-visible{outline:1px solid #eee;outline-offset:2px}\n@media(max-width:1180px){.recent-row{grid-template-columns:repeat(5,minmax(0,1fr))}.recent-item:nth-child(n+6){display:none}.collections-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.main{padding-left:30px;padding-right:30px}}\n@media(max-width:800px){.app{grid-template-columns:1fr}.sidebar{position:relative;height:auto;padding:12px 14px;display:block;border-right:0;border-bottom:1px solid var(--line)}.brand{margin:0 0 10px;height:32px}.nav-caption,.sidebar-foot{display:none}.nav-list{display:flex;overflow:auto;margin:0}.nav-item{width:auto;flex:0 0 auto}.collection-nav{display:none}.main{padding:0 17px 55px}.topbar{height:56px}.intro{padding:27px 0 20px;display:block}.intro-stats{margin-top:18px}.recent-row{grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.recent-item:nth-child(n+5){display:none}.collections-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:15px}.posts-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:12px 8px}.detail{grid-template-columns:1fr;overflow:auto}.detail-media{min-height:420px;max-height:none}.detail-copy{min-height:270px;padding:19px;border-left:0;border-top:1px solid #2c2c2c}.preview-label{display:none}}\n@media(max-width:480px){.top-right .sync{display:none}.recent-row{grid-template-columns:repeat(3,minmax(0,1fr))}.recent-item:nth-child(n+4){display:none}.collections-grid{grid-template-columns:1fr}.posts-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.intro h1{font-size:35px}.intro-stats{gap:15px}.search-row{gap:6px}.sort-select{min-width:0;max-width:125px}.filter-btn{padding:0 8px}}\n@media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;transition-duration:.01ms!important}}\n</style>\n<style id=\"review-refinements-04\">\n/* Sidebar: wider, readable labels and an independently scrolling collection list. */\n.app{grid-template-columns:258px minmax(0,1fr)}\n.sidebar{overflow:hidden;padding-left:14px;padding-right:14px}\n.brand,.sidebar>.nav-caption,.sidebar>.nav-list,.sidebar>.sidebar-foot{flex-shrink:0}\n.nav-list{gap:4px;margin-bottom:25px}\n.nav-item{padding-left:13px;padding-right:13px}\n.nav-caption{color:#929292;margin-bottom:11px}\n.nav-caption-collections{flex:0 0 auto;margin-top:1px}\n.collection-nav{\n  display:flex;\n  flex:1 1 auto;\n  flex-direction:column;\n  align-items:stretch;\n  gap:3px;\n  min-height:0;\n  overflow-x:hidden;\n  overflow-y:auto;\n  padding:0 4px 2px 0;\n  overscroll-behavior:contain;\n  scrollbar-width:thin;\n  scrollbar-color:#454545 transparent;\n}\n.collection-nav::-webkit-scrollbar{width:5px}\n.collection-nav::-webkit-scrollbar-track{background:transparent}\n.collection-nav::-webkit-scrollbar-thumb{background:#454545}\n.collection-nav .nav-item{\n  width:100%;\n  height:auto;\n  min-height:42px;\n  flex:0 0 auto;\n  padding:7px 12px 7px 13px;\n  gap:10px;\n  font-size:11px;\n  line-height:1.22;\n}\n.collection-nav .nav-name{\n  min-width:0;\n  white-space:normal;\n  overflow:hidden;\n  text-overflow:clip;\n  display:-webkit-box;\n  -webkit-box-orient:vertical;\n  -webkit-line-clamp:2;\n  line-height:1.25;\n}\n.collection-nav .nav-count{\n  flex:0 0 auto;\n  margin-left:5px;\n  padding-left:2px;\n  color:#a1a1aa;\n  font-size:10px;\n  font-variant-numeric:tabular-nums;\n}\n.sidebar-foot{margin-top:12px;padding-top:13px;color:#929292}\n.privacy-mark{color:#b5b5b5}\n\n/* Recent saves: six columns on desktop, five on smaller desktop widths. */\n.recent-row{grid-template-columns:repeat(6,minmax(0,1fr));gap:13px}\n.recent-image,.post-cover{border:1px solid rgba(255,255,255,.08)}\n.recent-user{color:#a1a1a1;font-weight:500}\n.recent-caption{color:#dedede;font-size:9px}\n.post-user{color:#a1a1a1;font-weight:500}\n.post-caption{color:#dedede}\n\n/* Make the four-up collection covers read as one composed image. */\n.collection-cover{gap:1px;border:1px solid rgba(255,255,255,.10)}\n.cover-cell{background:#151515}\n.collection-card:hover .collection-cover{border-color:rgba(255,255,255,.24)}\n\n/* Better secondary-text contrast without competing with the saved media. */\n.section-note{color:#929292}\n.collection-sub{color:#929292}\n.collection-count{color:#a1a1aa}\n.stat span{color:#929292}\n.breadcrumb{color:#929292}\n.sync{color:#a1a1a1}\n.nav-count{color:#a1a1aa}\n.nav-caption{color:#929292}\n\n/* Media badges stay legible but quiet on top of colourful thumbnails. */\n.recent-type,.badge{\n  background:rgba(0,0,0,.62);\n  border:1px solid rgba(255,255,255,.14);\n  color:#f5f5f5;\n  backdrop-filter:blur(7px);\n  -webkit-backdrop-filter:blur(7px);\n}\n\n@media(max-width:1180px){\n  .app{grid-template-columns:250px minmax(0,1fr)}\n  .recent-row{grid-template-columns:repeat(5,minmax(0,1fr))}\n  .recent-item:nth-child(n+6){display:none}\n}\n@media(max-width:800px){\n  .app{grid-template-columns:1fr}\n  .sidebar{overflow:visible}\n  .nav-list{gap:2px}\n  .collection-nav{display:none}\n  .recent-row{grid-template-columns:repeat(4,minmax(0,1fr))}\n  .recent-item:nth-child(n+5){display:none}\n}\n@media(max-width:480px){\n  .recent-row{grid-template-columns:repeat(3,minmax(0,1fr))}\n  .recent-item:nth-child(n+4){display:none}\n}\n</style>\n</head>\n<body>\n<div class=\"app\">\n<aside class=\"sidebar\">\n  <div class=\"brand\"><div class=\"brand-mark pip-brand-mark\" aria-hidden=\"true\"><svg viewBox=\"0 0 40 40\" aria-hidden=\"true\" focusable=\"false\"><g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.35\" stroke-linecap=\"square\" stroke-linejoin=\"miter\"><path d=\"M14.5 14.5 8.5 8 4 7 2 3M13 18 7 14 3 15 1.5 12M13 22 7 26 3 25 1.5 29M15 25 10 32 5 33 3.5 37M25.5 14.5 31.5 8 36 7 38 3M27 18 33 14 37 15 38.5 12M27 22 33 26 37 25 38.5 29M25 25 30 32 35 33 36.5 37\"/><path d=\"M15 12 25 12 29 18 26 26 14 26 11 18Z\"/><path d=\"M14 26 11 30 20 35 29 30 26 26\"/><path d=\"M17 14.5 20 12.5 23 14.5M17 25 20 27.5 23 25\"/><rect x=\"18.35\" y=\"16\" width=\"3.3\" height=\"6.5\"/><path d=\"M14 18H10M26 18H30\"/></g><g><circle cx=\"2\" cy=\"3\" r=\"1.3\" fill=\"#ff304f\"/><circle cx=\"38\" cy=\"3\" r=\"1.3\" fill=\"#65eaff\"/><circle cx=\"1.5\" cy=\"29\" r=\"1.2\" fill=\"#bdff46\"/><circle cx=\"38.5\" cy=\"29\" r=\"1.2\" fill=\"#65eaff\"/></g></svg></div><div><div class=\"brand-name\">sift</div><div class=\"brand-sub\">WITH PIP</div></div></div>\n  <div class=\"nav-caption\">LIBRARY</div>\n  <nav class=\"nav-list\" id=\"primary-nav\">\n    <button class=\"nav-item active\" data-view=\"overview\"><span class=\"nav-icon\"><svg viewBox=\"0 0 20 20\" aria-hidden=\"true\"><path d=\"M3 9.2 10 3l7 6.2v7.3H12v-5H8v5H3z\"/></svg></span><span class=\"nav-name\">Home</span></button>\n    <button class=\"nav-item\" data-view=\"all\"><span class=\"nav-icon\"><svg viewBox=\"0 0 20 20\" aria-hidden=\"true\"><rect x=\"3\" y=\"3\" width=\"5.5\" height=\"5.5\"/><rect x=\"11.5\" y=\"3\" width=\"5.5\" height=\"5.5\"/><rect x=\"3\" y=\"11.5\" width=\"5.5\" height=\"5.5\"/><rect x=\"11.5\" y=\"11.5\" width=\"5.5\" height=\"5.5\"/></svg></span><span class=\"nav-name\">All saves</span><span class=\"nav-count\" id=\"nav-all-count\"></span></button>\n    <button class=\"nav-item\" data-view=\"recent\"><span class=\"nav-icon\"><svg viewBox=\"0 0 20 20\" aria-hidden=\"true\"><circle cx=\"10\" cy=\"10\" r=\"7\"/><path d=\"M10 5.5v4.8l3.2 1.8\"/></svg></span><span class=\"nav-name\">Recently saved</span></button>\n    <button class=\"nav-item\" data-view=\"favourites\"><span class=\"nav-icon\"><svg viewBox=\"0 0 20 20\" aria-hidden=\"true\"><path d=\"M10 16.8 3.9 10.9C.4 7.5 5.5 2.3 10 6.4c4.5-4.1 9.6 1.1 6.1 4.5z\"/></svg></span><span class=\"nav-name\">Favourites</span></button>\n  </nav>\n  <div class=\"nav-caption nav-caption-collections\">COLLECTIONS</div>\n  <nav class=\"collection-nav\" id=\"collection-nav\"></nav>\n  <div class=\"sidebar-foot\"><span class=\"privacy-mark\">LOCAL</span><br>Sift runs locally on this device</div>\n</aside>\n<main class=\"main\">\n  <header class=\"topbar\"><div class=\"breadcrumb\"><span class=\"crumb-root\">SIFT</span><span class=\"crumb-separator\">/</span><span id=\"crumb\">Home</span></div><div class=\"top-right\"><span class=\"sync\"><i class=\"sync-dot\"></i> Saved locally</span><span class=\"top-count\" id=\"header-count\">549 saves</span><span class=\"top-avatar pip-avatar\" aria-label=\"Pip, Sift companion\"><svg viewBox=\"0 0 40 40\" aria-hidden=\"true\" focusable=\"false\"><g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.35\" stroke-linecap=\"square\" stroke-linejoin=\"miter\"><path d=\"M14.5 14.5 8.5 8 4 7 2 3M13 18 7 14 3 15 1.5 12M13 22 7 26 3 25 1.5 29M15 25 10 32 5 33 3.5 37M25.5 14.5 31.5 8 36 7 38 3M27 18 33 14 37 15 38.5 12M27 22 33 26 37 25 38.5 29M25 25 30 32 35 33 36.5 37\"/><path d=\"M15 12 25 12 29 18 26 26 14 26 11 18Z\"/><path d=\"M14 26 11 30 20 35 29 30 26 26\"/><path d=\"M17 14.5 20 12.5 23 14.5M17 25 20 27.5 23 25\"/><rect x=\"18.35\" y=\"16\" width=\"3.3\" height=\"6.5\"/><path d=\"M14 18H10M26 18H30\"/></g><g><circle cx=\"2\" cy=\"3\" r=\"1.3\" fill=\"#ff304f\"/><circle cx=\"38\" cy=\"3\" r=\"1.3\" fill=\"#65eaff\"/><circle cx=\"1.5\" cy=\"29\" r=\"1.2\" fill=\"#bdff46\"/><circle cx=\"38.5\" cy=\"29\" r=\"1.2\" fill=\"#65eaff\"/></g></svg></span></div></header>\n  <section class=\"intro\"><div class=\"intro-copy\"><div class=\"eyebrow\">YOUR PERSONAL ARCHIVE</div><h1 id=\"headline\">Your saved library.</h1><p id=\"intro-copy\">A home for everything you save.</p></div><div class=\"intro-stats\"><div class=\"stat\"><strong id=\"stat-saves\">549</strong><span>Saved posts</span></div><div class=\"stat-divider\"></div><div class=\"stat\"><strong id=\"stat-collections\">18</strong><span>Collections</span></div><div class=\"stat-divider\"></div><div class=\"stat\"><strong id=\"stat-creators\">0</strong><span>Creators</span></div></div></section>\n  <div class=\"search-row\"><label class=\"search-box\"><span class=\"search-icon\" aria-hidden=\"true\"><svg viewBox=\"0 0 20 20\"><circle cx=\"8.7\" cy=\"8.7\" r=\"5.7\"/><path d=\"m13 13 4 4\"/></svg></span><input id=\"search\" class=\"search\" placeholder=\"Search your saved posts…\" type=\"search\"><span class=\"keyhint\">/</span></label><div class=\"media-filter\" id=\"media-filter\" role=\"group\" aria-label=\"Filter by media type\"><button class=\"media-filter-btn active\" data-media-filter=\"all\" aria-pressed=\"true\">All</button><button class=\"media-filter-btn\" data-media-filter=\"post\" aria-pressed=\"false\">Posts</button><button class=\"media-filter-btn\" data-media-filter=\"carousel\" aria-pressed=\"false\">Carousels</button><button class=\"media-filter-btn\" data-media-filter=\"reel\" aria-pressed=\"false\">Reels</button></div><select class=\"sort-select\" id=\"sort\"><option value=\"recent\">Recently saved</option><option value=\"oldest\" selected>Oldest saved</option><option value=\"creator\">Creator A–Z</option></select></div>\n  <section class=\"section\" id=\"recent-section\"><div class=\"section-head\"><div><h2 class=\"section-title\">Recently saved</h2><div class=\"section-note\">The latest things you've kept</div></div><button class=\"section-action\" data-view=\"recent\">See all →</button></div><div class=\"recent-row\" id=\"recent-row\"></div></section>\n  <section class=\"section\" id=\"collections-section\"><div class=\"section-head\"><div><h2 class=\"section-title\">Your collections</h2><div class=\"section-note\">Browse by what you were looking for</div></div><span class=\"section-note\" id=\"collection-count-label\">18 collections</span></div><div class=\"collections-grid\" id=\"collections-grid\"></div></section>\n  <section class=\"section\" id=\"posts-section\"><div class=\"section-head\"><div><h2 class=\"section-title\" id=\"posts-heading\">All saves</h2><div class=\"section-note\" id=\"posts-note\">A visual index of your saved posts</div></div><button class=\"section-action\" data-view=\"all\">View all →</button></div><div class=\"posts-grid\" id=\"posts-grid\"></div></section>\n</main>\n</div>\n<div class=\"detail-backdrop\" id=\"detail-backdrop\"><div class=\"detail\" id=\"detail\"></div></div>\n<!-- IGS_DATA_SLOT -->\n<script>\n(()=>{\n'use strict';\nconst dataNode=document.getElementById('preview-data');const DATA=dataNode?JSON.parse(dataNode.textContent):{posts:[],collections:[],allCounts:{},total:0,creatorTotal:0,embedReady:0};\nconst posts=DATA.posts||[];let collections=DATA.collections||[];const countMap=DATA.allCounts||{};const taxonomy=Array.isArray(DATA.taxonomy)?DATA.taxonomy:[];const manualMoveToken=String(DATA.manualMoveToken||'');let currentDetailKey='';let pendingMoveRequest='';\nconst $=id=>document.getElementById(id);const esc=s=>String(s??'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]));\nlet view='overview',activeCategory='ALL',query='',sort='oldest',mediaFilter='all',visibleLimit=24;\nconst validImg=u=>{try{const x=new URL(u);return x.protocol==='https:'&&(x.hostname.endsWith('fbcdn.net')||x.hostname.endsWith('cdninstagram.com')||x.hostname.endsWith('instagram.com'))?x.href:''}catch{return ''}};\nfunction mediaPlaceholder(label='Preview unavailable'){return `<span class=\"media-placeholder\" role=\"img\" aria-label=\"${esc(label)}\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"3.5\" y=\"4.5\" width=\"17\" height=\"15\" rx=\"1.5\"/><circle cx=\"9\" cy=\"10\" r=\"1.7\"/><path d=\"m5 17 4.5-4 3.2 2.6 2.6-2.1 3.7 3.5\"/></svg></span>`}\nfunction img(u,alt=''){const v=validImg(u);return v?`<img src=\"${esc(v)}\" alt=\"${esc(alt)}\" loading=\"lazy\" referrerpolicy=\"no-referrer\">`:mediaPlaceholder('Saved post preview unavailable')}\nfunction relativeTime(value){const t=Number(value)||0;if(!t)return 'Saved post';const mins=Math.max(0,Math.floor((Date.now()-t)/60000));if(mins<1)return 'Just saved';if(mins<60)return `${mins}m ago`;const hours=Math.floor(mins/60);if(hours<24)return `${hours}h ago`;const days=Math.floor(hours/24);if(days<7)return `${days}d ago`;const weeks=Math.floor(days/7);if(weeks<5)return `${weeks}w ago`;const months=Math.floor(days/30);if(months<12)return `${months}mo ago`;return `${Math.floor(days/365)}y ago`}\nfunction captionOrMeta(p,n){const cap=String(p.caption||'').replace(/\\s+/g,' ').trim();return cap?short(cap,n):`${p.subcategory||p.category||'Saved'} · ${relativeTime(p.savedAt)}`}\n\nfunction type(p){const m=String(p.mediaType||'').toLowerCase();return m.includes('reel')||p.isVideo?'REEL':m.includes('carousel')?'CAROUSEL':'POST'}\nfunction short(s,n=56){s=String(s||'').replace(/\\s+/g,' ').trim();return s.length>n?s.slice(0,n-1)+'…':s}\nfunction renderSide(){ $('nav-all-count').textContent=DATA.total.toLocaleString(); $('collection-nav').innerHTML=collections.map(c=>`<button class=\"nav-item ${activeCategory===c.name?'active':''}\" data-category=\"${esc(c.name)}\"><span class=\"nav-icon\">◦</span><span class=\"nav-name\">${esc(c.name)}</span><span class=\"nav-count\">${Number(c.count).toLocaleString()}</span></button>`).join('');}\nfunction tile(p){return `<button class=\"recent-item\" data-post=\"${esc(p.storageKey)}\"><div class=\"recent-image\">${img(p.thumbnailUrl,p.username)}<span class=\"recent-type\">${type(p)}</span></div><div class=\"recent-user\">@${esc(p.username||'creator')}</div><div class=\"recent-caption\">${esc(captionOrMeta(p,48))}</div></button>`}\nfunction card(p){return `<button class=\"post-card\" data-post=\"${esc(p.storageKey)}\"><div class=\"post-cover\">${img(p.thumbnailUrl,p.username)}<span class=\"badge\">${type(p)}</span></div><div class=\"post-meta\"><span class=\"post-user\">@${esc(p.username||'creator')}</span></div><div class=\"post-caption\">${esc(captionOrMeta(p,58))}</div></button>`}\nfunction collectionCard(c){const arr=(c.cover||[]).slice(0,4);while(arr.length<4)arr.push('');return `<button class=\"collection-card\" data-category=\"${esc(c.name)}\"><div class=\"collection-cover\">${arr.map(u=>`<div class=\"cover-cell\">${img(u,c.name)}</div>`).join('')}</div><div class=\"collection-details\"><span class=\"collection-name\">${esc(c.name)}</span><span class=\"collection-count\">${Number(c.count).toLocaleString()}</span></div><div class=\"collection-sub\">${esc((c.subs||[]).join(' · '))}</div></button>`}\nfunction sorted(arr){let a=[...arr];if(sort==='oldest')a.sort((x,y)=>(x.savedAt||0)-(y.savedAt||0));else if(sort==='creator')a.sort((x,y)=>String(x.username).localeCompare(String(y.username)));else a.sort((x,y)=>(y.savedAt||0)-(x.savedAt||0));return a;}\nfunction filtered(){return sorted(posts.filter(p=>{if(activeCategory!=='ALL'&&p.category!==activeCategory)return false;if(mediaFilter!=='all'&&type(p).toLowerCase()!==mediaFilter)return false;if(query){const t=[p.username,p.fullName,p.caption,p.category,p.subcategory,...(p.hashtags||[])].join(' ').toLowerCase();if(!t.includes(query))return false;}if(view==='favourites')return false;return true;}));}\nfunction setHeading(){const names={overview:['Your saved library.','A home for everything you save.'],all:['All saves.','Every post you have collected, in one place.'],recent:['Recently saved.','The latest posts you chose to keep.'],favourites:['Favourites.','A place for the posts you want to find again quickly.'],category:[activeCategory,`A collection of ${activeCategory.toLowerCase()} references and inspiration.`]};let x=names[view]||names.category;$('headline').textContent=x[0];$('intro-copy').textContent=x[1];$('crumb').textContent=activeCategory!=='ALL'?activeCategory:({overview:'Home',all:'All saves',recent:'Recently saved',favourites:'Favourites'}[view]||view);}\nfunction render(){renderSide();setHeading();document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===view));document.querySelectorAll('[data-media-filter]').forEach(b=>{const on=b.dataset.mediaFilter===mediaFilter;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});$('recent-section').style.display=view==='overview'?'block':'none';$('collections-section').style.display=view==='overview'?'block':'none';$('posts-section').style.display=view==='overview'?'block':'block';let recent=[...posts].sort((a,b)=>(b.savedAt||0)-(a.savedAt||0)).filter(p=>mediaFilter==='all'||type(p).toLowerCase()===mediaFilter).slice(0,6);$('recent-row').innerHTML=recent.map(tile).join('');let shownCollections=collections.filter(c=>!query||([c.name,...(c.subs||[])].join(' ').toLowerCase().includes(query)));$('collections-grid').innerHTML=shownCollections.map(collectionCard).join('');$('collection-count-label').textContent=shownCollections.length+' collections';let arr=filtered();if(view==='recent')arr=filtered().sort((a,b)=>(b.savedAt||0)-(a.savedAt||0)).slice(0,12);if(view==='favourites')arr=[];$('posts-heading').textContent=activeCategory!=='ALL'?activeCategory:(view==='recent'?'Recent posts':view==='favourites'?'Favourites':'All saves');$('posts-note').textContent=view==='overview'?'A visual index of your saved posts':`${arr.length} posts in this view`;const visibleMarkup=arr.slice(0,visibleLimit).map(card).join('');$('posts-grid').innerHTML=visibleMarkup||'<div style=\"grid-column:1/-1;color:#7e897d;font-size:11px;padding:24px 0\">No matching saved posts.</div>';if(arr.length>visibleLimit){const more=document.createElement('button');more.id='load-more';more.className='load-more';more.textContent=`Load more · ${Math.min(visibleLimit,arr.length).toLocaleString()} of ${arr.length.toLocaleString()}`;$('posts-grid').appendChild(more);}}\nfunction setView(v){view=v;activeCategory='ALL';visibleLimit=24;render();window.scrollTo({top:0,behavior:'smooth'});}\nfunction embedUrl(p){const u=String(p.embedUrl||'');return /^https:\\/\\/www\\.instagram\\.com\\/(?:p|reel)\\/[A-Za-z0-9_-]{5,20}\\/$/.test(u)?u:'';}\nfunction loadInstagramEmbeds(){const run=()=>{try{if(window.instgrm&&window.instgrm.Embeds&&typeof window.instgrm.Embeds.process==='function')window.instgrm.Embeds.process();}catch(err){console.warn('Instagram embed could not be processed',err);}};if(window.instgrm&&window.instgrm.Embeds){run();return;}let script=document.querySelector('script[data-ig-embed-loader]');if(script){script.addEventListener('load',run,{once:true});setTimeout(run,700);return;}script=document.createElement('script');script.src='https://www.instagram.com/embed.js';script.async=true;script.dataset.igEmbedLoader='true';script.onload=()=>{run();setTimeout(run,350);};script.onerror=()=>{const host=$('instagram-embed-host');if(host)host.innerHTML=host.dataset.fallback||'<div class=\"embed-fallback\">Instagram could not load this embed. Open the original post instead.</div>';};document.body.appendChild(script);}\nfunction subcategoriesFor(category){if(category==='Miscellaneous')return ['General'];const found=taxonomy.find(x=>x.name===category);return found&&found.subcategories&&found.subcategories.length?found.subcategories:['General'];}\nfunction categoryOptionsMarkup(selected){const names=['Miscellaneous',...taxonomy.map(x=>x.name).filter(x=>x!=='Miscellaneous')];return [...new Set(names)].map(name=>`<option value=\"${esc(name)}\" ${name===selected?'selected':''}>${esc(name)}</option>`).join('');}\nfunction subcategoryOptionsMarkup(category,selected){return subcategoriesFor(category).map(name=>`<option value=\"${esc(name)}\" ${name===selected?'selected':''}>${esc(name)}</option>`).join('');}\nfunction rebuildCollections(){const grouped=new Map();posts.forEach(p=>{const name=p.category||'Miscellaneous';if(!grouped.has(name))grouped.set(name,[]);grouped.get(name).push(p);});collections=[...grouped.entries()].map(([name,items])=>{const newest=[...items].sort((a,b)=>(b.savedAt||0)-(a.savedAt||0));return{name,count:items.length,subs:[...new Set(items.map(p=>p.subcategory||'General'))].sort(),cover:[...new Set(newest.map(p=>p.thumbnailUrl).filter(Boolean))].slice(0,4)};}).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name));}\nfunction moveStatus(message){const el=$('move-status');if(el)el.textContent=message;}\nfunction requestCategoryChange(action){const p=posts.find(x=>x.storageKey===currentDetailKey);if(!p)return;if(!window.opener||!manualMoveToken){moveStatus('Open the library from the Saved Sorter to save category changes.');return;}const category=$('move-category')?.value||p.category;const subcategory=$('move-subcategory')?.value||'General';const requestId=`${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;pendingMoveRequest=requestId;const button=$('move-save');if(button){button.disabled=true;button.textContent='Saving…';}moveStatus('Saving your category choice…');window.opener.postMessage({type:action==='automatic'?'IGSS_AUTO_CLASSIFY_POST':'IGSS_MOVE_POST',token:manualMoveToken,requestId,storageKey:p.storageKey,category,subcategory},'*');}\nfunction detail(p){currentDetailKey=p.storageKey;const node=$('detail');const url=embedUrl(p);const fallback=`<div class=\"embed-fallback\">${img(p.thumbnailUrl,p.username)}<div>This save does not have a usable Instagram shortcode for an embedded preview. You can still open the original post.</div><a class=\"fallback-action\" href=\"${esc(p.originalUrl||p.url||'#')}\" target=\"_blank\" rel=\"noopener\">Open on Instagram ↗</a></div>`;const media=url?`<div class=\"detail-media\"><div id=\"instagram-embed-host\"><blockquote class=\"instagram-media\" data-instgrm-captioned data-instgrm-permalink=\"${esc(url)}\" data-instgrm-version=\"14\" style=\"background:#fff;border:0;border-radius:4px;box-shadow:0 0 1px 0 rgba(0,0,0,.5),0 1px 10px 0 rgba(0,0,0,.15);margin:1px;max-width:540px;min-width:280px;padding:0;width:calc(100% - 2px);\"><a href=\"${esc(url)}\" target=\"_blank\" rel=\"noopener\">View this ${type(p).toLowerCase()} on Instagram</a></blockquote><p class=\"embed-note\">Loading the original Instagram ${type(p).toLowerCase()}. If it does not appear, the post may be private, unavailable or have embeds disabled.</p>${p.thumbnailUrl?`<details class=\"embed-thumb-fallback\"><summary>View saved thumbnail instead</summary>${img(p.thumbnailUrl,p.username)}</details>`:''}</div></div>`:`<div class=\"detail-media\">${fallback}</div>`;const currentCategory=p.category||'Miscellaneous';const currentSubcategory=p.subcategory||'General';node.innerHTML=`<button class=\"detail-close\" id=\"detail-close\" aria-label=\"Close\">×</button>${media}<div class=\"detail-copy\"><div class=\"eyebrow\" id=\"detail-category\">${esc(currentCategory)} · ${esc(currentSubcategory)}${p.categoryOverride?'<span class=\"manual-flag\">Manual</span>':''}</div><div class=\"detail-user\">@${esc(p.username||'creator')}</div><div class=\"detail-caption\">${esc(p.caption||'No caption available.')}</div><section class=\"category-move\"><div class=\"category-move-title\">Move to collection</div><div class=\"category-move-grid\"><label>Collection<select id=\"move-category\">${categoryOptionsMarkup(currentCategory)}</select></label><label>Subcategory<select id=\"move-subcategory\" ${currentCategory==='Miscellaneous'?'disabled':''}>${subcategoryOptionsMarkup(currentCategory,currentSubcategory)}</select></label></div><div class=\"category-move-actions\"><button id=\"move-save\" type=\"button\">Move post</button>${p.categoryOverride?'<button id=\"move-auto\" class=\"secondary\" type=\"button\">Use automatic</button>':''}</div><div id=\"move-status\" class=\"category-move-status\">${p.categoryOverride?'Your manual category is protected from automatic re-sorting.':'Choose a collection and subcategory. Your choice will be saved locally.'}</div></section><div class=\"detail-actions\"><a class=\"open-ig\" href=\"${esc(p.originalUrl||p.url||'#')}\" target=\"_blank\" rel=\"noopener\">Open on Instagram ↗</a><button class=\"close-btn\" id=\"detail-done\">Done</button></div></div>`;$('detail-backdrop').classList.add('open');$('detail-close').onclick=closeDetail;$('detail-done').onclick=closeDetail;$('move-save').onclick=()=>requestCategoryChange('move');const autoButton=$('move-auto');if(autoButton)autoButton.onclick=()=>requestCategoryChange('automatic');$('move-category').onchange=()=>{const category=$('move-category').value;const subs=subcategoriesFor(category);$('move-subcategory').innerHTML=subcategoryOptionsMarkup(category,subs[0]||'General');$('move-subcategory').disabled=category==='Miscellaneous';};if(url)setTimeout(loadInstagramEmbeds,60);} \nwindow.addEventListener('message',event=>{if(event.source!==window.opener||!event.data||event.data.type!=='IGSS_MOVE_RESULT'||event.data.token!==manualMoveToken||event.data.requestId!==pendingMoveRequest)return;const p=posts.find(x=>x.storageKey===event.data.storageKey);const button=$('move-save');if(!p)return;if(button){button.disabled=false;button.textContent='Move post';}if(!event.data.ok){moveStatus(event.data.error||'Could not save this category.');return;}p.category=event.data.category;p.subcategory=event.data.subcategory;p.categoryOverride=Boolean(event.data.categoryOverride);p.manualCategory=p.categoryOverride?p.category:'';p.manualSubcategory=p.categoryOverride?p.subcategory:'';rebuildCollections();render();const label=$('detail-category');if(label)label.innerHTML=`${esc(p.category)} · ${esc(p.subcategory)}${p.categoryOverride?'<span class=\"manual-flag\">Manual</span>':''}`;const cat=$('move-category');if(cat)cat.value=p.category;const sub=$('move-subcategory');if(sub){sub.innerHTML=subcategoryOptionsMarkup(p.category,p.subcategory);sub.disabled=p.category==='Miscellaneous';}moveStatus(p.categoryOverride?'Category saved. Automatic sorting will respect this choice.':'Automatic categorisation restored.');pendingMoveRequest='';});\nfunction closeDetail(){$('detail-backdrop').classList.remove('open');}\ndocument.addEventListener('click',e=>{if(e.target.closest('#load-more')){visibleLimit+=24;render();return;}const v=e.target.closest('[data-view]');if(v){setView(v.dataset.view);return;}const c=e.target.closest('[data-category]');if(c){activeCategory=c.dataset.category;view='category';visibleLimit=24;render();window.scrollTo({top:0,behavior:'smooth'});return;}const p=e.target.closest('[data-post]');if(p){const found=posts.find(x=>x.storageKey===p.dataset.post);if(found)detail(found);}});\n$('search').addEventListener('input',e=>{query=e.target.value.toLowerCase().trim();visibleLimit=24;render();});$('sort').addEventListener('change',e=>{sort=e.target.value;render();});$('media-filter').addEventListener('click',e=>{const btn=e.target.closest('[data-media-filter]');if(!btn)return;mediaFilter=btn.dataset.mediaFilter;visibleLimit=24;render();});$('detail-backdrop').addEventListener('click',e=>{if(e.target===$('detail-backdrop'))closeDetail();});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDetail();if(e.key==='/'&&document.activeElement!==$('search')){e.preventDefault();$('search').focus();}});\ndocument.addEventListener('error',e=>{if(e.target&&e.target.tagName==='IMG'){e.target.style.display='none';const holder=e.target.parentElement;if(holder){holder.classList.add('image-failed');if(!holder.querySelector('.media-placeholder')){holder.insertAdjacentHTML('beforeend',mediaPlaceholder('Thumbnail unavailable'));}}}},true);\n$('posts-heading').textContent='All saves';$('stat-saves').textContent=DATA.total.toLocaleString();$('stat-collections').textContent=String(collections.length);$('stat-creators').textContent=DATA.creatorTotal.toLocaleString();$('header-count').textContent=DATA.total.toLocaleString()+' saves';render();\n})();\n</script>\n<script>\n\n/*\n * Sift — Companion procedural crawler overlay\n * Multi-companion procedural organism system with coordinated cursor pursuit and shared surface exploration.\n * Public API: window.SiftPip / window.IGSavedCrawler (compatibility alias)\n * No external dependencies or network requests.\n */\n(() => {\n  'use strict';\n\n  const GLOBAL_KEY = 'IGSavedCrawler';\n  const INSTANCE_KEY = '__igSavedCrawlerOverlayV1';\n  const prior = window[INSTANCE_KEY];\n  if (prior && typeof prior.destroy === 'function') prior.destroy();\n\n  const CONFIG = Object.freeze({\n    zIndex: 999999,\n    bodySegments: 11,\n    bodySpacing: 14.2,\n    legPairs: 10,\n    legUpper: 25,\n    legLower: 30,\n    legSpread: 35,\n    strideForward: 12,\n    maxTargets: 20,\n    visibleNodes: 7,\n    targetHoldMs: 640,\n    activeSpeed: 96,\n    idleSpeed: 38,\n    activeAcceleration: 112,\n    idleAcceleration: 64,\n    activeTurnRate: 1.88,\n    idleTurnRate: 1.42,\n    minTurnRadius: 138,\n    gaitSwingRatio: 0.25,\n    gaitPhaseDelay: 0.092,\n    gaitCadenceIdle: 0.30,\n    gaitCadenceActive: 1.55,\n    gaitCadenceCursor: 1.85,\n    forcedStepDurationMs: 285,\n    ambientScanInterval: 7600,\n    roamInterval: 5200,\n    trackingRadius: 176,\n    maxLinkDistance: 126,\n    surfaceScanInterval: 3200,\n    surfaceFeatureLimit: 22,\n    surfaceCacheLimit: 56,\n    surfaceHighlightLimit: 4,\n    tactileProbeRadius: 48,\n    tactileProbeCooldown: 1450,\n    featureRelationDistance: 188,\n    featureRelationLimit: 3,\n    ambientCandidateLimit: 24,\n    legSnapDistance: 54,\n    targetFps: 26,\n    maxDpr: 1.35,\n    reducedMotionFps: 18,\n    cursorLagSeconds: 0.22,\n    cursorMaxSpeed: 292,\n    cursorAcceleration: 560,\n    cursorTurnRate: 2.65,\n    cursorTurnRadius: 62,\n    cursorTrailingDistance: 22\n  });\n\n\n  const CHARACTER_PROFILES = Object.freeze({\n    // Pip deliberately retains the v3.11.3 silhouette, proportions and movement.\n    pip: Object.freeze({ id: 'pip', name: 'Pip', description: 'The original articulated centipede', morphology: 'procedural-centipede', bodySegments: 11, bodySpacing: 14.2, legPairs: 10, legSpread: 35, bodyWidth: 1, headScale: 1, antennaScale: 1, plateStyle: 'panel', maxAngularVelocity: 1.92, turnAcceleration: 15, minTurnRadius: 58, personalSpace: 78 }),\n    // Mote is a true eight-legged arachnid: compact cephalothorax, separate abdomen,\n    // clustered eyes, short palps and a diagonal-pair scuttle.\n    mote: Object.freeze({ id: 'mote', name: 'Mote', description: 'An eight-legged arachnid with a separate rounded abdomen', morphology: 'arachnid', bodySegments: 7, bodySpacing: 12.4, legPairs: 4, legSpread: 39, bodyWidth: 1.16, headScale: 0.88, antennaScale: 0.56, plateStyle: 'orb', legScale: 1.16, gaitScale: 1.34, strideScale: 0.78, travelSpeedScale: 0.90, accelerationScale: 1.22, turnScale: 1.30, maxAngularVelocity: 3.14, turnAcceleration: 20, minTurnRadius: 42, personalSpace: 72 }),\n    // Rook is a many-ringed millipede: low armour, dense short legs and a travelling wave.\n    rook: Object.freeze({ id: 'rook', name: 'Rook', description: 'A long millipede with dense rings and rippling legs', morphology: 'millipede', bodySegments: 19, bodySpacing: 9.8, legPairs: 18, legSpread: 17, bodyWidth: 0.82, headScale: 0.78, antennaScale: 1.55, plateStyle: 'millipede', legScale: 0.70, gaitScale: 0.88, strideScale: 0.66, travelSpeedScale: 0.78, accelerationScale: 0.76, turnScale: 0.72, maxAngularVelocity: 1.134, turnAcceleration: 8.5, minTurnRadius: 88, personalSpace: 104 })\n  });\n\n  const PALETTE_PRESETS = Object.freeze({\n    // Restored Sift's original lively v3.11.3 palette.\n    vibrant: Object.freeze({ primary: '#ff4052', secondary: '#56e5f5', highlight: '#9be75a', light: '#f0f3ed', warm: '#d6ed62' }),\n    field: Object.freeze({ primary: '#c99b6c', secondary: '#aab8b4', highlight: '#c4cabb', light: '#e8e9e3', warm: '#d9bb8d' })\n  });\n  const COMPANION_SETTINGS_KEY = 'sift-companion-visual-settings-v1';\n  const validHex = value => /^#[0-9a-f]{6}$/i.test(String(value || ''));\n  const copyPalettes = () => ({ vibrant: { ...PALETTE_PRESETS.vibrant }, field: { ...PALETTE_PRESETS.field } });\n  const loadCompanionSettings = () => {\n    const defaults = { character: 'pip', style: 'vibrant', palettes: copyPalettes(), enabled: { pip: true, mote: false, rook: false }, cursorFollow: false };\n    try {\n      const raw = JSON.parse(window.localStorage.getItem(COMPANION_SETTINGS_KEY) || '{}');\n      if (raw && CHARACTER_PROFILES[raw.character]) defaults.character = raw.character;\n      if (raw && (raw.style === 'vibrant' || raw.style === 'field')) defaults.style = raw.style;\n      // Migrate the previous single-character setting without unexpectedly enabling every creature.\n      if (raw && raw.enabled && typeof raw.enabled === 'object') {\n        for (const id of Object.keys(CHARACTER_PROFILES)) defaults.enabled[id] = raw.enabled[id] === true;\n      } else {\n        defaults.enabled = { pip: defaults.character === 'pip', mote: defaults.character === 'mote', rook: defaults.character === 'rook' };\n      }\n      defaults.cursorFollow = raw && raw.cursorFollow === true;\n      for (const style of ['vibrant', 'field']) {\n        const saved = raw && raw.palettes && raw.palettes[style];\n        if (!saved) continue;\n        const knownDefaults = {\n          vibrant: [\n            { primary: '#ff4052', secondary: '#56e5f5', highlight: '#9be75a', light: '#f0f3ed', warm: '#d6ed62' },\n            { primary: '#FFFFFF', secondary: '#3B82F6', highlight: '#DFFF00', light: '#FFFFFF', warm: '#DFFF00' }\n          ],\n          field: [\n            { primary: '#c99b6c', secondary: '#aab8b4', highlight: '#c4cabb', light: '#e8e9e3', warm: '#d9bb8d' },\n            { primary: '#E8E9E3', secondary: '#8C9AA6', highlight: '#DFFF00', light: '#F3F4EF', warm: '#DFFF00' }\n          ]\n        };\n        for (const key of ['primary', 'secondary', 'highlight', 'light', 'warm']) {\n          if (!validHex(saved[key])) continue;\n          // Skip known shipped defaults from older releases; preserve colours the user actually customised.\n          const shippedDefault = knownDefaults[style].some(p => String(saved[key]).toLowerCase() === p[key].toLowerCase());\n          if (shippedDefault) continue;\n          defaults.palettes[style][key] = saved[key];\n        }\n      }\n    } catch (_) {}\n    if (!Object.values(defaults.enabled).some(Boolean)) defaults.enabled[defaults.character] = true;\n    return defaults;\n  };\n  let COLORS = Object.freeze({\n    red: '#ff4052', white: '#f0f3ed', cyan: '#56e5f5', acid: '#9be75a', lime: '#d6ed62', warm: '#d6ed62',\n    dim: 'rgba(220,235,240,.20)', panel: 'rgba(5,7,10,.76)'\n  });\n  const rgbaFromHex = (hex, alpha) => {\n    const clean = String(hex || '#ffffff').replace('#', '');\n    const n = parseInt(clean.length === 3 ? clean.split('').map(x => x + x).join('') : clean, 16);\n    if (!Number.isFinite(n)) return 'rgba(255,255,255,' + alpha + ')';\n    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + alpha + ')';\n  };\n\n  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));\n  const lerp = (a, b, t) => a + (b - a) * t;\n  const smooth = t => t * t * (3 - 2 * t);\n  const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);\n  const mod1 = value => ((value % 1) + 1) % 1;\n  const normalise = (x, y) => {\n    const d = Math.hypot(x, y) || 1;\n    return { x: x / d, y: y / d };\n  };\n  const shortestAngle = (from, to) => {\n    let delta = to - from;\n    while (delta > Math.PI) delta -= Math.PI * 2;\n    while (delta < -Math.PI) delta += Math.PI * 2;\n    return delta;\n  };\n  const now = () => (performance && performance.now ? performance.now() : Date.now());\n  const domPath = element => {\n    const parts = [];\n    let node = element;\n    while (node && node.nodeType === 1 && parts.length < 4) {\n      let part = String(node.tagName || 'node').toLowerCase();\n      if (node.id) {\n        part += '#' + String(node.id).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24);\n        parts.unshift(part);\n        break;\n      }\n      if (node.classList && node.classList.length) {\n        const className = Array.from(node.classList).slice(0, 2).join('.');\n        if (className) part += '.' + className;\n      }\n      const parent = node.parentElement;\n      if (parent) {\n        const sameTag = Array.from(parent.children || []).filter(child => child.tagName === node.tagName);\n        if (sameTag.length > 1) part += ':nth-of-type(' + (sameTag.indexOf(node) + 1) + ')';\n      }\n      parts.unshift(part);\n      node = parent;\n    }\n    return parts.join(' > ').slice(0, 72) || 'DOM / unknown';\n  };\n\n  class ProceduralCrawler {\n    constructor(characterId = 'pip', manager = null) {\n      this.manager = manager;\n      this.preferences = manager ? manager.settings : loadCompanionSettings();\n      this.characterId = CHARACTER_PROFILES[characterId] ? characterId : (this.preferences.character || 'pip');\n      this.shape = CHARACTER_PROFILES[this.characterId] || CHARACTER_PROFILES.pip;\n      this.enabled = this.preferences.enabled[this.characterId] === true;\n      this.cursorFollowEnabled = !!(manager ? manager.cursorFollowEnabled : this.preferences.cursorFollow);\n      this.applyColourPalette();\n      this.taskActive = false;\n      this.taskLabel = this.shape.name.toUpperCase() + ' / PROWL';\n      this.scanQueue = [];\n      this.nodes = [];\n      this.surfaceFeatures = [];\n      this.surfaceScanAt = 0;\n      this.surfaceFeatureSerial = 0;\n      this.lastAmbientKind = '';\n      this.lastSurfaceKind = '';\n      this.currentTarget = null;\n      this.lastTarget = null;\n      this.targetSerial = 0;\n      this.frameCount = 0;\n      this.lastFrame = 0;\n      this.raf = 0;\n      this.destroyed = false;\n      this.trail = [];\n      this.legs = [];\n      this.velocity = { x: 0, y: 0 };\n      this.heading = Math.PI;\n      this.turnRateNow = 0;\n      this.angularVelocity = 0;\n      this.separationBias = { x: 0, y: 0 };\n      this.bodyLean = 0;\n      this.movementSpeed = 0;\n      this.spinePath = [];\n      this.gaitClock = 0;\n      this.gaitPhase = 0;\n      this.navPath = [];\n      this.navIndex = 0;\n      this.navKey = '';\n      this.roamDestination = null;\n      this.roamSerial = 0;\n      this.nextRoamAt = now() + 900;\n      this.ambientScanAt = now() + 1500;\n      this.ambientCursor = 0;\n      this.ambientScanned = new WeakMap();\n      this.lastFrameStep = 0;\n      this.lastRenderedAt = 0;\n      this.inTick = false;\n      this.runtimeFaultCount = 0;\n      this.consecutiveRuntimeFaults = 0;\n      this.lastRuntimeWarningAt = 0;\n      this.lastRuntimeError = '';\n      this.stableFrameCount = 0;\n      this.toggleButtons = new Set();\n      this.cursorToggleButtons = new Set();\n      this.headerButtons = new Map();\n      this.settingsButtons = new Set();\n      this.settingsPanel = null;\n      this.settingsOutsideHandler = null;\n      this.autoMountObserver = null;\n      this.reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);\n      this.cursor = {\n        x: 0, y: 0, seen: false, lastTime: 0,\n        vx: 0, vy: 0, lagX: 0, lagY: 0, lagInitialised: false\n      };\n      this.telemetryAnchor = { x: 0, y: 0, side: 'right-top', initialised: false };\n      this.microState = { gazeAngle: 0, gazeTarget: 0, focusKind: 'surface', focusAt: 0, blinkUntil: 0, nextBlinkAt: now() + 2600, idleGestureAt: now() + 1800, gesture: 0, socialSignalId: 0, socialFocusPoint: null, socialFocusUntil: 0, socialPulseUntil: 0, socialResponse: 'none', socialRippleAt: 0, palpTwitchUntil: 0, socialFollowPoint: null, socialFollowUntil: 0, socialFollowKey: '', intakePulseAt: 0, intakePulseColour: COLORS.cyan, edgeTastingUntil: 0, edgeTasteCooldownAt: now() + 1600, edgeTastingRect: null, edgeTasteSide: 'top', moteFreezeUntil: 0, nextMoteFreezeAt: now() + 3200 + Math.random() * 2600, rookCoilUntil: 0, rookCoilAt: 0, rookCoilDuration: 720, rookCoilSide: 1, digestUntil: 0, digestAt: 0 };\n      this.explorationMemory = [];\n      // Always-on data foraging: tiny signals are gathered from nearby DOM surfaces and flow back to this creature.\n      this.forageParticles = [];\n      this.nextForageAt = now() + 900 + Math.random() * 900;\n      this.nextTactileProbeAt = 0;\n      this.foragePulse = 0;\n      // Scroll anchoring keeps creatures attached to the page; delayed recovery brings them back into view.\n      this.viewportRecoveryAt = 0;\n      this.viewportRecoveryUntil = 0;\n      this.viewportRecoveryCooldownUntil = 0;\n      this.viewportRecoveryPending = false;\n      this.viewportRecoveryElement = null;\n\n      this.canvas = document.createElement('canvas');\n      this.canvas.id = 'ig-saved-crawler-overlay-' + this.characterId;\n      this.canvas.setAttribute('aria-hidden', 'true');\n      this.canvas.dataset.character = this.shape.id;\n      const layerOrder = ({ pip: 1, mote: 2, rook: 3 })[this.characterId] || 1;\n      this.canvas.style.cssText = [\n        'position:fixed', 'inset:0', 'width:100vw', 'height:100vh',\n        'pointer-events:none', 'z-index:' + (2147483000 + layerOrder),\n        'display:' + (this.enabled ? 'block' : 'none'), 'visibility:visible', 'opacity:1',\n        'background:transparent', 'max-width:none', 'max-height:none', 'contain:layout style paint',\n        'transform:none', 'filter:none', 'mix-blend-mode:normal'\n      ].join(';');\n      (document.body || document.documentElement).appendChild(this.canvas);\n      this.ctx = null;\n      this.contextLost = false;\n      try { this.ctx = this.canvas.getContext('2d', { alpha: true, desynchronized: true }); } catch (_) {}\n      if (!this.ctx) { try { this.ctx = this.canvas.getContext('2d', { alpha: true }); } catch (_) {} }\n      this._onContextLost = event => { if (event && event.preventDefault) event.preventDefault(); this.contextLost = true; this.stopLoop(); };\n      this._onContextRestored = () => {\n        this.contextLost = false;\n        try { this.ctx = this.canvas.getContext('2d', { alpha: true }); } catch (_) { this.ctx = null; }\n        this.resize();\n        this.startLoop();\n      };\n      this.canvas.addEventListener('contextlost', this._onContextLost, false);\n      this.canvas.addEventListener('contextrestored', this._onContextRestored, false);\n\n      this.width = 0;\n      this.height = 0;\n      this.dpr = 1;\n      this.body = [];\n      this.head = { x: 0, y: 0 };\n      this._resize = this.resize.bind(this);\n      this._tick = this.tick.bind(this);\n      this._visibility = this.onVisibilityChange.bind(this);\n      this._pointerMove = this.onPointerMove.bind(this);\n      this._onMotionPreference = this.onMotionPreference.bind(this);\n\n      window.addEventListener('resize', this._resize, { passive: true });\n      // Pointer samples are broadcast once by the shared manager after all companions are created.\n      document.addEventListener('visibilitychange', this._visibility);\n      if (window.matchMedia) {\n        this.motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');\n        if (this.motionQuery.addEventListener) this.motionQuery.addEventListener('change', this._onMotionPreference);\n        else if (this.motionQuery.addListener) this.motionQuery.addListener(this._onMotionPreference);\n      }\n\n      this.resize();\n      this.seedBody();\n      this.startLoop();\n    }\n\n    resize() {\n      const vv = window.visualViewport;\n      this.width = Math.max(1, Math.round(vv ? vv.width : window.innerWidth));\n      this.height = Math.max(1, Math.round(vv ? vv.height : window.innerHeight));\n      const activeCount = Math.max(1, this.manager ? this.manager.getEnabledInstances().length : 1);\n      const dprBudget = CONFIG.maxDpr / Math.sqrt(activeCount);\n      this.dpr = Math.min(window.devicePixelRatio || 1, Math.max(0.90, dprBudget));\n      this.canvas.width = Math.round(this.width * this.dpr);\n      this.canvas.height = Math.round(this.height * this.dpr);\n      this.canvas.style.width = this.width + 'px';\n      this.canvas.style.height = this.height + 'px';\n      if (this.ctx && !this.contextLost) this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);\n      if (this.body.length) {\n        this.head.x = clamp(this.head.x, 42, this.width - 42);\n        this.head.y = clamp(this.head.y, 42, this.height - 42);\n        this.navPath = [];\n        this.navIndex = 0;\n        this.navKey = '';\n      }\n    }\n\n    ensureCanvasMounted() {\n      if (!this.canvas) return;\n      if (!this.canvas.isConnected) (document.body || document.documentElement).appendChild(this.canvas);\n      if (this.enabled) {\n        if (this.canvas.style.display !== 'block') this.canvas.style.display = 'block';\n        if (this.canvas.style.visibility !== 'visible') this.canvas.style.visibility = 'visible';\n        if (this.canvas.style.opacity !== '1') this.canvas.style.opacity = '1';\n      }\n      if (!this.ctx && !this.contextLost) {\n        try { this.ctx = this.canvas.getContext('2d', { alpha: true }); } catch (_) { this.ctx = null; }\n        if (this.ctx) this.resize();\n      }\n    }\n\n    translateViewport(dx, dy) {\n      if (!Number.isFinite(dx) || !Number.isFinite(dy) || (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01)) return;\n      const shifted = new Set();\n      const shiftedRects = new Set();\n      const point = value => {\n        if (!value || typeof value !== 'object' || shifted.has(value)) return;\n        shifted.add(value);\n        if (Number.isFinite(value.x)) value.x += dx;\n        if (Number.isFinite(value.y)) value.y += dy;\n      };\n      const rect = value => {\n        if (!value || typeof value !== 'object' || shiftedRects.has(value)) return;\n        shiftedRects.add(value);\n        for (const key of ['left','right']) if (Number.isFinite(value[key])) value[key] += dx;\n        for (const key of ['top','bottom']) if (Number.isFinite(value[key])) value[key] += dy;\n      };\n      point(this.head);\n      for (const collection of [this.body, this.spinePath, this.trail, this.navPath, this.nodes, this.scanQueue]) {\n        if (Array.isArray(collection)) for (const item of collection) { const firstVisit = item && typeof item === 'object' && !shifted.has(item); point(item); if (item && item.rect) rect(item.rect); if (item && '_siftRectAt' in item) item._siftRectAt = 0; if (firstVisit && Number.isFinite(item.focusX)) item.focusX += dx; if (firstVisit && Number.isFinite(item.focusY)) item.focusY += dy; }\n      }\n      if (this.currentTarget) { point(this.currentTarget); if (this.currentTarget.rect) rect(this.currentTarget.rect); this.currentTarget._siftRectAt = 0; }\n      if (this.lastTarget) { point(this.lastTarget); if (this.lastTarget.rect) rect(this.lastTarget.rect); this.lastTarget._siftRectAt = 0; }\n      if (this.roamDestination) point(this.roamDestination);\n      for (const leg of this.legs || []) {\n        leg._siftRectAt = 0;\n        for (const key of ['x','fromX','toX','contactX']) if (Number.isFinite(leg[key])) leg[key] += dx;\n        for (const key of ['y','fromY','toY','contactY']) if (Number.isFinite(leg[key])) leg[key] += dy;\n      }\n      for (const feature of this.surfaceFeatures || []) if (feature) feature._siftRectAt = 0;\n      for (const particle of this.forageParticles || []) {\n        particle._siftRectAt = 0;\n        for (const key of ['x','sourceX']) if (Number.isFinite(particle[key])) particle[key] += dx;\n        for (const key of ['y','sourceY']) if (Number.isFinite(particle[key])) particle[key] += dy;\n      }\n      if (this.telemetryAnchor) { if (Number.isFinite(this.telemetryAnchor.x)) this.telemetryAnchor.x += dx; if (Number.isFinite(this.telemetryAnchor.y)) this.telemetryAnchor.y += dy; }\n      const state = this.microState;\n      if (state) { point(state.socialFocusPoint); point(state.socialFollowPoint); if (state.edgeTastingRect) rect(state.edgeTastingRect); }\n      this.viewportRecoveryPending = true;\n      this.viewportRecoveryAt = now() + 240 + Math.random() * 220;\n      this.viewportRecoveryCooldownUntil = now() + 120;\n      this.navKey = ''; this.navPath = []; this.navIndex = 0;\n    }\n\n    getCachedElementRect(element, owner, time, interval = 96) {\n      if (!element || !element.isConnected || typeof element.getBoundingClientRect !== 'function') return null;\n      const cache = this.manager && this.manager.sharedRectCache;\n      const maxAge = Math.min(88, Math.max(24, interval));\n      const shared = cache && cache.get(element);\n      if (shared && time - shared.at < maxAge) {\n        if (owner) { owner._siftRect = shared.rect; owner._siftRectAt = shared.at; }\n        return shared.rect;\n      }\n      if (owner && owner._siftRect && time - (owner._siftRectAt || 0) < interval) {\n        if (cache) cache.set(element, { at: owner._siftRectAt, rect: owner._siftRect });\n        return owner._siftRect;\n      }\n      let r;\n      try { r = element.getBoundingClientRect(); } catch (_) { return shared?.rect || (owner && owner._siftRect ? owner._siftRect : null); }\n      if (!r || !Number.isFinite(r.left) || !Number.isFinite(r.top) || !Number.isFinite(r.width) || !Number.isFinite(r.height) || r.width < 1 || r.height < 1) return null;\n      const rect = { left:r.left, top:r.top, right:r.right, bottom:r.bottom, width:r.width, height:r.height };\n      if (owner) { owner._siftRect = rect; owner._siftRectAt = time; }\n      if (cache) cache.set(element, { at: time, rect });\n      return rect;\n    }\n\n    getFeatureRect(feature, time, interval = 120) {\n      if (!feature) return null;\n      const rect = feature.element\n        ? this.getCachedElementRect(feature.element, feature, time, interval)\n        : feature.rect;\n      if (!rect || rect.width < 1 || rect.height < 1) return null;\n      feature.rect = rect;\n      feature.x = (rect.left + rect.right) * 0.5;\n      feature.y = (rect.top + rect.bottom) * 0.5;\n      const inset = Math.min(5, Math.max(2, Math.min(rect.width, rect.height) * 0.07));\n      const left = rect.left + inset, right = rect.right - inset;\n      const top = rect.top + inset, bottom = rect.bottom - inset;\n      if (feature.kind === 'text') {\n        const y = top + (bottom - top) * 0.72;\n        feature.points = [{x:left+2,y},{x:(left+right)/2,y},{x:right-2,y}];\n      } else if (feature.kind === 'image') {\n        const cx=(left+right)/2, cy=(top+bottom)/2;\n        feature.points = [{x:cx,y:top},{x:right,y:cy},{x:cx,y:bottom},{x:left,y:cy}];\n      } else {\n        feature.points = [{x:left,y:top},{x:right,y:top},{x:right,y:bottom},{x:left,y:bottom}];\n      }\n      return rect;\n    }\n\n    seedBody(preservePosition = false) {\n      const spawn = this.manager ? this.manager.getSpawnPosition(this.characterId) : { x: 0.70, y: 0.56 };\n      const startX = preservePosition && Number.isFinite(this.head.x) ? this.head.x : this.width * spawn.x;\n      const startY = preservePosition && Number.isFinite(this.head.y) ? this.head.y : this.height * spawn.y;\n      this.head = { x: clamp(startX, 42, Math.max(42, this.width - 42)), y: clamp(startY, 42, Math.max(42, this.height - 42)) };\n      this.heading = Math.PI;\n      this.movementSpeed = 0;\n      this.velocity = { x: 0, y: 0 };\n      this.body = [];\n      this.spinePath = [];\n      for (let i = 0; i < this.shape.bodySegments; i++) {\n        const point = {\n          x: this.head.x - Math.cos(this.heading) * i * this.shape.bodySpacing,\n          y: this.head.y - Math.sin(this.heading) * i * this.shape.bodySpacing\n        };\n        this.body.push({ x: point.x, y: point.y });\n        this.spinePath.push({ x: point.x, y: point.y });\n      }\n      this.legs = [];\n      for (let pair = 0; pair < this.shape.legPairs; pair++) {\n        const anchorIndex = pair + 1;\n        const tangent = { x: Math.cos(this.heading), y: Math.sin(this.heading) };\n        const normal = { x: -tangent.y, y: tangent.x };\n        const anchor = this.getLegRoot({ pair, side: 0, anchorIndex });\n        for (const side of [-1, 1]) {\n          const foot = {\n            x: anchor.x + normal.x * side * this.shape.legSpread + tangent.x * 7,\n            y: anchor.y + normal.y * side * this.shape.legSpread + tangent.y * 7\n          };\n          const legSeed = (pair * 17 + (side > 0 ? 11 : 3)) % 13;\n          let initialPhase = mod1(pair * 0.071 + (side > 0 ? 0.047 : 0) + (legSeed - 6) * 0.0035);\n          if (this.shape.morphology === 'arachnid') {\n            // Four alternating diagonal pairs, each with a little individual timing drift.\n            // This avoids the old two-bank march where half the feet lifted together.\n            const diagonalGroup = (pair + (side > 0 ? 2 : 0)) % 4;\n            const phaseJitter = (legSeed - 6) * 0.0065 + (side > 0 ? 0.012 : -0.008);\n            initialPhase = mod1(diagonalGroup * 0.25 + phaseJitter);\n          } else if (this.shape.morphology === 'millipede') {\n            initialPhase = mod1(pair * 0.137 + (side > 0 ? 0.48 : 0));\n          }\n          this.legs.push({\n            id: pair * 2 + (side > 0 ? 1 : 0), pair, side, anchorIndex,\n            x: foot.x, y: foot.y,\n            fromX: foot.x, fromY: foot.y,\n            toX: foot.x, toY: foot.y,\n            stepping: false, forcedStep: false,\n            stepAt: 0, stepDuration: 0,\n            phase: initialPhase,\n            phaseOffset: 0,\n            cadenceScale: this.shape.morphology === 'arachnid' ? (0.84 + legSeed * 0.024) : (0.91 + legSeed * 0.014),\n            swingScale: 0.91 + ((legSeed * 3) % 7) * 0.027,\n            stepScale: 0.91 + ((legSeed * 5) % 7) * 0.026,\n            liftScale: 0.86 + ((legSeed * 2) % 6) * 0.045,\n            lastPhase: initialPhase, phaseInitialised: true,\n            contactFeatureId: null,\n            contactElement: null, contactPointIndex: null, contactU: null, contactV: null,\n            contactX: null, contactY: null,\n            contactBlend: 0,\n            contactHoldUntil: 0\n          });\n        }\n      }\n      this.gaitClock = 0.18;\n      this.gaitPhase = 0;\n    }\n\n    getLegDimensions() {\n      const scale = this.shape.legScale || 1;\n      const upper = CONFIG.legUpper * scale;\n      const lower = CONFIG.legLower * scale;\n      return { upper, lower, reach: upper + lower - 2 };\n    }\n\n    isFootContactReserved(point, leg) {\n      if (this.shape.morphology !== 'arachnid') return false;\n      const minimumSpacing = 21;\n      for (const other of this.legs) {\n        if (other === leg) continue;\n        // Reserve both a planted point and an in-flight landing so two feet cannot\n        // converge on the same corner during the same gait cycle.\n        const reserved = other.stepping && other.contactElement\n          ? { x: other.toX, y: other.toY }\n          : (other.contactElement ? { x: other.contactX ?? other.x, y: other.contactY ?? other.y } : null);\n        if (reserved && dist(point, reserved) < minimumSpacing) return true;\n      }\n      return false;\n    }\n\n    createFootContact(feature, point, pointIndex) {\n      const rect = feature.rect || (feature.element && feature.element.getBoundingClientRect());\n      if (!rect || !rect.width || !rect.height) return null;\n      return {\n        x: point.x, y: point.y,\n        featureId: feature.id,\n        element: feature.element,\n        pointIndex,\n        u: clamp((point.x - rect.left) / rect.width, 0, 1),\n        v: clamp((point.y - rect.top) / rect.height, 0, 1)\n      };\n    }\n\n    clearFootContact(leg) {\n      leg.contactElement = null;\n      leg.contactU = null;\n      leg.contactV = null;\n      leg.contactX = null;\n      leg.contactY = null;\n      leg.contactPointIndex = null;\n      leg.contactFeatureId = null;\n    }\n\n    syncPlantedFoot(leg) {\n      if (!leg.contactElement || leg.stepping) return;\n      const element = leg.contactElement;\n      if (!element.isConnected || !element.getBoundingClientRect) {\n        this.clearFootContact(leg);\n        return;\n      }\n      const rect = this.getCachedElementRect(element, leg, now(), 82);\n      if (!rect || !rect.width || !rect.height) {\n        this.clearFootContact(leg);\n        return;\n      }\n      const x = rect.left + rect.width * leg.contactU;\n      const y = rect.top + rect.height * leg.contactV;\n      // Let go of surfaces that have scrolled well outside the visible workspace.\n      if (x < -24 || x > this.width + 24 || y < -24 || y > this.height + 24) {\n        this.clearFootContact(leg);\n        return;\n      }\n      leg.x = x;\n      leg.y = y;\n      leg.contactX = x;\n      leg.contactY = y;\n    }\n\n    getLegRoot(leg) {\n      if (this.shape.morphology === 'arachnid') {\n        const thorax = this.body[1] || this.body[0] || this.head;\n        const forward = { x: Math.cos(this.heading), y: Math.sin(this.heading) };\n        const side = { x: -forward.y, y: forward.x };\n        const longitudinal = (1.5 - leg.pair) * 5.5;\n        return {\n          x: thorax.x + forward.x * longitudinal + side.x * leg.side * 3.5,\n          y: thorax.y + forward.y * longitudinal + side.y * leg.side * 3.5\n        };\n      }\n      return this.body[leg.anchorIndex] || this.body[0] || this.head;\n    }\n\n    drawArachnidShell(ctx, time) {\n      const head = this.body[0];\n      const thorax = this.body[1] || head;\n      const abdomen = this.body[Math.min(4, this.body.length - 1)] || this.body[this.body.length - 1];\n      const forward = { x: Math.cos(this.heading), y: Math.sin(this.heading) };\n      const side = { x: -forward.y, y: forward.x };\n      ctx.save();\n      // Narrow pedicel linking the two unmistakable spider body sections.\n      ctx.strokeStyle = rgbaFromHex(COLORS.white, .76);\n      ctx.lineWidth = 2.0;\n      ctx.beginPath();\n      ctx.moveTo(thorax.x - forward.x * 5, thorax.y - forward.y * 5);\n      ctx.quadraticCurveTo((thorax.x + abdomen.x) * .5 + side.x * 1.5, (thorax.y + abdomen.y) * .5 + side.y * 1.5, abdomen.x + forward.x * 9, abdomen.y + forward.y * 9);\n      ctx.stroke();\n\n      // Separate oval abdomen with a bold rim and a few plated markings.\n      ctx.save(); ctx.translate(abdomen.x, abdomen.y); ctx.rotate(this.heading);\n      ctx.fillStyle = 'rgba(4,6,9,.96)';\n      ctx.strokeStyle = COLORS.white; ctx.lineWidth = 1.0;\n      ctx.beginPath(); ctx.ellipse(-1, 0, 15.5, 10.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();\n      ctx.strokeStyle = rgbaFromHex(COLORS.cyan, .86); ctx.lineWidth = .68;\n      ctx.beginPath(); ctx.ellipse(-2.2, 0, 10.8, 7.3, 0, -1.15, 1.15); ctx.stroke();\n      ctx.beginPath(); ctx.moveTo(-8, -5); ctx.quadraticCurveTo(-14, 0, -8, 5); ctx.stroke();\n      ctx.fillStyle = COLORS.acid; ctx.shadowColor = COLORS.acid; ctx.shadowBlur = 3; ctx.fillRect(-12.2, -1.2, 2.4, 2.4);\n      ctx.fillStyle = COLORS.white; ctx.fillRect(1, -2, 2.1, 2.1); ctx.fillRect(1, 1, 2.1, 2.1);\n      ctx.restore();\n\n      // Compact cephalothorax: distinct from the long segmented bodies of Pip and Rook.\n      ctx.save(); ctx.translate(thorax.x, thorax.y); ctx.rotate(this.heading);\n      ctx.fillStyle = 'rgba(3,6,8,.97)'; ctx.strokeStyle = COLORS.white; ctx.lineWidth = 1.05;\n      ctx.beginPath(); ctx.ellipse(0, 0, 10.2, 8.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();\n      ctx.strokeStyle = rgbaFromHex(COLORS.red, .82); ctx.lineWidth = .7;\n      ctx.beginPath(); ctx.moveTo(-5.5, -5); ctx.lineTo(4.5, -5); ctx.stroke();\n      ctx.fillStyle = COLORS.cyan; ctx.beginPath(); ctx.arc(-1.5, 0, 1.3, 0, Math.PI * 2); ctx.fill();\n      ctx.fillStyle = COLORS.acid; ctx.beginPath(); ctx.arc(3, 0, 1.15, 0, Math.PI * 2); ctx.fill();\n      ctx.restore();\n      ctx.restore();\n    }\n\n    drawMillipedeShell(ctx, time) {\n      for (let index = this.body.length - 1; index >= 1; index--) {\n        const center = this.body[index];\n        const prev = this.body[index - 1] || center;\n        const next = this.body[Math.min(this.body.length - 1, index + 1)] || center;\n        const axis = normalise(prev.x - next.x, prev.y - next.y);\n        const angle = Math.atan2(axis.y, axis.x);\n        const width = (5.2 + (index < 3 ? .7 : 0)) * this.shape.bodyWidth;\n        const length = 5.4 + Math.sin(index * .8) * .28;\n        const ringColor = COLORS.white;\n        ctx.save(); ctx.translate(center.x, center.y); ctx.rotate(angle);\n        ctx.fillStyle = 'rgba(3,6,8,.94)'; ctx.strokeStyle = rgbaFromHex(ringColor, .90); ctx.lineWidth = .72;\n        ctx.beginPath(); ctx.moveTo(-length, -width * .7); ctx.quadraticCurveTo(-length - 1.1, 0, -length, width * .7); ctx.lineTo(length, width * .7); ctx.quadraticCurveTo(length + 1.1, 0, length, -width * .7); ctx.closePath(); ctx.fill(); ctx.stroke();\n        ctx.strokeStyle = rgbaFromHex(COLORS.white, .34); ctx.lineWidth = .48;\n        ctx.beginPath(); ctx.moveTo(1.2, -width * .57); ctx.lineTo(1.2, width * .57); ctx.stroke();\n        // Small lateral plates make the many short limb roots read as an armoured fringe.\n        for (const side of [-1, 1]) {\n          const coilFade = this.microState && this.microState.rookCoilUntil > time ? lerp(.82,.28,Math.sin(Math.PI*clamp((time-this.microState.rookCoilAt)/Math.max(1,this.microState.rookCoilDuration),0,1))) : .82;\n          ctx.fillStyle = rgbaFromHex(COLORS.acid, coilFade);\n          ctx.beginPath(); ctx.moveTo(-1.2, side * (width * .62)); ctx.lineTo(2.1, side * (width + 1.6)); ctx.lineTo(4, side * (width * .58)); ctx.closePath(); ctx.fill();\n        }\n        if (this.microState && time - (this.microState.socialRippleAt || 0) < 1500 && this.microState.socialResponse === 'follow') {\n          const waveAge = Math.max(0, time - this.microState.socialRippleAt);\n          const wave = Math.max(0, Math.sin(waveAge * .009 - index * .72)) * clamp(1 - waveAge / 1500, 0, 1);\n          if (wave > .03) { ctx.fillStyle = rgbaFromHex(COLORS.acid, wave * .88); ctx.fillRect(1.1, -1.05, 2.3, 2.1); }\n        }\n        ctx.restore();\n      }\n    }\n\n    drawArachnidFace(ctx, time, head) {\n      ctx.save(); ctx.translate(head.x, head.y); ctx.rotate(this.heading + ((this.microState && this.microState.headTilt) || 0));\n      ctx.fillStyle = 'rgba(3,6,8,.98)'; ctx.strokeStyle = COLORS.white; ctx.lineWidth = 1.0;\n      ctx.beginPath(); ctx.ellipse(0, 0, 7.4, 5.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();\n      // Four visible eyes and a smaller lower pair create an unmistakably arachnid face.\n      ctx.fillStyle = COLORS.cyan; ctx.beginPath(); ctx.arc(4.1, -2.55, 1.65, 0, Math.PI * 2); ctx.fill();\n      ctx.fillStyle = COLORS.acid; ctx.beginPath(); ctx.arc(4.1, 2.55, 1.65, 0, Math.PI * 2); ctx.fill();\n      ctx.fillStyle = COLORS.white;\n      for (const y of [-3.5, 3.5]) { ctx.beginPath(); ctx.arc(-2.2, y, .95, 0, Math.PI * 2); ctx.fill(); }\n      ctx.strokeStyle = COLORS.acid; ctx.lineWidth = .9;\n      ctx.beginPath(); ctx.moveTo(2.1, -4.1); ctx.lineTo(6.6, -5.8); ctx.moveTo(2.1, 4.1); ctx.lineTo(6.6, 5.8); ctx.stroke();\n      ctx.restore();\n    }\n\n    drawMillipedeHead(ctx, time, head) {\n      ctx.save(); ctx.translate(head.x, head.y); ctx.rotate(this.heading + ((this.microState && this.microState.headTilt) || 0));\n      ctx.fillStyle = 'rgba(3,6,8,.98)'; ctx.strokeStyle = COLORS.white; ctx.lineWidth = .95;\n      ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(3.5, 5.4); ctx.lineTo(-5.2, 4.2); ctx.lineTo(-7.2, 0); ctx.lineTo(-5.2, -4.2); ctx.lineTo(3.5, -5.4); ctx.closePath(); ctx.fill(); ctx.stroke();\n      ctx.fillStyle = COLORS.cyan; ctx.fillRect(2, -2.8, 1.5, 1.5);\n      ctx.fillStyle = COLORS.acid; ctx.fillRect(2, 1.3, 1.5, 1.5);\n      ctx.strokeStyle = COLORS.acid; ctx.lineWidth = .75;\n      ctx.beginPath(); ctx.moveTo(4, -3); ctx.lineTo(8, -4.8); ctx.moveTo(4, 3); ctx.lineTo(8, 4.8); ctx.stroke();\n      ctx.restore();\n    }\n\n    drawArachnidPalps(ctx, time, head, forward, side) {\n      for (const sign of [-1, 1]) {\n        const socialTwitch = this.microState && this.microState.palpTwitchUntil > time ? Math.sin(time * .014 + sign * 1.7) * 3.2 : 0;\n        const twitch = Math.sin(time * .0043 + (sign > 0 ? .9 : 2.1)) * (this.currentTarget ? 2.8 : 2.0) + Math.sin(time * .0017 + sign * 1.3) * .8 + socialTwitch;\n        const base = { x: head.x + forward.x * 5 + side.x * sign * 3.2, y: head.y + forward.y * 5 + side.y * sign * 3.2 };\n        const elbow = { x: head.x + forward.x * 12 + side.x * sign * (7 + twitch), y: head.y + forward.y * 12 + side.y * sign * (7 + twitch) };\n        const tip = { x: head.x + forward.x * 16 + side.x * sign * (4.5 + twitch * .45), y: head.y + forward.y * 16 + side.y * sign * (4.5 + twitch * .45) };\n        ctx.strokeStyle = sign < 0 ? COLORS.red : COLORS.cyan; ctx.lineWidth = 1.0;\n        ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(elbow.x, elbow.y); ctx.lineTo(tip.x, tip.y); ctx.stroke();\n        ctx.fillStyle = COLORS.white; ctx.beginPath(); ctx.arc(elbow.x, elbow.y, 1.25, 0, Math.PI * 2); ctx.fill();\n        ctx.fillStyle = sign < 0 ? COLORS.red : COLORS.cyan; ctx.beginPath(); ctx.arc(tip.x, tip.y, 1.6, 0, Math.PI * 2); ctx.fill();\n      }\n      // Tiny spinnerets at the rear of the abdomen.\n      const abdomen = this.body[Math.min(4, this.body.length - 1)];\n      ctx.strokeStyle = COLORS.acid; ctx.lineWidth = .7;\n      for (const sign of [-1, 1]) {\n        const x = abdomen.x - forward.x * 14 + side.x * sign * 3;\n        const y = abdomen.y - forward.y * 14 + side.y * sign * 3;\n        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - forward.x * 4 + side.x * sign * 2, y - forward.y * 4 + side.y * sign * 2); ctx.stroke();\n      }\n    }\n\n    drawMillipedeAntennae(ctx, time, head, forward, side) {\n      const sweep = Math.sin(time * .00135) * 3.8;\n      for (const sign of [-1, 1]) {\n        const base = { x: head.x + forward.x * 4 + side.x * sign * 2.5, y: head.y + forward.y * 4 + side.y * sign * 2.5 };\n        const mid = { x: head.x + forward.x * 13 + side.x * sign * (7 + sweep), y: head.y + forward.y * 13 + side.y * sign * (7 + sweep) };\n        const tip = { x: head.x + forward.x * 22 + side.x * sign * (13 + sweep * 1.45), y: head.y + forward.y * 22 + side.y * sign * (13 + sweep * 1.45) };\n        ctx.strokeStyle = sign < 0 ? COLORS.cyan : COLORS.acid; ctx.lineWidth = .72;\n        ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.quadraticCurveTo(mid.x, mid.y, tip.x, tip.y); ctx.stroke();\n        ctx.fillStyle = sign < 0 ? COLORS.cyan : COLORS.acid; ctx.beginPath(); ctx.arc(tip.x, tip.y, 1.25, 0, Math.PI * 2); ctx.fill();\n      }\n      const tail = this.body[this.body.length - 1];\n      ctx.strokeStyle = COLORS.red; ctx.lineWidth = .7;\n      for (const sign of [-1, 1]) {\n        ctx.beginPath(); ctx.moveTo(tail.x, tail.y); ctx.lineTo(tail.x - forward.x * 6 + side.x * sign * 3, tail.y - forward.y * 6 + side.y * sign * 3); ctx.stroke();\n      }\n    }\n\n    startLoop() {\n      if (this.destroyed || !this.enabled || document.hidden || this.raf || this.inTick) return;\n      this.ensureCanvasMounted();\n      this.lastFrame = now();\n      this.raf = requestAnimationFrame(this._tick);\n    }\n\n    stopLoop() {\n      if (this.raf) cancelAnimationFrame(this.raf);\n      this.raf = 0;\n    }\n\n    onVisibilityChange() {\n      if (document.hidden) this.stopLoop();\n      else this.startLoop();\n    }\n\n    onMotionPreference(event) { this.reducedMotion = !!event.matches; }\n\n    saveCompanionSettings() {\n      try { window.localStorage.setItem(COMPANION_SETTINGS_KEY, JSON.stringify(this.preferences)); } catch (_) {}\n    }\n\n    applyColourPalette() {\n      const p = this.preferences.palettes[this.preferences.style] || PALETTE_PRESETS.vibrant;\n      const field = this.preferences.style === 'field';\n      COLORS = Object.freeze({\n        red: p.primary, white: p.light, cyan: p.secondary, acid: p.highlight, lime: p.warm, warm: p.warm,\n        dim: field ? 'rgba(220,226,219,.18)' : 'rgba(220,235,240,.20)',\n        panel: field ? 'rgba(15,17,16,.82)' : 'rgba(5,7,10,.76)'\n      });\n    }\n\n    setCharacter(characterId) {\n      if (!CHARACTER_PROFILES[characterId]) return this.manager ? this.manager.selectedCharacter : this.preferences.character;\n      this.preferences.character = characterId;\n      if (this.manager) this.manager.selectedCharacter = characterId;\n      this.saveCompanionSettings();\n      this.refreshSettingsPanel();\n      return characterId;\n    }\n\n    setVisualStyle(style) {\n      if (style !== 'vibrant' && style !== 'field') return this.preferences.style;\n      this.preferences.style = style;\n      this.applyColourPalette();\n      this.saveCompanionSettings();\n      this.refreshSettingsPanel();\n      this.startLoop();\n      return this.preferences.style;\n    }\n\n    setCustomColour(key, value) {\n      if (!['primary', 'secondary', 'highlight', 'light', 'warm'].includes(key) || !validHex(value)) return false;\n      this.preferences.palettes[this.preferences.style][key] = value.toLowerCase();\n      this.applyColourPalette();\n      this.saveCompanionSettings();\n      this.refreshSettingsPanel();\n      this.startLoop();\n      return true;\n    }\n\n    resetStyleColours() {\n      this.preferences.palettes[this.preferences.style] = { ...PALETTE_PRESETS[this.preferences.style] };\n      this.applyColourPalette();\n      this.saveCompanionSettings();\n      this.refreshSettingsPanel();\n      this.startLoop();\n    }\n\n    refreshSettingsPanel() {\n      const panel = this.settingsPanel;\n      if (!panel) return;\n      const character = panel.querySelector('[data-setting=\"character\"]');\n      if (character) character.value = this.preferences.character;\n      panel.querySelectorAll('[data-active-character]').forEach(input => { input.checked = this.preferences.enabled[input.dataset.activeCharacter] === true; });\n      const follow = panel.querySelector('[data-follow-enabled]');\n      if (follow) follow.checked = !!this.preferences.cursorFollow;\n      panel.querySelectorAll('[data-style]').forEach(button => {\n        const active = button.dataset.style === this.preferences.style;\n        button.setAttribute('aria-pressed', String(active));\n        button.classList.toggle('is-active', active);\n        button.style.borderColor = active ? COLORS.acid : 'rgba(255,255,255,.15)';\n        button.style.background = active ? 'rgba(255,255,255,.10)' : '#171b22';\n        button.style.boxShadow = active ? 'inset 0 -2px ' + COLORS.acid : 'none';\n      });\n      const palette = this.preferences.palettes[this.preferences.style];\n      panel.querySelectorAll('[data-colour]').forEach(input => { input.value = palette[input.dataset.colour] || '#ffffff'; });\n      const preview = panel.querySelector('[data-colour-preview]');\n      if (preview) preview.innerHTML = ['primary', 'secondary', 'highlight', 'light', 'warm'].map(key => '<i style=\"background:' + palette[key] + '\"></i>').join('');\n    }\n\n    createSettingsPanel() {\n      if (this.settingsPanel) return this.settingsPanel;\n      const panel = document.createElement('section');\n      panel.className = 'sift-companion-popover';\n      panel.setAttribute('data-sift-crawler-ui', 'true');\n      panel.setAttribute('aria-label', 'Companion appearance settings');\n      panel.hidden = true;\n      panel.style.cssText = [\n        'position:fixed','z-index:2147483643','width:min(316px,calc(100vw - 24px))','padding:17px',\n        'background:rgba(8,10,14,.97)','color:#f1f3ed','border:1px solid rgba(255,255,255,.17)',\n        'border-radius:10px','box-shadow:0 18px 50px rgba(0,0,0,.44)','backdrop-filter:blur(16px)','max-height:calc(100vh - 20px)','overflow-y:auto',\n        'font:11px/1.4 Inter,ui-sans-serif,system-ui,sans-serif','letter-spacing:0','pointer-events:auto'\n      ].join(';');\n      panel.innerHTML = `\n        <div style=\"display:flex;align-items:center;justify-content:space-between;margin-bottom:3px\">\n          <strong style=\"font-size:11px;letter-spacing:.09em;text-transform:uppercase\">Companion studio</strong>\n          <button type=\"button\" data-close style=\"border:0;background:none;color:#a1a1aa;font-size:19px;line-height:1;cursor:pointer;padding:0 2px\">×</button>\n        </div>\n        <div style=\"color:#9ca3af;font-size:10px;margin-bottom:13px\">Choose a creature, then make its colours yours.</div>\n        <label style=\"display:block;color:#b8bec8;font-size:9px;letter-spacing:.09em;text-transform:uppercase;margin-bottom:5px\">Character</label>\n        <select data-setting=\"character\" style=\"width:100%;height:33px;padding:0 9px;background:#171b22;color:#f1f3ed;border:1px solid rgba(255,255,255,.15);border-radius:2px;font:11px inherit;margin-bottom:12px\">\n          <option value=\"pip\">Pip · articulated centipede</option>\n          <option value=\"mote\">Mote · eight-legged arachnid</option>\n          <option value=\"rook\">Rook · many-legged millipede</option>\n        </select>\n        <label style=\"display:block;color:#b8bec8;font-size:9px;letter-spacing:.09em;text-transform:uppercase;margin-bottom:6px\">Active companions</label>\n        <div style=\"display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px\">\n          <label style=\"display:flex;align-items:center;gap:5px;color:#d0d4dc;font-size:10px\"><input type=\"checkbox\" data-active-character=\"pip\" style=\"accent-color:#9be75a\"> Pip</label>\n          <label style=\"display:flex;align-items:center;gap:5px;color:#d0d4dc;font-size:10px\"><input type=\"checkbox\" data-active-character=\"mote\" style=\"accent-color:#9be75a\"> Mote</label>\n          <label style=\"display:flex;align-items:center;gap:5px;color:#d0d4dc;font-size:10px\"><input type=\"checkbox\" data-active-character=\"rook\" style=\"accent-color:#9be75a\"> Rook</label>\n        </div>\n        <label style=\"display:flex;align-items:center;justify-content:space-between;gap:8px;color:#d0d4dc;font-size:10px;margin:0 0 13px\">Cursor follow · coordinated formation <input data-follow-enabled type=\"checkbox\" style=\"accent-color:#9be75a\"></label>\n        <label style=\"display:block;color:#b8bec8;font-size:9px;letter-spacing:.09em;text-transform:uppercase;margin-bottom:6px\">Colour style</label>\n        <div style=\"display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:13px\">\n          <button type=\"button\" data-style=\"vibrant\" aria-pressed=\"true\" style=\"height:31px;border:1px solid rgba(255,255,255,.15);background:#171b22;color:#f1f3ed;border-radius:2px;font:600 10px inherit;cursor:pointer\">Vibrant</button>\n          <button type=\"button\" data-style=\"field\" aria-pressed=\"false\" style=\"height:31px;border:1px solid rgba(255,255,255,.15);background:#171b22;color:#f1f3ed;border-radius:2px;font:600 10px inherit;cursor:pointer\">Natural</button>\n        </div>\n        <div style=\"display:flex;align-items:center;justify-content:space-between;margin-bottom:8px\">\n          <label style=\"color:#b8bec8;font-size:9px;letter-spacing:.09em;text-transform:uppercase\">Custom colours</label>\n          <div data-colour-preview style=\"display:flex;gap:3px\"><i></i><i></i><i></i><i></i></div>\n        </div>\n        <div style=\"display:grid;grid-template-columns:1fr 1fr;gap:8px 10px\">\n          <label style=\"display:flex;align-items:center;justify-content:space-between;gap:8px;color:#d0d4dc;font-size:10px\">Primary <input data-colour=\"primary\" type=\"color\" aria-label=\"Primary colour\" style=\"width:31px;height:23px;padding:1px;background:#171b22;border:1px solid rgba(255,255,255,.18);border-radius:2px;cursor:pointer\"></label>\n          <label style=\"display:flex;align-items:center;justify-content:space-between;gap:8px;color:#d0d4dc;font-size:10px\">Secondary <input data-colour=\"secondary\" type=\"color\" aria-label=\"Secondary colour\" style=\"width:31px;height:23px;padding:1px;background:#171b22;border:1px solid rgba(255,255,255,.18);border-radius:2px;cursor:pointer\"></label>\n          <label style=\"display:flex;align-items:center;justify-content:space-between;gap:8px;color:#d0d4dc;font-size:10px\">Highlight <input data-colour=\"highlight\" type=\"color\" aria-label=\"Highlight colour\" style=\"width:31px;height:23px;padding:1px;background:#171b22;border:1px solid rgba(255,255,255,.18);border-radius:2px;cursor:pointer\"></label>\n          <label style=\"display:flex;align-items:center;justify-content:space-between;gap:8px;color:#d0d4dc;font-size:10px\">Light <input data-colour=\"light\" type=\"color\" aria-label=\"Light colour\" style=\"width:31px;height:23px;padding:1px;background:#171b22;border:1px solid rgba(255,255,255,.18);border-radius:2px;cursor:pointer\"></label>\n        </div>\n        <button type=\"button\" data-reset style=\"margin-top:12px;padding:5px 0;border:0;background:none;color:#a1a1aa;font-size:10px;cursor:pointer;text-decoration:underline;text-underline-offset:3px\">Reset colours for this style</button>\n        <label style=\"display:flex;align-items:center;justify-content:space-between;gap:8px;color:#d0d4dc;font-size:10px;margin-top:8px\">Warm accent <input data-colour=\"warm\" type=\"color\" aria-label=\"Warm accent colour\" style=\"width:31px;height:23px;padding:1px;background:#171b22;border:1px solid rgba(255,255,255,.18);border-radius:2px;cursor:pointer\"></label>\n        <div style=\"margin-top:10px;padding-top:9px;border-top:1px solid rgba(255,255,255,.09);color:#737d8c;font-size:9px\">Your choices are saved on this browser.</div>`;\n      panel.querySelector('[data-close]').addEventListener('click', () => this.closeSettings());\n      panel.querySelector('[data-setting=\"character\"]').addEventListener('change', event => this.setCharacter(event.target.value));\n      panel.querySelectorAll('[data-active-character]').forEach(input => input.addEventListener('change', event => {\n        if (this.manager) this.manager.setCharacterEnabled(event.target.dataset.activeCharacter, event.target.checked);\n      }));\n      panel.querySelector('[data-follow-enabled]').addEventListener('change', event => {\n        if (this.manager) this.manager.setCursorFollow(event.target.checked);\n      });\n      panel.querySelectorAll('[data-style]').forEach(button => button.addEventListener('click', () => this.setVisualStyle(button.dataset.style)));\n      panel.querySelectorAll('[data-colour]').forEach(input => input.addEventListener('input', event => this.setCustomColour(event.target.dataset.colour, event.target.value)));\n      panel.querySelector('[data-reset]').addEventListener('click', () => this.resetStyleColours());\n      this.settingsPanel = panel;\n      (document.body || document.documentElement).appendChild(panel);\n      this.refreshSettingsPanel();\n      return panel;\n    }\n\n    openSettings(anchor) {\n      const panel = this.createSettingsPanel();\n      const wasOpen = !panel.hidden;\n      if (wasOpen) { this.closeSettings(); return; }\n      panel.hidden = false;\n      const rect = anchor && anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : { left: 12, right: 12, top: 12, bottom: 36 };\n      const width = Math.min(316, window.innerWidth - 24);\n      const height = Math.min(panel.offsetHeight || 330, window.innerHeight - 20);\n      const left = clamp(rect.right - width, 10, Math.max(10, window.innerWidth - width - 10));\n      let top = rect.bottom + 8;\n      if (top + height > window.innerHeight - 10) top = Math.max(10, rect.top - height - 8);\n      panel.style.left = left + 'px'; panel.style.top = top + 'px';\n      this.settingsButtons.add(anchor);\n      anchor.setAttribute('aria-expanded', 'true');\n      this.settingsOutsideHandler = event => {\n        if (panel.contains(event.target) || [...this.settingsButtons].some(button => button === event.target || button.contains(event.target))) return;\n        this.closeSettings();\n      };\n      document.addEventListener('pointerdown', this.settingsOutsideHandler, true);\n      this.refreshSettingsPanel();\n    }\n\n    closeSettings() {\n      if (this.settingsPanel) this.settingsPanel.hidden = true;\n      if (this.settingsOutsideHandler) document.removeEventListener('pointerdown', this.settingsOutsideHandler, true);\n      this.settingsOutsideHandler = null;\n      for (const button of this.settingsButtons) button.setAttribute('aria-expanded', 'false');\n    }\n\n    onPointerMove(event) {\n      if (event && event.pointerType === 'touch') return;\n      const x = Number(event.clientX), y = Number(event.clientY);\n      if (!Number.isFinite(x) || !Number.isFinite(y)) return;\n      const time = now();\n      if (this.cursor.seen && this.cursor.lastTime) {\n        const seconds = clamp((time - this.cursor.lastTime) / 1000, 0.008, 0.12);\n        const measuredX = clamp((x - this.cursor.x) / seconds, -1800, 1800);\n        const measuredY = clamp((y - this.cursor.y) / seconds, -1800, 1800);\n        this.cursor.vx = lerp(this.cursor.vx, measuredX, 0.28);\n        this.cursor.vy = lerp(this.cursor.vy, measuredY, 0.28);\n      } else {\n        this.cursor.lagX = x;\n        this.cursor.lagY = y;\n        this.cursor.lagInitialised = true;\n      }\n      this.cursor.x = clamp(x, 4, this.width - 4);\n      this.cursor.y = clamp(y, 4, this.height - 4);\n      this.cursor.lastTime = time;\n      this.cursor.seen = true;\n      if (this.shape.morphology === 'millipede' && Math.hypot(this.cursor.vx, this.cursor.vy) > 760) {\n        const near = this.nearestCreaturePoint({ x, y });\n        if (near && near.distance < 142) this.triggerRookCoil(time, x, y, 560);\n      }\n      if (this.cursorFollowEnabled) this.startLoop();\n    }\n\n    onPointerDown(event) {\n      if (this.shape.morphology !== 'millipede' || !event) return;\n      const x = Number(event.clientX), y = Number(event.clientY);\n      if (!Number.isFinite(x) || !Number.isFinite(y)) return;\n      const near = this.nearestCreaturePoint({ x, y });\n      if (near && near.distance < 126) this.triggerRookCoil(now(), x, y, 760);\n    }\n\n    triggerRookCoil(time, x, y, duration = 640) {\n      if (!this.microState) return;\n      const forward = { x: Math.cos(this.heading), y: Math.sin(this.heading) };\n      const side = { x: -forward.y, y: forward.x };\n      const signed = (x - this.head.x) * side.x + (y - this.head.y) * side.y;\n      this.microState.rookCoilAt = time;\n      this.microState.rookCoilDuration = duration;\n      this.microState.rookCoilUntil = Math.max(this.microState.rookCoilUntil || 0, time + duration);\n      this.microState.rookCoilSide = signed >= 0 ? -1 : 1;\n    }\n\n    setEnabled(value) {\n      this.enabled = !!value;\n      this.preferences.enabled[this.characterId] = this.enabled;\n      this.canvas.style.display = this.enabled ? 'block' : 'none';\n      if (!this.enabled) { this.currentTarget = null; this.scanQueue.length = 0; this.navPath = []; this.navIndex = 0; this.movementSpeed = 0; }\n      this.saveCompanionSettings();\n      this.syncToggleButtons();\n      if (this.enabled) this.startLoop();\n      else this.stopLoop();\n      if (this.manager) this.manager.refreshSettingsPanel();\n      return this.enabled;\n    }\n\n    toggle() { return this.setEnabled(!this.enabled); }\n\n    setCursorFollow(value) {\n      this.cursorFollowEnabled = !!value;\n      if (this.cursorFollowEnabled && this.cursor.seen) {\n        // Start from the most recent pointer sample. Anchoring from the creature's\n        // old position made a newly-enabled follower appear to ignore the cursor\n        // while it slowly caught up from across the viewport.\n        this.cursor.lagX = this.cursor.x;\n        this.cursor.lagY = this.cursor.y;\n        this.cursor.lagInitialised = true;\n        this.cursor.lastTime = now();\n      }\n      this.navPath = [];\n      this.navIndex = 0;\n      this.navKey = '';\n      this.syncCursorToggleButtons();\n      if (this.cursorFollowEnabled && this.enabled) this.startLoop();\n      return this.cursorFollowEnabled;\n    }\n\n    toggleCursorFollow() { return this.manager ? this.manager.setCursorFollow(!this.manager.cursorFollowEnabled) : this.setCursorFollow(!this.cursorFollowEnabled); }\n\n    syncToggleButtons() {\n      for (const button of this.toggleButtons) {\n        const id = button.dataset.character || 'pip';\n        const enabled = this.manager ? this.manager.isCharacterEnabled(id) : this.enabled;\n        const name = CHARACTER_PROFILES[id].name;\n        button.setAttribute('aria-pressed', String(enabled));\n        button.textContent = name + (enabled ? ' · ON' : ' · OFF');\n        button.setAttribute('aria-label', 'Toggle ' + name + ' visual companion');\n        button.title = 'Toggle ' + name + ' visual companion';\n        button.dataset.enabled = String(enabled);\n        button.style.borderColor = enabled ? 'rgba(155,231,90,.55)' : 'rgba(255,255,255,.16)';\n      }\n    }\n\n    syncCursorToggleButtons() {\n      const enabled = this.manager ? this.manager.cursorFollowEnabled : this.cursorFollowEnabled;\n      for (const button of this.cursorToggleButtons) {\n        button.setAttribute('aria-pressed', String(enabled));\n        button.textContent = enabled ? 'Follow · ON' : 'Follow · OFF';\n        button.dataset.enabled = String(enabled);\n        button.style.borderColor = enabled ? 'rgba(86,229,245,.55)' : 'rgba(255,255,255,.16)';\n      }\n    }\n\n    createHeaderButton(host, className, text, click, active) {\n      const button = document.createElement('button');\n      button.type = 'button';\n      button.className = className;\n      button.setAttribute('data-sift-crawler-ui', 'true');\n      button.textContent = text;\n      button.setAttribute('aria-pressed', String(active));\n      button.style.cssText = [\n        'appearance:none', 'border:1px solid rgba(255,255,255,.16)',\n        'background:rgba(10,13,16,.84)', 'color:#e7ecef',\n        'padding:6px 7px', 'margin-left:4px', 'border-radius:2px',\n        'font:600 8px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace',\n        'letter-spacing:.02em', 'cursor:pointer', 'white-space:nowrap',\n        'pointer-events:auto', 'position:relative', 'backdrop-filter:blur(8px)',\n        'transition:border-color .15s ease,color .15s ease,background .15s ease'\n      ].join(';');\n      button.addEventListener('click', click);\n      button.addEventListener('mouseenter', () => { button.style.background = 'rgba(25,30,35,.98)'; });\n      button.addEventListener('mouseleave', () => { button.style.background = 'rgba(10,13,16,.84)'; });\n      host.appendChild(button);\n      return button;\n    }\n\n    mountToggle(headerElement) {\n      if (!headerElement || !headerElement.appendChild) return null;\n      const ensureButton = (key, className, text, click, active) => {\n        let button = this.headerButtons.get(key);\n        if (!button) {\n          button = this.createHeaderButton(headerElement, className, text, click, active);\n          this.headerButtons.set(key, button);\n        } else if (button.parentNode !== headerElement) {\n          headerElement.appendChild(button);\n        }\n        return button;\n      };\n      for (const id of ['pip', 'mote', 'rook']) {\n        const button = ensureButton('character:' + id, 'igs-crawler-toggle', '', () => this.manager.setCharacterEnabled(id, !this.manager.isCharacterEnabled(id)), this.manager.isCharacterEnabled(id));\n        button.dataset.character = id;\n        this.toggleButtons.add(button);\n      }\n      const followButton = ensureButton('follow', 'igs-crawler-follow-toggle', '', () => this.toggleCursorFollow(), this.manager.cursorFollowEnabled);\n      this.cursorToggleButtons.add(followButton);\n      const settingsButton = ensureButton('settings', 'igs-crawler-style-toggle', 'Companion · SETUP', () => this.openSettings(settingsButton), false);\n      settingsButton.setAttribute('aria-label', 'Choose companion characters and colours');\n      settingsButton.title = 'Choose active creatures, cursor-follow formation and colours';\n      settingsButton.setAttribute('aria-expanded', 'false');\n      this.settingsButtons.add(settingsButton);\n      this.syncToggleButtons();\n      this.syncCursorToggleButtons();\n      return this.headerButtons.get('character:pip');\n    }\n\n    startTask(label = 'SAVED FEED SCAN') {\n      this.taskActive = true;\n      this.taskLabel = String(label || 'SAVED FEED SCAN').replace(/[\\r\\n]+/g, ' ').slice(0, 32);\n      this.startLoop();\n    }\n\n    finishTask() {\n      this.taskActive = false;\n      this.taskLabel = this.shape.name.toUpperCase() + ' / PROWL';\n      this.microState.digestAt = now();\n      this.microState.digestUntil = this.microState.digestAt + 3600;\n      this.movementSpeed *= 0.62;\n      this.angularVelocity *= 0.6;\n      this.startLoop();\n    }\n\n    classifySurface(element) {\n      if (!element || element.nodeType !== 1) return 'surface';\n      const tag = String(element.tagName || '').toLowerCase();\n      if (tag === 'img' || tag === 'video' || tag === 'picture' || tag === 'canvas' || element.matches('.recent-image,.post-cover,.cover-cell') || element.closest('figure') || element.querySelector('img,video,picture,canvas')) return 'image';\n      if (tag === 'a' || element.closest('a[href]')) return 'link';\n      if (['button','input','textarea','select','summary'].includes(tag) || element.getAttribute('role') === 'button' || element.getAttribute('role') === 'textbox') return 'control';\n      if (/^h[1-6]$/.test(tag) || ['p','blockquote','li','label','span'].includes(tag)) return 'text';\n      if (element.matches('.post-card,.recent-item,.collection-card,article,[role=\"article\"]')) return 'card';\n      return 'surface';\n    }\n\n    surfaceGroupKey(element) {\n      if (!element || element.nodeType !== 1) return '';\n      const group = element.closest('article,.post-card,.recent-item,.collection-card,[role=\"article\"],[role=\"group\"],section') || element.parentElement;\n      return group ? domPath(group) : domPath(element);\n    }\n\n    scanTarget(x, y, meta = {}) {\n      const px = Number(x), py = Number(y);\n      if (!Number.isFinite(px) || !Number.isFinite(py)) return null;\n      if (typeof meta === 'string') meta = { label: meta };\n      const ambient = !!meta.ambient;\n      if (ambient && (this.currentTarget?.ambient || this.scanQueue.some(item => item.ambient))) return null;\n      const label = String(meta.label || 'SAVED ITEM').replace(/[\\r\\n]+/g, ' ').slice(0, 36);\n      const rect = meta.rect && Number.isFinite(meta.rect.left) ? {\n        left: Number(meta.rect.left), top: Number(meta.rect.top),\n        width: Number(meta.rect.width) || 0, height: Number(meta.rect.height) || 0,\n        right: Number.isFinite(Number(meta.rect.right)) ? Number(meta.rect.right) : Number(meta.rect.left) + (Number(meta.rect.width) || 0),\n        bottom: Number.isFinite(Number(meta.rect.bottom)) ? Number(meta.rect.bottom) : Number(meta.rect.top) + (Number(meta.rect.height) || 0)\n      } : null;\n      const target = {\n        id: ++this.targetSerial,\n        x: clamp(px, 8, this.width - 8),\n        y: clamp(py, 8, this.height - 8),\n        label, path: String(meta.path || '').slice(0, 72), rect,\n        kind: ['image','link','text','control','card'].includes(meta.kind) ? meta.kind : 'surface',\n        relationKey: String(meta.relationKey || '').slice(0, 80),\n        savedGrid: !!meta.savedGrid,\n        viewportRecovery: !!meta.viewportRecovery,\n        focusU: Number.isFinite(Number(meta.focusU)) ? clamp(Number(meta.focusU), 0.16, 0.84) : (meta.kind === 'image' ? 0.34 + ((this.targetSerial * 0.173) % 0.32) : 0.5),\n        focusV: Number.isFinite(Number(meta.focusV)) ? clamp(Number(meta.focusV), 0.16, 0.84) : (meta.kind === 'image' ? 0.31 + ((this.targetSerial * 0.237) % 0.38) : 0.5),\n        lockAt: 0, focusX: px, focusY: py,\n        ambient, createdAt: now(), visited: false,\n        element: meta.element && meta.element.nodeType === 1 ? meta.element : null\n      };\n      if (ambient) {\n        const duplicate = this.nodes.slice(-8).find(node => node.ambient && dist(node, target) < 64 && now() - node.createdAt < 5200);\n        if (duplicate) return duplicate.id;\n      }\n      this.scanQueue.push(target);\n      this.nodes.push(target);\n      if (this.scanQueue.length > CONFIG.maxTargets) this.scanQueue.splice(0, this.scanQueue.length - CONFIG.maxTargets);\n      if (this.nodes.length > CONFIG.maxTargets) this.nodes.splice(0, this.nodes.length - CONFIG.maxTargets);\n      this.lastTarget = target;\n      this.startLoop();\n      return target.id;\n    }\n\n    scanElement(element, label = 'SAVED ITEM', options = {}) {\n      if (!element || !element.getBoundingClientRect) return null;\n      const rect = options.rect || element.getBoundingClientRect();\n      if (!rect || rect.width <= 0 || rect.height <= 0) return null;\n      const focusU = Number.isFinite(Number(options.focusU)) ? clamp(Number(options.focusU), 0.18, 0.82) : 0.46;\n      const focusV = Number.isFinite(Number(options.focusV)) ? clamp(Number(options.focusV), 0.18, 0.82) : 0.44;\n      const px = rect.left + rect.width * focusU;\n      const py = rect.top + rect.height * focusV;\n      return this.scanTarget(px, py, {\n        label, path: domPath(element), ambient: !!options.ambient, element,\n        kind: options.kind || this.classifySurface(element), savedGrid: !!options.savedGrid,\n        viewportRecovery: !!options.viewportRecovery,\n        focusU, focusV, relationKey: this.surfaceGroupKey(element),\n        rect: { left: rect.left, top: rect.top, width: rect.width, height: rect.height, right: rect.right ?? rect.left + rect.width, bottom: rect.bottom ?? rect.top + rect.height }\n      });\n    }\n\n    clampToReach(root, point, maxReach = CONFIG.legUpper + CONFIG.legLower - 2) {\n      const dx = point.x - root.x, dy = point.y - root.y;\n      const d = Math.hypot(dx, dy) || 0.001;\n      if (d <= maxReach) return { x: point.x, y: point.y };\n      const scale = maxReach / d;\n      return { x: root.x + dx * scale, y: root.y + dy * scale };\n    }\n\n    setRouteTo(destination, key) {\n      const start = { x: this.head.x, y: this.head.y };\n      const end = {\n        x: clamp(destination.x, 42, this.width - 42),\n        y: clamp(destination.y, 42, this.height - 42)\n      };\n      const distance = dist(start, end);\n      this.navKey = String(key || 'ROAM');\n      this.navPath = [];\n      this.navIndex = 0;\n      if (distance < 4) { this.navPath.push(end); return; }\n      if (destination.savedGrid || (this.manager && this.manager.taskScope === 'saved')) {\n        const dx = end.x - start.x, dy = end.y - start.y;\n        const length = Math.max(1, Math.hypot(dx, dy));\n        const nx = -dy / length, ny = dx / length;\n        const bow = Math.min(10, distance * 0.035) * (Math.sin((destination.id || 1) * 1.7) >= 0 ? 1 : -1);\n        const steps = clamp(Math.ceil(distance / 16), 5, 64);\n        for (let i = 1; i <= steps; i++) {\n          const t = i / steps;\n          const arc = Math.sin(Math.PI * t) * bow;\n          this.navPath.push({ x: start.x + dx * t + nx * arc, y: start.y + dy * t + ny * arc });\n        }\n        return;\n      }\n\n      const startDir = { x: Math.cos(this.heading), y: Math.sin(this.heading) };\n      const endDir = normalise(end.x - start.x, end.y - start.y);\n      // Long handles create broad, body-safe arcs, especially when a target lies behind Pip.\n      const handle = clamp(distance * 0.38, 64, 205);\n      const p0 = start;\n      const p1 = { x: start.x + startDir.x * handle, y: start.y + startDir.y * handle };\n      const p2 = { x: end.x - endDir.x * handle * 0.72, y: end.y - endDir.y * handle * 0.72 };\n      const p3 = end;\n      const steps = clamp(Math.ceil(distance / 10), 20, 128);\n      for (let i = 1; i <= steps; i++) {\n        const t = i / steps, u = 1 - t;\n        const x = u*u*u*p0.x + 3*u*u*t*p1.x + 3*u*t*t*p2.x + t*t*t*p3.x;\n        const y = u*u*u*p0.y + 3*u*u*t*p1.y + 3*u*t*t*p2.y + t*t*t*p3.y;\n        this.navPath.push({ x: clamp(x, 32, this.width - 32), y: clamp(y, 32, this.height - 32) });\n      }\n      this.navPath[this.navPath.length - 1] = end;\n    }\n\n    chooseRoamDestination(time) {\n      const angle = time * 0.00011 + this.roamSerial * 2.08 + Math.random() * 0.75;\n      const rx = Math.max(88, Math.min(this.width * 0.22, 300));\n      const ry = Math.max(68, Math.min(this.height * 0.20, 190));\n      const centerX = this.width * (0.49 + Math.sin(this.roamSerial * 0.71) * 0.05);\n      const centerY = this.height * (0.49 + Math.cos(this.roamSerial * 0.61) * 0.04);\n      this.roamSerial++;\n      this.roamDestination = {\n        x: clamp(centerX + Math.cos(angle) * rx, 48, this.width - 48),\n        y: clamp(centerY + Math.sin(angle * 1.12) * ry, 48, this.height - 48)\n      };\n      this.setRouteTo(this.roamDestination, 'ROAM-' + this.roamSerial);\n      this.nextRoamAt = time + CONFIG.roamInterval + Math.random() * 2200;\n    }\n\n    findAmbientDOMTargets() {\n      if (this.manager && this.manager.taskScope === 'saved') {\n        return this.manager.getSavedGridCandidates(CONFIG.ambientCandidateLimit).map(item => item.element);\n      }\n      const selectors = [\n        '.posts-grid .post-card,.recent-row .recent-item,.post-card,.recent-item,article,[role=\"article\"]',\n        'a[href]', 'img,video,figure', 'h1,h2,h3,p,blockquote,li',\n        'button,input,textarea,select,[role=\"button\"],[role=\"textbox\"]'\n      ];\n      const found = new Set();\n      let examined = 0;\n      for (const selector of selectors) {\n        let matches = [];\n        try { matches = document.querySelectorAll(selector); } catch (_) {}\n        for (const element of matches) {\n          if (++examined > 180) return Array.from(found).slice(0, CONFIG.ambientCandidateLimit);\n          if (!element || found.has(element)) continue;\n          if (element.closest('#ig-sorter-root,[id^=\"ig-saved-crawler-overlay\"],[data-sift-crawler-ui],.igs-panel,.igs-dialog,.modal,[role=\"dialog\"],.pip-telemetry,.pip-crawler-telemetry,.sift-companion-popover')) continue;\n          const rect = element.getBoundingClientRect && element.getBoundingClientRect();\n          if (!rect || rect.width < 24 || rect.height < 14 || rect.width > Math.min(760, this.width * 0.88) || rect.height > Math.min(560, this.height * 0.84)) continue;\n          if (rect.bottom < 0 || rect.top > this.height || rect.right < 0 || rect.left > this.width) continue;\n          const style = window.getComputedStyle ? window.getComputedStyle(element) : null;\n          if (style && (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) < 0.08)) continue;\n          const vw = Math.max(0, Math.min(rect.right, this.width) - Math.max(rect.left, 0));\n          const vh = Math.max(0, Math.min(rect.bottom, this.height) - Math.max(rect.top, 0));\n          if (vw * vh < Math.max(160, rect.width * rect.height * 0.40)) continue;\n          found.add(element);\n        }\n      }\n      return Array.from(found).slice(0, CONFIG.ambientCandidateLimit);\n    }\n\n    refreshSurfaceFeatures(time) {\n      const shared = this.manager && this.manager.surfaceFeatureCache;\n      if (shared && time < shared.expiresAt && Array.isArray(shared.features)) {\n        this.surfaceScanAt = shared.expiresAt;\n        if (this.surfaceCacheRef !== shared) {\n          this.surfaceCacheRef = shared;\n          this.surfaceFeatures = shared.features.slice(0, CONFIG.surfaceFeatureLimit);\n        }\n        return;\n      }\n      if (time < this.surfaceScanAt) return;\n      this.surfaceScanAt = time + CONFIG.surfaceScanInterval;\n      const imageFocusOnly = !!(this.manager && this.manager.devTuning && this.manager.devTuning.imageFocusOnly);\n      const savedTask = !!(this.manager && this.manager.taskScope === 'saved');\n      const selectors = savedTask\n        ? '.posts-grid .post-cover,.posts-grid .post-card img,.recent-row .recent-image,.recent-row .recent-item img'\n        : imageFocusOnly\n          ? 'img,video,picture,canvas,.recent-image,.post-cover,.cover-cell'\n          : 'article,[role=\"article\"],button,input,textarea,select,[role=\"button\"],[role=\"textbox\"],h1,h2,h3,h4,p,blockquote,li,label,img,video,figure,canvas,.post-card,.post-cover,.recent-item,.recent-image,.collection-card,.cover-cell,a[href]';\n      const seen = new Set();\n      const features = [];\n      let candidates = [];\n      try {\n        if (savedTask) {\n          const grid = document.querySelector('.posts-grid') || document.querySelector('.recent-row');\n          candidates = grid ? Array.from(grid.querySelectorAll(selectors)) : [];\n        } else candidates = Array.from(document.querySelectorAll(selectors));\n      } catch (_) {}\n      let examined = 0;\n      for (const element of candidates) {\n        if (examined++ >= 112) break;\n        if (!element || seen.has(element)) continue;\n        seen.add(element);\n        if (element.closest('#ig-sorter-root,[id^=\"ig-saved-crawler-overlay\"],[data-sift-crawler-ui],.igs-panel,.igs-dialog,.modal,[role=\"dialog\"],.pip-telemetry,.pip-crawler-telemetry,.sift-companion-popover')) continue;\n        const rect = element.getBoundingClientRect && element.getBoundingClientRect();\n        if (!rect || rect.width < 18 || rect.height < 10 || rect.width > Math.min(720, this.width * 0.86) || rect.height > Math.min(520, this.height * 0.80)) continue;\n        if (rect.right < 0 || rect.bottom < 0 || rect.left > this.width || rect.top > this.height) continue;\n        const visibleWidth = Math.max(0, Math.min(rect.right, this.width) - Math.max(rect.left, 0));\n        const visibleHeight = Math.max(0, Math.min(rect.bottom, this.height) - Math.max(rect.top, 0));\n        if (visibleWidth * visibleHeight < Math.max(140, rect.width * rect.height * 0.38)) continue;\n        const style = window.getComputedStyle ? window.getComputedStyle(element) : null;\n        if (style && (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) < 0.08)) continue;\n        const kind = this.classifySurface(element);\n        const groupKey = this.surfaceGroupKey(element);\n        const inset = Math.min(5, Math.max(2, Math.min(rect.width, rect.height) * 0.07));\n        const left = clamp(rect.left + inset, 0, this.width);\n        const right = clamp(rect.right - inset, 0, this.width);\n        const top = clamp(rect.top + inset, 0, this.height);\n        const bottom = clamp(rect.bottom - inset, 0, this.height);\n        if (right - left < 8 || bottom - top < 8) continue;\n        let points;\n        if (kind === 'text') {\n          const y = clamp(top + (bottom - top) * 0.72, top + 2, bottom - 2);\n          points = [{x:left+2,y},{x:(left+right)/2,y},{x:right-2,y}];\n        } else if (kind === 'image') {\n          const cx=(left+right)/2, cy=(top+bottom)/2;\n          points = [{x:cx,y:top},{x:right,y:cy},{x:cx,y:bottom},{x:left,y:cy}];\n        } else if (kind === 'link' || kind === 'control') {\n          points = [{x:left,y:top},{x:right,y:top},{x:right,y:bottom},{x:left,y:bottom}];\n        } else {\n          points = [{x:left,y:top},{x:right,y:top},{x:right,y:bottom},{x:left,y:bottom}];\n        }\n        const label = String(element.getAttribute('aria-label') || element.getAttribute('alt') || element.textContent || element.tagName || 'SURFACE')\n          .replace(/[\\r\\n]+/g, ' ').trim().slice(0, 28).toUpperCase();\n        features.push({\n          id: ++this.surfaceFeatureSerial, element, label, kind, groupKey,\n          rect: { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, width: rect.width, height: rect.height },\n          x: (rect.left + rect.right) / 2, y: (rect.top + rect.bottom) / 2,\n          points, capturedAt: time\n        });\n      }\n      const snapshot = features.slice(0, CONFIG.surfaceCacheLimit);\n      if (this.manager) this.manager.surfaceFeatureCache = { expiresAt: this.surfaceScanAt, features: snapshot };\n      this.surfaceFeatures = snapshot.slice()\n        .sort((a, b) => Math.min(dist(this.head, a), this.distanceToTrail(a)) - Math.min(dist(this.head, b), this.distanceToTrail(b)))\n        .slice(0, CONFIG.surfaceFeatureLimit);\n    }\n\n    getForageIntakePoint(sideSign = 0) {\n      const forward = { x: Math.cos(this.heading), y: Math.sin(this.heading) };\n      const side = { x: -forward.y, y: forward.x };\n      const forwardOffset = this.shape.morphology === 'arachnid' ? 16 : (this.shape.morphology === 'millipede' ? 12 : 15);\n      const lateralOffset = sideSign * (this.shape.morphology === 'arachnid' ? 4.2 : 2.6);\n      return { x: this.head.x + forward.x * forwardOffset + side.x * lateralOffset, y: this.head.y + forward.y * forwardOffset + side.y * lateralOffset };\n    }\n\n    getForageSource(time) {\n      // The active inspection is authoritative: data begins on the exact element/ROI\n      // the creature is approaching, not at an unrelated point elsewhere on screen.\n      const target = this.currentTarget || this.scanQueue[0] || null;\n      const forward = { x: Math.cos(this.heading), y: Math.sin(this.heading) };\n      const side = { x: -forward.y, y: forward.x };\n      if (target) {\n        let rect = target.rect || null;\n        if (target.element && target.element.isConnected && target.element.getBoundingClientRect) {\n          const r = this.getCachedElementRect(target.element, target, time, 84);\n          if (r && r.width > 8 && r.height > 8 && r.bottom > -20 && r.top < this.height + 20 && r.right > -20 && r.left < this.width + 20) rect = r;\n        }\n        const u = target.focusU == null ? 0.5 : target.focusU;\n        const v = target.focusV == null ? 0.5 : target.focusV;\n        const x = rect ? rect.left + rect.width * u : target.x;\n        const y = rect ? rect.top + rect.height * v : target.y;\n        if (Number.isFinite(x) && Number.isFinite(y)) {\n          return { x, y, rect, element:target.element || null, u, v, kind:target.kind || 'surface', targetId:target.id || 0, strength:1 };\n        }\n      }\n      // If the crawler is in free exploration, use the closest surface feature in its\n      // forward corridor as the temporary source of scavenged information.\n      const candidates = [];\n      for (const feature of this.surfaceFeatures) {\n        if (feature.element && !feature.element.isConnected) continue;\n        let rect = this.getFeatureRect(feature, time, 110), x = feature.x, y = feature.y;\n        if (feature.element && (!rect || rect.width < 8 || rect.height < 8 || rect.bottom < -20 || rect.top > this.height + 20 || rect.right < -20 || rect.left > this.width + 20)) continue;\n        const dx=x-this.head.x,dy=y-this.head.y,ahead=dx*forward.x+dy*forward.y,across=Math.abs(dx*side.x+dy*side.y),d=Math.hypot(dx,dy);\n        if(ahead<12||ahead>370||across>ahead*.95+22||d>400)continue;\n        candidates.push({feature,rect,x,y,score:d+across*.3-ahead*.06});\n      }\n      candidates.sort((a,b)=>a.score-b.score);\n      const chosen=candidates[0];\n      if (!chosen) return null;\n      const feature=chosen.feature;\n      const u=feature.kind==='image' ? 0.34+((feature.id*.173)%0.32) : 0.5;\n      const v=feature.kind==='image' ? 0.31+((feature.id*.237)%0.38) : 0.5;\n      return { x:chosen.rect ? chosen.rect.left+chosen.rect.width*u : chosen.x, y:chosen.rect ? chosen.rect.top+chosen.rect.height*v : chosen.y, rect:chosen.rect, element:feature.element || null, u,v,kind:feature.kind || 'surface',targetId:feature.id,strength:.72 };\n    }\n\n    updateForaging(dt, time) {\n      this.forageParticles = this.forageParticles.filter(p => time - p.born < p.life);\n      const tuning = this.manager && this.manager.devTuning ? this.manager.devTuning : { forageRateMultiplier: 1 };\n      const multiplier = clamp(Number(tuning.forageRateMultiplier) || 1, 0.35, 2.8);\n      const companions = this.manager ? Math.max(1, this.manager.getEnabledInstances().length) : 1;\n      if (time < this.nextForageAt) return;\n      // A quieter cadence with short, varied feeding bursts.\n      this.nextForageAt = time + (1900 + Math.random() * 1350) / multiplier * Math.sqrt(companions);\n      const source = this.getForageSource(time);\n      if (!source) return;\n      const activeTask = this.taskActive || !!this.currentTarget || this.scanQueue.length > 0;\n      const count = activeTask ? 4 + Math.floor(Math.random()*3) : 3 + Math.floor(Math.random()*3);\n      const forms = ['dot','cross','square','ring','diamond','glyph','triplet','tick'];\n      const glyphs = ['+','×','0','1','∴','⊕','⌁','·','□','◇','x','≋','⌖','▪'];\n      const r = source.rect;\n      for (let i=0;i<count;i++) {\n        // Each mote begins inside the same live element/ROI that the crawler is pursuing.\n        // Normalised coordinates are retained so the source follows scrolling and layout shifts.\n        const u = clamp(source.u + (Math.random()-.5)*(source.kind==='image'?.16:.09), .06, .94);\n        const v = clamp(source.v + (Math.random()-.5)*(source.kind==='image'?.16:.09), .06, .94);\n        const sx = r ? clamp(r.left+u*r.width, 0, this.width) : source.x+(Math.random()-.5)*8;\n        const sy = r ? clamp(r.top+v*r.height, 0, this.height) : source.y+(Math.random()-.5)*8;\n        const palette = source.kind==='image' ? COLORS.cyan : (source.kind==='text' ? COLORS.acid : (source.kind==='link' ? COLORS.red : (Math.random()<.48 ? COLORS.lime : COLORS.acid)));\n        this.forageParticles.push({\n          x:sx,y:sy,sourceX:sx,sourceY:sy,sourceElement:source.element,sourceU:r?u:null,sourceV:r?v:null,\n          born:time+i*35,life:1120+Math.random()*760,colour:palette,\n          form:forms[Math.floor(Math.random()*forms.length)],glyph:glyphs[Math.floor(Math.random()*glyphs.length)],\n          seed:Math.random()*1000,arc:(Math.random()-.5)*52,kind:source.kind||'surface',\n          tether:Math.random()<.18,cluster:1+Math.floor(Math.random()*3),spin:(Math.random()-.5)*.28,\n          intakeSide:Math.random()<.5?-1:1,sourceId:source.targetId,consumed:false\n        });\n      }\n      if (this.forageParticles.length > 26) this.forageParticles.splice(0,this.forageParticles.length-26);\n      this.foragePulse = time;\n    }\n\n    drawForaging(ctx, time) {\n      if (!this.forageParticles.length) return;\n      for (const particle of this.forageParticles) {\n        const age=time-particle.born;\n        if(age<0 || age>particle.life) continue;\n        if (particle.sourceElement && particle.sourceElement.isConnected && particle.sourceU != null) {\n          const r=this.getCachedElementRect(particle.sourceElement,particle,time,92);\n          if (r && r.width>6 && r.height>6) {\n            particle.x=clamp(r.left+r.width*particle.sourceU,0,this.width);\n            particle.y=clamp(r.top+r.height*particle.sourceV,0,this.height);\n          }\n        }\n        const t=clamp(age/particle.life,0,1), eased=smooth(t);\n        const target=this.getForageIntakePoint(particle.intakeSide||0);\n        const dx=target.x-particle.x,dy=target.y-particle.y;\n        const distance=Math.hypot(dx,dy)||1;\n        const forward={x:Math.cos(this.heading),y:Math.sin(this.heading)};\n        const side={x:-forward.y,y:forward.x};\n        // Cubic Bezier intake: the stream bends with heading and resolves at the mandibles/palps.\n        const bend=particle.arc*(1-.18*clamp(this.movementSpeed/180,0,1));\n        const p0={x:particle.x,y:particle.y};\n        // The first handle follows the direction the creature is approaching from;\n        // the second bends behind its mouthparts so the mote curls into the intake.\n        const p1={x:p0.x+dx*.22+forward.x*10+side.x*bend,y:p0.y+dy*.22+forward.y*10+side.y*bend};\n        const p2={x:target.x-forward.x*(22+Math.min(15,distance*.045))+side.x*bend*.34,y:target.y-forward.y*(22+Math.min(15,distance*.045))+side.y*bend*.34};\n        const inv=1-eased;\n        const x=inv*inv*inv*p0.x+3*inv*inv*eased*p1.x+3*inv*eased*eased*p2.x+eased*eased*eased*target.x;\n        const y=inv*inv*inv*p0.y+3*inv*inv*eased*p1.y+3*inv*eased*eased*p2.y+eased*eased*eased*target.y;\n        const t0=Math.max(0,eased-.065),i0=1-t0;\n        const px=i0*i0*i0*p0.x+3*i0*i0*t0*p1.x+3*i0*t0*t0*p2.x+t0*t0*t0*target.x;\n        const py=i0*i0*i0*p0.y+3*i0*i0*t0*p1.y+3*i0*t0*t0*p2.y+t0*t0*t0*target.y;\n        const fade=Math.sin(Math.PI*t)*.86;\n        const size=1.15+Math.sin(particle.seed+t*8)*.35;\n        if (t>.94 && !particle.consumed) {\n          particle.consumed=true;\n          this.microState.intakePulseAt=time;\n          this.microState.intakePulseColour=particle.colour;\n        }\n        ctx.save();ctx.globalAlpha=fade;ctx.strokeStyle=particle.colour;ctx.fillStyle=particle.colour;ctx.lineWidth=.78;\n        ctx.shadowColor=particle.colour;ctx.shadowBlur=3.2;\n        if (particle.tether) { ctx.globalAlpha*=.56;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(x,y);ctx.stroke();ctx.globalAlpha=fade; }\n        ctx.translate(x,y);ctx.rotate((particle.seed%6.28)+t*.45+(particle.spin||0));\n        const z=size*(1+Math.sin(t*Math.PI)*.22);\n        switch(particle.form){\n          case 'dot': ctx.fillRect(-z*.65,-z*.65,z*1.3,z*1.3); if((particle.seed%2)<1){ctx.globalAlpha*=.62;ctx.fillRect(-z*2.5,z*1.35,z*.8,z*.8);ctx.fillRect(z*1.55,-z*1.7,z*.7,z*.7);} break;\n          case 'cross': ctx.beginPath();ctx.moveTo(-z*2,0);ctx.lineTo(z*2,0);ctx.moveTo(0,-z*2);ctx.lineTo(0,z*2);ctx.stroke();ctx.fillRect(-z*.55,-z*.55,z*1.1,z*1.1);break;\n          case 'square': ctx.strokeRect(-z*1.65,-z*1.65,z*3.3,z*3.3);ctx.fillRect(-z*.45,-z*.45,z*.9,z*.9);break;\n          case 'ring': ctx.beginPath();ctx.arc(0,0,z*1.8,0,Math.PI*2);ctx.stroke();ctx.fillRect(z*1.35,-z*.45,z*.85,z*.85);break;\n          case 'diamond': ctx.rotate(Math.PI/4);ctx.strokeRect(-z*1.45,-z*1.45,z*2.9,z*2.9);ctx.fillRect(-z*.4,-z*.4,z*.8,z*.8);break;\n          case 'triplet': for(let j=0;j<(particle.cluster||2);j++)ctx.fillRect((j-1)*z*2,-z*.55,z*1.1,z*1.1);break;\n          case 'tick': ctx.beginPath();ctx.moveTo(-z*1.5,z*.2);ctx.lineTo(-z*.25,z*1.25);ctx.lineTo(z*1.8,-z*1.35);ctx.stroke();break;\n          default: ctx.font='8px ui-monospace,SFMono-Regular,monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(particle.glyph||'+',0,0);\n        }\n        ctx.restore();\n      }\n    }\n\n\n\n    nearestCreaturePoint(point) {\n      let best = { x: this.head.x, y: this.head.y, distance: dist(this.head, point) };\n      for (const segment of this.body) {\n        const d = dist(segment, point);\n        if (d < best.distance) best = { x: segment.x, y: segment.y, distance: d };\n      }\n      for (const leg of this.legs) {\n        const d = dist(leg, point);\n        if (d < best.distance) best = { x: leg.x, y: leg.y, distance: d };\n      }\n      return best;\n    }\n\n    pickFootContact(goal, anchor, leg) {\n      let best = null;\n      let bestScore = CONFIG.legSnapDistance;\n      const maxReach = this.getLegDimensions().reach - 2;\n      const isArachnid = this.shape.morphology === 'arachnid';\n      const forward = { x: Math.cos(this.heading), y: Math.sin(this.heading) };\n      const side = { x: -forward.y, y: forward.x };\n      for (const feature of this.surfaceFeatures) {\n        if (!feature.element || !feature.element.isConnected) continue;\n        this.getFeatureRect(feature, now(), 160);\n        for (let pointIndex = 0; pointIndex < feature.points.length; pointIndex++) {\n          const point = feature.points[pointIndex];\n          const fromGoal = dist(goal, point);\n          const fromAnchor = dist(anchor, point);\n          if (fromGoal > CONFIG.legSnapDistance || fromAnchor > maxReach || fromAnchor < 14) continue;\n          if (isArachnid && this.isFootContactReserved(point, leg)) continue;\n          const lateral = (point.x - anchor.x) * side.x + (point.y - anchor.y) * side.y;\n          const sidePenalty = isArachnid && lateral * leg.side < -10 ? 9 : 0;\n          const forwardPenalty = isArachnid\n            ? Math.max(0, Math.abs((point.x - anchor.x) * forward.x + (point.y - anchor.y) * forward.y) - 38) * 0.055\n            : 0;\n          const sameSurfaceBonus = isArachnid ? (leg.contactElement === feature.element ? 4 : 0) : (feature.id === leg.contactFeatureId ? 5 : 0);\n          const score = fromGoal + sidePenalty + forwardPenalty - sameSurfaceBonus;\n          if (score < bestScore) {\n            const contact = this.createFootContact(feature, point, pointIndex);\n            if (!contact) continue;\n            bestScore = score;\n            best = contact;\n          }\n        }\n      }\n      return best;\n    }\n\n    updateTelemetryAnchor(dt) {\n      const tagWidth = 136, tagHeight = 26, gap = 9, inset = 8;\n      const points = this.body.concat(this.legs.map(leg => ({ x: leg.x, y: leg.y })));\n      const f = { x: Math.cos(this.heading), y: Math.sin(this.heading) };\n      points.push(\n        {x:this.head.x + f.x * 43 - f.y * 25,y:this.head.y + f.y * 43 + f.x * 25},\n        {x:this.head.x + f.x * 43 + f.y * 25,y:this.head.y + f.y * 43 - f.x * 25}\n      );\n      const bounds = points.reduce((box, p) => ({\n        left: Math.min(box.left, p.x), top: Math.min(box.top, p.y),\n        right: Math.max(box.right, p.x), bottom: Math.max(box.bottom, p.y)\n      }), { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity });\n      const fits = {\n        right: bounds.right + gap + tagWidth <= this.width - inset,\n        left: bounds.left - gap - tagWidth >= inset,\n        top: bounds.top - gap - tagHeight >= inset,\n        bottom: bounds.bottom + gap + tagHeight <= this.height - inset\n      };\n      let side = this.telemetryAnchor.side || 'right-top';\n      const [horizontal, vertical] = side.split('-');\n      if ((horizontal === 'right' && !fits.right) || (horizontal === 'left' && !fits.left)) {\n        side = fits.right ? 'right-' + (fits.top ? 'top' : 'bottom') : fits.left ? 'left-' + (fits.top ? 'top' : 'bottom') : 'center-' + (fits.top ? 'top' : 'bottom');\n      }\n      const nextVertical = side.endsWith('top') ? 'top' : 'bottom';\n      if ((nextVertical === 'top' && !fits.top) || (nextVertical === 'bottom' && !fits.bottom)) {\n        const other = nextVertical === 'top' ? 'bottom' : 'top';\n        if (fits[other]) side = side.split('-')[0] + '-' + other;\n        else side = side.split('-')[0] + '-' + (bounds.top > this.height - bounds.bottom ? 'top' : 'bottom');\n      }\n      const [h, v] = side.split('-');\n      let x = h === 'right' ? bounds.right + gap : h === 'left' ? bounds.left - gap - tagWidth : bounds.left + (bounds.right - bounds.left - tagWidth) / 2;\n      let y = v === 'top' ? bounds.top - gap - tagHeight : bounds.bottom + gap;\n      x = clamp(x, inset, Math.max(inset, this.width - tagWidth - inset));\n      y = clamp(y, inset, Math.max(inset, this.height - tagHeight - inset));\n      const alpha = 1 - Math.exp(-Math.max(0, dt / 1000) / 0.085);\n      if (!this.telemetryAnchor.initialised) {\n        this.telemetryAnchor.x = x; this.telemetryAnchor.y = y; this.telemetryAnchor.initialised = true;\n      } else {\n        this.telemetryAnchor.x = lerp(this.telemetryAnchor.x, x, alpha);\n        this.telemetryAnchor.y = lerp(this.telemetryAnchor.y, y, alpha);\n      }\n      this.telemetryAnchor.side = side;\n    }\n\n    chooseAmbientCandidate(candidates, time) {\n      const forward = { x: Math.cos(this.heading), y: Math.sin(this.heading) };\n      const recentlyVisited = new Set(this.nodes.filter(node => time - node.createdAt < 7000).map(node => node.element).filter(Boolean));\n      const ranked = candidates.map(element => {\n        const rect = element.getBoundingClientRect();\n        const point = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };\n        const dx = point.x - this.head.x, dy = point.y - this.head.y;\n        const distance = Math.hypot(dx, dy);\n        const direction = distance > 1 ? (dx * forward.x + dy * forward.y) / distance : 0;\n        const forwardProjection = dx * forward.x + dy * forward.y;\n        const lateralOffset = Math.abs(dx * -forward.y + dy * forward.x);\n        const approachCorridor = forwardProjection > 0 && forwardProjection < 250 && lateralOffset < 118;\n        const anticipationBonus = approachCorridor ? (1 - forwardProjection / 300) * (1 - lateralOffset / 150) * 72 : 0;\n        const last = this.ambientScanned.get(element) || 0;\n        const age = last ? time - last : Infinity;\n        const freshness = Math.min(1, age / 16000);\n        const kind = this.classifySurface(element);\n        const kindBias = ({ image: -24, link: -16, text: -10, control: 8, card: -4, surface: 2 })[kind] || 0;\n        const repetition = this.lastAmbientKind === kind ? 28 : 0;\n        const spatialEcho = this.explorationMemory.reduce((penalty, memory) => {\n          const proximity = Math.hypot(point.x - memory.x, point.y - memory.y);\n          const recency = clamp(1 - (time - memory.at) / 24000, 0, 1);\n          return penalty + (proximity < 190 ? (1 - proximity / 190) * recency * 34 : 0);\n        }, 0);\n        const score = distance * (1.08 - Math.max(-0.35, direction) * 0.30)\n          + (recentlyVisited.has(element) ? 110 : 0) + (age < 12000 ? 270 : 0)\n          + repetition + kindBias + spatialEcho - freshness * 28 - anticipationBonus + Math.random() * 12;\n        return { element, score, distance, kind };\n      }).filter(item => item.distance < Math.max(this.width, this.height) * 0.68)\n        .sort((a, b) => a.score - b.score);\n      return ranked[0] || null;\n    }\n\n    maybeQueueAmbientScan(time) {\n      if (this.taskActive && this.manager && this.manager.taskScope === 'saved') {\n        this.manager.scanSavedGrid(6);\n        return;\n      }\n      if (this.taskActive || this.currentTarget || this.scanQueue.length || time < this.ambientScanAt) return;\n      this.ambientScanAt = time + CONFIG.ambientScanInterval + Math.random() * 1500;\n      const candidates = this.findAmbientDOMTargets();\n      const eligible = candidates.filter(element => {\n        const last = this.ambientScanned.get(element) || 0;\n        const notRecentlyScanned = !last || time - last > 12000;\n        const notClaimed = !this.manager || !this.manager.isAmbientClaimed(element, time);\n        return notRecentlyScanned && notClaimed;\n      });\n      const choice = this.chooseAmbientCandidate(eligible, time);\n      if (choice) {\n        const element = choice.element;\n        if (this.manager && !this.manager.claimAmbientTarget(this, element, time)) return;\n        this.ambientScanned.set(element, time);\n        this.lastAmbientKind = choice.kind || this.classifySurface(element);\n        const label = element.getAttribute('aria-label')?.trim()\n          || element.getAttribute('alt')?.trim()\n          || (choice.kind === 'text' ? element.textContent : '')\n          || ({ image: 'MEDIA NODE', link: 'HYPERLINK', control: 'INTERACTIVE NODE', card: 'CONTENT CARD' }[choice.kind] || 'PAGE NODE');\n        this.scanElement(element, String(label).slice(0, 36), { ambient: true });\n      }\n    }\n\n    steerHeading(angleDelta, seconds, mode = 'route') {\n      const maxRate = this.shape.maxAngularVelocity || 1.8;\n      const desired = clamp(angleDelta / Math.max(0.05, seconds * 2.0), -maxRate, maxRate);\n      const tau = this.shape.morphology === 'arachnid' ? 0.048 : (this.shape.morphology === 'millipede' ? 0.105 : 0.070);\n      const ease = 1 - Math.exp(-Math.max(0, seconds) / tau);\n      this.angularVelocity = lerp(this.angularVelocity || 0, desired, ease);\n      if (Math.sign(this.angularVelocity) !== Math.sign(angleDelta)) this.angularVelocity *= 0.42;\n      const step = Math.sign(angleDelta) * Math.min(Math.abs(angleDelta), Math.abs(this.angularVelocity * seconds));\n      this.heading += step;\n      this.heading = Math.atan2(Math.sin(this.heading), Math.cos(this.heading));\n      return Math.abs(step) / Math.max(seconds, 0.001);\n    }\n\n    moveAlongRoute(dt, active) {\n      const seconds = clamp(dt / 1000, 0, 0.04);\n      let waypoint = this.navPath[this.navIndex];\n      while (waypoint) {\n        const dx = waypoint.x - this.head.x, dy = waypoint.y - this.head.y;\n        const d = Math.hypot(dx, dy);\n        const forward = { x: Math.cos(this.heading), y: Math.sin(this.heading) };\n        const waypointRadius = this.manager && this.manager.taskScope === 'saved' ? 28 : 14;\n        const passed = dx * forward.x + dy * forward.y < -4 && d < (this.manager && this.manager.taskScope === 'saved' ? 34 : 24);\n        if (d < waypointRadius || passed) { this.navIndex++; waypoint = this.navPath[this.navIndex]; }\n        else break;\n      }\n      if (!waypoint) {\n        const decel = active ? CONFIG.activeAcceleration : CONFIG.idleAcceleration;\n        this.movementSpeed = Math.max(0, this.movementSpeed - decel * seconds);\n        const travel = this.movementSpeed * seconds;\n        this.head.x = clamp(this.head.x + Math.cos(this.heading) * travel, 30, this.width - 30);\n        this.head.y = clamp(this.head.y + Math.sin(this.heading) * travel, 30, this.height - 30);\n        this.velocity.x = Math.cos(this.heading) * this.movementSpeed;\n        this.velocity.y = Math.sin(this.heading) * this.movementSpeed;\n        this.lastFrameStep = travel;\n        return;\n      }\n\n      let lookIndex = this.navIndex;\n      while (lookIndex + 1 < this.navPath.length && dist(this.head, this.navPath[lookIndex]) < 54) lookIndex++;\n      const aim = this.navPath[lookIndex] || waypoint;\n      const separation = this.manager ? this.manager.getSeparationVector(this) : { x: 0, y: 0 };\n      const steerAim = { x: aim.x + separation.x * 0.68, y: aim.y + separation.y * 0.68 };\n      const desiredHeading = Math.atan2(steerAim.y - this.head.y, steerAim.x - this.head.x);\n      const angleDelta = shortestAngle(this.heading, desiredHeading);\n      // Species-specific angular caps preserve Mote's quick pivots, Pip's measured turns\n      // and Rook's slower, broad-body steering. Braking still controls tight high-speed arcs.\n      const turnCap = this.shape.maxAngularVelocity || (active ? CONFIG.activeTurnRate : CONFIG.idleTurnRate);\n      const easedDelta = clamp(angleDelta, -turnCap * seconds * 2.8, turnCap * seconds * 2.8);\n      this.turnRateNow = this.steerHeading(easedDelta, seconds, 'route');\n\n      const endDistance = dist(this.head, this.navPath[this.navPath.length - 1] || waypoint);\n      const devSpeed = this.manager && active ? this.manager.devTuning.speedMultiplier : 1;\n      const digestionScale = this.microState.digestUntil > now() ? 0.62 : 1;\n      const coilScale = this.shape.morphology === 'millipede' && this.microState.rookCoilUntil > now() ? 0.66 : 1;\n      const returnScale = this.viewportRecoveryUntil > now() && this.currentTarget && this.currentTarget.viewportRecovery ? 1.42 : 1;\n      const maxSpeed = (active ? CONFIG.activeSpeed : CONFIG.idleSpeed) * (this.shape.travelSpeedScale || 1) * devSpeed * digestionScale * coilScale * returnScale;\n      const acceleration = (active ? CONFIG.activeAcceleration : CONFIG.idleAcceleration) * (this.shape.accelerationScale || 1) * devSpeed * returnScale;\n      const arrivalBrake = this.currentTarget && this.currentTarget.savedGrid ? 38 : 23;\n      const brakingSpeed = Math.sqrt(Math.max(0, 2 * acceleration * Math.max(0, endDistance - arrivalBrake)));\n      const turnBrake = lerp(1, 0.50, clamp(Math.abs(angleDelta) / 2.6, 0, 1));\n      const desiredSpeed = Math.min(maxSpeed, brakingSpeed) * turnBrake;\n      const delta = desiredSpeed - this.movementSpeed;\n      this.movementSpeed = Math.max(0, this.movementSpeed + clamp(delta, -acceleration * seconds * 1.25, acceleration * seconds));\n\n      const aimDistance = Math.hypot(aim.x - this.head.x, aim.y - this.head.y) || 1;\n      const travel = Math.min(this.movementSpeed * seconds, Math.max(0.35, aimDistance * 0.42));\n      this.head.x = clamp(this.head.x + Math.cos(this.heading) * travel, 30, this.width - 30);\n      this.head.y = clamp(this.head.y + Math.sin(this.heading) * travel, 30, this.height - 30);\n      this.velocity.x = Math.cos(this.heading) * this.movementSpeed;\n      this.velocity.y = Math.sin(this.heading) * this.movementSpeed;\n      this.lastFrameStep = travel;\n    }\n\n    moveTowardCursor(dt) {\n      if (!this.cursor.seen) return;\n      const seconds = clamp(dt / 1000, 0, 0.04);\n      if (!this.cursor.lagInitialised) {\n        this.cursor.lagX = this.head.x;\n        this.cursor.lagY = this.head.y;\n        this.cursor.lagInitialised = true;\n      }\n      // Keep the user's requested cushioning, but let Pip accelerate decisively when it falls behind.\n      const alpha = 1 - Math.exp(-seconds / CONFIG.cursorLagSeconds);\n      this.cursor.lagX = lerp(this.cursor.lagX, this.cursor.x, alpha);\n      this.cursor.lagY = lerp(this.cursor.lagY, this.cursor.y, alpha);\n      const mouseSpeed = Math.hypot(this.cursor.vx, this.cursor.vy);\n      const travelDirection = mouseSpeed > 24 ? normalise(this.cursor.vx, this.cursor.vy) : { x: Math.cos(this.heading), y: Math.sin(this.heading) };\n      const trail = mouseSpeed > 24 ? clamp(CONFIG.cursorTrailingDistance + mouseSpeed * 0.010, 20, 38) : CONFIG.cursorTrailingDistance;\n      const formation = this.manager ? this.manager.getCursorOffset(this) : { x: 0, y: 0 };\n      const separation = this.manager ? this.manager.getSeparationVector(this) : { x: 0, y: 0 };\n      const destination = {\n        x: clamp(this.cursor.lagX - travelDirection.x * trail + formation.x + separation.x, 30, this.width - 30),\n        y: clamp(this.cursor.lagY - travelDirection.y * trail + formation.y + separation.y, 30, this.height - 30)\n      };\n      if (this.currentTarget) {\n        const targetDistance = dist(destination, this.currentTarget);\n        const attention = 0.24 * clamp(1 - targetDistance / 460, 0, 1);\n        destination.x = lerp(destination.x, this.currentTarget.x, attention);\n        destination.y = lerp(destination.y, this.currentTarget.y, attention);\n      }\n      const dx = destination.x - this.head.x, dy = destination.y - this.head.y;\n      const distance = Math.hypot(dx, dy);\n      const desiredHeading = distance > 4 ? Math.atan2(dy, dx) : this.heading;\n      const angleDelta = shortestAngle(this.heading, desiredHeading);\n      const turnCap = this.shape.maxAngularVelocity || CONFIG.cursorTurnRate;\n      const easedDelta = clamp(angleDelta, -turnCap * seconds * 2.8, turnCap * seconds * 2.8);\n      this.turnRateNow = this.steerHeading(easedDelta, seconds, 'cursor');\n\n      const catchUp = clamp((distance - 12) / 118, 0, 1);\n      const pointerMotion = clamp(mouseSpeed / 1050, 0, 1);\n      const devSpeed = this.manager ? this.manager.devTuning.speedMultiplier : 1;\n      const digestionScale = this.microState.digestUntil > now() ? 0.62 : 1;\n      const coilScale = this.shape.morphology === 'millipede' && this.microState.rookCoilUntil > now() ? 0.66 : 1;\n      const targetSpeed = distance < 10 ? 0 : Math.min(CONFIG.cursorMaxSpeed * (this.shape.travelSpeedScale || 1) * devSpeed * digestionScale * coilScale, (42 + distance * 1.02 + pointerMotion * 82 + catchUp * 56) * (this.shape.travelSpeedScale || 1) * devSpeed * digestionScale * coilScale);\n      const turnBrake = lerp(1, 0.68, clamp(Math.abs(angleDelta) / 2.7, 0, 1));\n      const desiredSpeed = targetSpeed * turnBrake;\n      const acceleration = CONFIG.cursorAcceleration * lerp(0.88, 1.48, Math.max(catchUp, pointerMotion)) * devSpeed;\n      const speedDelta = desiredSpeed - this.movementSpeed;\n      this.movementSpeed = Math.max(0, this.movementSpeed + clamp(speedDelta, -acceleration * seconds * 1.55, acceleration * seconds));\n      const travel = Math.min(this.movementSpeed * seconds, Math.max(0, distance - 3));\n      this.head.x = clamp(this.head.x + Math.cos(this.heading) * travel, 30, this.width - 30);\n      this.head.y = clamp(this.head.y + Math.sin(this.heading) * travel, 30, this.height - 30);\n      this.velocity.x = Math.cos(this.heading) * this.movementSpeed;\n      this.velocity.y = Math.sin(this.heading) * this.movementSpeed;\n      this.lastFrameStep = travel;\n    }\n\n    nextTarget(time) {\n      if (this.currentTarget && this.currentTarget.element && time - (this.currentTarget.rectUpdatedAt || 0) > 220) {\n        const target = this.currentTarget;\n        target.rectUpdatedAt = time;\n        if (!target.element.isConnected) {\n          target.maxUntil = Math.min(target.maxUntil || time, time + 180);\n        } else {\n          const rect = this.getCachedElementRect(target.element, target, time, 170);\n          if (rect && rect.width > 0 && rect.height > 0) {\n            const nextX = rect.left + rect.width * (target.focusU || 0.46);\n            const nextY = rect.top + rect.height * (target.focusV || 0.44);\n            const shift = Math.hypot(nextX - target.x, nextY - target.y);\n            target.rect = { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, width: rect.width, height: rect.height };\n            target.x = nextX; target.y = nextY;\n            if (shift > 24 && target.savedGrid) this.setRouteTo(target, 'TARGET-' + target.id + '-REFLOW');\n          }\n        }\n      }\n      if (this.currentTarget) {\n        const d = dist(this.head, this.currentTarget);\n        const arrivalRadius = this.currentTarget.savedGrid ? 42 : 26;\n        if ((d < arrivalRadius && time >= this.currentTarget.holdUntil) || time >= this.currentTarget.maxUntil) {\n          this.currentTarget.visited = true;\n          if (this.currentTarget.viewportRecovery) {\n            this.viewportRecoveryElement = null;\n            this.viewportRecoveryUntil = 0;\n            this.viewportRecoveryPending = false;\n            this.viewportRecoveryCooldownUntil = time + 1500;\n          }\n          this.explorationMemory.push({ x: this.currentTarget.x, y: this.currentTarget.y, kind: this.currentTarget.kind || 'surface', at: time });\n          if (this.explorationMemory.length > 36) this.explorationMemory.splice(0, this.explorationMemory.length - 36);\n          this.currentTarget = null;\n          this.navKey = '';\n          this.navPath = [];\n          this.navIndex = 0;\n        }\n      }\n      if (!this.currentTarget && this.scanQueue.length) {\n        const recoveryIndex = this.scanQueue.findIndex(item => item && item.viewportRecovery);\n        const next = recoveryIndex >= 0 ? this.scanQueue.splice(recoveryIndex, 1)[0] : this.scanQueue.shift();\n        const distance = dist(this.head, next);\n        next.holdUntil = time + (next.ambient ? 520 : CONFIG.targetHoldMs);\n        next.maxUntil = time + clamp(distance / 112 * 1000 + 2600, 3400, 13500);\n        next.lockAt = time;\n        this.currentTarget = next;\n        if (this.manager && this.manager.broadcastDiscovery) this.manager.broadcastDiscovery(this, next, time);\n        this.setRouteTo(next, 'TARGET-' + next.id);\n      }\n    }\n\n    recordSpinePath() {\n      const head = this.head;\n      const last = this.spinePath[0];\n      if (!last || dist(last, head) >= 1.35) this.spinePath.unshift({ x: head.x, y: head.y });\n      const maxHistory = this.shape.bodySpacing * (this.shape.bodySegments + 7) + 180;\n      let accumulated = 0, keep = this.spinePath.length;\n      for (let i = 1; i < this.spinePath.length; i++) {\n        accumulated += dist(this.spinePath[i - 1], this.spinePath[i]);\n        if (accumulated > maxHistory) { keep = i + 1; break; }\n      }\n      if (keep < this.spinePath.length) this.spinePath.length = keep;\n\n      this.body[0].x = head.x;\n      this.body[0].y = head.y;\n      for (let segment = 1; segment < this.body.length; segment++) {\n        let remaining = segment * this.shape.bodySpacing;\n        let placed = false;\n        for (let i = 0; i < this.spinePath.length - 1; i++) {\n          const a = this.spinePath[i], b = this.spinePath[i + 1];\n          const length = dist(a, b);\n          if (length >= remaining && length > 0.001) {\n            const t = remaining / length;\n            this.body[segment].x = lerp(a.x, b.x, t);\n            this.body[segment].y = lerp(a.y, b.y, t);\n            placed = true;\n            break;\n          }\n          remaining -= length;\n        }\n        if (!placed) {\n          const fallback = this.spinePath[this.spinePath.length - 1] || head;\n          this.body[segment].x = fallback.x - Math.cos(this.heading) * remaining;\n          this.body[segment].y = fallback.y - Math.sin(this.heading) * remaining;\n        }\n      }\n      // The spine already follows the travelled path. This tiny additional offset models\n      // weight moving outward through a turn; it is recalculated each frame, never accumulated.\n      const lean = clamp(this.bodyLean || 0, -0.19, 0.19);\n      if (Math.abs(lean) > 0.002) {\n        for (let segment = 1; segment < this.body.length; segment++) {\n          const previous = this.body[segment - 1];\n          const next = this.body[Math.min(this.body.length - 1, segment + 1)];\n          const axis = normalise(previous.x - next.x, previous.y - next.y);\n          const normal = { x: -axis.y, y: axis.x };\n          const falloff = Math.pow(1 - segment / this.body.length, 1.18);\n          const offset = -lean * 9.5 * falloff;\n          this.body[segment].x += normal.x * offset;\n          this.body[segment].y += normal.y * offset;\n        }\n      }\n    }\n\n    updateLegs(dt, time, active) {\n      const speedRatio = clamp(this.movementSpeed / (active ? Math.max(CONFIG.activeSpeed, 1) : CONFIG.cursorMaxSpeed), 0, 1);\n      const digestionCadence = this.microState.digestUntil > time ? 0.68 : 1;\n      const freezeCadence = this.microState.moteFreezeUntil > time ? 0.34 : 1;\n      const cadence = (active ? lerp(CONFIG.gaitCadenceIdle, CONFIG.gaitCadenceActive, speedRatio) : lerp(CONFIG.gaitCadenceIdle * 0.82, CONFIG.gaitCadenceCursor, speedRatio)) * (this.shape.gaitScale || 1) * digestionCadence * freezeCadence;\n      const seconds = clamp(dt / 1000, 0, 0.04);\n      this.gaitClock = mod1(this.gaitClock + seconds * cadence);\n      this.gaitPhase = this.gaitClock;\n      const dimensions = this.getLegDimensions();\n      const maxReach = dimensions.reach;\n      // At most one DOM-backed tactile search per crawler every 125–180ms.\n      // This prevents Rook's 36 feet from repeatedly walking the DOM on every frame.\n      let tactileProbeBudget = time >= (this.nextTactileProbeAt || 0) ? 1 : 0;\n\n      for (const leg of this.legs) {\n        // Recover a malformed foot before it can poison the IK chain or disappear.\n        if (!Number.isFinite(leg.x) || !Number.isFinite(leg.y)) {\n          const resetRoot = this.getLegRoot(leg) || this.head;\n          const resetForward = { x: Math.cos(this.heading), y: Math.sin(this.heading) };\n          const resetNormal = { x: -resetForward.y, y: resetForward.x };\n          leg.x = resetRoot.x + resetForward.x * 5 + resetNormal.x * leg.side * this.shape.legSpread;\n          leg.y = resetRoot.y + resetForward.y * 5 + resetNormal.y * leg.side * this.shape.legSpread;\n          leg.fromX = leg.toX = leg.x; leg.fromY = leg.toY = leg.y;\n          leg.stepping = false; leg.probeAt = time + 450;\n          this.clearFootContact(leg);\n        }\n        // A planted foot follows its actual DOM surface (including scroll/resize)\n        // until that leg is selected to step again.\n        this.syncPlantedFoot(leg);\n        const anchor = this.getLegRoot(leg);\n        const before = this.body[Math.max(0, leg.anchorIndex - 1)];\n        const after = this.body[Math.min(this.body.length - 1, leg.anchorIndex + 1)];\n        const tangent = this.shape.morphology === 'arachnid'\n          ? { x: Math.cos(this.heading), y: Math.sin(this.heading) }\n          : normalise(before.x - after.x, before.y - after.y);\n        const normal = { x: -tangent.y, y: tangent.x };\n        // Small per-limb personality offsets prevent a perfectly mechanical metronome.\n        const personality = Math.sin(time * (this.shape.morphology === 'arachnid' ? 0.00049 : 0.00037) + leg.id * 1.73) * (this.shape.morphology === 'arachnid' ? 0.23 : 0.16);\n        const stride = CONFIG.strideForward * (this.shape.strideScale || 1) * (0.78 + speedRatio * 0.34) * leg.cadenceScale * (1 + personality);\n        const probeBias = Math.sin(time * 0.00051 + leg.id * 2.11) * (this.shape.morphology === 'millipede' ? 1.0 : 2.2);\n        const pairBias = this.shape.morphology === 'arachnid' ? (1.5 - leg.pair) * 5.5 : 0;\n        const freezeTuck = this.microState.moteFreezeUntil > time && this.shape.morphology === 'arachnid' ? 0.82 : 1;\n        const spread = (this.shape.legSpread + probeBias + (this.shape.morphology === 'arachnid' ? Math.sin(leg.pair * .9) * 2.2 : 0)) * freezeTuck;\n        const goal = this.clampToReach(anchor, {\n          x: anchor.x + tangent.x * (stride + pairBias) + normal.x * leg.side * spread,\n          y: anchor.y + tangent.y * (stride + pairBias) + normal.y * leg.side * spread\n        }, maxReach - 1);\n\n        // Each limb runs a slightly different local clock. This creates small independent probes\n        // without losing the overall travelling wave down the body.\n        leg.phase = mod1(leg.phase + seconds * cadence * leg.cadenceScale);\n        const phase = leg.phase;\n        const swingRatio = CONFIG.gaitSwingRatio * leg.swingScale;\n        const swingWindow = phase < swingRatio;\n        const extension = dist(anchor, leg);\n\n        const beginStep = (forced = false) => {\n          const contact = this.pickFootContact(goal, anchor, leg);\n          const landing = contact || goal;\n          leg.stepping = true;\n          leg.forcedStep = forced;\n          leg.fromX = leg.x; leg.fromY = leg.y;\n          leg.toX = landing.x; leg.toY = landing.y;\n          if (contact) {\n            leg.contactFeatureId = contact.featureId;\n            leg.contactElement = contact.element;\n            leg.contactPointIndex = contact.pointIndex;\n            leg.contactU = contact.u; leg.contactV = contact.v;\n            leg.contactX = contact.x; leg.contactY = contact.y;\n          } else this.clearFootContact(leg);\n          leg.tactileLanding = !!contact;\n          leg.stepAt = time;\n          const base = forced ? CONFIG.forcedStepDurationMs : (Math.max(0.12, swingRatio - phase) / Math.max(0.22, cadence * leg.cadenceScale) * 1000);\n          leg.stepDuration = clamp(base * leg.stepScale, forced ? 190 : 145, forced ? 330 : 520);\n        };\n\n        // Tactile foraging: a foot occasionally reaches for a nearby real interface edge.\n        // Attempts are staggered per foot and budgeted per crawler; unsuccessful probes\n        // always receive a cooldown, not just successful landings.\n        if (!Number.isFinite(leg.probeAt) || leg.probeAt <= 0) leg.probeAt = time + ((leg.id * 97) % 1250);\n        const probeCooldown = this.shape.morphology === 'arachnid'\n          ? 1260 + (leg.id % 4) * 145\n          : CONFIG.tactileProbeCooldown * (1.18 + (leg.id % 5) * 0.16);\n        if (!leg.stepping && tactileProbeBudget > 0 && time >= leg.probeAt) {\n          tactileProbeBudget--;\n          leg.probeAt = time + probeCooldown + ((leg.id * 37) % 190);\n          this.nextTactileProbeAt = time + (this.shape.morphology === 'millipede' ? 180 : 135);\n          let tactile = null, tactileScore = CONFIG.tactileProbeRadius;\n          if (this.shape.morphology === 'arachnid') {\n            // Each Mote foot searches from its own position and cannot claim another foot's point.\n            tactile = this.pickFootContact({ x: leg.x, y: leg.y }, anchor, leg);\n            if (tactile) tactileScore = dist(leg, tactile);\n          } else {\n            for (const feature of this.surfaceFeatures) {\n              if (!feature.element || !feature.element.isConnected) continue;\n              for (let pointIndex=0; pointIndex<feature.points.length; pointIndex++) {\n                const point=feature.points[pointIndex];\n                const d = dist(leg, point);\n                if (d < tactileScore && dist(anchor, point) < maxReach - 5 && dist(anchor, point) > 13) {\n                  const contact=this.createFootContact(feature,point,pointIndex);\n                  if(contact){tactile=contact;tactileScore=d;}\n                }\n              }\n            }\n          }\n          const probeChance = this.shape.morphology === 'arachnid' ? -0.12 : 0.35;\n          // Independent probe timing lets Mote's feet inspect different nearby page edges.\n          if (tactile && Math.sin(time * 0.0011 + leg.id * 2.7) > probeChance) {\n            leg.fromX = leg.x; leg.fromY = leg.y;\n            leg.toX = tactile.x; leg.toY = tactile.y;\n            if (tactile.element) {\n              leg.contactFeatureId = tactile.featureId;\n              leg.contactElement = tactile.element;\n              leg.contactPointIndex = tactile.pointIndex;\n              leg.contactU = tactile.u; leg.contactV = tactile.v;\n              leg.contactX = tactile.x; leg.contactY = tactile.y;\n            }\n            leg.tactileLanding = true;\n            leg.stepAt = time;\n            leg.stepDuration = this.shape.morphology === 'arachnid' ? (235 + (leg.id % 4) * 42) : (260 + (leg.id % 4) * 35);\n            leg.stepping = true; leg.forcedStep = false;\n          }\n        }\n\n        // Planted feet stay still; only step when the leg's own reach or swing phase requires it.\n        if (!leg.stepping && extension > maxReach * 0.91) beginStep(true);\n        if (leg.stepping) {\n          const p = clamp((time - leg.stepAt) / leg.stepDuration, 0, 1);\n          const eased = smooth(p);\n          const lift = Math.pow(Math.sin(p * Math.PI), 0.92) * ((6.1 + speedRatio * 1.8) * leg.liftScale);\n          const lateralArc = Math.sin(p * Math.PI) * leg.side * 1.15;\n          leg.x = lerp(leg.fromX, leg.toX, eased) - normal.x * leg.side * lift + tangent.x * lateralArc;\n          leg.y = lerp(leg.fromY, leg.toY, eased) - normal.y * leg.side * lift + tangent.y * lateralArc;\n          if (p >= 1) {\n            leg.x = leg.toX; leg.y = leg.toY;\n            leg.stepping = false;\n            leg.forcedStep = false;\n            if (leg.tactileLanding) {\n              leg.contactHoldUntil = time + (this.shape.morphology === 'arachnid' ? (560 + (leg.id % 5) * 74) : (285 + (leg.id % 5) * 38));\n              leg.contactX = leg.x; leg.contactY = leg.y;\n              leg.tactileLanding = false;\n            }\n          }\n        } else if (time >= (leg.contactHoldUntil || 0) && swingWindow && (!leg.phaseInitialised || leg.lastPhase >= swingRatio)) {\n          beginStep(false);\n        }\n\n        // A final reach guard prevents stretching while body curvature changes.\n        const finalExtension = dist(anchor, leg);\n        if (finalExtension > maxReach - 1) {\n          const safe = this.clampToReach(anchor, leg, maxReach - 1);\n          leg.x = safe.x; leg.y = safe.y;\n        }\n        const plantedBlendTarget = leg.stepping ? 0 : (time < (leg.contactHoldUntil || 0) ? 1 : 0.72);\n        const contactEase = 1 - Math.exp(-Math.max(0, seconds) / 0.055);\n        leg.contactBlend = lerp(leg.contactBlend || 0, plantedBlendTarget, contactEase);\n        leg.lastPhase = phase;\n        leg.phaseInitialised = true;\n      }\n    }\n\n    twoBoneIK(root, foot, upper, lower, bend) {\n      const safeRoot = root && Number.isFinite(root.x) && Number.isFinite(root.y) ? root : this.head;\n      if (!safeRoot || !Number.isFinite(safeRoot.x) || !Number.isFinite(safeRoot.y) || !foot || !Number.isFinite(foot.x) || !Number.isFinite(foot.y)) {\n        return { x: Number.isFinite(safeRoot?.x) ? safeRoot.x : 0, y: Number.isFinite(safeRoot?.y) ? safeRoot.y : 0 };\n      }\n      upper = Number.isFinite(upper) ? Math.max(1, upper) : CONFIG.legUpper;\n      lower = Number.isFinite(lower) ? Math.max(1, lower) : CONFIG.legLower;\n      bend = Number.isFinite(bend) ? clamp(bend, -1.25, 1.25) : 1;\n      let dx = foot.x - safeRoot.x, dy = foot.y - safeRoot.y;\n      let d = Math.hypot(dx, dy);\n      if (!Number.isFinite(d) || d < 0.001) d = 0.001;\n      const maxReach = Math.max(2, upper + lower - 1);\n      const minReach = Math.min(maxReach, Math.abs(upper - lower) + 1);\n      const clampedD = clamp(d, minReach, maxReach);\n      dx = dx / d * clampedD; dy = dy / d * clampedD; d = Math.max(0.001, clampedD);\n      const ux = dx / d, uy = dy / d;\n      const along = (upper * upper - lower * lower + d * d) / (2 * d);\n      const height = Math.sqrt(Math.max(0, upper * upper - along * along));\n      const px = -uy * bend, py = ux * bend;\n      const result = { x: safeRoot.x + ux * along + px * height, y: safeRoot.y + uy * along + py * height };\n      return Number.isFinite(result.x) && Number.isFinite(result.y) ? result : { x: safeRoot.x, y: safeRoot.y };\n    }\n\n    distanceToTrail(point) {\n      if (this.trail.length < 2) return dist(this.head, point);\n      let best = Infinity;\n      for (let i = 1; i < this.trail.length; i++) {\n        const a = this.trail[i - 1], b = this.trail[i];\n        const vx = b.x - a.x, vy = b.y - a.y;\n        const length2 = vx * vx + vy * vy || 1;\n        const t = clamp(((point.x - a.x) * vx + (point.y - a.y) * vy) / length2, 0, 1);\n        const px = a.x + vx * t, py = a.y + vy * t;\n        best = Math.min(best, Math.hypot(point.x - px, point.y - py));\n      }\n      return best;\n    }\n\n    applyRookCoil(time) {\n      if (this.shape.morphology !== 'millipede' || this.microState.rookCoilUntil <= time) return;\n      const state = this.microState;\n      const duration = Math.max(1, state.rookCoilDuration || 720);\n      const progress = clamp((time - state.rookCoilAt) / duration, 0, 1);\n      const amplitude = Math.sin(progress * Math.PI) * 13.5;\n      const sign = state.rookCoilSide || 1;\n      for (let i = 5; i < this.body.length; i++) {\n        const previous = this.body[i - 1], next = this.body[Math.min(this.body.length - 1, i + 1)];\n        const tangent = normalise(previous.x - next.x, previous.y - next.y);\n        const normal = { x: -tangent.y, y: tangent.x };\n        const t = (i - 4) / Math.max(1, this.body.length - 4);\n        const offset = amplitude * Math.pow(clamp(t, 0, 1), 1.45) * sign;\n        this.body[i].x += normal.x * offset;\n        this.body[i].y += normal.y * offset;\n      }\n    }\n\n    update(dt, time) {\n      if (this.manager && this.manager.updateViewportRecovery) this.manager.updateViewportRecovery(this, time);\n      this.refreshSurfaceFeatures(time);\n      this.nextTarget(time);\n      const hasScanWork = !!(this.taskActive || this.currentTarget || this.scanQueue.length);\n      const oldHead = { x: this.head.x, y: this.head.y };\n      const oldHeading = this.heading;\n\n      // Cursor-follow is never starved by scan queues. Scan targets continue to\n      // render, pulse and age in parallel; a nearby active target can gently bias\n      // the follower without taking over its movement controller.\n      const tactilePause = time < (this.microState.edgeTastingUntil || 0) || time < (this.microState.moteFreezeUntil || 0);\n      const returningToView = this.viewportRecoveryUntil > time && this.currentTarget && this.currentTarget.viewportRecovery;\n      if (returningToView) {\n        const key = 'TARGET-' + this.currentTarget.id;\n        if (this.navKey !== key || !this.navPath.length) this.setRouteTo(this.currentTarget, key);\n        this.moveAlongRoute(dt, true);\n      } else if (tactilePause) {\n        this.movementSpeed = Math.max(0, this.movementSpeed - CONFIG.activeAcceleration * (dt / 1000) * 1.4);\n        this.velocity.x *= 0.62; this.velocity.y *= 0.62;\n      } else if (this.cursorFollowEnabled && this.cursor.seen) {\n        this.moveTowardCursor(dt);\n      } else if (hasScanWork) {\n        if (!this.currentTarget && !this.scanQueue.length && this.taskActive && this.manager && this.manager.taskScope === 'saved') {\n          this.manager.scanSavedGrid(6);\n        }\n        if (this.currentTarget) {\n          const key = 'TARGET-' + this.currentTarget.id;\n          if (this.navKey !== key && this.navKey !== key + '-REFLOW' || !this.navPath.length) this.setRouteTo(this.currentTarget, key);\n          this.moveAlongRoute(dt, true);\n        } else {\n          // Keep sync visibly alive with planted-foot/gait activity, but do not roam\n          // away from the saved grid while waiting for the next thumbnail batch.\n          this.movementSpeed = Math.max(0, this.movementSpeed - CONFIG.activeAcceleration * (dt / 1000) * 1.8);\n          this.velocity.x *= 0.72; this.velocity.y *= 0.72;\n          this.lastFrameStep = 0;\n        }\n      } else {\n        const socialFollow = this.characterId === 'rook' && this.microState.socialFollowPoint && this.microState.socialFollowUntil > time;\n        if (socialFollow && dist(this.head, this.microState.socialFollowPoint) > 54) {\n          const key = this.microState.socialFollowKey || 'SOCIAL-DISCOVERY';\n          if (this.navKey !== key || !this.navPath.length || this.navIndex >= this.navPath.length) this.setRouteTo(this.microState.socialFollowPoint, key);\n          this.moveAlongRoute(dt, false);\n        } else {\n          if (this.microState.socialFollowUntil <= time && this.navKey && this.navKey.startsWith('SOCIAL-')) {\n            this.microState.socialFollowPoint = null; this.microState.socialFollowKey = ''; this.navKey = ''; this.navPath = []; this.navIndex = 0;\n          }\n          this.maybeQueueAmbientScan(time);\n          this.nextTarget(time);\n          if (this.currentTarget) {\n            const key = 'TARGET-' + this.currentTarget.id;\n            if (this.navKey !== key || !this.navPath.length) this.setRouteTo(this.currentTarget, key);\n            this.moveAlongRoute(dt, true);\n          } else {\n            if ((!this.navPath.length || this.navIndex >= this.navPath.length) && time >= this.nextRoamAt) this.chooseRoamDestination(time);\n            this.moveAlongRoute(dt, false);\n          }\n        }\n      }\n\n      const secondsForTurn = Math.max(0.001, dt / 1000);\n      this.turnRateNow = clamp(shortestAngle(oldHeading, this.heading) / secondsForTurn, -2.8, 2.8);\n      const leanTarget = clamp(this.turnRateNow * 0.12, -0.19, 0.19);\n      const leanEase = 1 - Math.exp(-Math.max(0, dt) / 145);\n      this.bodyLean = lerp(this.bodyLean || 0, leanTarget, leanEase);\n      this.recordSpinePath();\n      this.applyRookCoil(time);\n      this.updateForaging(dt, time);\n      const activeGait = hasScanWork || (this.cursorFollowEnabled && this.cursor.seen);\n      this.updateLegs(dt, time, activeGait);\n      this.updateMicroBehaviours(dt, time);\n      this.updateTelemetryAnchor(dt);\n      if (dist(oldHead, this.head) > 0.65) {\n        this.trail.push({ x: this.head.x, y: this.head.y, t: time });\n        if (this.trail.length > 74) this.trail.shift();\n      }\n      this.nodes = this.nodes.filter(node => time - node.createdAt < 18000 || node === this.currentTarget);\n      this.lastFrameStep = dist(oldHead, this.head);\n    }\n\n    updateMicroBehaviours(dt, time) {\n      const state = this.microState;\n      // Mote intermittently freezes to listen to a surface, then tips its cephalothorax and tests with its palps.\n      if (this.shape.morphology === 'arachnid' && time >= (state.nextMoteFreezeAt || 0) && !this.cursorFollowEnabled && !this.taskActive) {\n        state.moteFreezeUntil = time + 250 + Math.random() * 170;\n        state.nextMoteFreezeAt = time + 4200 + Math.random() * 3600;\n        state.headTiltTarget = (Math.random() - .5) * .30;\n        state.palpTwitchUntil = time + 420 + Math.random() * 260;\n      }\n      // Edge tasting: Pip and Mote hesitate briefly when they reach a card/image boundary.\n      if (this.shape.morphology !== 'millipede' && time >= (state.edgeTasteCooldownAt || 0) && time > (state.edgeTastingUntil || 0)) {\n        for (const feature of this.surfaceFeatures) {\n          if (!feature.element || !feature.element.isConnected || !['image','card'].includes(feature.kind)) continue;\n          const r=this.getCachedElementRect(feature.element, feature, time, 120);if(!r||r.width<32||r.height<28)continue;\n          const inside=this.head.x>=r.left&&this.head.x<=r.right&&this.head.y>=r.top&&this.head.y<=r.bottom;\n          let side='top',distance=Infinity;\n          const edges=[['top',Math.abs(this.head.y-r.top)],['bottom',Math.abs(this.head.y-r.bottom)],['left',Math.abs(this.head.x-r.left)],['right',Math.abs(this.head.x-r.right)]];\n          for(const item of edges)if(item[1]<distance){side=item[0];distance=item[1];}\n          const outsideX=Math.max(r.left-this.head.x,0,this.head.x-r.right),outsideY=Math.max(r.top-this.head.y,0,this.head.y-r.bottom);\n          const outsideDistance=Math.hypot(outsideX,outsideY);\n          if((inside&&distance<15)||(!inside&&outsideDistance<12)){\n            state.edgeTastingUntil=time+460+Math.random()*260;state.edgeTasteCooldownAt=time+5600+Math.random()*2400;\n            state.edgeTastingRect={left:r.left,top:r.top,right:r.right,bottom:r.bottom};state.edgeTasteSide=side;\n            state.headTiltTarget=(side==='left'?-1:side==='right'?1:Math.random()-.5)*.13;\n            state.palpTwitchUntil=time+520;\n            break;\n          }\n        }\n      }\n      const socialCue = this.manager && this.manager.getRecentDiscovery ? this.manager.getRecentDiscovery(this, time) : null;\n      if (socialCue && state.socialSignalId !== socialCue.id) {\n        state.socialSignalId = socialCue.id;\n        state.socialFocusPoint = { x: socialCue.x, y: socialCue.y };\n        state.socialFocusUntil = time + (this.characterId === 'mote' ? 1050 : 1450);\n        state.socialPulseUntil = time + 1120;\n        state.socialResponse = this.characterId === 'pip' ? 'observe' : (this.characterId === 'mote' ? 'inspect' : 'follow');\n        state.socialRippleAt = time;\n        if (this.characterId === 'pip') state.headTiltTarget = Math.sin(socialCue.id * 1.37) * .105;\n        if (this.characterId === 'mote') state.palpTwitchUntil = time + 980;\n        if (this.characterId === 'rook' && !this.cursorFollowEnabled && !this.taskActive && !this.currentTarget) {\n          const d = dist(this.head, socialCue);\n          if (d > 92 && d < 430) {\n            state.socialFollowPoint = { x: socialCue.x, y: socialCue.y };\n            state.socialFollowUntil = time + 2550;\n            state.socialFollowKey = 'SOCIAL-' + socialCue.id;\n          }\n        }\n      }\n      if (state.socialFocusUntil <= time) state.socialFocusPoint = null;\n\n      let focus = null;\n      if (this.currentTarget) focus = this.currentTarget;\n      else if (state.socialFocusPoint && state.socialFocusUntil > time) focus = { ...state.socialFocusPoint, kind: 'companion' };\n      else {\n        let best = 230;\n        for (const feature of this.surfaceFeatures) {\n          const d = dist(this.head, feature);\n          if (d < best) { best = d; focus = feature; }\n        }\n      }\n      if (focus) {\n        const dx = focus.x - this.head.x, dy = focus.y - this.head.y;\n        const desired = clamp(shortestAngle(this.heading, Math.atan2(dy, dx)), -0.58, 0.58);\n        state.gazeTarget = desired;\n        state.focusKind = focus.kind || 'surface';\n        state.focusAt = time;\n      } else {\n        state.gazeTarget = Math.sin(time * 0.00031) * 0.13;\n        state.focusKind = 'surface';\n      }\n      const targetKey = this.currentTarget ? String(this.currentTarget.id || this.currentTarget.label || 'active') : '';\n      if (targetKey && targetKey !== state.lastTargetKey) {\n        state.lastTargetKey = targetKey;\n        state.discoveryAt = time;\n        state.discoveryKind = this.currentTarget.kind || 'surface';\n        state.headTiltTarget = Math.sin(Number(this.currentTarget.id || 1) * 1.91) * 0.075;\n      }\n      const discoveryAge = state.discoveryAt ? (time - state.discoveryAt) / 760 : 1;\n      state.discoveryPulse = state.discoveryAt ? Math.sin(Math.PI * clamp(discoveryAge, 0, 1)) : 0;\n      let desiredHeadTilt = (state.headTiltTarget || 0) * state.discoveryPulse;\n      if (this.shape.morphology === 'arachnid') {\n        // Mote makes quick curious head-checks while the palps independently test the space.\n        desiredHeadTilt += Math.sin(time * .0016) * (this.currentTarget ? .035 : .065);\n        if (state.palpTwitchUntil > time) desiredHeadTilt += Math.sin(time * .014) * .045;\n      } else if (this.shape.morphology === 'millipede') {\n        // Rook's head remains level while a subtle wave travels through the long body.\n        desiredHeadTilt *= .55;\n      }\n      const headEase = 1 - Math.exp(-Math.max(0, dt) / (this.shape.morphology === 'arachnid' ? 92 : 125));\n      state.headTilt = lerp(state.headTilt || 0, desiredHeadTilt, headEase);\n\n      const gazeEase = 1 - Math.exp(-Math.max(0, dt) / (focus ? 180 : 720));\n      state.gazeAngle += (state.gazeTarget - state.gazeAngle) * gazeEase;\n      if (time >= state.nextBlinkAt) {\n        state.blinkUntil = time + 105;\n        state.nextBlinkAt = time + 2600 + Math.random() * 3100;\n      }\n      if (!this.taskActive && !this.currentTarget && !this.cursorFollowEnabled && this.movementSpeed < 8 && time >= state.idleGestureAt) {\n        state.gesture = (state.gesture + 1) % 4;\n        state.idleGestureAt = time + 2400 + Math.random() * 2600;\n      }\n      state.blink = time < state.blinkUntil ? 1 - (time - (state.blinkUntil - 105)) / 105 : 0;\n      state.gestureBlend = lerp(state.gestureBlend || 0, state.gesture, clamp(dt / 900, 0, 1));\n      this.explorationMemory = this.explorationMemory.filter(item => time - item.at < 30000);\n    }\n\n    drawTrail(ctx) {\n      if (this.trail.length < 2) return;\n      for (let i = 1; i < this.trail.length; i++) {\n        const p = this.trail[i];\n        const alpha = i / this.trail.length * 0.17;\n        ctx.fillStyle = 'rgba(86,229,245,' + alpha + ')';\n        ctx.beginPath(); ctx.arc(p.x, p.y, 1 + i / this.trail.length * 1.25, 0, Math.PI * 2); ctx.fill();\n      }\n    }\n\n    drawTargets(ctx, time) {\n      const radius = CONFIG.trackingRadius;\n      // The current inspection (or the first queued destination) is the primary focus.\n      // It remains visible even while still outside the normal proximity radius.\n      const focusNode = this.currentTarget || this.scanQueue[0] || null;\n      const allEntries = this.nodes.map(node => {\n        if(node.element && node.element.isConnected && node.element.getBoundingClientRect){\n          const live=this.getCachedElementRect(node.element,node,time,88);\n          if(live&&live.width>0&&live.height>0){\n            node.rect=live; node.x=live.left+live.width*.5; node.y=live.top+live.height*.5;\n          }\n        }\n        return {node,proximity:Math.min(dist(this.head,node),this.distanceToTrail(node))};\n      });\n      let focusEntry = focusNode ? allEntries.find(entry=>entry.node===focusNode) : null;\n      if (focusNode && !focusEntry) focusEntry={node:focusNode,proximity:dist(this.head,focusNode)};\n      const nearby=allEntries.filter(entry=>entry.node!==focusNode&&entry.proximity<=radius)\n        .sort((a,b)=>a.proximity-b.proximity).slice(0,CONFIG.visibleNodes);\n      const entries=focusEntry?[focusEntry,...nearby]:nearby;\n      for (const entry of entries) {\n        const node=entry.node;\n        const active=node===focusNode;\n        const executing=node===this.currentTarget;\n        const age=time-node.createdAt;\n        const pathFactor=clamp(1-entry.proximity/radius,0,1),ageFactor=active?1:clamp(1-age/15000,0,1);\n        const visualIntensity=this.manager?this.manager.devTuning.visualIntensity:1;\n        const alpha=clamp((active?.96:.36)*Math.max(active?.52:.13,pathFactor)*ageFactor*visualIntensity,0,1);\n        const color=active?COLORS.red:COLORS.acid;\n        ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=active?0.82:.58;ctx.shadowColor=color;ctx.shadowBlur=active?2.4:.8;\n        const raw=node.rect;\n        const rawValid=raw&&raw.width>8&&raw.height>8&&raw.width<this.width*.92&&raw.height<this.height*.92;\n        if(rawValid){\n          const r={left:clamp(raw.left,0,this.width),top:clamp(raw.top,0,this.height),right:clamp(raw.right,0,this.width),bottom:clamp(raw.bottom,0,this.height)};\n          if(r.right-r.left>=8&&r.bottom-r.top>=8){\n            const c=clamp(Math.min(r.right-r.left,r.bottom-r.top)*.075,5,12);\n            ctx.beginPath();\n            ctx.moveTo(r.left,r.top+c);ctx.lineTo(r.left,r.top);ctx.lineTo(r.left+c,r.top);\n            ctx.moveTo(r.right-c,r.top);ctx.lineTo(r.right,r.top);ctx.lineTo(r.right,r.top+c);\n            ctx.moveTo(r.right,r.bottom-c);ctx.lineTo(r.right,r.bottom);ctx.lineTo(r.right-c,r.bottom);\n            ctx.moveTo(r.left+c,r.bottom);ctx.lineTo(r.left,r.bottom);ctx.lineTo(r.left,r.bottom-c);ctx.stroke();\n            if(active){\n              // ROI brackets arrive from a 1.4x search frame and settle with a soft spring.\n              const progress=clamp((time-(node.lockAt||node.createdAt))/280,0,1);\n              const spring=1+(1-progress)*.40+Math.sin(progress*Math.PI)*.045;\n              const u=node.kind==='image'?(node.focusU??.5):.5,v=node.kind==='image'?(node.focusV??.5):.5;\n              const fx=clamp(r.left+(r.right-r.left)*u,4,this.width-4),fy=clamp(r.top+(r.bottom-r.top)*v,4,this.height-4);\n              node.focusX=fx;node.focusY=fy;\n              const rw=clamp((r.right-r.left)*.18,13,34)*spring,rh=clamp((r.bottom-r.top)*.19,11,30)*spring,rc=clamp(Math.min(rw,rh)*.48,4,8);\n              ctx.globalAlpha=alpha*(.62+.10*Math.sin(time*.004));ctx.lineWidth=.82;ctx.strokeStyle=rgbaFromHex(COLORS.red,.82);ctx.shadowBlur=2.6;\n              ctx.beginPath();\n              ctx.moveTo(fx-rw,fy-rh+rc);ctx.lineTo(fx-rw,fy-rh);ctx.lineTo(fx-rw+rc,fy-rh);\n              ctx.moveTo(fx+rw-rc,fy-rh);ctx.lineTo(fx+rw,fy-rh);ctx.lineTo(fx+rw,fy-rh+rc);\n              ctx.moveTo(fx+rw,fy+rh-rc);ctx.lineTo(fx+rw,fy+rh);ctx.lineTo(fx+rw-rc,fy+rh);\n              ctx.moveTo(fx-rw+rc,fy+rh);ctx.lineTo(fx-rw,fy+rh);ctx.lineTo(fx-rw,fy+rh-rc);ctx.stroke();\n              // Red focuser: restrained optical ring, split ticks, and central crosshair.\n              ctx.beginPath();ctx.arc(fx,fy,8.5,0,Math.PI*2);ctx.stroke();\n              for(let a=0;a<8;a++){const angle=a*Math.PI/4,inner=11.5,outer=a%2===0?16:14;ctx.beginPath();ctx.moveTo(fx+Math.cos(angle)*inner,fy+Math.sin(angle)*inner);ctx.lineTo(fx+Math.cos(angle)*outer,fy+Math.sin(angle)*outer);ctx.stroke();}\n              ctx.beginPath();ctx.moveTo(fx-6,fy);ctx.lineTo(fx+6,fy);ctx.moveTo(fx,fy-6);ctx.lineTo(fx,fy+6);ctx.stroke();ctx.fillRect(fx-1.6,fy-1.6,3.2,3.2);\n              // The telemetry route follows the crawler's heading and ends at the inspected ROI.\n              const forward={x:Math.cos(this.heading),y:Math.sin(this.heading)},sx=this.head.x+forward.x*17,sy=this.head.y+forward.y*17;\n              const mx=sx+(fx-sx)*.52,my=sy+(fy-sy)*.52;\n              ctx.globalAlpha=alpha*.66;ctx.lineWidth=.68;ctx.setLineDash([2.2,3.2]);ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(mx,sy);ctx.lineTo(mx,my);ctx.lineTo(fx,my);ctx.lineTo(fx,fy);ctx.stroke();ctx.setLineDash([]);\n              const hudW=91,hudH=13,hudX=clamp(fx-rw,4,this.width-hudW-4),hudY=clamp(fy-rh-hudH-5,4,this.height-hudH-4);\n              ctx.fillStyle='rgba(8,5,7,.82)';ctx.fillRect(hudX,hudY,hudW,hudH);ctx.strokeStyle=rgbaFromHex(COLORS.red,.62);ctx.lineWidth=.55;ctx.strokeRect(hudX,hudY,hudW,hudH);\n              ctx.fillStyle=rgbaFromHex(COLORS.red,.80);ctx.font='600 6px ui-monospace,SFMono-Regular,Menlo,monospace';ctx.textBaseline='middle';ctx.fillText((executing?'ROI LOCK':'ROI ACQUIRE')+' / '+String(node.id).padStart(3,'0'),hudX+4,hudY+6.5,hudW-8);\n              const scanY=r.top+((time*.00025+node.id*.11)%1)*(r.bottom-r.top);ctx.globalAlpha=alpha*.34;ctx.beginPath();ctx.moveTo(r.left+4,scanY);ctx.lineTo(r.right-4,scanY);ctx.stroke();\n              this.drawTargetReticleCross(ctx,r.left+5,r.top+5,2.1,COLORS.red,alpha*.58);this.drawTargetReticleCross(ctx,r.right-5,r.bottom-5,2.1,COLORS.red,alpha*.58);\n            }\n          }\n        }\n        if(active&&!rawValid){\n          // Non-DOM targets still receive a visible focus reticle while being approached.\n          const fx=clamp(node.focusX??node.x,4,this.width-4),fy=clamp(node.focusY??node.y,4,this.height-4);\n          const size=19+(1-clamp((time-(node.lockAt||node.createdAt))/280,0,1))*7;\n          ctx.strokeStyle=rgbaFromHex(COLORS.red,.76);ctx.lineWidth=.82;ctx.globalAlpha=alpha*.78;ctx.shadowColor=COLORS.red;ctx.shadowBlur=2.0;\n          ctx.beginPath();ctx.arc(fx,fy,8,0,Math.PI*2);ctx.stroke();\n          ctx.beginPath();ctx.moveTo(fx-size,fy-size+6);ctx.lineTo(fx-size,fy-size);ctx.lineTo(fx-size+6,fy-size);\n          ctx.moveTo(fx+size-6,fy-size);ctx.lineTo(fx+size,fy-size);ctx.lineTo(fx+size,fy-size+6);\n          ctx.moveTo(fx+size,fy+size-6);ctx.lineTo(fx+size,fy+size);ctx.lineTo(fx+size-6,fy+size);\n          ctx.moveTo(fx-size+6,fy+size);ctx.lineTo(fx-size,fy+size);ctx.lineTo(fx-size,fy+size-6);ctx.stroke();\n          ctx.beginPath();ctx.moveTo(fx-6,fy);ctx.lineTo(fx+6,fy);ctx.moveTo(fx,fy-6);ctx.lineTo(fx,fy+6);ctx.stroke();\n          const hudX=clamp(fx-size,4,this.width-92),hudY=clamp(fy-size-18,4,this.height-17);\n          ctx.fillStyle='rgba(8,5,7,.92)';ctx.fillRect(hudX,hudY,88,12);ctx.strokeRect(hudX,hudY,88,12);ctx.fillStyle=COLORS.red;ctx.font='600 6px ui-monospace,SFMono-Regular,Menlo,monospace';ctx.fillText((executing?'ROI LOCK':'ROI ACQUIRE')+' / '+String(node.id).padStart(3,'0'),hudX+4,hudY+8);\n        }\n        // Passive remembered features retain small fiducials without competing with the active ROI.\n        if(!active){\n          const pulse=1+Math.sin(time*.0021+node.id)*.045,hw=8*pulse,hh=6*pulse,c=3.2;\n          ctx.beginPath();ctx.moveTo(node.x-hw,node.y-hh+c);ctx.lineTo(node.x-hw,node.y-hh);ctx.lineTo(node.x-hw+c,node.y-hh);ctx.moveTo(node.x+hw-c,node.y-hh);ctx.lineTo(node.x+hw,node.y-hh);ctx.lineTo(node.x+hw,node.y-hh+c);ctx.moveTo(node.x+hw,node.y+hh-c);ctx.lineTo(node.x+hw,node.y+hh);ctx.lineTo(node.x+hw-c,node.y+hh);ctx.moveTo(node.x-hw+c,node.y+hh);ctx.lineTo(node.x-hw,node.y+hh);ctx.lineTo(node.x-hw,node.y+hh-c);ctx.stroke();ctx.fillRect(node.x-1.2,node.y-1.2,2.4,2.4);\n        }\n        ctx.restore();\n      }\n    }\n\n    drawTargetReticleCross(ctx,x,y,size,colour,alpha){ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=colour;ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(x-size,y);ctx.lineTo(x+size,y);ctx.moveTo(x,y-size);ctx.lineTo(x,y+size);ctx.stroke();ctx.fillStyle=colour;ctx.fillRect(x-.8,y-.8,1.6,1.6);ctx.restore();}\n\n\n\n    drawSurfaceFeatures(ctx, time) {\n      if (!this.surfaceFeatures.length) return;\n      const radius = CONFIG.trackingRadius;\n      const nearby = this.surfaceFeatures.map(feature => ({\n        feature,\n        proximity: Math.min(dist(this.head, feature), this.distanceToTrail(feature))\n      })).filter(entry => entry.proximity <= radius)\n        .sort((a, b) => a.proximity - b.proximity)\n        .slice(0, CONFIG.surfaceHighlightLimit);\n      for (let index = 0; index < nearby.length; index++) {\n        const { feature, proximity } = nearby[index];\n        if (!feature.element || !feature.element.isConnected) continue;\n        const rect = this.getFeatureRect(feature,time,120);\n        if (!rect || rect.width < 16 || rect.height < 9 || rect.right < 0 || rect.bottom < 0 || rect.left > this.width || rect.top > this.height) continue;\n        const left = clamp(rect.left, 0, this.width), top = clamp(rect.top, 0, this.height);\n        const right = clamp(rect.right, 0, this.width), bottom = clamp(rect.bottom, 0, this.height);\n        if (right-left < 9 || bottom-top < 7) continue;\n        const cx=(left+right)/2, cy=(top+bottom)/2;\n        feature.x=cx; feature.y=cy;\n        const kind = feature.kind || 'surface';\n        const contact = feature.points.reduce((best,p)=>dist(this.head,p)<dist(this.head,best)?p:best,feature.points[0] || {x:cx,y:cy});\n        const proximityFactor = clamp(1 - proximity / radius, 0, 1);\n        const visualIntensity = this.manager ? this.manager.devTuning.visualIntensity : 1;\n        const alpha = clamp((0.08 + proximityFactor * 0.19) * (kind === 'text' ? 0.9 : 1) * visualIntensity, 0, 0.92);\n        const color = ({ image: COLORS.cyan, link: COLORS.red, text: COLORS.acid, control: COLORS.white, card: COLORS.lime, surface: COLORS.acid })[kind] || COLORS.acid;\n        ctx.save();\n        ctx.globalAlpha = alpha;\n        ctx.strokeStyle = color; ctx.fillStyle = color;\n        ctx.lineWidth = 0.72; ctx.shadowColor = color; ctx.shadowBlur = 2.2;\n\n        if (kind === 'image') {\n          // Image surfaces use a small square acquisition frame rather than an organic halo.\n          const sideLength = clamp(Math.min(right-left,bottom-top)*0.12,8,17);\n          const half = sideLength * (1 + Math.sin(time*.0016+feature.id)*.035);\n          const corner = clamp(half*.42,3,6);\n          ctx.beginPath();\n          ctx.moveTo(contact.x-half,contact.y-half+corner);ctx.lineTo(contact.x-half,contact.y-half);ctx.lineTo(contact.x-half+corner,contact.y-half);\n          ctx.moveTo(contact.x+half-corner,contact.y-half);ctx.lineTo(contact.x+half,contact.y-half);ctx.lineTo(contact.x+half,contact.y-half+corner);\n          ctx.moveTo(contact.x+half,contact.y+half-corner);ctx.lineTo(contact.x+half,contact.y+half);ctx.lineTo(contact.x+half-corner,contact.y+half);\n          ctx.moveTo(contact.x-half+corner,contact.y+half);ctx.lineTo(contact.x-half,contact.y+half);ctx.lineTo(contact.x-half,contact.y+half-corner);ctx.stroke();\n          ctx.fillRect(contact.x-1.1,contact.y-1.1,2.2,2.2);\n          const sweep=contact.x-half+((time*.00018+feature.id*.137)%1)*sideLength*2;\n          ctx.globalAlpha*=.6;ctx.beginPath();ctx.moveTo(sweep,contact.y-half-2);ctx.lineTo(sweep,contact.y+half+2);ctx.stroke();\n        } else if (kind === 'link' || kind === 'control') {\n          // Hyperlinks and controls resolve to a crisp square/diamond primitive.\n          const size = kind === 'link' ? 4.2 : 3.2;\n          ctx.save(); ctx.translate(contact.x,contact.y); ctx.rotate(kind==='link'?Math.PI/4:0);\n          ctx.strokeRect(-size,-size,size*2,size*2); ctx.restore();\n          ctx.beginPath(); ctx.arc(contact.x,contact.y,1.25,0,Math.PI*2); ctx.fill();\n        } else if (kind === 'text') {\n          // Text is represented by a fine reading trace and a travelling point.\n          const scanY = clamp(top+(bottom-top)*0.72,top+2,bottom-2);\n          const scanX = lerp(left+3,right-3,(time*0.00012+feature.id*0.137)%1);\n          ctx.globalAlpha *= 0.92;\n          ctx.beginPath(); ctx.moveTo(left+3,scanY); ctx.lineTo(right-3,scanY); ctx.stroke();\n          ctx.beginPath(); ctx.arc(scanX,scanY,1.6,0,Math.PI*2); ctx.fill();\n          ctx.fillRect(left,top,2,2); ctx.fillRect(right-2,bottom-2,2,2);\n        } else {\n          // Cards and generic surfaces receive short corner brackets, never a heavy box.\n          const corner = clamp(Math.min(right-left,bottom-top)*0.095,4,9);\n          ctx.beginPath();\n          ctx.moveTo(left,top+corner);ctx.lineTo(left,top);ctx.lineTo(left+corner,top);\n          ctx.moveTo(right-corner,top);ctx.lineTo(right,top);ctx.lineTo(right,top+corner);\n          ctx.moveTo(right,bottom-corner);ctx.lineTo(right,bottom);ctx.lineTo(right-corner,bottom);\n          ctx.moveTo(left+corner,bottom);ctx.lineTo(left,bottom);ctx.lineTo(left,bottom-corner);ctx.stroke();\n        }\n\n        // Pip's nearest leg/body point lightly touches the selected primitive.\n        const origin = this.nearestCreaturePoint(contact);\n        const tether = dist(contact,origin);\n        if (tether < CONFIG.maxLinkDistance && tether > 16) {\n          ctx.globalAlpha = alpha*0.65; ctx.lineWidth = 0.55; ctx.setLineDash([1.5,4]);\n          ctx.beginPath(); ctx.moveTo(origin.x,origin.y); ctx.quadraticCurveTo((origin.x+contact.x)/2,(origin.y+contact.y)/2-3,contact.x,contact.y); ctx.stroke();\n          ctx.setLineDash([]);\n          const phase=(time*0.00018+feature.id*0.119)%1;\n          ctx.globalAlpha=alpha*1.35;\n          ctx.beginPath(); ctx.arc(lerp(origin.x,contact.x,phase),lerp(origin.y,contact.y,phase),1.0,0,Math.PI*2); ctx.fill();\n        }\n        ctx.restore();\n      }\n    }\n\n    drawFeatureRelations(ctx, time) {\n      const local = this.surfaceFeatures.map(feature => ({\n        feature, proximity: Math.min(dist(this.head,feature),this.distanceToTrail(feature))\n      })).filter(entry => entry.feature.groupKey && entry.proximity < CONFIG.trackingRadius*0.78)\n        .sort((a,b)=>a.proximity-b.proximity).slice(0,10);\n      if (local.length < 2) return;\n      const edges=[];\n      for(let i=0;i<local.length;i++) for(let j=i+1;j<local.length;j++) {\n        const a=local[i].feature,b=local[j].feature;\n        if(a.groupKey!==b.groupKey) continue;\n        const length=dist(a,b);\n        if(length<20 || length>CONFIG.featureRelationDistance) continue;\n        edges.push({a,b,length,near:Math.max(local[i].proximity,local[j].proximity)});\n      }\n      edges.sort((a,b)=>a.near-b.near || a.length-b.length);\n      ctx.save();\n      for(const edge of edges.slice(0,CONFIG.featureRelationLimit)) {\n        const {a,b,length,near}=edge;\n        const nx=-(b.y-a.y)/(length||1),ny=(b.x-a.x)/(length||1);\n        const bend=Math.sin(time*0.00042+a.id*0.71+b.id)*Math.min(7,length*0.028);\n        const mx=(a.x+b.x)*0.5+nx*bend,my=(a.y+b.y)*0.5+ny*bend;\n        const visualIntensity = this.manager ? this.manager.devTuning.visualIntensity : 1;\n        ctx.globalAlpha=clamp((0.055+clamp(1-near/CONFIG.trackingRadius,0,1)*0.10)*visualIntensity,0,0.8);\n        ctx.strokeStyle=COLORS.cyan;ctx.lineWidth=0.55;ctx.setLineDash([1.2,4.4]);\n        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo(mx,my,b.x,b.y);ctx.stroke();ctx.setLineDash([]);\n        ctx.fillStyle=COLORS.white;ctx.fillRect(a.x-1,a.y-1,2,2);ctx.fillRect(b.x-1,b.y-1,2,2);\n        ctx.strokeStyle=COLORS.acid;ctx.strokeRect(mx-2,my-2,4,4);\n        const phase=(time*0.00016+a.id*0.071+b.id*0.037)%1, inv=1-phase;\n        const px=inv*inv*a.x+2*inv*phase*mx+phase*phase*b.x;\n        const py=inv*inv*a.y+2*inv*phase*my+phase*phase*b.y;\n        ctx.fillStyle=COLORS.cyan;ctx.beginPath();ctx.arc(px,py,1.1,0,Math.PI*2);ctx.fill();\n      }\n      ctx.restore();\n    }\n\n    drawBlobNetwork(ctx, time) {\n      const local = this.nodes.filter(node =>\n        time - node.createdAt < 13000 &&\n        Math.min(dist(this.head, node), this.distanceToTrail(node)) < CONFIG.trackingRadius * 0.78\n      );\n      if (!local.length) return;\n      const nearest = local.map(node => ({ node, d: dist(this.head, node) }))\n        .filter(entry => entry.d < CONFIG.maxLinkDistance)\n        .sort((a, b) => a.d - b.d)\n        .slice(0, 2);\n      ctx.save();\n      ctx.lineWidth = 0.62;\n      for (let i = 0; i < nearest.length; i++) {\n        const node = nearest[i].node;\n        const dx = node.x - this.head.x, dy = node.y - this.head.y;\n        const length = Math.hypot(dx, dy) || 1;\n        const bend = Math.sin(time * 0.0007 + node.id) * Math.min(10, length * 0.05);\n        const cx = (this.head.x + node.x) * 0.5 - dy / length * bend;\n        const cy = (this.head.y + node.y) * 0.5 + dx / length * bend;\n        const ageFade = clamp(1 - (time - node.createdAt) / 18000, 0, 1);\n        const pulse = 0.82 + Math.sin(time * 0.0011 + node.id * 0.63) * 0.18;\n        const visualIntensity = this.manager ? this.manager.devTuning.visualIntensity : 1;\n        const alpha = clamp((this.taskActive ? 0.17 : 0.09) * clamp(1 - length / CONFIG.maxLinkDistance, 0.1, 1) * ageFade * pulse * visualIntensity, 0, 0.85);\n        ctx.globalAlpha = alpha;\n        ctx.strokeStyle = i === 0 ? COLORS.cyan : COLORS.white;\n        ctx.setLineDash([2, 5]);\n        ctx.beginPath(); ctx.moveTo(this.head.x, this.head.y); ctx.quadraticCurveTo(cx, cy, node.x, node.y); ctx.stroke();\n        const phase = (time * 0.00012 + i * 0.37) % 1;\n        const inv = 1 - phase;\n        const px = inv*inv*this.head.x + 2*inv*phase*cx + phase*phase*node.x;\n        const py = inv*inv*this.head.y + 2*inv*phase*cy + phase*phase*node.y;\n        ctx.setLineDash([]);\n        ctx.globalAlpha = alpha * 2.1;\n        ctx.fillStyle = COLORS.white;\n        ctx.beginPath(); ctx.arc(px, py, 1.1, 0, Math.PI * 2); ctx.fill();\n      }\n      ctx.restore();\n    }\n\n    drawCreature(ctx, time) {\n      const head = this.body[0];\n      const forward = { x: Math.cos(this.heading), y: Math.sin(this.heading) };\n      const side = { x: -forward.y, y: forward.x };\n\n      ctx.save();\n      ctx.lineCap = 'round';\n      ctx.lineJoin = 'round';\n\n      const micro = this.microState || {};\n      const discoveryPulse = clamp(micro.discoveryPulse || 0, 0, 1);\n      if (micro.socialFocusPoint && micro.socialPulseUntil > time) {\n        const socialFade = clamp((micro.socialPulseUntil - time) / 1120, 0, 1);\n        const cue = micro.socialFocusPoint;\n        const dx = cue.x - head.x, dy = cue.y - head.y;\n        if (Math.hypot(dx,dy) < 520) {\n          const midX = head.x + dx * .52;\n          ctx.save(); ctx.globalAlpha = .16 + socialFade * .25;\n          ctx.strokeStyle = this.characterId === 'mote' ? COLORS.cyan : (this.characterId === 'rook' ? COLORS.acid : COLORS.white);\n          ctx.lineWidth = .62; ctx.setLineDash([2,4]);\n          ctx.beginPath(); ctx.moveTo(head.x + forward.x * 9, head.y + forward.y * 9);\n          ctx.lineTo(midX, head.y + forward.y * 9); ctx.lineTo(midX, cue.y); ctx.lineTo(cue.x, cue.y); ctx.stroke(); ctx.setLineDash([]);\n          ctx.fillStyle = COLORS.acid; ctx.fillRect(cue.x - 2, cue.y - 2, 4, 4);\n          ctx.strokeStyle = COLORS.white; ctx.strokeRect(cue.x - 4.2, cue.y - 4.2, 8.4, 8.4);\n          ctx.restore();\n        }\n      }\n      if (discoveryPulse > 0.015) {\n        const discoveryColor = ({ image: COLORS.cyan, link: COLORS.red, text: COLORS.acid, control: COLORS.white, card: COLORS.lime })[micro.discoveryKind] || COLORS.acid;\n        const radius = 11 + (1 - discoveryPulse) * 17;\n        ctx.save();\n        ctx.globalAlpha = discoveryPulse * 0.58;\n        ctx.strokeStyle = discoveryColor;\n        ctx.lineWidth = 0.72;\n        ctx.beginPath(); ctx.arc(head.x, head.y, radius, this.heading - 0.78, this.heading + 0.78); ctx.stroke();\n        for (const sign of [-1, 1]) {\n          const a = this.heading + sign * 0.78;\n          const x1 = head.x + Math.cos(a) * (radius - 2), y1 = head.y + Math.sin(a) * (radius - 2);\n          const x2 = head.x + Math.cos(a) * (radius + 2.6), y2 = head.y + Math.sin(a) * (radius + 2.6);\n          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();\n        }\n        ctx.restore();\n      }\n\n      // Feeding intake: a 150ms cyan/acid pulse travels from the mouthparts through the first four plates.\n      const intakeAge = time - (micro.intakePulseAt || 0);\n      if (intakeAge >= 0 && intakeAge < 165) {\n        for (let i=0;i<Math.min(4,this.body.length);i++) {\n          const local = intakeAge - i*26;\n          if (local < 0 || local > 112) continue;\n          const p = clamp(local/112,0,1),fade=Math.sin(Math.PI*p)*(1-i*.12);\n          const segment=this.body[i];ctx.save();ctx.globalAlpha=fade*.78;ctx.strokeStyle=micro.intakePulseColour||COLORS.cyan;ctx.fillStyle=micro.intakePulseColour||COLORS.cyan;ctx.shadowColor=micro.intakePulseColour||COLORS.cyan;ctx.shadowBlur=5;\n          ctx.beginPath();ctx.arc(segment.x,segment.y,2.2+p*3.2,0,Math.PI*2);ctx.stroke();ctx.fillRect(segment.x-1.2,segment.y-1.2,2.4,2.4);ctx.restore();\n        }\n      }\n      if (micro.edgeTastingUntil > time && micro.edgeTastingRect) {\n        const r=micro.edgeTastingRect;ctx.save();ctx.globalAlpha=.62;ctx.strokeStyle=COLORS.red;ctx.lineWidth=.85;ctx.shadowColor=COLORS.red;ctx.shadowBlur=3;\n        const side=micro.edgeTasteSide||'top';ctx.beginPath();\n        if(side==='top'||side==='bottom'){const y=side==='top'?r.top:r.bottom;ctx.moveTo(this.head.x-7,y);ctx.lineTo(this.head.x+7,y);ctx.moveTo(this.head.x,y-3);ctx.lineTo(this.head.x,y+3);}\n        else {const x=side==='left'?r.left:r.right;ctx.moveTo(x,this.head.y-7);ctx.lineTo(x,this.head.y+7);ctx.moveTo(x-3,this.head.y);ctx.lineTo(x+3,this.head.y);}\n        ctx.stroke();ctx.restore();\n      }\n\n      // Thin, paired legs: green articulated lines and small nodes, not chunky struts.\n      for (const leg of this.legs) {\n        const root = this.getLegRoot(leg);\n        const foot = { x: leg.x, y: leg.y };\n        const dimensions = this.getLegDimensions();\n        if (![root?.x, root?.y, foot.x, foot.y].every(Number.isFinite)) continue;\n        const knee = this.twoBoneIK(root, foot, dimensions.upper, dimensions.lower, leg.side);\n        if (![knee?.x, knee?.y].every(Number.isFinite)) continue;\n        const load = clamp(leg.contactBlend || 0, 0, 1);\n        const legColor = rgbaFromHex(COLORS.white, .96);\n        if (load > 0.12) {\n          ctx.save();\n          ctx.globalCompositeOperation = 'source-over';\n          ctx.globalAlpha = load * 0.20;\n          ctx.fillStyle = 'rgba(0,0,0,.58)';\n          ctx.beginPath(); ctx.ellipse(foot.x + 1.2, foot.y + 2.2, 3.2 + load * 1.1, 1.45 + load * 0.45, 0, 0, Math.PI * 2); ctx.fill();\n          ctx.restore();\n        }\n        const mainWidth = this.shape.morphology === 'millipede'\n          ? Math.max(1.08, 1.12 + load * 0.12)\n          : (this.shape.morphology === 'arachnid' ? Math.max(1.26, 1.30 + load * 0.15) : Math.max(1.02, 1.04 + load * 0.17));\n        // Dark separation stroke keeps fine limbs legible over bright Instagram thumbnails.\n        ctx.strokeStyle = 'rgba(3,5,8,.72)';\n        ctx.lineWidth = mainWidth + 1.25;\n        ctx.beginPath(); ctx.moveTo(root.x, root.y); ctx.lineTo(knee.x, knee.y); ctx.lineTo(foot.x, foot.y); ctx.stroke();\n        ctx.strokeStyle = legColor;\n        ctx.lineWidth = mainWidth;\n        ctx.beginPath(); ctx.moveTo(root.x, root.y); ctx.lineTo(knee.x, knee.y); ctx.lineTo(foot.x, foot.y); ctx.stroke();\n        ctx.fillStyle = 'rgba(4,6,9,.96)';\n        ctx.strokeStyle = COLORS.white;\n        ctx.lineWidth = 0.88;\n        const kneeNode = this.shape.morphology === 'millipede' ? 2.65 : 3.35;\n        ctx.fillRect(knee.x - kneeNode / 2, knee.y - kneeNode / 2, kneeNode, kneeNode);\n        ctx.strokeRect(knee.x - kneeNode / 2, knee.y - kneeNode / 2, kneeNode, kneeNode);\n        ctx.fillStyle = COLORS.acid;\n        ctx.fillRect(foot.x - 1.45 - load * .12, foot.y - 1.45 - load * .12, 2.9 + load * .24, 2.9 + load * .24);\n        if (this.shape.morphology === 'arachnid' && leg.contactElement && !leg.stepping) {\n          const pull = normalise(root.x - foot.x, root.y - foot.y);\n          const across = { x: -pull.y, y: pull.x };\n          const hookLength = 3.2;\n          ctx.strokeStyle = rgbaFromHex(COLORS.white, .78);\n          ctx.lineWidth = .68;\n          ctx.beginPath();\n          ctx.moveTo(foot.x - pull.x * .4, foot.y - pull.y * .4);\n          ctx.quadraticCurveTo(foot.x + pull.x * hookLength + across.x * 1.6, foot.y + pull.y * hookLength + across.y * 1.6, foot.x + pull.x * 1.8 + across.x * 2.0, foot.y + pull.y * 1.8 + across.y * 2.0);\n          ctx.moveTo(foot.x - pull.x * .4, foot.y - pull.y * .4);\n          ctx.quadraticCurveTo(foot.x + pull.x * hookLength - across.x * 1.6, foot.y + pull.y * hookLength - across.y * 1.6, foot.x + pull.x * 1.8 - across.x * 2.0, foot.y + pull.y * 1.8 - across.y * 2.0);\n          ctx.stroke();\n        }\n        if (!leg.stepping && leg.contactHoldUntil > time) {\n          const hold = clamp((leg.contactHoldUntil - time) / 270, 0, 1);\n          ctx.globalAlpha = 0.24 + hold * 0.30;\n          ctx.strokeStyle = COLORS.white; ctx.lineWidth = 0.55;\n          ctx.beginPath(); ctx.arc(foot.x, foot.y, 3.1 + (1 - hold) * 1.8, 0, Math.PI * 2); ctx.stroke();\n          ctx.globalAlpha = 1;\n        }\n        ctx.fillStyle = 'rgba(240,243,237,.85)';\n        ctx.beginPath(); ctx.arc(root.x, root.y, 1.15, 0, Math.PI * 2); ctx.fill();\n      }\n\n      // Body architecture is species-specific; Pip keeps the original v3.11.3 plates.\n      if (this.shape.morphology === 'arachnid') this.drawArachnidShell(ctx, time);\n      else if (this.shape.morphology === 'millipede') this.drawMillipedeShell(ctx, time);\n      else {\n      for (let index = this.body.length - 1; index >= 1; index--) {\n        const center = this.body[index];\n        const prev = this.body[index - 1] || center;\n        const next = this.body[Math.min(this.body.length - 1, index + 1)] || center;\n        const axis = normalise(prev.x - next.x, prev.y - next.y);\n        const angle = Math.atan2(axis.y, axis.x);\n        const width = (index < 3 ? 7.5 : Math.max(5.2, 7.2 - index * 0.12)) * this.shape.bodyWidth;\n        const length = (index < 3 ? 6.1 : 5.7) * (this.shape.bodyWidth > 1.1 ? 0.92 : 1);\n        const color = rgbaFromHex(COLORS.white, .92);\n        ctx.save();\n        ctx.translate(center.x, center.y);\n        ctx.rotate(angle);\n        ctx.fillStyle = 'rgba(4,7,7,.88)';\n        ctx.strokeStyle = color;\n        ctx.lineWidth = 0.9;\n        ctx.beginPath();\n        if (this.shape.plateStyle === 'orb') {\n          ctx.ellipse(0, 0, length, width, 0, 0, Math.PI * 2);\n        } else if (this.shape.plateStyle === 'blade') {\n          ctx.moveTo(-length, 0); ctx.lineTo(-length * .48, -width); ctx.lineTo(length, -width * .58);\n          ctx.lineTo(length * 1.18, 0); ctx.lineTo(length, width * .58); ctx.lineTo(-length * .48, width); ctx.closePath();\n        } else {\n          ctx.moveTo(-length + 2, -width); ctx.lineTo(length - 2, -width);\n          ctx.lineTo(length, -width + 2); ctx.lineTo(length, width - 2);\n          ctx.lineTo(length - 2, width); ctx.lineTo(-length + 2, width);\n          ctx.lineTo(-length, width - 2); ctx.lineTo(-length, -width + 2); ctx.closePath();\n        }\n        ctx.fill(); ctx.stroke();\n        ctx.strokeStyle = rgbaFromHex(COLORS.white, .38);\n        ctx.lineWidth = 0.55;\n        ctx.beginPath(); ctx.moveTo(-2.8, -width + 2); ctx.lineTo(-2.8, width - 2); ctx.stroke();\n        ctx.fillStyle = COLORS.acid;\n        ctx.shadowColor = COLORS.acid; ctx.shadowBlur = 3;\n        ctx.fillRect(1.3, -1.1, 2.2, 2.2);\n        ctx.restore();\n      }\n      }\n\n      // Character-specific head silhouettes.\n      if (this.shape.morphology === 'arachnid') this.drawArachnidFace(ctx, time, head);\n      else if (this.shape.morphology === 'millipede') this.drawMillipedeHead(ctx, time, head);\n      else {\n      ctx.save();\n      ctx.translate(head.x, head.y);\n      ctx.rotate(this.heading + ((this.microState && this.microState.headTilt) || 0));\n      ctx.scale(this.shape.headScale, this.shape.headScale);\n      ctx.fillStyle = 'rgba(3,6,7,.96)';\n      ctx.strokeStyle = COLORS.white;\n      ctx.lineWidth = 1.05;\n      ctx.beginPath();\n      ctx.moveTo(9, 0); ctx.lineTo(6, 7); ctx.lineTo(-6, 7); ctx.lineTo(-9, 0); ctx.lineTo(-6, -7); ctx.lineTo(6, -7); ctx.closePath();\n      ctx.fill(); ctx.stroke();\n      ctx.fillStyle = COLORS.white;\n      ctx.fillRect(-1.15, -4, 2.3, 8);\n      ctx.strokeStyle = COLORS.cyan;\n      ctx.lineWidth = 0.65;\n      ctx.beginPath(); ctx.moveTo(-4, -9); ctx.lineTo(4, -9); ctx.stroke();\n      ctx.fillStyle = COLORS.cyan; ctx.fillRect(-7.5, -1, 1.8, 2);\n      ctx.fillStyle = COLORS.acid; ctx.fillRect(5.7, -1, 1.8, 2);\n      if (this.microState && this.microState.blink > 0) { ctx.fillStyle = 'rgba(4,6,8,' + clamp(this.microState.blink, 0, 1) + ')'; ctx.fillRect(-4.5, -1.2, 9, 2.4); }\n      ctx.restore();\n      }\n\n      // Arachnids use short tactile palps; the millipede uses long sweeping antennae.\n      if (this.shape.morphology === 'arachnid') this.drawArachnidPalps(ctx, time, head, forward, side);\n      else if (this.shape.morphology === 'millipede') this.drawMillipedeAntennae(ctx, time, head, forward, side);\n      else {\n      const antennaWaver = Math.sin(time * 0.0022) * 2.0;\n      const attention = this.currentTarget ? 1 : (this.surfaceFeatures.length ? 0.58 : 0.28);\n      // Reuse the micro-state declared at the start of drawCreature().\n      const kindResponse = micro.focusKind === 'image' ? 1.22 : micro.focusKind === 'link' ? 0.72 : micro.focusKind === 'text' ? 0.92 : 1;\n      const feelerLeft = Math.sin(time * 0.0017 + 0.8) * (2.0 + attention * 2.2) + micro.gazeAngle * 8 * kindResponse;\n      const feelerRight = Math.sin(time * 0.00125 + 2.1) * (1.6 + attention * 1.8) + micro.gazeAngle * 5.2;\n      const idleFlick = !this.currentTarget && !this.taskActive ? Math.sin(time * 0.0008 + (micro.gesture || 0) * 1.7) * 2.2 : 0;\n      for (const sign of [-1, 1]) {\n        const antennaScale = this.shape.antennaScale;\n        const base = { x: head.x + forward.x * 7 * antennaScale + side.x * sign * 4 * antennaScale, y: head.y + forward.y * 7 * antennaScale + side.y * sign * 4 * antennaScale };\n        const feelerMotion = sign < 0 ? feelerLeft : feelerRight;\n        const elbow = { x: head.x + forward.x * 20 * antennaScale + side.x * sign * (12 + antennaWaver + feelerMotion * 0.55 + idleFlick) * antennaScale, y: head.y + forward.y * 20 * antennaScale + side.y * sign * (12 + antennaWaver + feelerMotion * 0.55 + idleFlick) * antennaScale };\n        const antennaReach = sign < 0 ? antennaScale * 1.10 : antennaScale * 0.94;\n        const tip = { x: head.x + forward.x * 34 * antennaReach + side.x * sign * (22 + antennaWaver * 1.3 + feelerMotion + idleFlick * 1.4) * antennaScale, y: head.y + forward.y * 34 * antennaReach + side.y * sign * (22 + antennaWaver * 1.3 + feelerMotion + idleFlick * 1.4) * antennaScale };\n        const color = sign < 0 ? COLORS.red : COLORS.cyan;\n        ctx.strokeStyle = color; ctx.lineWidth = 0.9;\n        ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(elbow.x, elbow.y); ctx.lineTo(tip.x, tip.y); ctx.stroke();\n        ctx.fillStyle = 'rgba(5,7,9,.95)'; ctx.strokeStyle = COLORS.white; ctx.lineWidth = 0.65;\n        ctx.beginPath(); ctx.arc(elbow.x, elbow.y, 1.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();\n        ctx.fillStyle = color;\n        ctx.beginPath(); ctx.arc(tip.x, tip.y, 2.05, 0, Math.PI * 2); ctx.fill();\n        ctx.strokeStyle = color; ctx.lineWidth = 0.55;\n        ctx.beginPath(); ctx.arc(tip.x, tip.y, 4.0, 0, Math.PI * 2); ctx.stroke();\n      }\n      }\n\n      // A short scan ray only appears during actual work or cursor pursuit.\n      if (this.currentTarget || this.taskActive || this.cursorFollowEnabled) {\n        const scanLength = 26 + Math.sin(time * 0.0025) * 3;\n        ctx.strokeStyle = rgbaFromHex(COLORS.cyan, .42); ctx.lineWidth = 0.6;\n        ctx.setLineDash([2, 4]);\n        ctx.beginPath();\n        ctx.moveTo(head.x + forward.x * 11, head.y + forward.y * 11);\n        ctx.lineTo(head.x + forward.x * scanLength, head.y + forward.y * scanLength);\n        ctx.stroke(); ctx.setLineDash([]);\n      }\n\n      // The original tail node stays with Pip; Rook has a forked pair of terminal cerci.\n      const tail = this.body[this.body.length - 1];\n      if (tail) {\n        if (this.shape.morphology === 'millipede') {\n          const pulse = 1.0 + (Math.sin(time * .0014) + 1) * .24;\n          ctx.fillStyle = COLORS.acid;\n          ctx.beginPath(); ctx.arc(tail.x, tail.y, pulse, 0, Math.PI * 2); ctx.fill();\n        } else if (this.shape.morphology !== 'arachnid') {\n          const tailPulse = 1.55 + (Math.sin(time * 0.0013) + 1) * 0.42;\n          ctx.fillStyle = COLORS.acid;\n          ctx.beginPath(); ctx.arc(tail.x, tail.y, tailPulse, 0, Math.PI * 2); ctx.fill();\n        }\n      }\n      const digestionAge=time-(micro.digestAt||0);\n      if(digestionAge>=0&&digestionAge<2900){\n        const tail=this.body[this.body.length-1],next=this.body[Math.max(0,this.body.length-3)]||tail;\n        const fade=clamp(1-digestionAge/2900,0,1);ctx.save();ctx.globalAlpha=fade*.54;ctx.fillStyle=COLORS.cyan;ctx.strokeStyle=COLORS.acid;ctx.shadowColor=COLORS.cyan;ctx.shadowBlur=3;ctx.font='7px ui-monospace,monospace';\n        for(let i=0;i<3;i++){const phase=(digestionAge*.026+i*41)%95,px=lerp(tail.x,next.x,phase/95)+Math.sin(digestionAge*.009+i*2)*4,py=lerp(tail.y,next.y,phase/95)-3-i*3;ctx.fillText(i===1?'+':'·',px,py);}\n        ctx.restore();\n      }\n      ctx.restore();\n    }\n\n    drawTelemetry(ctx, time) {\n      // Compact tag follows the outer corner of the selected creature, with a smoothed anchor.\n      const hasWork = !!(this.taskActive || this.currentTarget || this.scanQueue.length);\n      const mode = hasWork ? 'SCANNING' : (this.cursorFollowEnabled ? 'FOLLOWING' : 'PROWLING');\n      const detail = this.currentTarget ? this.currentTarget.label : (this.cursorFollowEnabled ? 'CURSOR TRACK' : 'LOCAL EXPLORATION');\n      const width = 136, height = 26;\n      const x = this.telemetryAnchor.x || clamp(this.head.x + 44, 8, this.width - width - 8);\n      const y = this.telemetryAnchor.y || clamp(this.head.y - 42, 8, this.height - height - 8);\n      ctx.save();\n      ctx.globalCompositeOperation = 'source-over';\n      ctx.globalAlpha = 0.82;\n      ctx.fillStyle = 'rgba(4,6,8,.86)';\n      ctx.fillRect(x, y, width, height);\n      ctx.strokeStyle = hasWork ? rgbaFromHex(COLORS.red, .58) : (this.cursorFollowEnabled ? rgbaFromHex(COLORS.cyan, .52) : rgbaFromHex(COLORS.acid, .42));\n      ctx.lineWidth = 0.75;\n      ctx.strokeRect(x, y, width, height);\n      ctx.fillStyle = hasWork ? COLORS.red : (this.cursorFollowEnabled ? COLORS.cyan : COLORS.acid);\n      ctx.beginPath(); ctx.arc(x + 7, y + 8, 1.8, 0, Math.PI * 2); ctx.fill();\n      ctx.font = '600 7px ui-monospace,SFMono-Regular,Menlo,monospace';\n      ctx.textBaseline = 'top';\n      ctx.fillStyle = 'rgba(243,246,247,.93)';\n      ctx.fillText(this.shape.name.toUpperCase() + ' / ' + mode, x + 13, y + 3, width - 17);\n      ctx.font = '6px ui-monospace,SFMono-Regular,Menlo,monospace';\n      ctx.fillStyle = 'rgba(213,221,222,.78)';\n      ctx.fillText(String(detail).toUpperCase().slice(0, 18), x + 13, y + 14, width - 17);\n      ctx.restore();\n    }\n    render(time) {\n      const ctx = this.ctx;\n      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);\n      ctx.clearRect(0, 0, this.width, this.height);\n      ctx.save();\n      ctx.globalCompositeOperation = this.preferences.style === 'field' ? 'source-over' : 'lighter';\n      const styleDimmer = this.preferences.style === 'field' ? 0.86 : 1;\n      ctx.globalAlpha = ((this.taskActive || this.currentTarget || this.scanQueue.length) ? 0.90 : 0.60) * styleDimmer;\n      this.drawTrail(ctx);\n      this.drawFeatureRelations(ctx, time);\n      this.drawSurfaceFeatures(ctx, time);\n      this.drawTargets(ctx, time);\n      this.drawForaging(ctx, time);\n      this.drawBlobNetwork(ctx, time);\n      this.drawCreature(ctx, time);\n      this.drawTelemetry(ctx, time);\n      ctx.restore();\n    }\n\n    handleRuntimeFault(stage, error, time) {\n      this.runtimeFaultCount++;\n      this.consecutiveRuntimeFaults++;\n      this.lastRuntimeError = stage + ': ' + String(error && error.message || error || 'unknown error').slice(0, 150);\n      if (time - this.lastRuntimeWarningAt > 10000) {\n        this.lastRuntimeWarningAt = time;\n        try { console.warn('[Sift companion] recovered from ' + this.lastRuntimeError); } catch (_) {}\n      }\n      // Clear only stale navigation state after repeated faults; keep the creature and canvas alive.\n      if (this.consecutiveRuntimeFaults >= 3) {\n        if (this.currentTarget && this.currentTarget.element && !this.currentTarget.element.isConnected) this.currentTarget = null;\n        this.scanQueue = this.scanQueue.filter(target => !target.element || target.element.isConnected).slice(-CONFIG.maxTargets);\n        this.navPath = []; this.navIndex = 0; this.navKey = '';\n        this.consecutiveRuntimeFaults = 0;\n      }\n    }\n\n    renderFallback() {\n      const ctx = this.ctx;\n      if (!ctx || this.contextLost) return;\n      try {\n        ctx.setTransform(this.dpr || 1, 0, 0, this.dpr || 1, 0, 0);\n        ctx.clearRect(0, 0, this.width, this.height);\n        ctx.save();\n        ctx.globalCompositeOperation = 'source-over';\n        ctx.globalAlpha = 0.88;\n        ctx.lineCap = 'round'; ctx.lineJoin = 'round';\n        ctx.strokeStyle = COLORS.white; ctx.lineWidth = 1.1;\n        const points = this.body && this.body.length ? this.body : [this.head];\n        ctx.beginPath();\n        points.forEach((point, index) => { if (index === 0) ctx.moveTo(point.x, point.y); else ctx.lineTo(point.x, point.y); });\n        ctx.stroke();\n        ctx.fillStyle = COLORS.acid;\n        for (let i = 0; i < points.length; i += 2) ctx.fillRect(points[i].x - 1.5, points[i].y - 1.5, 3, 3);\n        ctx.restore();\n      } catch (_) {}\n    }\n\n    tick(timestamp) {\n      this.raf = 0;\n      if (this.destroyed || !this.enabled || document.hidden) return;\n      this.ensureCanvasMounted();\n      if (!this.ctx || this.contextLost) {\n        if (!this.raf && !this.destroyed && this.enabled && !document.hidden) this.raf = requestAnimationFrame(this._tick);\n        return;\n      }\n      const activeCount = Math.max(1, this.manager ? this.manager.getEnabledInstances().length : 1);\n      const sharedFps = Math.max(16, Math.round(CONFIG.targetFps / Math.pow(activeCount, 0.58)));\n      const targetFps = this.reducedMotion ? Math.min(CONFIG.reducedMotionFps, sharedFps) : sharedFps;\n      const frameInterval = 1000 / targetFps;\n      if (timestamp - this.lastRenderedAt < frameInterval) {\n        if (!this.raf) this.raf = requestAnimationFrame(this._tick);\n        return;\n      }\n      this.lastRenderedAt = timestamp;\n      const time = now();\n      const dt = clamp(time - (this.lastFrame || time), 0, 40);\n      this.lastFrame = time;\n      this.frameCount++;\n      this.inTick = true;\n      let updateFailed = false;\n      let renderFailed = false;\n      try {\n        try {\n          this.update(dt, time);\n          this.consecutiveUpdateFaults = 0;\n        } catch (error) {\n          updateFailed = true;\n          this.consecutiveUpdateFaults = (this.consecutiveUpdateFaults || 0) + 1;\n          this.handleRuntimeFault('update', error, time);\n        }\n        try {\n          this.render(time);\n          this.consecutiveRenderFaults = 0;\n        } catch (error) {\n          renderFailed = true;\n          this.consecutiveRenderFaults = (this.consecutiveRenderFaults || 0) + 1;\n          this.handleRuntimeFault('render', error, time);\n          this.renderFallback();\n        }\n        if (!updateFailed && !renderFailed) {\n          this.consecutiveRuntimeFaults = 0;\n          this.stableFrameCount++;\n        }\n      } finally {\n        this.inTick = false;\n        // Always schedule the next frame, even after an intermittent DOM/canvas exception.\n        if (!this.destroyed && this.enabled && !document.hidden && !this.raf) this.raf = requestAnimationFrame(this._tick);\n      }\n    }\n\n    getStatus() {\n      let maxLegExtension = 0;\n      for (const leg of this.legs) {\n        const root = this.getLegRoot(leg);\n        maxLegExtension = Math.max(maxLegExtension, dist(root, leg));\n      }\n      return {\n        enabled: this.enabled,\n        headPosition: { x: Number(this.head.x.toFixed(1)), y: Number(this.head.y.toFixed(1)) },\n        cursorFollowEnabled: this.cursorFollowEnabled,\n        cursorSeen: this.cursor.seen,\n        cursorDistance: this.cursor.seen ? Math.round(dist(this.head, this.cursor)) : null,\n        character: this.shape.name,\n        characterId: this.characterId,\n        morphology: this.shape.morphology,\n        visualStyle: this.preferences.style,\n        imageFocusOnly: !!(this.manager && this.manager.devTuning && this.manager.devTuning.imageFocusOnly),\n        colours: { ...this.preferences.palettes[this.preferences.style] },\n        visualGrammar: 'point-square-circle',\n        environmentalResponse: 'anticipatory-tactile-evolving-relations',\n        behaviourModel: this.shape.morphology === 'arachnid' ? 'eight-leg-diagonal-scuttle-palps-and-eye-cluster' : (this.shape.morphology === 'millipede' ? 'metachronal-many-leg-wave-armoured-ribbon' : 'spatial-memory-attention-gaze-idle-gestures-independent-limbs'),\n        explorationMemory: this.explorationMemory.length,\n        socialResponse: this.microState ? this.microState.socialResponse : 'none',\n        socialFocusActive: !!(this.microState && this.microState.socialFocusUntil > now()),\n        socialFollowActive: !!(this.microState && this.microState.socialFollowUntil > now()),\n        attentionKind: this.microState ? this.microState.focusKind : null,\n        gazeOffset: this.microState ? Number(this.microState.gazeAngle.toFixed(3)) : 0,\n        discoveryPulse: this.microState ? Number((this.microState.discoveryPulse || 0).toFixed(3)) : 0,\n        bodyLean: Number((this.bodyLean || 0).toFixed(3)),\n        plantedFeet: this.legs.filter(leg => !leg.stepping && (leg.contactBlend || 0) > 0.5).length,\n        discoveredSurfaceFeatures: this.surfaceFeatures.length,\n        activeForageParticles: this.forageParticles.filter(p => now() - p.born >= 0 && now() - p.born < p.life).length,\n        activeRoiLock: !!(this.currentTarget && this.currentTarget.element),\n        angularVelocity: Number((this.angularVelocity || 0).toFixed(3)),\n        edgeTasting: !!(this.microState && this.microState.edgeTastingUntil > now()),\n        moteFreeze: !!(this.microState && this.microState.moteFreezeUntil > now()),\n        rookCoil: !!(this.microState && this.microState.rookCoilUntil > now()),\n        digestion: !!(this.microState && this.microState.digestUntil > now()),\n        foraging: true,\n        returningToView: !!(this.viewportRecoveryUntil > now()),\n        viewportRecoveryPending: !!this.viewportRecoveryPending,\n        relatedFeatureGroups: new Set(this.surfaceFeatures.map(feature => feature.groupKey).filter(Boolean)).size,\n        mode: this.cursorFollowEnabled ? 'FOLLOW' : (this.taskActive || this.currentTarget || this.scanQueue.length ? 'ACTIVE' : 'IDLE'),\n        queuedTargets: this.scanQueue.length,\n        visibleNodes: this.nodes.length,\n        targetsScanned: this.targetSerial,\n        currentTarget: this.currentTarget ? this.currentTarget.label : null,\n        moving: this.movementSpeed > 3,\n        speed: Math.round(this.movementSpeed),\n        heading: Number(this.heading.toFixed(3)),\n        bodySegments: this.body.length,\n        legPairs: this.shape.legPairs,\n        activeLegSteps: this.legs.filter(leg => leg.stepping).length,\n        runtimeFaults: this.runtimeFaultCount || 0,\n        stableFrames: this.stableFrameCount || 0,\n        lastRuntimeError: this.lastRuntimeError || '',\n        gaitPhase: Number(this.gaitPhase.toFixed(3)),\n        lastFrameStep: Number(this.lastFrameStep.toFixed(2)),\n        maxLegExtension: Number(maxLegExtension.toFixed(2)),\n        legReachLimit: this.getLegDimensions().reach,\n        routeRemaining: Math.max(0, this.navPath.length - this.navIndex)\n      };\n    }\n\n    destroy() {\n      this.destroyed = true;\n      this.stopLoop();\n      window.removeEventListener('resize', this._resize);\n      // The shared manager owns the single pointer listener.\n      document.removeEventListener('visibilitychange', this._visibility);\n      if (this.autoMountObserver) this.autoMountObserver.disconnect();\n      if (this.motionQuery) {\n        if (this.motionQuery.removeEventListener) this.motionQuery.removeEventListener('change', this._onMotionPreference);\n        else if (this.motionQuery.removeListener) this.motionQuery.removeListener(this._onMotionPreference);\n      }\n      if (this.canvas) {\n        this.canvas.removeEventListener('contextlost', this._onContextLost, false);\n        this.canvas.removeEventListener('contextrestored', this._onContextRestored, false);\n        if (this.canvas.parentNode) this.canvas.parentNode.removeChild(this.canvas);\n      }\n      for (const button of this.toggleButtons) if (button.parentNode) button.parentNode.removeChild(button);\n      for (const button of this.cursorToggleButtons) if (button.parentNode) button.parentNode.removeChild(button);\n      for (const button of this.settingsButtons) if (button.parentNode) button.parentNode.removeChild(button);\n      if (this.settingsPanel && this.settingsPanel.parentNode) this.settingsPanel.parentNode.removeChild(this.settingsPanel);\n      if (this.settingsOutsideHandler) document.removeEventListener('pointerdown', this.settingsOutsideHandler, true);\n      this.toggleButtons.clear();\n      this.cursorToggleButtons.clear();\n      this.settingsButtons.clear();\n      this.settingsPanel = null;\n      if (this.settingsPanel && this.settingsPanel.parentNode) this.settingsPanel.parentNode.removeChild(this.settingsPanel);\n      if (this.settingsOutsideHandler) document.removeEventListener('pointerdown', this.settingsOutsideHandler, true);\n      this.toggleButtons.clear();\n      this.cursorToggleButtons.clear();\n      this.settingsButtons.clear();\n      this.headerButtons.clear();\n    }\n  }\n\n  const settings = loadCompanionSettings();\n  const manager = {\n    settings,\n    selectedCharacter: settings.character,\n    cursorFollowEnabled: !!settings.cursorFollow,\n    instances: Object.create(null),\n    roundRobinIndex: 0,\n    ambientClaims: new WeakMap(),\n    surfaceFeatureCache: { expiresAt: 0, features: [] },\n    // One short-lived geometry cache shared by all companions avoids repeated layout reads.\n    sharedRectCache: new WeakMap(),\n    taskScope: 'general',\n    taskLabel: '',\n    nextSavedGridScanAt: 0,\n    savedGridClaims: new WeakMap(),\n    discoverySignals: [],\n    discoverySignalSerial: 0,\n    autoMountObserver: null,\n    floatingToolbar: null,\n    floatingButtons: new Map(),\n    pageScrollX: window.scrollX || window.pageXOffset || 0,\n    pageScrollY: window.scrollY || window.pageYOffset || 0,\n    scrollOffsets: new WeakMap(),\n    pendingScrollDx: 0,\n    pendingScrollDy: 0,\n    pendingScrollRaf: 0,\n    pendingScrollCrawlers: new Set(),\n    devTuning: { speedMultiplier: 1, visualIntensity: 1, imageFocusOnly: false, forageRateMultiplier: 1 },\n    flushPageScroll() {\n      this.pendingScrollRaf = 0;\n      const dx=this.pendingScrollDx,dy=this.pendingScrollDy;this.pendingScrollDx=0;this.pendingScrollDy=0;\n      if(Math.abs(dx)<0.01&&Math.abs(dy)<0.01){for(const crawler of this.pendingScrollCrawlers)if(crawler.canvas)crawler.canvas.style.transform='';this.pendingScrollCrawlers.clear();return;}\n      const time=now();\n      for(const crawler of this.pendingScrollCrawlers){\n        crawler.translateViewport(dx,dy);crawler.lastPageScrollAt=time;\n        if(crawler.canvas)crawler.canvas.style.transform='';\n        crawler.startLoop();\n      }\n      this.pendingScrollCrawlers.clear();\n    },\n    handlePageScroll(event) {\n      const target = event && event.target;\n      let dx = 0, dy = 0;\n      const viewportScroll = !target || target === window || target === document || target === document.documentElement || target === document.body || target === document.scrollingElement;\n      if (viewportScroll) {\n        const x = window.scrollX || window.pageXOffset || 0;\n        const y = window.scrollY || window.pageYOffset || 0;\n        dx = this.pageScrollX - x; dy = this.pageScrollY - y;\n        this.pageScrollX = x; this.pageScrollY = y;\n      } else if (target && typeof target.scrollTop === 'number') {\n        const previous = this.scrollOffsets.get(target);\n        const current = { x: Number(target.scrollLeft) || 0, y: Number(target.scrollTop) || 0 };\n        this.scrollOffsets.set(target, current);\n        if (!previous) return;\n        dx = previous.x - current.x; dy = previous.y - current.y;\n      } else return;\n      if (Math.abs(dx) < 0.25 && Math.abs(dy) < 0.25) return;\n      this.sharedRectCache = new WeakMap();\n      this.surfaceFeatureCache.expiresAt = 0;\n      // Move the already-painted overlay immediately on the compositor; coalesce costly\n      // model/IK position shifts into a single RAF even during high-frequency scrolling.\n      this.pendingScrollDx += dx;this.pendingScrollDy += dy;\n      for(const crawler of this.getEnabledInstances()){\n        this.pendingScrollCrawlers.add(crawler);\n        if(crawler.canvas){\n          const match=/translate3d\\((-?[\\d.]+)px,\\s*(-?[\\d.]+)px/.exec(crawler.canvas.style.transform||'');\n          const ox=match?Number(match[1]):0,oy=match?Number(match[2]):0;\n          crawler.canvas.style.willChange='transform';\n          crawler.canvas.style.transform=`translate3d(${ox+dx}px,${oy+dy}px,0)`;\n        }\n      }\n      if(!this.pendingScrollRaf)this.pendingScrollRaf=requestAnimationFrame(()=>this.flushPageScroll());\n    },\n    isVisibleGridRect(rect) {\n      return !!rect && rect.width >= 64 && rect.height >= 64 && rect.right > 20 && rect.left < innerWidth - 20 && rect.bottom > 58 && rect.top < innerHeight - 50;\n    },\n    updateViewportRecovery(crawler, time) {\n      if (!crawler || !crawler.enabled || !this.isInstagramSavedPage()) return;\n      const pts = [crawler.head, ...(crawler.body || [])];\n      const visibleCount = pts.filter(p => p && p.x >= 18 && p.x <= crawler.width - 18 && p.y >= 48 && p.y <= crawler.height - 44).length;\n      const outsideRatio = pts.length ? 1 - visibleCount / pts.length : 0;\n      const headOutside = !crawler.head || crawler.head.x < 22 || crawler.head.x > crawler.width - 22 || crawler.head.y < 50 || crawler.head.y > crawler.height - 48;\n      const needsRecovery = headOutside || outsideRatio > 0.54;\n      if (!needsRecovery) {\n        if (crawler.viewportRecoveryUntil && time >= crawler.viewportRecoveryUntil - 5000) {\n          crawler.viewportRecoveryUntil = 0;\n          crawler.viewportRecoveryElement = null;\n        }\n        if (crawler.currentTarget && crawler.currentTarget.viewportRecovery) crawler.currentTarget.viewportRecovery = false;\n        crawler.viewportRecoveryPending = false;\n        return;\n      }\n      if (crawler.viewportRecoveryUntil > time) return;\n      if (time < crawler.viewportRecoveryCooldownUntil) return;\n      if (!crawler.viewportRecoveryPending) {\n        crawler.viewportRecoveryPending = true;\n        crawler.viewportRecoveryAt = Math.max(crawler.viewportRecoveryAt || 0, time + 95 + Math.random() * 125);\n        return;\n      }\n      if (time < crawler.viewportRecoveryAt) return;\n\n      const currentElement = crawler.currentTarget && crawler.currentTarget.element;\n      if (currentElement && currentElement.isConnected) {\n        const currentRect = currentElement.getBoundingClientRect();\n        if (this.isVisibleGridRect(currentRect)) {\n          crawler.currentTarget.viewportRecovery = true;\n          crawler.currentTarget.maxUntil = Math.max(crawler.currentTarget.maxUntil || 0, time + 7000);\n          crawler.viewportRecoveryElement = currentElement;\n          crawler.viewportRecoveryUntil = time + 7000;\n          crawler.viewportRecoveryPending = false;\n          return;\n        }\n      }\n\n      const active = this.getEnabledInstances();\n      const claimedByOthers = new Set(active.filter(other => other !== crawler).map(other => other.currentTarget && other.currentTarget.element).filter(Boolean));\n      const candidates = this.getSavedGridCandidates(36).filter(item => this.isVisibleGridRect(item.rect) && item.element !== currentElement && !claimedByOthers.has(item.element));\n      if (!candidates.length) { crawler.viewportRecoveryAt = time + 850; return; }\n      const cx = crawler.width * 0.54, cy = crawler.height * 0.48;\n      candidates.sort((a, b) => {\n        const score = item => {\n          const x = item.rect.left + item.rect.width * item.focusU;\n          const y = item.rect.top + item.rect.height * item.focusV;\n          const claim = this.savedGridClaims.get(item.element) || 0;\n          const recentlyClaimed = claim && time - claim < 5200 ? 170 : 0;\n          return Math.hypot(x - cx, y - cy) * 0.8 + Math.hypot(x - crawler.head.x, y - crawler.head.y) * 0.10 + recentlyClaimed + Math.random() * 12;\n        };\n        return score(a) - score(b);\n      });\n      const choice = candidates[0];\n      if (crawler.currentTarget && !this.isVisibleGridRect(crawler.currentTarget.rect)) crawler.currentTarget = null;\n      crawler.scanQueue = crawler.scanQueue.filter(item => {\n        if (!item || !item.element || !item.element.isConnected) return false;\n        try { return this.isVisibleGridRect(item.element.getBoundingClientRect()); } catch (_) { return false; }\n      });\n      const id = crawler.scanElement(choice.element, choice.label || 'SAVED IMAGE', { kind: 'image', rect: choice.rect, focusU: choice.focusU, focusV: choice.focusV, savedGrid: true, viewportRecovery: true });\n      if (id) {\n        const index = crawler.scanQueue.findIndex(item => item.id === id);\n        if (index > 0) crawler.scanQueue.unshift(crawler.scanQueue.splice(index, 1)[0]);\n        this.savedGridClaims.set(choice.element, time);\n        crawler.viewportRecoveryElement = choice.element;\n        crawler.viewportRecoveryUntil = time + 7600;\n        crawler.viewportRecoveryPending = false;\n        crawler.movementSpeed = Math.max(crawler.movementSpeed || 0, 28);\n        crawler.navKey = ''; crawler.navPath = []; crawler.navIndex = 0;\n      } else {\n        crawler.viewportRecoveryAt = time + 850;\n      }\n    },\n    mountFloatingToolbar() {\n      if (this.floatingToolbar && this.floatingToolbar.isConnected) { this.syncFloatingToolbar(); return this.floatingToolbar; }\n      if (!document.getElementById('sift-companion-dock-style')) {\n        const style=document.createElement('style');style.id='sift-companion-dock-style';style.textContent=`\n          #sift-companion-toolbar{position:fixed;left:clamp(12px,2vw,22px);bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:2147483644;display:flex;align-items:center;gap:5px;max-width:calc(100vw - 24px);overflow-x:auto;overflow-y:hidden;padding:7px;border:1px solid rgba(229,238,243,.14);border-radius:14px;background:rgba(10,13,17,.94);box-shadow:0 12px 36px rgba(0,0,0,.38),inset 0 1px 0 rgba(255,255,255,.045);backdrop-filter:blur(20px) saturate(1.15);-webkit-backdrop-filter:blur(20px) saturate(1.15);font:11px/1 Inter,ui-sans-serif,system-ui,sans-serif;pointer-events:auto;scrollbar-width:none;overscroll-behavior:contain;isolation:isolate}\n          #sift-companion-toolbar::-webkit-scrollbar{display:none}#sift-companion-toolbar .sift-dock-brand{height:34px;display:flex;align-items:center;gap:7px;padding:0 10px 0 7px;flex:0 0 auto;border-right:1px solid rgba(255,255,255,.09);margin-right:2px;color:#f0f3ed;font-size:9px;font-weight:850;letter-spacing:.14em}\n          #sift-companion-toolbar .sift-dock-brand i{width:6px;height:6px;border-radius:50%;background:#9be75a;box-shadow:0 0 0 3px rgba(155,231,90,.10);display:block}\n          #sift-companion-toolbar .sift-dock-button{appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:7px;flex:0 0 auto;height:34px;min-width:52px;padding:0 11px;border:1px solid rgba(255,255,255,.10);border-radius:9px;background:rgba(255,255,255,.035);color:#aeb8c2;font:650 10px/1 Inter,ui-sans-serif,system-ui,sans-serif;letter-spacing:.01em;white-space:nowrap;cursor:pointer;transition:background .15s ease,border-color .15s ease,color .15s ease,transform .15s ease}\n          #sift-companion-toolbar .sift-dock-button:hover{background:rgba(255,255,255,.08);color:#f3f6f8;transform:translateY(-1px)}#sift-companion-toolbar .sift-dock-button:active{transform:translateY(0)}\n          #sift-companion-toolbar .sift-dock-dot{width:6px;height:6px;flex:0 0 6px;border-radius:50%;background:#68727c;box-shadow:none;transition:background .15s,box-shadow .15s}\n          #sift-companion-toolbar .sift-dock-button[data-active=true]{background:rgba(155,231,90,.095);border-color:rgba(155,231,90,.34);color:#eaf4df}\n          #sift-companion-toolbar .sift-dock-button[data-active=true] .sift-dock-dot{background:#9be75a;box-shadow:0 0 0 3px rgba(155,231,90,.09)}\n          #sift-companion-toolbar .sift-dock-button[data-sift-control=follow][data-active=true]{background:rgba(86,229,245,.09);border-color:rgba(86,229,245,.32);color:#e0faff}\n          #sift-companion-toolbar .sift-dock-button[data-sift-control=follow][data-active=true] .sift-dock-dot{background:#56e5f5;box-shadow:0 0 0 3px rgba(86,229,245,.09)}\n          #sift-companion-toolbar .sift-dock-button[data-sift-control=setup]{min-width:38px;padding:0 10px}\n          #sift-companion-toolbar .sift-dock-button svg{width:13px;height:13px;stroke:currentColor;fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}\n          #sift-companion-toolbar button:focus-visible{outline:2px solid rgba(86,229,245,.72);outline-offset:2px}\n          @media(max-width:560px){#sift-companion-toolbar{left:8px;right:8px;bottom:calc(9px + env(safe-area-inset-bottom,0px));max-width:none;justify-content:flex-start;gap:4px;padding:6px;border-radius:12px}#sift-companion-toolbar .sift-dock-brand{padding:0 7px 0 5px;margin-right:0}#sift-companion-toolbar .sift-dock-button{height:33px;min-width:0;padding:0 9px;font-size:9px;gap:6px}#sift-companion-toolbar .sift-dock-button[data-sift-control=setup]{padding:0 9px}}\n          @media(prefers-reduced-motion:reduce){#sift-companion-toolbar .sift-dock-button{transition:none}}\n        `;document.head.appendChild(style);\n      }\n      const bar = document.createElement('div');\n      bar.id = 'sift-companion-toolbar';bar.setAttribute('data-sift-crawler-ui','true');bar.setAttribute('role','group');bar.setAttribute('aria-label','Sift companion controls');\n      const brand=document.createElement('span');brand.className='sift-dock-brand';brand.innerHTML='<i aria-hidden=\"true\"></i><span>SIFT</span>';bar.appendChild(brand);\n      const addButton=(key,label,handler,title,icon='')=>{const button=document.createElement('button');button.type='button';button.className='sift-dock-button';button.dataset.siftControl=key;button.setAttribute('aria-label',title||label);button.title=title||label;button.setAttribute('aria-pressed','false');button.innerHTML='<span class=\"sift-dock-dot\" aria-hidden=\"true\"></span><span class=\"sift-dock-label\"></span>';button.querySelector('.sift-dock-label').textContent=label;if(icon){button.insertAdjacentHTML('afterbegin',icon);}button.addEventListener('click',handler);bar.appendChild(button);this.floatingButtons.set(key,button);return button;};\n      for(const id of ['pip','mote','rook'])addButton('character:'+id,CHARACTER_PROFILES[id].name,()=>this.setCharacterEnabled(id,!this.isCharacterEnabled(id)),'Toggle '+CHARACTER_PROFILES[id].name);\n      addButton('follow','Follow',()=>this.setCursorFollow(!this.cursorFollowEnabled),'Toggle coordinated cursor-follow');\n      const setupIcon='<svg viewBox=\"0 0 16 16\" aria-hidden=\"true\"><path d=\"M2.5 4.5h11M2.5 8h11M2.5 11.5h11\"/><circle cx=\"5.1\" cy=\"4.5\" r=\"1.2\" fill=\"#0a0d11\"/><circle cx=\"10.7\" cy=\"8\" r=\"1.2\" fill=\"#0a0d11\"/><circle cx=\"7.2\" cy=\"11.5\" r=\"1.2\" fill=\"#0a0d11\"/></svg>';\n      const setup=addButton('setup','Setup',()=>this.instances.pip.openSettings(setup),'Companion appearance and behaviour settings',setupIcon);setup.setAttribute('aria-expanded','false');this.instances.pip.settingsButtons.add(setup);\n      (document.body||document.documentElement).appendChild(bar);this.floatingToolbar=bar;this.syncFloatingToolbar();return bar;\n    },\n    syncFloatingToolbar() {\n      if(!this.floatingToolbar||!this.floatingToolbar.isConnected)return;\n      for(const id of ['pip','mote','rook']){const button=this.floatingButtons.get('character:'+id);if(!button)continue;const active=this.isCharacterEnabled(id);button.setAttribute('aria-pressed',String(active));button.dataset.active=String(active);}\n      const follow=this.floatingButtons.get('follow');if(follow){follow.setAttribute('aria-pressed',String(this.cursorFollowEnabled));follow.dataset.active=String(this.cursorFollowEnabled);}\n    },\n    setDevTuning(next = {}) {\n      const speed = Number(next.speedMultiplier);\n      const intensity = Number(next.visualIntensity);\n      if (Number.isFinite(speed)) this.devTuning.speedMultiplier = clamp(speed, 0.8, 3.2);\n      if (Number.isFinite(intensity)) this.devTuning.visualIntensity = clamp(intensity, 0.45, 2.2);\n      if (typeof next.imageFocusOnly === 'boolean') this.devTuning.imageFocusOnly = next.imageFocusOnly;\n      const forageRate = Number(next.forageRateMultiplier);\n      if (Number.isFinite(forageRate)) this.devTuning.forageRateMultiplier = clamp(forageRate, 0.35, 2.8);\n      if (this.surfaceFeatureCache) this.surfaceFeatureCache.expiresAt = 0;\n      for (const crawler of this.getEnabledInstances()) { crawler.surfaceScanAt = 0; crawler.startLoop(); }\n      return { ...this.devTuning };\n    },\n    getSpawnPosition(id) {\n      return ({ pip: { x: .72, y: .55 }, mote: { x: .48, y: .34 }, rook: { x: .46, y: .72 } })[id] || { x: .70, y: .56 };\n    },\n    isInstagramSavedPage() {\n      try { return /(^|\\/)saved(?:\\/|$)/i.test(window.location.pathname || '') && /(^|\\.)instagram\\.com$/i.test(window.location.hostname || ''); }\n      catch (_) { return false; }\n    },\n    getSavedGridCandidates(limit = 24) {\n      const instagramSaved = this.isInstagramSavedPage();\n      const root = instagramSaved\n        ? (document.querySelector('main[role=\"main\"]') || document.querySelector('[role=\"main\"]') || document.querySelector('main') || document.body)\n        : (document.querySelector('.posts-grid') || document.querySelector('.recent-row'));\n      if (!root) return [];\n\n      let cards = [];\n      if (instagramSaved) {\n        // On Instagram, only post/reel/tv permalinks count as Saved-grid tiles.\n        cards = Array.from(root.querySelectorAll('a[href*=\"/p/\"],a[href*=\"/reel/\"],a[href*=\"/tv/\"]')).slice(0, 220);\n      } else if (root.matches('.posts-grid')) {\n        cards = Array.from(root.querySelectorAll('.post-card'));\n      } else if (root.matches('.recent-row')) {\n        cards = Array.from(root.querySelectorAll('.recent-item'));\n      }\n\n      const rootRect = root.getBoundingClientRect();\n      const focusCenterX = instagramSaved\n        ? clamp(rootRect.left + rootRect.width * 0.54, innerWidth * 0.30, innerWidth * 0.78)\n        : clamp(rootRect.left + rootRect.width * 0.50, 0, innerWidth);\n      const focusCenterY = instagramSaved\n        ? clamp(Math.max(88, rootRect.top + Math.min(rootRect.height, innerHeight - Math.max(0, rootRect.top)) * 0.47), 72, innerHeight - 72)\n        : clamp(rootRect.top + rootRect.height * 0.5, 0, innerHeight);\n\n      const panelRects = [];\n      if (instagramSaved) {\n        for (const panel of document.querySelectorAll('#igs-panel,#igs-toggle,.igs-panel,[data-sift-crawler-ui],.sift-companion-popover')) {\n          if (!panel || !panel.isConnected) continue;\n          const pr = panel.getBoundingClientRect();\n          if (pr.width > 0 && pr.height > 0) panelRects.push({ left: pr.left, top: pr.top, right: pr.right, bottom: pr.bottom });\n        }\n      }\n\n      const ranked = [];\n      const seenMedia = new Set();\n      let examined = 0;\n      for (const card of cards) {\n        if (++examined > 220) break;\n        if (!card || !card.isConnected || card.closest('#ig-sorter-root,#igs-panel,#igs-toggle,[data-sift-crawler-ui],.igs-panel,.sift-companion-popover,[role=\"dialog\"]')) continue;\n        const media = card.matches('img,video,picture,canvas,.post-cover,.recent-image')\n          ? card\n          : (card.querySelector('img,video,picture,canvas,.post-cover,.recent-image') || card);\n        if (!media || seenMedia.has(media) || media.closest('#ig-sorter-root,#igs-panel,[data-sift-crawler-ui],.sift-companion-popover')) continue;\n        seenMedia.add(media);\n        const rect = media.getBoundingClientRect();\n        if (!rect || !Number.isFinite(rect.left) || !Number.isFinite(rect.top) || rect.width < 64 || rect.height < 64) continue;\n        if (rect.right < 0 || rect.left > innerWidth || rect.bottom < 54 || rect.top > innerHeight - 28) continue;\n        const style = window.getComputedStyle ? window.getComputedStyle(media) : null;\n        if (style && (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity || 1) < 0.12)) continue;\n        const centerX = rect.left + rect.width * 0.5;\n        const centerY = rect.top + rect.height * 0.5;\n        if (instagramSaved) {\n          // Keep steering in the actual centre Saved grid, avoiding side rails and floating controls.\n          if (centerX < innerWidth * 0.20 || centerX > innerWidth * 0.88) continue;\n          if (centerY < 64 || centerY > innerHeight - 44) continue;\n          let covered = false;\n          const tileArea = Math.max(1, rect.width * rect.height);\n          for (const panel of panelRects) {\n            const iw = Math.max(0, Math.min(rect.right, panel.right) - Math.max(rect.left, panel.left));\n            const ih = Math.max(0, Math.min(rect.bottom, panel.bottom) - Math.max(rect.top, panel.top));\n            if (iw * ih > tileArea * 0.055) { covered = true; break; }\n          }\n          if (covered) continue;\n        }\n        const permalink = card.getAttribute && card.getAttribute('href') || '';\n        let hash = 0;\n        for (let i = 0; i < permalink.length; i++) hash = (hash * 31 + permalink.charCodeAt(i)) >>> 0;\n        const focusU = 0.38 + ((hash % 100) / 100) * 0.24;\n        const focusV = 0.34 + (((hash * 7) % 100) / 100) * 0.28;\n        const label = card.getAttribute?.('aria-label') || media.getAttribute?.('alt') ||\n          card.querySelector?.('.post-user,.recent-user')?.textContent?.trim() || 'SAVED IMAGE';\n        ranked.push({\n          element: media, card,\n          rect: { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, width: rect.width, height: rect.height },\n          label: String(label).replace(/[\\r\\n]+/g, ' ').slice(0, 42),\n          focusU, focusV,\n          score: Math.hypot(centerX - focusCenterX, centerY - focusCenterY)\n        });\n      }\n      ranked.sort((a, b) => a.score - b.score);\n      return ranked.slice(0, Math.max(1, Math.min(36, limit)));\n    },\n    scanSavedGrid(limit = 8, force = false) {\n      const time = now();\n      if (!force && time < this.nextSavedGridScanAt) return 0;\n      this.nextSavedGridScanAt = time + 1050;\n      const active = this.getEnabledInstances();\n      if (!active.length) return 0;\n      const candidates = this.getSavedGridCandidates(Math.max(12, limit * 2));\n      this.lastSavedGridCandidateCount = candidates.length;\n      let count = 0;\n      for (const item of candidates) {\n        if (count >= limit) break;\n        const claim = this.savedGridClaims.get(item.element) || 0;\n        if (time - claim < 9000) continue;\n        const owner = active.reduce((best, crawler) => {\n          const load = crawler.scanQueue.length * 1.15 + (crawler.currentTarget ? 1.35 : 0) + (crawler.taskActive ? 0.15 : 0);\n          return !best || load < best.load ? { crawler, load } : best;\n        }, null)?.crawler;\n        if (!owner) break;\n        const id = owner.scanElement(item.element, item.label, { kind: 'image', rect: item.rect, focusU: item.focusU, focusV: item.focusV, savedGrid: true });\n        if (id) { this.savedGridClaims.set(item.element, time); count++; }\n      }\n      return count;\n    },\n    getEnabledInstances() { return ['pip', 'mote', 'rook'].map(id => this.instances[id]).filter(item => item && item.enabled); },\n    isCharacterEnabled(id) { return !!(this.instances[id] && this.instances[id].enabled); },\n    syncControls() {\n      const primary = this.instances.pip;\n      if (primary) { primary.syncToggleButtons(); primary.syncCursorToggleButtons(); primary.refreshSettingsPanel(); }\n      this.syncFloatingToolbar();\n    },\n    refreshSettingsPanel() { const primary = this.instances.pip; if (primary) primary.refreshSettingsPanel(); },\n    setCharacterEnabled(id, value) {\n      if (!CHARACTER_PROFILES[id] || !this.instances[id]) return false;\n      this.settings.enabled[id] = !!value;\n      this.instances[id].setEnabled(!!value);\n      for (const crawler of Object.values(this.instances)) crawler.resize();\n      this.syncControls();\n      return !!value;\n    },\n    setCursorFollow(value) {\n      this.cursorFollowEnabled = !!value;\n      this.settings.cursorFollow = this.cursorFollowEnabled;\n      for (const crawler of Object.values(this.instances)) crawler.setCursorFollow(this.cursorFollowEnabled);\n      for (const crawler of Object.values(this.instances)) if (crawler.enabled && this.cursorFollowEnabled) crawler.startLoop();\n      this.settings.character = this.selectedCharacter;\n      try { window.localStorage.setItem(COMPANION_SETTINGS_KEY, JSON.stringify(this.settings)); } catch (_) {}\n      this.syncControls();\n      return this.cursorFollowEnabled;\n    },\n    getCursorOffset(instance) {\n      const followers = this.getEnabledInstances().filter(item => item.cursorFollowEnabled);\n      if (followers.length <= 1) return { x: 0, y: 0 };\n      const index = followers.indexOf(instance);\n      if (index < 0) return { x: 0, y: 0 };\n      const count = followers.length;\n      // Fixed character-specific orbit slots prevent existing companions swapping places when another is toggled.\n      const angle = ({ pip: -Math.PI / 2, mote: Math.PI / 6, rook: 5 * Math.PI / 6 })[instance.characterId];\n      const radius = (count === 2 ? 104 : 98) + (instance.characterId === 'rook' ? 34 : 0);\n      return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius };\n    },\n    getSeparationVector(instance) {\n      let x=0,y=0;\n      const active=this.getEnabledInstances();\n      const sampleBody=(body,head)=>{\n        if(!body||!body.length)return [{p:head,w:1}];\n        const fractions=[0,.16,.34,.52,.70,.86,1];\n        const weights=[1,.92,.78,.62,.46,.32,.20];\n        return fractions.map((fraction,i)=>({p:body[Math.min(body.length-1,Math.round((body.length-1)*fraction))]||head,w:weights[i]}));\n      };\n      const ownSamples=sampleBody(instance.body,instance.head);\n      for(const other of active){\n        if(other===instance)continue;\n        const otherSamples=sampleBody(other.body,other.head);\n        for(const a of ownSamples)for(const b of otherSamples){\n          const dx=a.p.x-b.p.x,dy=a.p.y-b.p.y,d=Math.hypot(dx,dy);\n          const radius=Math.max(78,((instance.shape.personalSpace||78)+(other.shape.personalSpace||78))*.66);\n          if(d>0.01&&d<radius){\n            const penetration=(radius-d)/radius;\n            const strength=Math.pow(penetration,1.22)*86*a.w*b.w;\n            x+=dx/d*strength;y+=dy/d*strength;\n          }\n        }\n      }\n      const length=Math.hypot(x,y);if(length>118){x*=118/length;y*=118/length;}\n      if(!instance.separationBias)instance.separationBias={x:0,y:0};\n      const ease=.24;\n      instance.separationBias.x=lerp(instance.separationBias.x,x,ease);\n      instance.separationBias.y=lerp(instance.separationBias.y,y,ease);\n      return {x:instance.separationBias.x,y:instance.separationBias.y};\n    },\n\n    broadcastDiscovery(owner, target, time) {\n      const signal = { id: ++this.discoverySignalSerial, ownerId: owner.characterId, x: Number(target.x) || owner.head.x, y: Number(target.y) || owner.head.y, kind: target.kind || 'surface', at: time };\n      this.discoverySignals.push(signal);\n      if (this.discoverySignals.length > 18) this.discoverySignals.splice(0, this.discoverySignals.length - 18);\n      return signal;\n    },\n    getRecentDiscovery(instance, time) {\n      const signals = this.discoverySignals.filter(signal => signal.ownerId !== instance.characterId && time - signal.at < 5200);\n      let best = null, bestScore = Infinity;\n      for (const signal of signals) {\n        const d = dist(instance.head, signal);\n        if (d > 540) continue;\n        const score = d + (time - signal.at) * .055;\n        if (score < bestScore) { best = signal; bestScore = score; }\n      }\n      return best;\n    },\n    isAmbientClaimed(element, time) {\n      const claim = this.ambientClaims.get(element);\n      return !!(claim && claim.owner !== null && time - claim.at < 7200);\n    },\n    claimAmbientTarget(owner, element, time) {\n      const claim = this.ambientClaims.get(element);\n      if (claim && claim.owner !== owner && time - claim.at < 7200) return false;\n      this.ambientClaims.set(element, { owner, at: time });\n      return true;\n    },\n    chooseDispatcher() {\n      const active = this.getEnabledInstances();\n      if (!active.length) return null;\n      const chosen = active[this.roundRobinIndex % active.length];\n      this.roundRobinIndex = (this.roundRobinIndex + 1) % 1000000;\n      return chosen;\n    },\n    startTask(label) {\n      this.taskLabel = String(label || 'SAVED FEED SCAN');\n      this.taskScope = /saved|sync|auto.?scroll|capture|reclassif/i.test(this.taskLabel) ? 'saved' : 'general';\n      this.nextSavedGridScanAt = 0;\n      this.surfaceFeatureCache.expiresAt = 0;\n      for (const crawler of this.getEnabledInstances()) { crawler.surfaceScanAt = 0; crawler.startTask(label); }\n      if (this.taskScope === 'saved') this.scanSavedGrid(12, true);\n    },\n    finishTask() {\n      for (const crawler of this.getEnabledInstances()) crawler.finishTask();\n      this.taskScope = 'general'; this.taskLabel = ''; this.nextSavedGridScanAt = 0;\n      this.surfaceFeatureCache.expiresAt = 0;\n    },\n    scanTarget(x, y, meta) { const crawler = this.chooseDispatcher(); return crawler ? crawler.scanTarget(x, y, meta) : null; },\n    scanElement(element, label, options = {}) {\n      if (options && options.savedGrid && element) {\n        const time = now();\n        const claimedAt = this.savedGridClaims.get(element) || 0;\n        if (claimedAt && time - claimedAt < 8200) return null;\n        const active = this.getEnabledInstances();\n        if (!active.length) return null;\n        const owner = active.reduce((best, crawler) => {\n          const load = crawler.scanQueue.length * 1.15 + (crawler.currentTarget ? 1.35 : 0) + (crawler.taskActive ? 0.15 : 0);\n          return !best || load < best.load ? { crawler, load } : best;\n        }, null)?.crawler;\n        if (!owner) return null;\n        const id = owner.scanElement(element, label, options);\n        if (id) this.savedGridClaims.set(element, time);\n        return id;\n      }\n      const crawler = this.chooseDispatcher();\n      return crawler ? crawler.scanElement(element, label, options) : null;\n    },\n    scanAmbient(element, label) { return this.scanElement(element, label, { ambient: true }); },\n    setSelectedCharacter(id) {\n      if (!CHARACTER_PROFILES[id]) return this.selectedCharacter;\n      this.selectedCharacter = id; this.settings.character = id;\n      try { window.localStorage.setItem(COMPANION_SETTINGS_KEY, JSON.stringify(this.settings)); } catch (_) {}\n      this.refreshSettingsPanel();\n      return id;\n    },\n    mountToggle(host) { return this.instances.pip.mountToggle(host); },\n    setEnabled(value) { return this.setCharacterEnabled(this.selectedCharacter, value); },\n    toggle(id) { const target = id || this.selectedCharacter; return this.setCharacterEnabled(target, !this.isCharacterEnabled(target)); },\n    setCharacter(id) { return this.setSelectedCharacter(id); },\n    setVisualStyle(style) { return this.instances.pip.setVisualStyle(style); },\n    setCustomColour(key, value) { return this.instances.pip.setCustomColour(key, value); },\n    getStatus() {\n      const selected = this.instances[this.selectedCharacter] || this.instances.pip;\n      const status = selected.getStatus();\n      status.activeCount = this.getEnabledInstances().length;\n      status.cursorFormation = this.cursorFollowEnabled ? 'spaced-orbit' : 'off';\n      status.taskScope = this.taskScope;\n      status.savedGridTargets = this.lastSavedGridCandidateCount || 0;\n      status.companions = Object.fromEntries(Object.entries(this.instances).map(([id, crawler]) => [id, crawler.getStatus()]));\n      return status;\n    },\n    destroy() {\n      if (this.autoMountObserver) this.autoMountObserver.disconnect();\n      if (this.pointerMoveHandler) window.removeEventListener('pointermove', this.pointerMoveHandler);\n      if (this.pointerDownHandler) window.removeEventListener('pointerdown', this.pointerDownHandler);\n      if (this.scrollHandler) {\n        window.removeEventListener('scroll', this.scrollHandler, { passive: true });\n        document.removeEventListener('scroll', this.scrollHandler, { passive: true, capture: true });\n      }\n      if(this.pendingScrollRaf)cancelAnimationFrame(this.pendingScrollRaf);for(const crawler of this.pendingScrollCrawlers||[])if(crawler.canvas)crawler.canvas.style.transform='';if(this.pendingScrollCrawlers)this.pendingScrollCrawlers.clear();\n      if (this.floatingToolbar && this.floatingToolbar.parentNode) this.floatingToolbar.parentNode.removeChild(this.floatingToolbar);\n      for (const crawler of Object.values(this.instances)) crawler.destroy();\n      if (window[GLOBAL_KEY] === api) delete window[GLOBAL_KEY];\n      if (window.SiftPip === api) delete window.SiftPip;\n      if (window[INSTANCE_KEY] === api) delete window[INSTANCE_KEY];\n    }\n  };\n  for (const id of ['pip', 'mote', 'rook']) manager.instances[id] = new ProceduralCrawler(id, manager);\n  // One global pointer listener gives each crawler the same position and velocity sample.\n  manager.pointerMoveHandler = event => {\n    for (const crawler of Object.values(manager.instances)) crawler.onPointerMove(event);\n  };\n  window.addEventListener('pointermove', manager.pointerMoveHandler, { passive: true });\n  manager.pointerDownHandler = event => { for (const crawler of Object.values(manager.instances)) crawler.onPointerDown(event); };\n  window.addEventListener('pointerdown', manager.pointerDownHandler, { passive: true });\n  manager.scrollHandler = event => manager.handlePageScroll(event);\n  window.addEventListener('scroll', manager.scrollHandler, { passive: true });\n  document.addEventListener('scroll', manager.scrollHandler, { passive: true, capture: true });\n  const scrollRoot = document.querySelector('main[role=main]') || document.querySelector('[role=main]') || document.querySelector('main');\n  const scrollSeed = document.querySelector('main[role=main] a[href*=\"/p/\"],main[role=main] a[href*=\"/reel/\"],[role=main] a[href*=\"/p/\"],[role=main] a[href*=\"/reel/\"]') || scrollRoot;\n  if (scrollSeed) {\n    let node = scrollSeed;\n    while (node && node !== document.body && node !== document.documentElement) {\n      try { const overflow = getComputedStyle(node).overflowY; if (/(auto|scroll|overlay)/i.test(overflow)) manager.scrollOffsets.set(node, { x: Number(node.scrollLeft) || 0, y: Number(node.scrollTop) || 0 }); } catch (_) {}\n      node = node.parentElement;\n    }\n  }\n  const instance = manager.instances.pip;\n  const api = {\n    startTask: label => manager.startTask(label),\n    finishTask: () => manager.finishTask(),\n    scanTarget: (x, y, meta) => manager.scanTarget(x, y, meta),\n    scanElement: (element, label, options) => manager.scanElement(element, label, options),\n    scanAmbient: (element, label) => manager.scanAmbient(element, label),\n    scanSavedGrid: (limit, force) => manager.scanSavedGrid(limit || 8, !!force),\n    mountToggle: headerElement => manager.mountToggle(headerElement),\n    setEnabled: value => manager.setEnabled(value),\n    setCharacterEnabled: (id, value) => manager.setCharacterEnabled(id, value),\n    toggle: id => manager.toggle(id),\n    setCursorFollow: value => manager.setCursorFollow(value),\n    toggleCursorFollow: () => manager.setCursorFollow(!manager.cursorFollowEnabled),\n    setCharacter: id => manager.setCharacter(id),\n    setVisualStyle: style => manager.setVisualStyle(style),\n    setCustomColour: (key, value) => manager.setCustomColour(key, value),\n    getStatus: () => manager.getStatus(),\n    // Developer-only hook used by the Sync Lab preview. Not part of the normal UI.\n    setDevTuning: tuning => manager.setDevTuning(tuning),\n    destroy: () => manager.destroy()\n  };\n  window[GLOBAL_KEY] = api;\n  window.SiftPip = api;\n  window[INSTANCE_KEY] = api;\n\n  const autoMount = () => {\n    if (manager.isInstagramSavedPage()) {\n      manager.mountFloatingToolbar();\n      if (manager.autoMountObserver) manager.autoMountObserver.disconnect();\n      manager.autoMountObserver = null;\n      return true;\n    }\n    const host = document.querySelector('.igs-header-actions, .igs-header, .library-header-actions, .library-header, .top-right, .topbar-actions, .topbar, #app-header');\n    if (!host) return false;\n    api.mountToggle(host);\n    if (manager.autoMountObserver) manager.autoMountObserver.disconnect();\n    manager.autoMountObserver = null;\n    return true;\n  };\n  const beginAutoMount = () => {\n    if (autoMount() || typeof MutationObserver === 'undefined') return;\n    manager.autoMountObserver = new MutationObserver(() => autoMount());\n    manager.autoMountObserver.observe(document.documentElement, { childList: true, subtree: true });\n  };\n  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', beginAutoMount, { once: true });\n  else beginAutoMount();\n})();\n\n\n</script>\n<script>\n(() => {\n  'use strict';\n  const node = document.getElementById('preview-data');\n  let token = '';\n  try { token = JSON.parse(node?.textContent || '{}').manualMoveToken || ''; } catch (_) {}\n  const crawler = window.IGSavedCrawler;\n  if (!crawler) return;\n\n  window.addEventListener('message', event => {\n    const message = event.data;\n    if (event.source !== window.opener || !message || message.token !== token) return;\n    if (message.type === 'IGSS_CRAWLER_START') crawler.startTask(message.label || 'SAVED FEED SCAN');\n    else if (message.type === 'IGSS_CRAWLER_FINISH') crawler.finishTask();\n    else if (message.type === 'IGSS_CRAWLER_SCAN') {\n      const sourceW = Number(message.viewportWidth) || innerWidth;\n      const sourceH = Number(message.viewportHeight) || innerHeight;\n      const sx = innerWidth / Math.max(1, sourceW), sy = innerHeight / Math.max(1, sourceH);\n      const sourceRect = message.rect || null;\n      const scaledRect = sourceRect ? { left: sourceRect.left * sx, top: sourceRect.top * sy, width: sourceRect.width * sx, height: sourceRect.height * sy,\n        right: (sourceRect.left + sourceRect.width) * sx, bottom: (sourceRect.top + sourceRect.height) * sy } : null;\n      crawler.scanTarget(Number(message.x) * sx, Number(message.y) * sy, {\n        label: message.label || 'SAVED ITEM', kind: message.kind || 'image', rect: scaledRect,\n        focusU: message.focusU, focusV: message.focusV, savedGrid: true\n      });\n    }\n  });\n\n  const scanVisibleLibraryNodes = () => {\n    if (typeof crawler.scanSavedGrid === 'function') { crawler.scanSavedGrid(8); return; }\n    const candidates = [...document.querySelectorAll('.posts-grid .post-card, .recent-row .recent-item')];\n    let count = 0;\n    for (const card of candidates) {\n      if (count >= 8) break;\n      const element = card.querySelector('.post-cover,.recent-image,img,video') || card;\n      const rect = element.getBoundingClientRect();\n      if (rect.width < 64 || rect.height < 64 || rect.bottom < 0 || rect.top > innerHeight || rect.right < innerWidth * .16 || rect.left > innerWidth * .90) continue;\n      const label = card.querySelector('.recent-user, .post-user')?.textContent?.trim() || 'SAVED IMAGE';\n      crawler.scanElement(element, label, { kind: 'image', savedGrid: true, focusU: .43, focusV: .42 });\n      count++;\n    }\n  };\n\n  let scanScheduled = false;\n  let scanTimer = 0;\n  const scheduleScan = () => {\n    if (scanScheduled) return;\n    scanScheduled = true;\n    window.clearTimeout(scanTimer);\n    scanTimer = window.setTimeout(() => requestAnimationFrame(() => {\n      scanScheduled = false;\n      scanVisibleLibraryNodes();\n    }), 420);\n  };\n  const contentRoot = document.querySelector('.posts-grid') || document.querySelector('.recent-row');\n  if (contentRoot && typeof MutationObserver !== 'undefined') {\n    const observer = new MutationObserver(scheduleScan);\n    observer.observe(contentRoot, { childList: true });\n  }\n  window.addEventListener('scroll', scheduleScan, { passive: true });\n  const topRight = document.querySelector('.top-right');\n  if (topRight) crawler.mountToggle(topRight);\n  setTimeout(scheduleScan, 450);\n})();\n</script>\n<script>\n\n(() => {\n  'use strict';\n  const api = window.IGSavedCrawler;\n  if (!api) return;\n  const $ = id => document.getElementById(id);\n  const panel = $('sift-sync-lab'), open = $('sift-sync-open');\n  const dimmer = document.createElement('div');\n  dimmer.id = 'sift-sync-dim';\n  dimmer.setAttribute('aria-hidden','true');\n  dimmer.style.cssText = 'position:fixed;inset:0;z-index:999998;pointer-events:none;background:rgba(2,4,7,.48);opacity:0;visibility:hidden;transition:opacity .65s ease,visibility .65s ease';\n  document.body.appendChild(dimmer);\n  function setPageDimming(on){dimmer.style.visibility=on?'visible':'hidden';dimmer.style.opacity=on?'1':'0';}\n  const canvas = document.createElement('canvas');\n  canvas.id = 'sift-sync-echo-canvas';\n  canvas.setAttribute('aria-hidden','true');\n  canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:1000006;pointer-events:none;background:transparent';\n  document.body.appendChild(canvas);\n  const ctx = canvas.getContext('2d', { alpha:true, desynchronized:true });\n  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));\n  const lerp=(a,b,t)=>a+(b-a)*t;\n  const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};\n  const rand=(a,b)=>a+Math.random()*(b-a);\n  const TAU=Math.PI*2;\n  const PALETTE={red:'#ff4052',white:'#f0f3ed',cyan:'#56e5f5',blue:'#56e5f5',yellow:'#9be75a',lime:'#d6ed62',ink:'#05070A',muted:'#a1a1aa'};\n  const BASE={pip:PALETTE.white,mote:PALETTE.white,rook:PALETTE.white};\n  const state={\n    speed:1.9,intensity:1.55,forageRate:1.15,density:1.35,cycle:3.2,showBounds:true,autoSpawn:true,\n    realText:true,synthetic:true,trackingFrames:true,consume:true,forageVisible:true,trails:true,\n    running:false,imageFocusOnly:false,startedAt:0,nextFeedAt:0,sequence:0,\n    fragments:[],pulses:[],particles:[],raf:0,lastFrame:0,metricsAt:0,\n    firstSyncPlayed:false,cycleCount:0,externalTask:false,lastCompanionRead:0\n  };\n  let width=innerWidth,height=innerHeight,dpr=1;\n  let companionCache=[];\n  let companionColours={...BASE};\n  function resize(){dpr=Math.min(devicePixelRatio||1,1.6);width=innerWidth;height=innerHeight;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);canvas.style.width=width+'px';canvas.style.height=height+'px';ctx.setTransform(dpr,0,0,dpr,0,0);}\n  addEventListener('resize',resize,{passive:true});resize();\n  function activeIds(){const s=getStatus();return ['pip','mote','rook'].filter(id=>{const el=document.querySelector('[data-lab-character=\"'+id+'\"]');return el?!!el.checked:!!s.companions?.[id]?.enabled;});}\n  function getStatus(){try{return api.getStatus()||{};}catch(_){return {};}}\n  function updateCompanionCache(force=false){\n    const t=performance.now();if(!force&&t-state.lastCompanionRead<110)return;state.lastCompanionRead=t;\n    const s=getStatus();\n    companionCache=activeIds().map(id=>{const info=s.companions?.[id]||{};const colour=info.colours?.primary||BASE[id]||'#f1f3ed';companionColours[id]=colour;return {id,position:info.headPosition||null,colour};}).filter(x=>x.position);\n  }\n  function getCompanionColour(id){return PALETTE.white;}\n  function liveCompanions(){return companionCache;}\n  function nearestCompanion(x,y){let best=null,dist=Infinity;for(const c of companionCache){const d=Math.hypot(c.position.x-x,c.position.y-y);if(d<dist){dist=d;best=c;}}return best;}\n  function setStatus(label,detail){const a=$('lab-state'),b=$('lab-detail');if(a)a.textContent=label;if(b)b.textContent=detail;refreshMetrics();}\n  function refreshMetrics(){const el=$('lab-metrics');if(!el)return;const s=getStatus();el.textContent=(s.activeCount||0)+' active companions · '+state.fragments.length+' tracked frames · '+state.particles.length+' data signals · '+(s.cursorFollowEnabled?(s.cursorSeen?'follow tracking':'waiting for pointer'):'follow off')+' · '+(state.running?'sync harvest':'continuous foraging');}\n  function updateControls(){\n    if(!$('lab-speed'))return;\n    state.speed=Number($('lab-speed').value);state.intensity=Number($('lab-intensity').value);state.forageRate=Number($('lab-forage-rate').value);state.density=Number($('lab-density').value);state.cycle=Number($('lab-cycle').value);\n    state.showBounds=$('lab-show-bounds').checked;state.autoSpawn=$('lab-auto-spawn').checked;state.realText=$('lab-real-text').checked;state.synthetic=$('lab-synthetic').checked;state.trackingFrames=$('lab-organic').checked;state.consume=$('lab-consume').checked;state.forageVisible=$('lab-forage-visible').checked;state.trails=$('lab-trails').checked;\n    $('lab-speed-value').textContent=state.speed.toFixed(1)+'×';$('lab-intensity-value').textContent=state.intensity.toFixed(2)+'×';$('lab-forage-rate-value').textContent=state.forageRate.toFixed(2)+'×';$('lab-density-value').textContent=state.density.toFixed(1)+'×';$('lab-cycle-value').textContent=state.cycle.toFixed(1)+'s';\n    api.setDevTuning({speedMultiplier:state.running?state.speed:1,visualIntensity:state.intensity,forageRateMultiplier:state.forageRate});\n  }\n  function syncTogglesFromCore(){const s=getStatus();for(const id of ['pip','mote','rook']){const input=document.querySelector('[data-lab-character=\"'+id+'\"]');if(input)input.checked=!!s.companions?.[id]?.enabled;}const follow=$('lab-follow');if(follow)follow.checked=!!s.cursorFollowEnabled;}\n  function ensureActive(){let ids=activeIds();if(!ids.length&&panel){const pip=document.querySelector('[data-lab-character=\"pip\"]');if(pip){pip.checked=true;api.setCharacterEnabled('pip',true);ids=['pip'];}}return ids;}\n  const thumbnailSelector='.recent-image,.post-cover';\n  const tagPool=['PORTRAIT','OBJECT','LANDSCAPE','DETAIL','TEXTURE','STREET','INTERIOR','LIGHT','MOTION','ARCHIVE','STUDY','REFERENCE'];\n  function ensureDemoThumbnails(){\n    if(document.querySelector(thumbnailSelector))return;\n    const grid=$('posts-grid');if(!grid||grid.querySelector('[data-sift-demo-thumbnail]'))return;\n    const samples=[\n      ['FORM_ARCHIVE','Architectural study / hard light','arch'],\n      ['SOFT_STUDIES','Botanical detail / natural texture','botanic'],\n      ['OBJECT_INDEX','Sculptural object / material study','object'],\n      ['AFTER_IMAGE','Coastal frame / open horizon','coast'],\n      ['CITY_FRAMES','Urban geometry / concrete','city'],\n      ['STILL_ROOM','Interior light / quiet composition','room']\n    ];\n    grid.innerHTML=samples.map((item,i)=>`<article class=\"post-card\" data-sift-demo-thumbnail=\"${i}\"><div class=\"post-cover sift-demo-thumb art-${item[2]}\"><span class=\"sift-demo-stamp\">SAVED FRAME · ${String(i+1).padStart(2,'0')}</span><span class=\"sift-demo-symbol\">${['◇','⌁','□','∿','╱','○'][i]}</span></div><div class=\"post-meta\"><div><div class=\"post-user\">@${item[0].toLowerCase()}</div><div class=\"post-caption\">${item[1]}</div></div><span class=\"post-caption\">${String(i+1).padStart(2,'0')}</span></div></article>`).join('');\n    const heading=$('posts-heading'),note=$('posts-note');if(heading)heading.textContent='Saved-image preview field';if(note)note.textContent='Sample thumbnails for Sync Lab testing · not saved posts';\n  }\n\n  function visibleThumbnails(){\n    let nodes=[...document.querySelectorAll(thumbnailSelector)];\n    if(!nodes.length)nodes=[...document.querySelectorAll('.cover-cell')];\n    if(!nodes.length&&/instagram\\.com$/i.test(location.hostname)){\n      const links=[...document.querySelectorAll('main a[href*=\"/p/\"] img,main a[href*=\"/reel/\"] img,main a[href*=\"/tv/\"] img,[role=main] a[href*=\"/p/\"] img,[role=main] a[href*=\"/reel/\"] img,[role=main] a[href*=\"/tv/\"] img')];\n      nodes=links.map(img=>img.closest('a[href*=\"/p/\"],a[href*=\"/reel/\"],a[href*=\"/tv/\"]')||img);\n    }\n    return nodes.filter(el=>{\n      if(el.closest('#sift-sync-lab,#sift-sync-open,#sift-sync-dim,#sift-sync-echo-canvas,[data-sift-crawler-ui],.sift-companion-popover'))return false;\n      const media=el.querySelector?.('img,video')||el;const r=media.getBoundingClientRect(),cs=getComputedStyle(media);\n      return r.width>72&&r.height>72&&r.bottom>0&&r.top<height&&r.right>0&&r.left<width&&cs.display!=='none'&&cs.visibility!=='hidden'&&Number(cs.opacity)>.05;\n    }).slice(0,36);\n  }\n  function makeOcrTarget(container,index=0,synthetic=false){\n    if(!container)return null;\n    const media=container.querySelector('img,video')||container;\n    const r=media.getBoundingClientRect();if(r.width<70||r.height<70)return null;\n    const card=container.closest('.recent-item,.post-card,.collection-card')||container.parentElement;\n    const user=(card?.querySelector('.recent-user,.post-user,.collection-name')?.textContent||'saved-frame').replace(/^@/,'').trim().slice(0,9).replace(/\\s+/g,'_').toUpperCase();\n    const caption=(card?.querySelector('.recent-caption,.post-caption,.collection-sub')?.textContent||'').trim();\n    const candidate=caption.split(/[\\s,.;|/]+/).find(x=>x.length>3&&!x.startsWith('@'))||tagPool[Math.floor(rand(0,tagPool.length))];\n    const tag=(candidate.replace(/[^a-z0-9_-]/gi,'').slice(0,8)||tagPool[Math.floor(rand(0,tagPool.length))]).toUpperCase();\n    const frame=Math.floor(rand(10,99)).toString(16).toUpperCase();\n    const tokens=[`FRAME ${frame}`,`@${user}`,`TAG:${tag}`,`CONF ${Math.floor(rand(92,100))}%`];\n    const w=clamp(r.width*rand(.70,.84),112,164),h=clamp(r.height*.205,40,48);\n    const left=clamp(rand(r.width*.04,r.width*.15),3,Math.max(3,r.width-w-3));\n    const top=clamp(rand(r.height*.20,r.height*.66),3,Math.max(3,r.height-h-3));\n    const rel={x:left/Math.max(1,r.width),y:top/Math.max(1,r.height),w:w/Math.max(1,r.width),h:h/Math.max(1,r.height)};\n    return {el:media,rel,x:r.left+left+w/2,y:r.top+top+h/2,w,h,label:tokens.join('  '),tokens,type:'IMAGE OCR',synthetic:!!synthetic,image:true,rect:{left:r.left+left,top:r.top+top,width:w,height:h}};\n  }\n  function collectTargets(){\n    if(!state.realText)return [];\n    const out=[];let index=0;\n    for(const container of visibleThumbnails()){\n      const t=makeOcrTarget(container,index++,false);if(t)out.push(t);\n      if(out.length>=14)break;\n    }\n    return out;\n  }\n  function makeSynthetic(anchorTarget=null){\n    const containers=visibleThumbnails();\n    let container=anchorTarget?.el||null;\n    if(container&&container.tagName==='IMG')container=container.closest('.recent-image,.post-cover,.cover-cell')||container;\n    if(!container&&containers.length)container=containers[Math.floor(rand(0,containers.length))];\n    if(container){\n      const target=makeOcrTarget(container,Math.floor(rand(0,99)),true);\n      if(target){target.tokens=[`NODE ${Math.floor(rand(100,999))}`,`PIX ${Math.floor(rand(10,99))}%`,`TAG:${tagPool[Math.floor(rand(0,tagPool.length))]}`,`IDX ${Math.floor(rand(1000,9999)).toString(16).toUpperCase()}`];target.label=target.tokens.join('  ');target.type='SYNTH OCR';return target;}\n    }\n    // Last-resort fallback is constrained to the saved-post grid, never the full viewport.\n    const root=document.querySelector('.posts-grid,.recent-row,.collections-grid')||document.querySelector('main[role=main]')||document.querySelector('[role=main]')||document.querySelector('main');\n    const raw=root?.getBoundingClientRect();const r=raw?{left:Math.max(18,raw.left),right:Math.min(width-18,raw.right),top:Math.max(52,raw.top),bottom:Math.min(height-44,raw.bottom)}:null;\n    const x=r&&r.right-r.left>80?rand(r.left+24,r.right-24):width*.52;\n    const y=r&&r.bottom-r.top>80?rand(r.top+24,r.bottom-24):height*.58;\n    const tokens=[`NODE ${Math.floor(rand(100,999))}`,`PIX ${Math.floor(rand(10,99))}%`,`TAG:${tagPool[Math.floor(rand(0,tagPool.length))]}`,`IDX ${Math.floor(rand(1000,9999)).toString(16).toUpperCase()}`];\n    return {el:root||null,x,y,w:128,h:44,label:tokens.join('  '),tokens,type:'SYNTH OCR',synthetic:true,image:true,rel:r&&r.width>80?{x:(x-64-r.left)/r.width,y:(y-22-r.top)/r.height,w:128/r.width,h:44/r.height}:null,rect:null};\n  }\n  function spawnFragment(target, colour){\n    const now=performance.now(),id='F'+Math.floor(rand(100,9999)).toString(16).toUpperCase();\n    const f={id,targetEl:target.el||null,synthetic:!!target.synthetic,x:target.x,y:target.y,baseX:target.x,baseY:target.y,w:target.w,h:target.h,label:target.label,tokens:target.tokens||String(target.label||'').split(/\\s{2,}/),type:target.type,rel:target.rel||null,colour:PALETTE.yellow,born:now,life:state.cycle*1000+2600,phase:rand(0,TAU),flow:rand(0,TAU),trail:[],particlesMade:false,seed:rand(0,1000),feedId:null};\n    if(target.el){f.feedId=api.scanElement(target.el,target.label.slice(0,36));}\n    else {f.feedId=api.scanTarget(target.x,target.y,{label:target.label,kind:'text',rect:{left:target.x-target.w/2,top:target.y-target.h/2,width:target.w,height:target.h}});}\n    state.fragments.push(f);if(state.fragments.length>6)state.fragments.splice(0,state.fragments.length-6);\n    state.pulses.push({x:f.x,y:f.y,colour:f.colour,born:now,life:900,radius:6});\n    return f;\n  }\n  function emitDataBurst(count){\n    const ids=ensureActive(),targets=collectTargets();\n    const occupied=new Set(state.fragments.map(f=>f.targetEl).filter(el=>el&&el.isConnected));\n    const available=targets.filter(t=>t.el&&!occupied.has(t.el)).sort(()=>Math.random()-.5);\n    let made=0;\n    const amount=Math.min(available.length,Math.max(1,Math.round(count)));\n    for(let i=0;i<amount;i++){\n      const anchor=available[i];\n      const target=state.synthetic&&Math.random()<.34?makeSynthetic(anchor):anchor;\n      spawnFragment(target,PALETTE.yellow);made++;\n    }\n    // If the page genuinely has no saved media, retain a restrained synthetic field in the grid area.\n    if((!targets.length||made<Math.max(1,Math.round(count*.55)))&&state.synthetic&&state.fragments.length<5){\n      const fill=Math.min(2,Math.max(1,Math.round(count*.55)));\n      for(let i=0;i<fill;i++)spawnFragment(makeSynthetic(),PALETTE.yellow);\n    }\n    refreshMetrics();\n  }\n  function addParticle(f,count=6){\n    const target=nearestCompanion(f.x,f.y);const to=target?.position||{x:width*.5,y:height*.5};\n    for(let i=0;i<count;i++)state.particles.push({x:f.x+rand(-f.w*.32,f.w*.32),y:f.y+rand(-f.h*.3,f.h*.3),toId:target?.id||null,toX:to.x,toY:to.y,born:performance.now()+i*34,life:rand(760,1450),colour:i%4===0?PALETTE.blue:PALETTE.yellow,glyph:['·','/','+','0','1','x','□','○'][Math.floor(rand(0,8))],seed:rand(0,100)});\n    if(state.particles.length>190)state.particles.splice(0,state.particles.length-190);\n  }\n  function emitForageBurst(count=8){\n    const sources=state.fragments.length?state.fragments:[spawnFragment(makeSynthetic(),PALETTE.yellow)];\n    const companions=liveCompanions();if(!companions.length)return;\n    const now=performance.now();\n    for(let i=0;i<Math.min(28,count);i++){\n      const source=sources[i%sources.length],target=companions[i%companions.length];\n      const x=source.x+rand(-source.w*.38,source.w*.38),y=source.y+rand(-source.h*.35,source.h*.35);\n      state.particles.push({x,y,toId:target.id,toX:target.position.x,toY:target.position.y,born:now+i*38,life:rand(760,1450),colour:[PALETTE.cyan,PALETTE.yellow,PALETTE.white,PALETTE.red][i%4],glyph:['·','+','/','0','1','□'][Math.floor(rand(0,6))],seed:rand(0,100)});\n    }\n    if(state.particles.length>220)state.particles.splice(0,state.particles.length-220);\n    ensureFrame();refreshMetrics();\n  }\n  function startSync(first=true,apiAlreadyStarted=false,external=false){\n    ensureActive();state.sequence++;const seq=state.sequence;state.running=true;state.externalTask=!!external;setPageDimming(true);state.startedAt=performance.now();state.nextFeedAt=0;state.cycleCount=0;state.fragments=[];state.pulses=[];state.particles=[];\n    updateControls();state.imageFocusOnly=true;api.setDevTuning({speedMultiplier:state.speed,visualIntensity:state.intensity,imageFocusOnly:true,forageRateMultiplier:state.forageRate});if(!apiAlreadyStarted)api.startTask(first?'IMAGE HARVEST / FIRST SYNC':'IMAGE HARVEST / RESCAN');state.firstSyncPlayed=state.firstSyncPlayed||first;\n    setStatus(first?'FIRST SYNC / IMAGE ACQUISITION':'RESCAN / IMAGE HARVEST','The companions are foraging continuously. Sync intensifies image acquisition, square tracking frames and OCR-style token reading.');\n    const targets=collectTargets();\n    const seedCount=Math.max(2,Math.min(3,targets.length||2));\n    for(let i=0;i<seedCount;i++){\n      const target=targets[i]||makeSynthetic(targets[i%Math.max(1,targets.length)]||null);\n      const f=spawnFragment(target,PALETTE.yellow);\n      state.pulses.push({x:f.x,y:f.y,colour:i%2?PALETTE.white:PALETTE.yellow,born:performance.now(),life:1050,radius:4,spawn:true});\n    }\n    emitForageBurst(15);feedLoop(seq);if(!state.raf)state.raf=requestAnimationFrame(frame);\n  }\n  function feedLoop(seq){\n    if(!state.running||seq!==state.sequence)return;\n    const t=performance.now();\n    if(t>=state.nextFeedAt){\n      emitDataBurst(Math.max(2,Math.round(state.density*.62)));\n      emitForageBurst(Math.max(3,Math.round(state.forageRate*3.2)));\n      state.nextFeedAt=t+(state.externalTask?clamp(1540/state.density,980,1750):clamp(1080/state.density,320,1080));\n    }\n    if(!state.externalTask&&t-state.startedAt>18000){stopSync(false);return;}\n    setTimeout(()=>feedLoop(seq),state.externalTask?220:85);\n  }\n  function stopSync(clear=false,apiAlreadyFinished=false){\n    state.running=false;state.externalTask=false;state.sequence++;\n    if(!apiAlreadyFinished)api.finishTask();\n    state.imageFocusOnly=false;\n    api.setDevTuning({speedMultiplier:1,visualIntensity:state.intensity,imageFocusOnly:false,forageRateMultiplier:state.forageRate});\n    setTimeout(()=>{if(!state.running)setPageDimming(false);},clear?0:850);\n    if(clear){state.fragments=[];state.pulses=[];state.particles=[];}\n    setStatus('RESTORE / SETTLING','The data veil is clearing. Continuous companion foraging remains active; tracked frames and trails gently decay.');\n    if(!state.raf&&(!clear&&(state.fragments.length||state.particles.length)))state.raf=requestAnimationFrame(frame);\n  }\n  function fragmentGeometry(f,now){\n    let x=f.x,y=f.y,w=f.w,h=f.h;\n    if(f.targetEl?.isConnected){const r=f.targetEl.getBoundingClientRect();if(r.width>4&&r.height>4){if(f.rel){x=r.left+r.width*(f.rel.x+f.rel.w*.5);y=r.top+r.height*(f.rel.y+f.rel.h*.5);w=clamp(r.width*f.rel.w,52,260);h=clamp(r.height*f.rel.h,14,32);}else{x=r.left+r.width/2;y=r.top+r.height/2;w=clamp(r.width,30,260);h=clamp(r.height,16,50);}f.x=lerp(f.x,x,.26);f.y=lerp(f.y,y,.26);f.w=lerp(f.w,w,.26);f.h=lerp(f.h,h,.26);}}\n    const wobble=state.organic?1+Math.sin(now*.0024+f.phase)*.035:1;\n    return {x:f.x+Math.sin(now*.0016+f.phase)*2.2,y:f.y+Math.cos(now*.0019+f.phase)*2.1,w:f.w,h:f.h,wobble};\n  }\n  function fragmentProgress(f,now){const age=now-f.born,appear=360,consume=state.cycle*310,hold=260,restore=state.cycle*500;const start=appear;const eat=smooth((age-start)/consume);const restoreP=smooth((age-start-consume-hold)/restore);return {age,eat,restore:restoreP,mask:state.consume?eat*(1-restoreP):0,fade:clamp(Math.min(age/260,(f.life-age)/900),0,1),done:age>appear+consume+hold+restore+1550};}\n  function drawTrackingFrame(f,g,p,now){\n    const l=g.x-g.w*.5-5,t=g.y-g.h*.5-5,r=g.x+g.w*.5+5,b=g.y+g.h*.5+5;\n    const pulse=1+Math.sin(now*.002+f.phase)*.018,ox=(r-l)*(pulse-1)*.5,oy=(b-t)*(pulse-1)*.5;\n    const L=l-ox,T=t-oy,R=r+ox,B=b+oy,cut=clamp(Math.min(R-L,B-T)*.17,5,11);\n    ctx.save();ctx.globalAlpha=p.fade*state.intensity;ctx.strokeStyle=PALETTE.white;ctx.lineWidth=.72;ctx.shadowColor=PALETTE.cyan;ctx.shadowBlur=3;\n    ctx.beginPath();\n    ctx.moveTo(L,T+cut);ctx.lineTo(L,T);ctx.lineTo(L+cut,T);\n    ctx.moveTo(R-cut,T);ctx.lineTo(R,T);ctx.lineTo(R,T+cut);\n    ctx.moveTo(R,B-cut);ctx.lineTo(R,B);ctx.lineTo(R-cut,B);\n    ctx.moveTo(L+cut,B);ctx.lineTo(L,B);ctx.lineTo(L,B-cut);ctx.stroke();\n    ctx.shadowBlur=0;ctx.strokeStyle=PALETTE.cyan;ctx.globalAlpha*=.5;ctx.setLineDash([2,3]);ctx.strokeRect(L+4,T+4,Math.max(2,R-L-8),Math.max(2,B-T-8));ctx.setLineDash([]);\n    const sx=L+((now*.00022+f.phase)%1)*(R-L);ctx.globalAlpha=p.fade*.74;ctx.strokeStyle=PALETTE.yellow;ctx.beginPath();ctx.moveTo(sx,T-3);ctx.lineTo(sx,B+3);ctx.stroke();\n    const marks=[[L,T],[R,T],[R,B],[L,B]];for(let i=0;i<marks.length;i++){ctx.fillStyle=i===1?PALETTE.cyan:PALETTE.yellow;ctx.fillRect(marks[i][0]-1.25,marks[i][1]-1.25,2.5,2.5);}\n    ctx.restore();\n  }\n  function drawCrosshair(x,y,size=3,colour=PALETTE.yellow,alpha=.8){ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=colour;ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(x-size,y);ctx.lineTo(x+size,y);ctx.moveTo(x,y-size);ctx.lineTo(x,y+size);ctx.stroke();ctx.fillStyle=PALETTE.white;ctx.fillRect(x-.7,y-.7,1.4,1.4);ctx.restore();}\n  function drawBox(f,g,p,now){\n    const l=g.x-g.w/2,t=g.y-g.h/2,r=g.x+g.w/2,b=g.y+g.h/2;const cut=clamp(Math.min(g.w,g.h)*.22,4,9);ctx.save();ctx.globalAlpha=p.fade*state.intensity;\n    // Small translucent OCR card floats directly over each saved-image preview.\n    ctx.fillStyle='rgba(3,6,10,.84)';ctx.fillRect(l,t,g.w,g.h);ctx.strokeStyle=PALETTE.white;ctx.lineWidth=.68;ctx.strokeRect(l,t,g.w,g.h);\n    const corners=[[l,t,1,1],[r,t,-1,1],[l,b,1,-1],[r,b,-1,-1]];ctx.lineWidth=1.15;for(const [x,y,sx,sy] of corners){ctx.beginPath();ctx.moveTo(x+sx*cut,y);ctx.lineTo(x,y);ctx.lineTo(x,y+sy*cut);ctx.stroke();}\n    ctx.font='6px ui-monospace,SFMono-Regular,Consolas,monospace';ctx.textBaseline='top';ctx.fillStyle=PALETTE.yellow;ctx.fillText('OCR / IMAGE NODE',l+5,t+3,g.w*.62);\n    ctx.fillStyle='rgba(255,255,255,.66)';ctx.textAlign='right';ctx.fillText(f.id,l+g.w-5,t+3);ctx.textAlign='left';\n    const tokens=(f.tokens&&f.tokens.length?f.tokens:['FRAME 00','@SAVED','TAG:OBJECT','CONF 96%']).slice(0,4);const active=Math.floor(now/145+f.seed)%tokens.length;\n    const rowY=[t+15,t+29],colX=[l+5,l+g.w*.53];\n    tokens.forEach((token,i)=>{\n      const row=i<2?0:1,col=i%2,x=colX[col],y=rowY[row],text=String(token).slice(0,15);ctx.font='6.7px ui-monospace,SFMono-Regular,Consolas,monospace';const chipW=Math.min(g.w*.43,ctx.measureText(text).width+8),chipH=9;\n      const hot=i===active,accent=(i+Math.floor(now/290))%4===0?PALETTE.blue:PALETTE.yellow;\n      if(hot){ctx.fillStyle=accent;ctx.fillRect(x-2,y-1,chipW,chipH);ctx.fillStyle='#05080D';}\n      else {ctx.fillStyle=i%2===0?PALETTE.white:'rgba(255,255,255,.66)';if(i===1)ctx.fillStyle=PALETTE.blue;}\n      ctx.fillText(text,x,y,g.w*.46);\n    });\n    // A narrow reading sweep crosses the OCR card; consumption reveals the image again.\n    const sweep=g.w*p.mask;if(p.mask>0){ctx.save();ctx.beginPath();ctx.rect(l,t,sweep,g.h);ctx.clip();ctx.fillStyle='rgba(155,231,90,.20)';ctx.fillRect(l,t,sweep,g.h);ctx.fillStyle='rgba(3,6,10,.38)';ctx.fillRect(l,t,sweep,g.h);ctx.restore();ctx.strokeStyle=PALETTE.yellow;ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(l+sweep,t-2);ctx.lineTo(l+sweep,b+2);ctx.stroke();}\n    const sx=l+((now*.00028+f.phase)%1)*g.w;ctx.globalAlpha=p.fade*.5;ctx.strokeStyle=PALETTE.blue;ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(sx,t-2);ctx.lineTo(sx,b+2);ctx.stroke();\n    drawCrosshair(l,t,3,PALETTE.white,p.fade*.82);drawCrosshair(r,b,3,PALETTE.yellow,p.fade*.75);\n    ctx.restore();\n  }\n  function drawTrails(f,p){if(!state.trails||f.trail.length<2)return;ctx.save();ctx.lineCap='round';ctx.lineJoin='round';for(let i=1;i<f.trail.length;i++){const a=f.trail[i-1],b=f.trail[i],fade=i/f.trail.length;ctx.globalAlpha=p.fade*.24*fade;ctx.strokeStyle=PALETTE.white;ctx.lineWidth=.55+fade*.7;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo((a.x+b.x)/2+Math.sin(i*.8+f.phase)*4,(a.y+b.y)/2+Math.cos(i*.6+f.phase)*4,b.x,b.y);ctx.stroke();}ctx.restore();}\n  function addConsumedParticles(f){if(f.particlesMade||!state.consume)return;f.particlesMade=true;addParticle(f,Math.round(rand(5,9)));}\n  function drawParticle(p,now){const age=now-p.born;if(age<0||age>p.life)return;const t=smooth(age/p.life);let target=p.toId?liveCompanions().find(c=>c.id===p.toId)?.position:null;target=target||{x:p.toX,y:p.toY};const x=lerp(p.x,target.x,t),y=lerp(p.y,target.y,t)-Math.sin(t*Math.PI)*22;ctx.save();ctx.globalAlpha=(1-t)*.88;ctx.fillStyle=p.colour;ctx.shadowColor=p.colour;ctx.shadowBlur=8;ctx.font='10px ui-monospace,monospace';ctx.fillText(p.glyph,x,y);ctx.restore();}\n  function drawPulse(p,now){const t=clamp((now-p.born)/p.life,0,1);ctx.save();ctx.globalAlpha=(1-t)*.55;ctx.strokeStyle=p.colour;ctx.lineWidth=p.spawn?1.0:.7;ctx.shadowColor=p.colour;ctx.shadowBlur=4;for(let k=0;k<(p.spawn?3:1);k++){const side=(p.radius+t*(p.spawn?34:18)+k*7)*2;ctx.strokeRect(p.x-side*.5,p.y-side*.5,side,side);}ctx.restore();}\n  function drawFieldLink(f,now,p){\n    const target=nearestCompanion(f.x,f.y);if(!target)return;const dx=target.position.x-f.x,dy=target.position.y-f.y,d=Math.hypot(dx,dy);if(d>420)return;\n    const side=target.position.x>=f.x?1:-1,startX=f.x+side*f.w*.38,startY=f.y,midX=startX+(target.position.x-startX)*.54,colour=(Math.floor(f.seed)%3===0)?PALETTE.blue:PALETTE.white;\n    ctx.save();ctx.globalAlpha=p.fade*(.22+.14*Math.sin(now*.004+f.phase));ctx.strokeStyle=colour;ctx.lineWidth=.62;ctx.setLineDash([2,3]);ctx.beginPath();ctx.moveTo(startX,startY);ctx.lineTo(midX,startY);ctx.lineTo(midX,target.position.y);ctx.lineTo(target.position.x,target.position.y);ctx.stroke();ctx.setLineDash([]);\n    const phase=(now*.00022+f.phase)%1,px=lerp(startX,target.position.x,phase),py=phase<.5?startY:lerp(startY,target.position.y,(phase-.5)*2);ctx.fillStyle=PALETTE.yellow;ctx.fillRect(px-1.25,py-1.25,2.5,2.5);drawCrosshair(target.position.x,target.position.y,3,PALETTE.blue,p.fade*.7);ctx.restore();\n  }\n  function draw(now){updateCompanionCache();ctx.clearRect(0,0,width,height);\n    // Retained signal trails first, so fresh blobs and text bounds sit visually above them.\n    for(const f of state.fragments){const p=fragmentProgress(f,now);if(p.done)continue;const g=fragmentGeometry(f,now);f.x=g.x;f.y=g.y;if(state.trails){f.trail.push({x:g.x+Math.sin(now*.002+f.phase)*3,y:g.y+Math.cos(now*.002+f.phase)*3});if(f.trail.length>24)f.trail.shift();}drawTrails(f,p);drawFieldLink(f,now,p);if(state.trackingFrames)drawTrackingFrame(f,g,p,now);if(state.showBounds)drawBox(f,g,p,now);if(p.mask>.74&&!f.particlesMade)addConsumedParticles(f);}\n    state.fragments=state.fragments.filter(f=>!fragmentProgress(f,now).done);\n    for(const p of state.pulses)drawPulse(p,now);state.pulses=state.pulses.filter(p=>now-p.born<p.life);\n    if(state.forageVisible)for(const p of state.particles)drawParticle(p,now);state.particles=state.particles.filter(p=>now-p.born<p.life);\n\n    // No full-screen scanner rings: all visible activity stays anchored to saved-image previews.\n  }\n  function frame(ts){state.raf=0;if(state.lastFrame&&ts-state.lastFrame<33){state.raf=requestAnimationFrame(frame);return;}state.lastFrame=ts;draw(ts);if(ts-state.metricsAt>420){state.metricsAt=ts;refreshMetrics();}if(state.running||state.fragments.length||state.pulses.length||state.particles.length)state.raf=requestAnimationFrame(frame);}\n  function ensureFrame(){if(!state.raf)state.raf=requestAnimationFrame(frame);}\n  function openPanel(value){if(panel)panel.hidden=!value;}\n  if(panel&&open){\n    open.addEventListener('click',()=>openPanel(panel.hidden));\n    panel.querySelector('[data-lab-close]')?.addEventListener('click',()=>openPanel(false));\n    for(const input of document.querySelectorAll('[data-lab-character]'))input.addEventListener('change',()=>{api.setCharacterEnabled(input.dataset.labCharacter,input.checked);syncTogglesFromCore();});\n    $('lab-follow')?.addEventListener('change',e=>api.setCursorFollow(e.target.checked));\n    for(const id of ['lab-speed','lab-intensity','lab-forage-rate','lab-density','lab-cycle','lab-show-bounds','lab-auto-spawn','lab-real-text','lab-synthetic','lab-organic','lab-consume','lab-forage-visible','lab-trails'])$(id)?.addEventListener('input',updateControls);\n    $('lab-first-sync')?.addEventListener('click',()=>startSync(true));$('lab-rescan')?.addEventListener('click',()=>startSync(false));$('lab-stop')?.addEventListener('click',()=>stopSync(false));$('lab-feed-burst')?.addEventListener('click',()=>{emitForageBurst(18);ensureFrame();});$('lab-clear')?.addEventListener('click',()=>stopSync(true));\n    $('lab-reset')?.addEventListener('click',()=>{const vals={'lab-speed':'1.9','lab-intensity':'1.55','lab-forage-rate':'1.15','lab-density':'1.35','lab-cycle':'3.2'};for(const [id,v] of Object.entries(vals))if($(id))$(id).value=v;for(const id of ['lab-show-bounds','lab-auto-spawn','lab-real-text','lab-synthetic','lab-organic','lab-consume','lab-forage-visible','lab-trails'])if($(id))$(id).checked=true;updateControls();});\n    setTimeout(ensureDemoThumbnails,350);setTimeout(ensureDemoThumbnails,1100);\n    syncTogglesFromCore();updateControls();setStatus('CONTINUOUS FORAGING / STANDBY','Companions continuously gather small data signals while exploring. First sync intensifies acquisition, OCR-style square tracking and token consumption.');\n  }\n  // The same Sync Lab visual system automatically accompanies real Saved-feed syncs on Instagram.\n  const originalStartTask=api.startTask.bind(api),originalFinishTask=api.finishTask.bind(api);\n  api.startTask=function(label){const result=originalStartTask(label);if(!state.running&&/(SYNC SAVED FEED|SAVED GRID SYNC|IMAGE HARVEST|SAVED FEED SYNC)/i.test(String(label||'')))startSync(!state.firstSyncPlayed,true,true);return result;};\n  api.finishTask=function(){const wasRunning=state.running;const result=originalFinishTask();if(wasRunning&&state.running)stopSync(false,true);return result;};\n  window.SiftSyncLab={runFirstSync:()=>startSync(true),runRescan:()=>startSync(false),stop:()=>stopSync(false),emit:count=>emitForageBurst(Math.min(28,Math.max(1,Number(count)||12))),getState:()=>({running:state.running,externalTask:state.externalTask,fragments:state.fragments.length,particles:state.particles.length,synthetic:state.fragments.filter(f=>f.synthetic).length,real:state.fragments.filter(f=>!f.synthetic).length,thumbnailTargets:visibleThumbnails().length,imageFocusOnly:state.imageFocusOnly})};\n})();\n\n</script>\n</body></html>\n";

  function openSavedLibrary() {
    let objectUrl = '';
    try {
      // Refresh from Tampermonkey storage immediately before taking the snapshot.
      // This avoids opening a stale in-memory copy after a batch save or script reload.
      const storedPosts = normalisePosts(readStoredObject(STORAGE_KEYS.posts, savedStore));
      savedStore = { ...storedPosts, ...savedStore };
      const libraryPosts = Object.values(savedStore)
        .filter(post => post && (post.storageKey || post.code || post.mediaId))
        .map(post => {
          const code = String(post.code || '').trim();
          const safeUrl = safePostURL(post.url || post.permalink) || (isInstagramShortcode(code) ? makePostUrl(code, post.mediaType) : '');
          const pathMatch = safeUrl.match(/^https:\/\/www\.instagram\.com\/(p|reel|tv)\/([A-Za-z0-9_-]{5,20})\/?$/i);
          const shortcode = pathMatch?.[2] || (isInstagramShortcode(code) ? code : '');
          const pathType = pathMatch?.[1] || (String(post.mediaType).toLowerCase() === 'reel' || post.isVideo ? 'reel' : 'p');
          const embedUrl = shortcode ? `${IG_ORIGIN}/${pathType === 'tv' ? 'p' : pathType}/${shortcode}/` : '';
          return {
            storageKey: String(post.storageKey || shortcode || post.mediaId || ''),
            code: shortcode,
            mediaId: String(post.mediaId || ''),
            creatorId: String(post.creatorId || ''),
            username: String(post.username || ''),
            fullName: String(post.fullName || ''),
            caption: String(post.caption || ''),
            hashtags: Array.isArray(post.hashtags) ? post.hashtags : [],
            category: String(post.category || MISC_CATEGORY),
            subcategory: String(post.subcategory || MISC_SUBCATEGORY),
            categoryOverride: Boolean(post.categoryOverride),
            manualCategory: String(post.manualCategory || ''),
            manualSubcategory: String(post.manualSubcategory || ''),
            url: safeUrl || '',
            originalUrl: safeUrl || '',
            thumbnailUrl: safeMediaURL(post.thumbnailUrl || post.thumbnail_url || ''),
            mediaType: normaliseMediaType(post.mediaType || (post.isVideo ? 'reel' : 'image')),
            isVideo: Boolean(post.isVideo),
            carouselCount: Math.max(0, Number(post.carouselCount) || 0),
            postedAt: Number(post.postedAt) || 0,
            savedAt: Number(post.savedAt) || 0,
            embedUrl
          };
        });

      const groupedCollections = new Map();
      for (const post of libraryPosts) {
        const category = post.category || MISC_CATEGORY;
        if (!groupedCollections.has(category)) groupedCollections.set(category, []);
        groupedCollections.get(category).push(post);
      }
      const collections = [...groupedCollections.entries()]
        .map(([name, items]) => {
          const newest = [...items].sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
          const subs = [...new Set(items.map(item => item.subcategory || MISC_SUBCATEGORY))].sort((a, b) => a.localeCompare(b));
          const cover = [...new Set(newest.map(item => item.thumbnailUrl).filter(Boolean))].slice(0, 4);
          return { name, count: items.length, subs, cover };
        })
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
      const allCounts = Object.fromEntries(collections.map(collection => [collection.name, collection.count]));
      const recentKeys = [...libraryPosts]
        .sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0))
        .slice(0, 7)
        .map(post => post.storageKey);
      const creatorTotal = new Set(libraryPosts.map(post => post.creatorId || post.username).filter(Boolean)).size;
      const embedReady = libraryPosts.filter(post => Boolean(post.embedUrl)).length;
      const manualMoveToken = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
      libraryMessageToken = manualMoveToken;
      const payload = {
        version: 4,
        generatedAt: new Date().toISOString(),
        manualMoveToken,
        taxonomy: Object.entries(rules).map(([name, subcategories]) => ({
          name,
          subcategories: Object.keys(subcategories || {}).sort((a, b) => a.localeCompare(b))
        })),
        posts: libraryPosts,
        collections,
        allCounts,
        total: libraryPosts.length,
        recentKeys,
        creatorTotal: creatorTotal || Object.keys(creatorCache).length,
        embedReady,
        creators: creatorCache
      };

      // Embed a JSON data block, not an executable inline script. The viewer parses
      // this block itself, making transfer reliable in a generated blob document.
      const safeJSON = JSON.stringify(payload).replace(/[<>&\u2028\u2029]/g, character => ({
        '<': '\\u003c', '>': '\\u003e', '&': '\\u0026', '\u2028': '\\u2028', '\u2029': '\\u2029'
      })[character]);
      const dataBlock = `<script id="preview-data" type="application/json">${safeJSON}</script>`;
      if (!LIBRARY_VIEWER_HTML.includes('<!-- IGS_DATA_SLOT -->')) {
        throw new Error('Library data slot is missing from the embedded viewer.');
      }
      let scriptNonce = '';
      let styleNonce = '';
      try {
        const scriptNonceNode = pageWindow.document.querySelector('script[nonce]');
        const styleNonceNode = pageWindow.document.querySelector('style[nonce]');
        scriptNonce = String(scriptNonceNode?.nonce || scriptNonceNode?.getAttribute('nonce') || '').trim();
        styleNonce = String(styleNonceNode?.nonce || styleNonceNode?.getAttribute('nonce') || scriptNonce).trim();
      } catch (nonceError) {
        console.debug('[IG Saved Sorter] Could not read page CSP nonce:', nonceError);
      }
      const safeScriptNonce = scriptNonce.replace(/[^A-Za-z0-9+/_=-]/g, '');
      const safeStyleNonce = styleNonce.replace(/[^A-Za-z0-9+/_=-]/g, '');
      let viewerTemplate = LIBRARY_VIEWER_HTML;
      if (safeScriptNonce) {
        viewerTemplate = viewerTemplate.replace(
          /<script(?=[\s>])(?![^>]*\bnonce\s*=)/gi,
          `<script nonce="${safeScriptNonce}"`
        );
      }
      if (safeStyleNonce) {
        viewerTemplate = viewerTemplate.replace(
          /<style(?=[\s>])(?![^>]*\bnonce\s*=)/gi,
          `<style nonce="${safeStyleNonce}"`
        );
      }
      const html = viewerTemplate.replace('<!-- IGS_DATA_SLOT -->', dataBlock);
      if (!html.includes('id="preview-data"')) {
        throw new Error('Saved-post data could not be attached to the library page.');
      }

      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      objectUrl = URL.createObjectURL(blob);
      const openedTab = window.open(objectUrl, '_blank');
      libraryWindowRef = openedTab || null;
      if (openedTab && (fullSyncRunning || autoScrollRunning || bioQueueRunning)) {
        const activeLabel = fullSyncRunning ? 'SYNC SAVED FEED' : autoScrollRunning ? 'AUTO-SCROLL SAVED FEED' : 'ENRICH CREATOR DETAILS';
        relayCrawlerMessage('IGSS_CRAWLER_START', { label: activeLabel });
      }
      if (!openedTab) {
        const link = document.createElement('a');
        link.href = objectUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        link.remove();
      }
      // Do not revoke immediately; the new tab may still be loading the Blob URL.
      window.setTimeout(() => {
        if (objectUrl) URL.revokeObjectURL(objectUrl);
      }, 60 * 60 * 1000);

      updateStatus(`Opened visual library · ${libraryPosts.length.toLocaleString()} saved posts attached${safeScriptNonce ? ' · browser security token passed' : ' · no script security token found'}.`);
      if (!libraryPosts.length) {
        updateStatus('No saved posts are stored yet. Click “Sync Saved feed” in the sorter panel, then reopen the library.');
      }
    } catch (error) {
      console.error('[IG Saved Sorter] Could not open the visual library:', error);
      updateStatus(`Could not open library: ${error.message || 'check whether the browser blocked the new tab.'}`);
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    }
  }

  function updateStatus(message) {
    const text = getElement('igs-status-text');
    if (text) text.textContent = String(message || '');
  }

  function updateUIStats() {
    const all = Object.values(savedStore);
    const needsReview = all.filter(item => !item.category || item.category === MISC_CATEGORY).length;
    const sortedCount = all.length - needsReview;
    const creatorCount = Object.values(creatorCache).filter(creator => creator.fetched).length;

    const count = getElement('igs-count');
    const stats = getElement('igs-stats');
    if (count) count.textContent = all.length.toLocaleString();
    if (stats) stats.textContent = `${sortedCount.toLocaleString()} sorted · ${needsReview.toLocaleString()} to review`;

    const totalMetric = getElement('igs-total-metric');
    const sortedMetric = getElement('igs-sorted-metric');
    const creatorMetric = getElement('igs-creator-metric');
    if (totalMetric) totalMetric.textContent = all.length.toLocaleString();
    if (sortedMetric) sortedMetric.textContent = sortedCount.toLocaleString();
    if (creatorMetric) creatorMetric.textContent = creatorCount.toLocaleString();
  }

  function refreshDropdowns() {
    const categorySelect = getElement('igs-filter-cat');
    const subcategorySelect = getElement('igs-filter-sub');
    if (!categorySelect || !subcategorySelect) return;

    const categories = new Set([
      ...Object.keys(rules),
      MISC_CATEGORY,
      ...Object.values(savedStore).map(item => item.category).filter(Boolean)
    ]);
    const sortedCategories = [...categories].sort((a, b) => a.localeCompare(b));
    if (selectedCategory !== 'ALL' && !categories.has(selectedCategory)) selectedCategory = 'ALL';

    categorySelect.innerHTML = '<option value="ALL">All categories</option>' + sortedCategories.map(category =>
      `<option value="${escapeHTML(category)}" ${selectedCategory === category ? 'selected' : ''}>${escapeHTML(category)}</option>`
    ).join('');

    let subcategories;
    if (selectedCategory === 'ALL') {
      subcategories = new Set(Object.values(rules).flatMap(map => Object.keys(map)));
      for (const item of Object.values(savedStore)) if (item.subcategory) subcategories.add(item.subcategory);
    } else if (selectedCategory === MISC_CATEGORY) {
      subcategories = new Set([MISC_SUBCATEGORY]);
    } else {
      subcategories = new Set(Object.keys(rules[selectedCategory] || {}));
      for (const item of Object.values(savedStore)) {
        if (item.category === selectedCategory && item.subcategory) subcategories.add(item.subcategory);
      }
    }
    const sortedSubcategories = [...subcategories].sort((a, b) => a.localeCompare(b));
    if (selectedSubcategory !== 'ALL' && !subcategories.has(selectedSubcategory)) selectedSubcategory = 'ALL';

    subcategorySelect.innerHTML = '<option value="ALL">All subcategories</option>' + sortedSubcategories.map(subcategory =>
      `<option value="${escapeHTML(subcategory)}" ${selectedSubcategory === subcategory ? 'selected' : ''}>${escapeHTML(subcategory)}</option>`
    ).join('');
  }

  function categoryOptionMarkup(selectedCategory) {
    return getKnownCategories().map(category =>
      `<option value="${escapeHTML(category)}" ${selectedCategory === category ? 'selected' : ''}>${escapeHTML(category)}</option>`
    ).join('');
  }

  function subcategoryOptionMarkup(category, selectedSubcategory) {
    return getKnownSubcategories(category).map(subcategory =>
      `<option value="${escapeHTML(subcategory)}" ${selectedSubcategory === subcategory ? 'selected' : ''}>${escapeHTML(subcategory)}</option>`
    ).join('');
  }

  function handlePostMoveSelectChange(event) {
    const categorySelect = event.target.closest('select[data-role="move-category"]');
    if (!categorySelect) return;
    const form = categorySelect.closest('.igs-move-form');
    const subcategorySelect = form?.querySelector('select[data-role="move-subcategory"]');
    if (!subcategorySelect) return;
    const category = categorySelect.value;
    const subcategories = getKnownSubcategories(category);
    subcategorySelect.innerHTML = subcategories.map((subcategory, index) =>
      `<option value="${escapeHTML(subcategory)}" ${index === 0 ? 'selected' : ''}>${escapeHTML(subcategory)}</option>`
    ).join('');
    subcategorySelect.disabled = category === MISC_CATEGORY;
  }

  function handlePostMoveAction(event) {
    const button = event.target.closest('button[data-move-action]');
    if (!button) return;
    const form = button.closest('.igs-move-form');
    const storageKey = button.dataset.storageKey || form?.dataset.storageKey || '';
    if (button.dataset.moveAction === 'automatic') {
      const result = clearManualPostCategory(storageKey);
      updateStatus(result.ok ? 'Automatic categorisation restored for this post.' : result.error);
      return;
    }
    const category = form?.querySelector('[data-role="move-category"]')?.value || '';
    const subcategory = form?.querySelector('[data-role="move-subcategory"]')?.value || '';
    const result = setManualPostCategory(storageKey, category, subcategory);
    updateStatus(result.ok ? `Moved post to ${result.category} · ${result.subcategory}. This manual choice is protected from automatic re-sorting.` : result.error);
  }

  function renderResultsList() {
    const container = getElement('igs-results');
    if (!container) return;

    const filtered = Object.values(savedStore)
      .filter(item => {
        if (selectedCategory !== 'ALL' && item.category !== selectedCategory) return false;
        if (selectedSubcategory !== 'ALL' && item.subcategory !== selectedSubcategory) return false;
        if (searchQuery) {
          const creator = creatorCache[item.username] || {};
          const searchable = [item.username, creator.fullName, creator.niche, creator.bio, item.caption, ...(item.hashtags || [])].join(' ').toLowerCase();
          if (!searchable.includes(searchQuery)) return false;
        }
        return true;
      })
      .sort((a, b) => (Number(b.savedAt) || 0) - (Number(a.savedAt) || 0));

    const visible = filtered.slice(0, visibleResultLimit);
    const countLabel = getElement('igs-result-count');
    if (countLabel) countLabel.textContent = `${filtered.length.toLocaleString()} ${filtered.length === 1 ? 'result' : 'results'}`;

    container.innerHTML = visible.map(item => {
      const creator = creatorCache[item.username] || {};
      const isMisc = !item.category || item.category === MISC_CATEGORY;
      const badge = isMisc ? MISC_CATEGORY : `${item.category} · ${item.subcategory || MISC_SUBCATEGORY}`;
      const caption = item.caption || 'No caption available';
      const postUrl = makePostUrl(item.code);
      return `
        <article class="igs-card" data-storage-key="${escapeHTML(item.storageKey)}">
          <div class="igs-card-top">
            <span class="igs-badge ${isMisc ? 'misc' : ''}" title="${escapeHTML(badge)}">${escapeHTML(badge)}</span>
            <a class="igs-post-link" href="${postUrl}" target="_blank" rel="noopener noreferrer">Open post ↗</a>
          </div>
          <div class="igs-creator">@${escapeHTML(item.username)} <span class="igs-creator-meta">${escapeHTML(creator.niche || creator.fullName || 'Creator')}</span></div>
          <div class="igs-caption">${escapeHTML(caption)}</div>
          <details class="igs-move-menu">
            <summary>${item.categoryOverride ? 'Manual category · Change' : 'Move to another collection'}</summary>
            <div class="igs-move-form" data-storage-key="${escapeHTML(item.storageKey)}">
              <select class="igs-select" data-role="move-category" aria-label="Choose collection">${categoryOptionMarkup(item.category || MISC_CATEGORY)}</select>
              <select class="igs-select" data-role="move-subcategory" aria-label="Choose subcategory" ${item.category === MISC_CATEGORY ? 'disabled' : ''}>${subcategoryOptionMarkup(item.category || MISC_CATEGORY, item.subcategory || MISC_SUBCATEGORY)}</select>
              <div class="igs-move-actions">
                <button class="igs-btn" type="button" data-move-action="apply" data-storage-key="${escapeHTML(item.storageKey)}">Move post</button>
                ${item.categoryOverride ? `<button class="igs-btn igs-secondary" type="button" data-move-action="automatic" data-storage-key="${escapeHTML(item.storageKey)}">Use automatic</button>` : ''}
                ${item.categoryOverride ? '<span class="igs-override-note">Manual choice protected</span>' : ''}
              </div>
            </div>
          </details>
        </article>
      `;
    }).join('');

    if (!visible.length) {
      container.innerHTML = `<div class="igs-empty">${Object.keys(savedStore).length ? 'No saved posts match these filters.' : 'No saves captured yet. Open Instagram Saved and move through your saved posts.'}</div>`;
    }

    const showMore = getElement('igs-show-more');
    if (showMore) {
      const remaining = filtered.length - visible.length;
      showMore.hidden = remaining <= 0;
      showMore.textContent = remaining > 0 ? `Show ${Math.min(remaining, MAX_RESULTS_PER_RENDER)} more · ${remaining.toLocaleString()} remaining` : 'Show more posts';
    }
  }

  // -----------------------------
  // Category and keyword editor
  // -----------------------------
  function addCategory() {
    const input = getElement('igs-new-cat');
    const name = input?.value.trim().replace(/\s+/g, ' ');
    if (!name) return;
    if (name.toLowerCase() === MISC_CATEGORY.toLowerCase()) {
      updateStatus('Miscellaneous is reserved for posts without a keyword match.');
      return;
    }
    if (rules[name]) {
      updateStatus('That category already exists.');
      return;
    }
    rules[name] = { General: [name.toLowerCase()] };
    saveRules();
    input.value = '';
    sortAllPosts(false);
    renderTaxonomyEditor();
    updateStatus(`Added “${name}” and applied its starter keyword.`);
  }

  function getEditorInput(editor, role, category, subcategory) {
    return [...editor.querySelectorAll(`[data-role="${role}"]`)].find(input =>
      input.dataset.category === category && (subcategory === undefined || input.dataset.subcategory === subcategory)
    ) || null;
  }

  function handleTaxonomyAction(event) {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const editor = getElement('igs-tax-editor');
    const action = button.dataset.action;
    const category = button.dataset.category;
    const subcategory = button.dataset.subcategory;
    const keyword = button.dataset.keyword;

    if (action === 'rename-category') {
      const nextName = window.prompt(`Rename “${category}” to:`, category)?.trim().replace(/\s+/g, ' ');
      if (!nextName || nextName === category) return;
      if (nextName.toLowerCase() === MISC_CATEGORY.toLowerCase() || rules[nextName]) {
        updateStatus('Choose a category name that is not already in use.');
        return;
      }
      rules[nextName] = rules[category];
      delete rules[category];
      for (const item of Object.values(savedStore)) {
        if (item.category === category) item.category = nextName;
        if (item.categoryOverride && item.manualCategory === category) item.manualCategory = nextName;
      }
      if (selectedCategory === category) selectedCategory = nextName;
      saveRules();
      saveDB();
      sortAllPosts(false);
      renderTaxonomyEditor();
      updateStatus(`Renamed “${category}” to “${nextName}”.`);
      return;
    }

    if (action === 'delete-category') {
      if (!window.confirm(`Delete “${category}” and reclassify its saved posts?`)) return;
      delete rules[category];
      for (const item of Object.values(savedStore)) {
        if (item.category === category) {
          item.categoryOverride = false;
          item.manualCategory = '';
          item.manualSubcategory = '';
        }
      }
      if (selectedCategory === category) selectedCategory = 'ALL';
      saveRules();
      sortAllPosts(false);
      renderTaxonomyEditor();
      updateStatus(`Deleted “${category}” and reclassified affected posts.`);
      return;
    }

    if (action === 'add-subcategory') {
      const input = getEditorInput(editor, 'subcategory-input', category);
      const name = input?.value.trim().replace(/\s+/g, ' ');
      if (!name) return;
      if (rules[category]?.[name]) {
        updateStatus('That subcategory already exists.');
        return;
      }
      rules[category][name] = [name.toLowerCase()];
      saveRules();
      sortAllPosts(false);
      renderTaxonomyEditor();
      return;
    }

    if (action === 'delete-subcategory') {
      if (!rules[category]?.[subcategory]) return;
      delete rules[category][subcategory];
      for (const item of Object.values(savedStore)) {
        if (item.categoryOverride && item.manualCategory === category && item.manualSubcategory === subcategory) {
          item.categoryOverride = false;
          item.manualCategory = '';
          item.manualSubcategory = '';
        }
      }
      if (!Object.keys(rules[category]).length) delete rules[category];
      saveRules();
      sortAllPosts(false);
      renderTaxonomyEditor();
      return;
    }

    if (action === 'add-keyword') {
      const input = getEditorInput(editor, 'keyword-input', category, subcategory);
      const value = input?.value.trim().toLowerCase();
      if (!value) return;
      if (!rules[category]?.[subcategory]) return;
      if (rules[category][subcategory].includes(value)) {
        updateStatus('That keyword is already in this rule.');
        return;
      }
      rules[category][subcategory].push(value);
      saveRules();
      sortAllPosts(false);
      renderTaxonomyEditor();
      return;
    }

    if (action === 'delete-keyword') {
      if (!rules[category]?.[subcategory]) return;
      rules[category][subcategory] = rules[category][subcategory].filter(value => value !== keyword);
      saveRules();
      sortAllPosts(false);
      renderTaxonomyEditor();
    }
  }

  function renderTaxonomyEditor() {
    const editor = getElement('igs-tax-editor');
    if (!editor) return;

    const categories = Object.entries(rules).sort(([a], [b]) => a.localeCompare(b));
    editor.innerHTML = categories.map(([category, subcategories]) => `
      <section class="igs-tax-card">
        <div class="igs-tax-head">
          <strong class="igs-tax-name">${escapeHTML(category)}</strong>
          <div class="igs-tax-actions">
            <button class="igs-btn igs-secondary" type="button" data-action="rename-category" data-category="${escapeHTML(category)}">Rename</button>
            <button class="igs-btn igs-danger" type="button" data-action="delete-category" data-category="${escapeHTML(category)}">Delete</button>
          </div>
        </div>
        ${Object.entries(subcategories).sort(([a], [b]) => a.localeCompare(b)).map(([subcategory, keywords]) => `
          <div class="igs-sub-card">
            <div class="igs-sub-head">
              <span class="igs-sub-name">${escapeHTML(subcategory)}</span>
              <button class="igs-btn igs-danger" type="button" data-action="delete-subcategory" data-category="${escapeHTML(category)}" data-subcategory="${escapeHTML(subcategory)}">Remove</button>
            </div>
            <div class="igs-kw-list">
              ${keywords.map(value => `
                <span class="igs-kw-tag">${escapeHTML(value)}
                  <button class="igs-kw-remove" type="button" aria-label="Remove ${escapeHTML(value)}" data-action="delete-keyword" data-category="${escapeHTML(category)}" data-subcategory="${escapeHTML(subcategory)}" data-keyword="${escapeHTML(value)}">×</button>
                </span>
              `).join('') || '<span class="igs-note">No keywords yet.</span>'}
            </div>
            <div class="igs-inline-form">
              <input class="igs-input" type="text" maxlength="64" placeholder="Add a keyword…" data-role="keyword-input" data-category="${escapeHTML(category)}" data-subcategory="${escapeHTML(subcategory)}" />
              <button class="igs-btn igs-secondary" type="button" data-action="add-keyword" data-category="${escapeHTML(category)}" data-subcategory="${escapeHTML(subcategory)}">Add</button>
            </div>
          </div>
        `).join('')}
        <div class="igs-inline-form" style="margin-top:9px">
          <input class="igs-input" type="text" maxlength="48" placeholder="New subcategory…" data-role="subcategory-input" data-category="${escapeHTML(category)}" />
          <button class="igs-btn igs-secondary" type="button" data-action="add-subcategory" data-category="${escapeHTML(category)}">Add subcategory</button>
        </div>
      </section>
    `).join('') || '<div class="igs-empty">No categories yet. Add one above to create your first rule.</div>';
  }

  // -----------------------------
  // Coordinated multi-companion procedural overlay
  // -----------------------------




/*
 * Sift — Companion procedural crawler overlay
 * Multi-companion procedural organism system with coordinated cursor pursuit and shared surface exploration.
 * Public API: window.SiftPip / window.IGSavedCrawler (compatibility alias)
 * No external dependencies or network requests.
 */
(() => {
  'use strict';

  const GLOBAL_KEY = 'IGSavedCrawler';
  const INSTANCE_KEY = '__igSavedCrawlerOverlayV1';
  const prior = window[INSTANCE_KEY];
  if (prior && typeof prior.destroy === 'function') prior.destroy();

  const CONFIG = Object.freeze({
    zIndex: 999999,
    bodySegments: 11,
    bodySpacing: 14.2,
    legPairs: 10,
    legUpper: 25,
    legLower: 30,
    legSpread: 35,
    strideForward: 12,
    maxTargets: 20,
    visibleNodes: 7,
    targetHoldMs: 640,
    activeSpeed: 96,
    idleSpeed: 38,
    activeAcceleration: 112,
    idleAcceleration: 64,
    activeTurnRate: 1.88,
    idleTurnRate: 1.42,
    minTurnRadius: 138,
    gaitSwingRatio: 0.25,
    gaitPhaseDelay: 0.092,
    gaitCadenceIdle: 0.30,
    gaitCadenceActive: 1.55,
    gaitCadenceCursor: 1.85,
    forcedStepDurationMs: 285,
    ambientScanInterval: 7600,
    roamInterval: 5200,
    trackingRadius: 176,
    maxLinkDistance: 126,
    surfaceScanInterval: 3200,
    surfaceFeatureLimit: 22,
    surfaceCacheLimit: 56,
    surfaceHighlightLimit: 4,
    tactileProbeRadius: 48,
    tactileProbeCooldown: 1450,
    featureRelationDistance: 188,
    featureRelationLimit: 3,
    ambientCandidateLimit: 24,
    legSnapDistance: 54,
    targetFps: 26,
    maxDpr: 1.35,
    reducedMotionFps: 18,
    cursorLagSeconds: 0.22,
    cursorMaxSpeed: 292,
    cursorAcceleration: 560,
    cursorTurnRate: 2.65,
    cursorTurnRadius: 62,
    cursorTrailingDistance: 22
  });


  const CHARACTER_PROFILES = Object.freeze({
    // Pip deliberately retains the v3.11.3 silhouette, proportions and movement.
    pip: Object.freeze({ id: 'pip', name: 'Pip', description: 'The original articulated centipede', morphology: 'procedural-centipede', bodySegments: 11, bodySpacing: 14.2, legPairs: 10, legSpread: 35, bodyWidth: 1, headScale: 1, antennaScale: 1, plateStyle: 'panel', maxAngularVelocity: 1.92, turnAcceleration: 15, minTurnRadius: 58, personalSpace: 78 }),
    // Mote is a true eight-legged arachnid: compact cephalothorax, separate abdomen,
    // clustered eyes, short palps and a diagonal-pair scuttle.
    mote: Object.freeze({ id: 'mote', name: 'Mote', description: 'An eight-legged arachnid with a separate rounded abdomen', morphology: 'arachnid', bodySegments: 7, bodySpacing: 12.4, legPairs: 4, legSpread: 39, bodyWidth: 1.16, headScale: 0.88, antennaScale: 0.56, plateStyle: 'orb', legScale: 1.16, gaitScale: 1.34, strideScale: 0.78, travelSpeedScale: 0.90, accelerationScale: 1.22, turnScale: 1.30, maxAngularVelocity: 3.14, turnAcceleration: 20, minTurnRadius: 42, personalSpace: 72 }),
    // Rook is a many-ringed millipede: low armour, dense short legs and a travelling wave.
    rook: Object.freeze({ id: 'rook', name: 'Rook', description: 'A long millipede with dense rings and rippling legs', morphology: 'millipede', bodySegments: 19, bodySpacing: 9.8, legPairs: 18, legSpread: 17, bodyWidth: 0.82, headScale: 0.78, antennaScale: 1.55, plateStyle: 'millipede', legScale: 0.70, gaitScale: 0.88, strideScale: 0.66, travelSpeedScale: 0.78, accelerationScale: 0.76, turnScale: 0.72, maxAngularVelocity: 1.134, turnAcceleration: 8.5, minTurnRadius: 88, personalSpace: 104 })
  });

  const PALETTE_PRESETS = Object.freeze({
    // Restored Sift's original lively v3.11.3 palette.
    vibrant: Object.freeze({ primary: '#ff4052', secondary: '#56e5f5', highlight: '#9be75a', light: '#f0f3ed', warm: '#d6ed62' }),
    field: Object.freeze({ primary: '#c99b6c', secondary: '#aab8b4', highlight: '#c4cabb', light: '#e8e9e3', warm: '#d9bb8d' })
  });
  const COMPANION_SETTINGS_KEY = 'sift-companion-visual-settings-v1';
  const validHex = value => /^#[0-9a-f]{6}$/i.test(String(value || ''));
  const copyPalettes = () => ({ vibrant: { ...PALETTE_PRESETS.vibrant }, field: { ...PALETTE_PRESETS.field } });
  const loadCompanionSettings = () => {
    const defaults = { character: 'pip', style: 'vibrant', palettes: copyPalettes(), enabled: { pip: true, mote: false, rook: false }, cursorFollow: false };
    try {
      const raw = JSON.parse(window.localStorage.getItem(COMPANION_SETTINGS_KEY) || '{}');
      if (raw && CHARACTER_PROFILES[raw.character]) defaults.character = raw.character;
      if (raw && (raw.style === 'vibrant' || raw.style === 'field')) defaults.style = raw.style;
      // Migrate the previous single-character setting without unexpectedly enabling every creature.
      if (raw && raw.enabled && typeof raw.enabled === 'object') {
        for (const id of Object.keys(CHARACTER_PROFILES)) defaults.enabled[id] = raw.enabled[id] === true;
      } else {
        defaults.enabled = { pip: defaults.character === 'pip', mote: defaults.character === 'mote', rook: defaults.character === 'rook' };
      }
      defaults.cursorFollow = raw && raw.cursorFollow === true;
      for (const style of ['vibrant', 'field']) {
        const saved = raw && raw.palettes && raw.palettes[style];
        if (!saved) continue;
        const knownDefaults = {
          vibrant: [
            { primary: '#ff4052', secondary: '#56e5f5', highlight: '#9be75a', light: '#f0f3ed', warm: '#d6ed62' },
            { primary: '#FFFFFF', secondary: '#3B82F6', highlight: '#DFFF00', light: '#FFFFFF', warm: '#DFFF00' }
          ],
          field: [
            { primary: '#c99b6c', secondary: '#aab8b4', highlight: '#c4cabb', light: '#e8e9e3', warm: '#d9bb8d' },
            { primary: '#E8E9E3', secondary: '#8C9AA6', highlight: '#DFFF00', light: '#F3F4EF', warm: '#DFFF00' }
          ]
        };
        for (const key of ['primary', 'secondary', 'highlight', 'light', 'warm']) {
          if (!validHex(saved[key])) continue;
          // Skip known shipped defaults from older releases; preserve colours the user actually customised.
          const shippedDefault = knownDefaults[style].some(p => String(saved[key]).toLowerCase() === p[key].toLowerCase());
          if (shippedDefault) continue;
          defaults.palettes[style][key] = saved[key];
        }
      }
    } catch (_) {}
    if (!Object.values(defaults.enabled).some(Boolean)) defaults.enabled[defaults.character] = true;
    return defaults;
  };
  let COLORS = Object.freeze({
    red: '#ff4052', white: '#f0f3ed', cyan: '#56e5f5', acid: '#9be75a', lime: '#d6ed62', warm: '#d6ed62',
    dim: 'rgba(220,235,240,.20)', panel: 'rgba(5,7,10,.76)'
  });
  const rgbaFromHex = (hex, alpha) => {
    const clean = String(hex || '#ffffff').replace('#', '');
    const n = parseInt(clean.length === 3 ? clean.split('').map(x => x + x).join('') : clean, 16);
    if (!Number.isFinite(n)) return 'rgba(255,255,255,' + alpha + ')';
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + alpha + ')';
  };

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => t * t * (3 - 2 * t);
  const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
  const mod1 = value => ((value % 1) + 1) % 1;
  const normalise = (x, y) => {
    const d = Math.hypot(x, y) || 1;
    return { x: x / d, y: y / d };
  };
  const shortestAngle = (from, to) => {
    let delta = to - from;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    return delta;
  };
  const now = () => (performance && performance.now ? performance.now() : Date.now());
  const domPath = element => {
    const parts = [];
    let node = element;
    while (node && node.nodeType === 1 && parts.length < 4) {
      let part = String(node.tagName || 'node').toLowerCase();
      if (node.id) {
        part += '#' + String(node.id).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24);
        parts.unshift(part);
        break;
      }
      if (node.classList && node.classList.length) {
        const className = Array.from(node.classList).slice(0, 2).join('.');
        if (className) part += '.' + className;
      }
      const parent = node.parentElement;
      if (parent) {
        const sameTag = Array.from(parent.children || []).filter(child => child.tagName === node.tagName);
        if (sameTag.length > 1) part += ':nth-of-type(' + (sameTag.indexOf(node) + 1) + ')';
      }
      parts.unshift(part);
      node = parent;
    }
    return parts.join(' > ').slice(0, 72) || 'DOM / unknown';
  };

  class ProceduralCrawler {
    constructor(characterId = 'pip', manager = null) {
      this.manager = manager;
      this.preferences = manager ? manager.settings : loadCompanionSettings();
      this.characterId = CHARACTER_PROFILES[characterId] ? characterId : (this.preferences.character || 'pip');
      this.shape = CHARACTER_PROFILES[this.characterId] || CHARACTER_PROFILES.pip;
      this.enabled = this.preferences.enabled[this.characterId] === true;
      this.cursorFollowEnabled = !!(manager ? manager.cursorFollowEnabled : this.preferences.cursorFollow);
      this.applyColourPalette();
      this.taskActive = false;
      this.taskLabel = this.shape.name.toUpperCase() + ' / PROWL';
      this.scanQueue = [];
      this.nodes = [];
      this.surfaceFeatures = [];
      this.surfaceScanAt = 0;
      this.surfaceFeatureSerial = 0;
      this.lastAmbientKind = '';
      this.lastSurfaceKind = '';
      this.currentTarget = null;
      this.lastTarget = null;
      this.targetSerial = 0;
      this.frameCount = 0;
      this.lastFrame = 0;
      this.raf = 0;
      this.destroyed = false;
      this.trail = [];
      this.legs = [];
      this.velocity = { x: 0, y: 0 };
      this.heading = Math.PI;
      this.turnRateNow = 0;
      this.angularVelocity = 0;
      this.separationBias = { x: 0, y: 0 };
      this.bodyLean = 0;
      this.movementSpeed = 0;
      this.spinePath = [];
      this.gaitClock = 0;
      this.gaitPhase = 0;
      this.navPath = [];
      this.navIndex = 0;
      this.navKey = '';
      this.roamDestination = null;
      this.roamSerial = 0;
      this.nextRoamAt = now() + 900;
      this.ambientScanAt = now() + 1500;
      this.ambientCursor = 0;
      this.ambientScanned = new WeakMap();
      this.lastFrameStep = 0;
      this.lastRenderedAt = 0;
      this.inTick = false;
      this.runtimeFaultCount = 0;
      this.consecutiveRuntimeFaults = 0;
      this.lastRuntimeWarningAt = 0;
      this.lastRuntimeError = '';
      this.stableFrameCount = 0;
      this.toggleButtons = new Set();
      this.cursorToggleButtons = new Set();
      this.headerButtons = new Map();
      this.settingsButtons = new Set();
      this.settingsPanel = null;
      this.settingsOutsideHandler = null;
      this.autoMountObserver = null;
      this.reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      this.cursor = {
        x: 0, y: 0, seen: false, lastTime: 0,
        vx: 0, vy: 0, lagX: 0, lagY: 0, lagInitialised: false
      };
      this.telemetryAnchor = { x: 0, y: 0, side: 'right-top', initialised: false };
      this.microState = { gazeAngle: 0, gazeTarget: 0, focusKind: 'surface', focusAt: 0, blinkUntil: 0, nextBlinkAt: now() + 2600, idleGestureAt: now() + 1800, gesture: 0, socialSignalId: 0, socialFocusPoint: null, socialFocusUntil: 0, socialPulseUntil: 0, socialResponse: 'none', socialRippleAt: 0, palpTwitchUntil: 0, socialFollowPoint: null, socialFollowUntil: 0, socialFollowKey: '', intakePulseAt: 0, intakePulseColour: COLORS.cyan, edgeTastingUntil: 0, edgeTasteCooldownAt: now() + 1600, edgeTastingRect: null, edgeTasteSide: 'top', moteFreezeUntil: 0, nextMoteFreezeAt: now() + 3200 + Math.random() * 2600, rookCoilUntil: 0, rookCoilAt: 0, rookCoilDuration: 720, rookCoilSide: 1, digestUntil: 0, digestAt: 0 };
      this.explorationMemory = [];
      // Always-on data foraging: tiny signals are gathered from nearby DOM surfaces and flow back to this creature.
      this.forageParticles = [];
      this.nextForageAt = now() + 900 + Math.random() * 900;
      this.nextTactileProbeAt = 0;
      this.foragePulse = 0;
      // Scroll anchoring keeps creatures attached to the page; delayed recovery brings them back into view.
      this.viewportRecoveryAt = 0;
      this.viewportRecoveryUntil = 0;
      this.viewportRecoveryCooldownUntil = 0;
      this.viewportRecoveryPending = false;
      this.viewportRecoveryElement = null;

      this.canvas = document.createElement('canvas');
      this.canvas.id = 'ig-saved-crawler-overlay-' + this.characterId;
      this.canvas.setAttribute('aria-hidden', 'true');
      this.canvas.dataset.character = this.shape.id;
      const layerOrder = ({ pip: 1, mote: 2, rook: 3 })[this.characterId] || 1;
      this.canvas.style.cssText = [
        'position:fixed', 'inset:0', 'width:100vw', 'height:100vh',
        'pointer-events:none', 'z-index:' + (2147483000 + layerOrder),
        'display:' + (this.enabled ? 'block' : 'none'), 'visibility:visible', 'opacity:1',
        'background:transparent', 'max-width:none', 'max-height:none', 'contain:layout style paint',
        'transform:none', 'filter:none', 'mix-blend-mode:normal'
      ].join(';');
      (document.body || document.documentElement).appendChild(this.canvas);
      this.ctx = null;
      this.contextLost = false;
      try { this.ctx = this.canvas.getContext('2d', { alpha: true, desynchronized: true }); } catch (_) {}
      if (!this.ctx) { try { this.ctx = this.canvas.getContext('2d', { alpha: true }); } catch (_) {} }
      this._onContextLost = event => { if (event && event.preventDefault) event.preventDefault(); this.contextLost = true; this.stopLoop(); };
      this._onContextRestored = () => {
        this.contextLost = false;
        try { this.ctx = this.canvas.getContext('2d', { alpha: true }); } catch (_) { this.ctx = null; }
        this.resize();
        this.startLoop();
      };
      this.canvas.addEventListener('contextlost', this._onContextLost, false);
      this.canvas.addEventListener('contextrestored', this._onContextRestored, false);

      this.width = 0;
      this.height = 0;
      this.dpr = 1;
      this.body = [];
      this.head = { x: 0, y: 0 };
      this._resize = this.resize.bind(this);
      this._tick = this.tick.bind(this);
      this._visibility = this.onVisibilityChange.bind(this);
      this._pointerMove = this.onPointerMove.bind(this);
      this._onMotionPreference = this.onMotionPreference.bind(this);

      window.addEventListener('resize', this._resize, { passive: true });
      // Pointer samples are broadcast once by the shared manager after all companions are created.
      document.addEventListener('visibilitychange', this._visibility);
      if (window.matchMedia) {
        this.motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (this.motionQuery.addEventListener) this.motionQuery.addEventListener('change', this._onMotionPreference);
        else if (this.motionQuery.addListener) this.motionQuery.addListener(this._onMotionPreference);
      }

      this.resize();
      this.seedBody();
      this.startLoop();
    }

    resize() {
      const vv = window.visualViewport;
      this.width = Math.max(1, Math.round(vv ? vv.width : window.innerWidth));
      this.height = Math.max(1, Math.round(vv ? vv.height : window.innerHeight));
      const activeCount = Math.max(1, this.manager ? this.manager.getEnabledInstances().length : 1);
      const dprBudget = CONFIG.maxDpr / Math.sqrt(activeCount);
      this.dpr = Math.min(window.devicePixelRatio || 1, Math.max(0.90, dprBudget));
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = this.width + 'px';
      this.canvas.style.height = this.height + 'px';
      if (this.ctx && !this.contextLost) this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      if (this.body.length) {
        this.head.x = clamp(this.head.x, 42, this.width - 42);
        this.head.y = clamp(this.head.y, 42, this.height - 42);
        this.navPath = [];
        this.navIndex = 0;
        this.navKey = '';
      }
    }

    ensureCanvasMounted() {
      if (!this.canvas) return;
      if (!this.canvas.isConnected) (document.body || document.documentElement).appendChild(this.canvas);
      if (this.enabled) {
        if (this.canvas.style.display !== 'block') this.canvas.style.display = 'block';
        if (this.canvas.style.visibility !== 'visible') this.canvas.style.visibility = 'visible';
        if (this.canvas.style.opacity !== '1') this.canvas.style.opacity = '1';
      }
      if (!this.ctx && !this.contextLost) {
        try { this.ctx = this.canvas.getContext('2d', { alpha: true }); } catch (_) { this.ctx = null; }
        if (this.ctx) this.resize();
      }
    }

    translateViewport(dx, dy) {
      if (!Number.isFinite(dx) || !Number.isFinite(dy) || (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01)) return;
      const shifted = new Set();
      const shiftedRects = new Set();
      const point = value => {
        if (!value || typeof value !== 'object' || shifted.has(value)) return;
        shifted.add(value);
        if (Number.isFinite(value.x)) value.x += dx;
        if (Number.isFinite(value.y)) value.y += dy;
      };
      const rect = value => {
        if (!value || typeof value !== 'object' || shiftedRects.has(value)) return;
        shiftedRects.add(value);
        for (const key of ['left','right']) if (Number.isFinite(value[key])) value[key] += dx;
        for (const key of ['top','bottom']) if (Number.isFinite(value[key])) value[key] += dy;
      };
      point(this.head);
      for (const collection of [this.body, this.spinePath, this.trail, this.navPath, this.nodes, this.scanQueue]) {
        if (Array.isArray(collection)) for (const item of collection) { const firstVisit = item && typeof item === 'object' && !shifted.has(item); point(item); if (item && item.rect) rect(item.rect); if (item && '_siftRectAt' in item) item._siftRectAt = 0; if (firstVisit && Number.isFinite(item.focusX)) item.focusX += dx; if (firstVisit && Number.isFinite(item.focusY)) item.focusY += dy; }
      }
      if (this.currentTarget) { point(this.currentTarget); if (this.currentTarget.rect) rect(this.currentTarget.rect); this.currentTarget._siftRectAt = 0; }
      if (this.lastTarget) { point(this.lastTarget); if (this.lastTarget.rect) rect(this.lastTarget.rect); this.lastTarget._siftRectAt = 0; }
      if (this.roamDestination) point(this.roamDestination);
      for (const leg of this.legs || []) {
        leg._siftRectAt = 0;
        for (const key of ['x','fromX','toX','contactX']) if (Number.isFinite(leg[key])) leg[key] += dx;
        for (const key of ['y','fromY','toY','contactY']) if (Number.isFinite(leg[key])) leg[key] += dy;
      }
      for (const feature of this.surfaceFeatures || []) if (feature) feature._siftRectAt = 0;
      for (const particle of this.forageParticles || []) {
        particle._siftRectAt = 0;
        for (const key of ['x','sourceX']) if (Number.isFinite(particle[key])) particle[key] += dx;
        for (const key of ['y','sourceY']) if (Number.isFinite(particle[key])) particle[key] += dy;
      }
      if (this.telemetryAnchor) { if (Number.isFinite(this.telemetryAnchor.x)) this.telemetryAnchor.x += dx; if (Number.isFinite(this.telemetryAnchor.y)) this.telemetryAnchor.y += dy; }
      const state = this.microState;
      if (state) { point(state.socialFocusPoint); point(state.socialFollowPoint); if (state.edgeTastingRect) rect(state.edgeTastingRect); }
      this.viewportRecoveryPending = true;
      this.viewportRecoveryAt = now() + 240 + Math.random() * 220;
      this.viewportRecoveryCooldownUntil = now() + 120;
      this.navKey = ''; this.navPath = []; this.navIndex = 0;
    }

    getCachedElementRect(element, owner, time, interval = 96) {
      if (!element || !element.isConnected || typeof element.getBoundingClientRect !== 'function') return null;
      const cache = this.manager && this.manager.sharedRectCache;
      const maxAge = Math.min(88, Math.max(24, interval));
      const shared = cache && cache.get(element);
      if (shared && time - shared.at < maxAge) {
        if (owner) { owner._siftRect = shared.rect; owner._siftRectAt = shared.at; }
        return shared.rect;
      }
      if (owner && owner._siftRect && time - (owner._siftRectAt || 0) < interval) {
        if (cache) cache.set(element, { at: owner._siftRectAt, rect: owner._siftRect });
        return owner._siftRect;
      }
      let r;
      try { r = element.getBoundingClientRect(); } catch (_) { return shared?.rect || (owner && owner._siftRect ? owner._siftRect : null); }
      if (!r || !Number.isFinite(r.left) || !Number.isFinite(r.top) || !Number.isFinite(r.width) || !Number.isFinite(r.height) || r.width < 1 || r.height < 1) return null;
      const rect = { left:r.left, top:r.top, right:r.right, bottom:r.bottom, width:r.width, height:r.height };
      if (owner) { owner._siftRect = rect; owner._siftRectAt = time; }
      if (cache) cache.set(element, { at: time, rect });
      return rect;
    }

    getFeatureRect(feature, time, interval = 120) {
      if (!feature) return null;
      const rect = feature.element
        ? this.getCachedElementRect(feature.element, feature, time, interval)
        : feature.rect;
      if (!rect || rect.width < 1 || rect.height < 1) return null;
      feature.rect = rect;
      feature.x = (rect.left + rect.right) * 0.5;
      feature.y = (rect.top + rect.bottom) * 0.5;
      const inset = Math.min(5, Math.max(2, Math.min(rect.width, rect.height) * 0.07));
      const left = rect.left + inset, right = rect.right - inset;
      const top = rect.top + inset, bottom = rect.bottom - inset;
      if (feature.kind === 'text') {
        const y = top + (bottom - top) * 0.72;
        feature.points = [{x:left+2,y},{x:(left+right)/2,y},{x:right-2,y}];
      } else if (feature.kind === 'image') {
        const cx=(left+right)/2, cy=(top+bottom)/2;
        feature.points = [{x:cx,y:top},{x:right,y:cy},{x:cx,y:bottom},{x:left,y:cy}];
      } else {
        feature.points = [{x:left,y:top},{x:right,y:top},{x:right,y:bottom},{x:left,y:bottom}];
      }
      return rect;
    }

    seedBody(preservePosition = false) {
      const spawn = this.manager ? this.manager.getSpawnPosition(this.characterId) : { x: 0.70, y: 0.56 };
      const startX = preservePosition && Number.isFinite(this.head.x) ? this.head.x : this.width * spawn.x;
      const startY = preservePosition && Number.isFinite(this.head.y) ? this.head.y : this.height * spawn.y;
      this.head = { x: clamp(startX, 42, Math.max(42, this.width - 42)), y: clamp(startY, 42, Math.max(42, this.height - 42)) };
      this.heading = Math.PI;
      this.movementSpeed = 0;
      this.velocity = { x: 0, y: 0 };
      this.body = [];
      this.spinePath = [];
      for (let i = 0; i < this.shape.bodySegments; i++) {
        const point = {
          x: this.head.x - Math.cos(this.heading) * i * this.shape.bodySpacing,
          y: this.head.y - Math.sin(this.heading) * i * this.shape.bodySpacing
        };
        this.body.push({ x: point.x, y: point.y });
        this.spinePath.push({ x: point.x, y: point.y });
      }
      this.legs = [];
      for (let pair = 0; pair < this.shape.legPairs; pair++) {
        const anchorIndex = pair + 1;
        const tangent = { x: Math.cos(this.heading), y: Math.sin(this.heading) };
        const normal = { x: -tangent.y, y: tangent.x };
        const anchor = this.getLegRoot({ pair, side: 0, anchorIndex });
        for (const side of [-1, 1]) {
          const foot = {
            x: anchor.x + normal.x * side * this.shape.legSpread + tangent.x * 7,
            y: anchor.y + normal.y * side * this.shape.legSpread + tangent.y * 7
          };
          const legSeed = (pair * 17 + (side > 0 ? 11 : 3)) % 13;
          let initialPhase = mod1(pair * 0.071 + (side > 0 ? 0.047 : 0) + (legSeed - 6) * 0.0035);
          if (this.shape.morphology === 'arachnid') {
            // Four alternating diagonal pairs, each with a little individual timing drift.
            // This avoids the old two-bank march where half the feet lifted together.
            const diagonalGroup = (pair + (side > 0 ? 2 : 0)) % 4;
            const phaseJitter = (legSeed - 6) * 0.0065 + (side > 0 ? 0.012 : -0.008);
            initialPhase = mod1(diagonalGroup * 0.25 + phaseJitter);
          } else if (this.shape.morphology === 'millipede') {
            initialPhase = mod1(pair * 0.137 + (side > 0 ? 0.48 : 0));
          }
          this.legs.push({
            id: pair * 2 + (side > 0 ? 1 : 0), pair, side, anchorIndex,
            x: foot.x, y: foot.y,
            fromX: foot.x, fromY: foot.y,
            toX: foot.x, toY: foot.y,
            stepping: false, forcedStep: false,
            stepAt: 0, stepDuration: 0,
            phase: initialPhase,
            phaseOffset: 0,
            cadenceScale: this.shape.morphology === 'arachnid' ? (0.84 + legSeed * 0.024) : (0.91 + legSeed * 0.014),
            swingScale: 0.91 + ((legSeed * 3) % 7) * 0.027,
            stepScale: 0.91 + ((legSeed * 5) % 7) * 0.026,
            liftScale: 0.86 + ((legSeed * 2) % 6) * 0.045,
            lastPhase: initialPhase, phaseInitialised: true,
            contactFeatureId: null,
            contactElement: null, contactPointIndex: null, contactU: null, contactV: null,
            contactX: null, contactY: null,
            contactBlend: 0,
            contactHoldUntil: 0
          });
        }
      }
      this.gaitClock = 0.18;
      this.gaitPhase = 0;
    }

    getLegDimensions() {
      const scale = this.shape.legScale || 1;
      const upper = CONFIG.legUpper * scale;
      const lower = CONFIG.legLower * scale;
      return { upper, lower, reach: upper + lower - 2 };
    }

    isFootContactReserved(point, leg) {
      if (this.shape.morphology !== 'arachnid') return false;
      const minimumSpacing = 21;
      for (const other of this.legs) {
        if (other === leg) continue;
        // Reserve both a planted point and an in-flight landing so two feet cannot
        // converge on the same corner during the same gait cycle.
        const reserved = other.stepping && other.contactElement
          ? { x: other.toX, y: other.toY }
          : (other.contactElement ? { x: other.contactX ?? other.x, y: other.contactY ?? other.y } : null);
        if (reserved && dist(point, reserved) < minimumSpacing) return true;
      }
      return false;
    }

    createFootContact(feature, point, pointIndex) {
      const rect = feature.rect || (feature.element && feature.element.getBoundingClientRect());
      if (!rect || !rect.width || !rect.height) return null;
      return {
        x: point.x, y: point.y,
        featureId: feature.id,
        element: feature.element,
        pointIndex,
        u: clamp((point.x - rect.left) / rect.width, 0, 1),
        v: clamp((point.y - rect.top) / rect.height, 0, 1)
      };
    }

    clearFootContact(leg) {
      leg.contactElement = null;
      leg.contactU = null;
      leg.contactV = null;
      leg.contactX = null;
      leg.contactY = null;
      leg.contactPointIndex = null;
      leg.contactFeatureId = null;
    }

    syncPlantedFoot(leg) {
      if (!leg.contactElement || leg.stepping) return;
      const element = leg.contactElement;
      if (!element.isConnected || !element.getBoundingClientRect) {
        this.clearFootContact(leg);
        return;
      }
      const rect = this.getCachedElementRect(element, leg, now(), 82);
      if (!rect || !rect.width || !rect.height) {
        this.clearFootContact(leg);
        return;
      }
      const x = rect.left + rect.width * leg.contactU;
      const y = rect.top + rect.height * leg.contactV;
      // Let go of surfaces that have scrolled well outside the visible workspace.
      if (x < -24 || x > this.width + 24 || y < -24 || y > this.height + 24) {
        this.clearFootContact(leg);
        return;
      }
      leg.x = x;
      leg.y = y;
      leg.contactX = x;
      leg.contactY = y;
    }

    getLegRoot(leg) {
      if (this.shape.morphology === 'arachnid') {
        const thorax = this.body[1] || this.body[0] || this.head;
        const forward = { x: Math.cos(this.heading), y: Math.sin(this.heading) };
        const side = { x: -forward.y, y: forward.x };
        const longitudinal = (1.5 - leg.pair) * 5.5;
        return {
          x: thorax.x + forward.x * longitudinal + side.x * leg.side * 3.5,
          y: thorax.y + forward.y * longitudinal + side.y * leg.side * 3.5
        };
      }
      return this.body[leg.anchorIndex] || this.body[0] || this.head;
    }

    drawArachnidShell(ctx, time) {
      const head = this.body[0];
      const thorax = this.body[1] || head;
      const abdomen = this.body[Math.min(4, this.body.length - 1)] || this.body[this.body.length - 1];
      const forward = { x: Math.cos(this.heading), y: Math.sin(this.heading) };
      const side = { x: -forward.y, y: forward.x };
      ctx.save();
      // Narrow pedicel linking the two unmistakable spider body sections.
      ctx.strokeStyle = rgbaFromHex(COLORS.white, .76);
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(thorax.x - forward.x * 5, thorax.y - forward.y * 5);
      ctx.quadraticCurveTo((thorax.x + abdomen.x) * .5 + side.x * 1.5, (thorax.y + abdomen.y) * .5 + side.y * 1.5, abdomen.x + forward.x * 9, abdomen.y + forward.y * 9);
      ctx.stroke();

      // Separate oval abdomen with a bold rim and a few plated markings.
      ctx.save(); ctx.translate(abdomen.x, abdomen.y); ctx.rotate(this.heading);
      ctx.fillStyle = 'rgba(4,6,9,.96)';
      ctx.strokeStyle = COLORS.white; ctx.lineWidth = 1.0;
      ctx.beginPath(); ctx.ellipse(-1, 0, 15.5, 10.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = rgbaFromHex(COLORS.cyan, .86); ctx.lineWidth = .68;
      ctx.beginPath(); ctx.ellipse(-2.2, 0, 10.8, 7.3, 0, -1.15, 1.15); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, -5); ctx.quadraticCurveTo(-14, 0, -8, 5); ctx.stroke();
      ctx.fillStyle = COLORS.acid; ctx.shadowColor = COLORS.acid; ctx.shadowBlur = 3; ctx.fillRect(-12.2, -1.2, 2.4, 2.4);
      ctx.fillStyle = COLORS.white; ctx.fillRect(1, -2, 2.1, 2.1); ctx.fillRect(1, 1, 2.1, 2.1);
      ctx.restore();

      // Compact cephalothorax: distinct from the long segmented bodies of Pip and Rook.
      ctx.save(); ctx.translate(thorax.x, thorax.y); ctx.rotate(this.heading);
      ctx.fillStyle = 'rgba(3,6,8,.97)'; ctx.strokeStyle = COLORS.white; ctx.lineWidth = 1.05;
      ctx.beginPath(); ctx.ellipse(0, 0, 10.2, 8.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = rgbaFromHex(COLORS.red, .82); ctx.lineWidth = .7;
      ctx.beginPath(); ctx.moveTo(-5.5, -5); ctx.lineTo(4.5, -5); ctx.stroke();
      ctx.fillStyle = COLORS.cyan; ctx.beginPath(); ctx.arc(-1.5, 0, 1.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = COLORS.acid; ctx.beginPath(); ctx.arc(3, 0, 1.15, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.restore();
    }

    drawMillipedeShell(ctx, time) {
      for (let index = this.body.length - 1; index >= 1; index--) {
        const center = this.body[index];
        const prev = this.body[index - 1] || center;
        const next = this.body[Math.min(this.body.length - 1, index + 1)] || center;
        const axis = normalise(prev.x - next.x, prev.y - next.y);
        const angle = Math.atan2(axis.y, axis.x);
        const width = (5.2 + (index < 3 ? .7 : 0)) * this.shape.bodyWidth;
        const length = 5.4 + Math.sin(index * .8) * .28;
        const ringColor = COLORS.white;
        ctx.save(); ctx.translate(center.x, center.y); ctx.rotate(angle);
        ctx.fillStyle = 'rgba(3,6,8,.94)'; ctx.strokeStyle = rgbaFromHex(ringColor, .90); ctx.lineWidth = .72;
        ctx.beginPath(); ctx.moveTo(-length, -width * .7); ctx.quadraticCurveTo(-length - 1.1, 0, -length, width * .7); ctx.lineTo(length, width * .7); ctx.quadraticCurveTo(length + 1.1, 0, length, -width * .7); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = rgbaFromHex(COLORS.white, .34); ctx.lineWidth = .48;
        ctx.beginPath(); ctx.moveTo(1.2, -width * .57); ctx.lineTo(1.2, width * .57); ctx.stroke();
        // Small lateral plates make the many short limb roots read as an armoured fringe.
        for (const side of [-1, 1]) {
          const coilFade = this.microState && this.microState.rookCoilUntil > time ? lerp(.82,.28,Math.sin(Math.PI*clamp((time-this.microState.rookCoilAt)/Math.max(1,this.microState.rookCoilDuration),0,1))) : .82;
          ctx.fillStyle = rgbaFromHex(COLORS.acid, coilFade);
          ctx.beginPath(); ctx.moveTo(-1.2, side * (width * .62)); ctx.lineTo(2.1, side * (width + 1.6)); ctx.lineTo(4, side * (width * .58)); ctx.closePath(); ctx.fill();
        }
        if (this.microState && time - (this.microState.socialRippleAt || 0) < 1500 && this.microState.socialResponse === 'follow') {
          const waveAge = Math.max(0, time - this.microState.socialRippleAt);
          const wave = Math.max(0, Math.sin(waveAge * .009 - index * .72)) * clamp(1 - waveAge / 1500, 0, 1);
          if (wave > .03) { ctx.fillStyle = rgbaFromHex(COLORS.acid, wave * .88); ctx.fillRect(1.1, -1.05, 2.3, 2.1); }
        }
        ctx.restore();
      }
    }

    drawArachnidFace(ctx, time, head) {
      ctx.save(); ctx.translate(head.x, head.y); ctx.rotate(this.heading + ((this.microState && this.microState.headTilt) || 0));
      ctx.fillStyle = 'rgba(3,6,8,.98)'; ctx.strokeStyle = COLORS.white; ctx.lineWidth = 1.0;
      ctx.beginPath(); ctx.ellipse(0, 0, 7.4, 5.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Four visible eyes and a smaller lower pair create an unmistakably arachnid face.
      ctx.fillStyle = COLORS.cyan; ctx.beginPath(); ctx.arc(4.1, -2.55, 1.65, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = COLORS.acid; ctx.beginPath(); ctx.arc(4.1, 2.55, 1.65, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = COLORS.white;
      for (const y of [-3.5, 3.5]) { ctx.beginPath(); ctx.arc(-2.2, y, .95, 0, Math.PI * 2); ctx.fill(); }
      ctx.strokeStyle = COLORS.acid; ctx.lineWidth = .9;
      ctx.beginPath(); ctx.moveTo(2.1, -4.1); ctx.lineTo(6.6, -5.8); ctx.moveTo(2.1, 4.1); ctx.lineTo(6.6, 5.8); ctx.stroke();
      ctx.restore();
    }

    drawMillipedeHead(ctx, time, head) {
      ctx.save(); ctx.translate(head.x, head.y); ctx.rotate(this.heading + ((this.microState && this.microState.headTilt) || 0));
      ctx.fillStyle = 'rgba(3,6,8,.98)'; ctx.strokeStyle = COLORS.white; ctx.lineWidth = .95;
      ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(3.5, 5.4); ctx.lineTo(-5.2, 4.2); ctx.lineTo(-7.2, 0); ctx.lineTo(-5.2, -4.2); ctx.lineTo(3.5, -5.4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = COLORS.cyan; ctx.fillRect(2, -2.8, 1.5, 1.5);
      ctx.fillStyle = COLORS.acid; ctx.fillRect(2, 1.3, 1.5, 1.5);
      ctx.strokeStyle = COLORS.acid; ctx.lineWidth = .75;
      ctx.beginPath(); ctx.moveTo(4, -3); ctx.lineTo(8, -4.8); ctx.moveTo(4, 3); ctx.lineTo(8, 4.8); ctx.stroke();
      ctx.restore();
    }

    drawArachnidPalps(ctx, time, head, forward, side) {
      for (const sign of [-1, 1]) {
        const socialTwitch = this.microState && this.microState.palpTwitchUntil > time ? Math.sin(time * .014 + sign * 1.7) * 3.2 : 0;
        const twitch = Math.sin(time * .0043 + (sign > 0 ? .9 : 2.1)) * (this.currentTarget ? 2.8 : 2.0) + Math.sin(time * .0017 + sign * 1.3) * .8 + socialTwitch;
        const base = { x: head.x + forward.x * 5 + side.x * sign * 3.2, y: head.y + forward.y * 5 + side.y * sign * 3.2 };
        const elbow = { x: head.x + forward.x * 12 + side.x * sign * (7 + twitch), y: head.y + forward.y * 12 + side.y * sign * (7 + twitch) };
        const tip = { x: head.x + forward.x * 16 + side.x * sign * (4.5 + twitch * .45), y: head.y + forward.y * 16 + side.y * sign * (4.5 + twitch * .45) };
        ctx.strokeStyle = sign < 0 ? COLORS.red : COLORS.cyan; ctx.lineWidth = 1.0;
        ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(elbow.x, elbow.y); ctx.lineTo(tip.x, tip.y); ctx.stroke();
        ctx.fillStyle = COLORS.white; ctx.beginPath(); ctx.arc(elbow.x, elbow.y, 1.25, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = sign < 0 ? COLORS.red : COLORS.cyan; ctx.beginPath(); ctx.arc(tip.x, tip.y, 1.6, 0, Math.PI * 2); ctx.fill();
      }
      // Tiny spinnerets at the rear of the abdomen.
      const abdomen = this.body[Math.min(4, this.body.length - 1)];
      ctx.strokeStyle = COLORS.acid; ctx.lineWidth = .7;
      for (const sign of [-1, 1]) {
        const x = abdomen.x - forward.x * 14 + side.x * sign * 3;
        const y = abdomen.y - forward.y * 14 + side.y * sign * 3;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - forward.x * 4 + side.x * sign * 2, y - forward.y * 4 + side.y * sign * 2); ctx.stroke();
      }
    }

    drawMillipedeAntennae(ctx, time, head, forward, side) {
      const sweep = Math.sin(time * .00135) * 3.8;
      for (const sign of [-1, 1]) {
        const base = { x: head.x + forward.x * 4 + side.x * sign * 2.5, y: head.y + forward.y * 4 + side.y * sign * 2.5 };
        const mid = { x: head.x + forward.x * 13 + side.x * sign * (7 + sweep), y: head.y + forward.y * 13 + side.y * sign * (7 + sweep) };
        const tip = { x: head.x + forward.x * 22 + side.x * sign * (13 + sweep * 1.45), y: head.y + forward.y * 22 + side.y * sign * (13 + sweep * 1.45) };
        ctx.strokeStyle = sign < 0 ? COLORS.cyan : COLORS.acid; ctx.lineWidth = .72;
        ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.quadraticCurveTo(mid.x, mid.y, tip.x, tip.y); ctx.stroke();
        ctx.fillStyle = sign < 0 ? COLORS.cyan : COLORS.acid; ctx.beginPath(); ctx.arc(tip.x, tip.y, 1.25, 0, Math.PI * 2); ctx.fill();
      }
      const tail = this.body[this.body.length - 1];
      ctx.strokeStyle = COLORS.red; ctx.lineWidth = .7;
      for (const sign of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(tail.x, tail.y); ctx.lineTo(tail.x - forward.x * 6 + side.x * sign * 3, tail.y - forward.y * 6 + side.y * sign * 3); ctx.stroke();
      }
    }

    startLoop() {
      if (this.destroyed || !this.enabled || document.hidden || this.raf || this.inTick) return;
      this.ensureCanvasMounted();
      this.lastFrame = now();
      this.raf = requestAnimationFrame(this._tick);
    }

    stopLoop() {
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = 0;
    }

    onVisibilityChange() {
      if (document.hidden) this.stopLoop();
      else this.startLoop();
    }

    onMotionPreference(event) { this.reducedMotion = !!event.matches; }

    saveCompanionSettings() {
      try { window.localStorage.setItem(COMPANION_SETTINGS_KEY, JSON.stringify(this.preferences)); } catch (_) {}
    }

    applyColourPalette() {
      const p = this.preferences.palettes[this.preferences.style] || PALETTE_PRESETS.vibrant;
      const field = this.preferences.style === 'field';
      COLORS = Object.freeze({
        red: p.primary, white: p.light, cyan: p.secondary, acid: p.highlight, lime: p.warm, warm: p.warm,
        dim: field ? 'rgba(220,226,219,.18)' : 'rgba(220,235,240,.20)',
        panel: field ? 'rgba(15,17,16,.82)' : 'rgba(5,7,10,.76)'
      });
    }

    setCharacter(characterId) {
      if (!CHARACTER_PROFILES[characterId]) return this.manager ? this.manager.selectedCharacter : this.preferences.character;
      this.preferences.character = characterId;
      if (this.manager) this.manager.selectedCharacter = characterId;
      this.saveCompanionSettings();
      this.refreshSettingsPanel();
      return characterId;
    }

    setVisualStyle(style) {
      if (style !== 'vibrant' && style !== 'field') return this.preferences.style;
      this.preferences.style = style;
      this.applyColourPalette();
      this.saveCompanionSettings();
      this.refreshSettingsPanel();
      this.startLoop();
      return this.preferences.style;
    }

    setCustomColour(key, value) {
      if (!['primary', 'secondary', 'highlight', 'light', 'warm'].includes(key) || !validHex(value)) return false;
      this.preferences.palettes[this.preferences.style][key] = value.toLowerCase();
      this.applyColourPalette();
      this.saveCompanionSettings();
      this.refreshSettingsPanel();
      this.startLoop();
      return true;
    }

    resetStyleColours() {
      this.preferences.palettes[this.preferences.style] = { ...PALETTE_PRESETS[this.preferences.style] };
      this.applyColourPalette();
      this.saveCompanionSettings();
      this.refreshSettingsPanel();
      this.startLoop();
    }

    refreshSettingsPanel() {
      const panel = this.settingsPanel;
      if (!panel) return;
      const character = panel.querySelector('[data-setting="character"]');
      if (character) character.value = this.preferences.character;
      panel.querySelectorAll('[data-active-character]').forEach(input => { input.checked = this.preferences.enabled[input.dataset.activeCharacter] === true; });
      const follow = panel.querySelector('[data-follow-enabled]');
      if (follow) follow.checked = !!this.preferences.cursorFollow;
      panel.querySelectorAll('[data-style]').forEach(button => {
        const active = button.dataset.style === this.preferences.style;
        button.setAttribute('aria-pressed', String(active));
        button.classList.toggle('is-active', active);
        button.style.borderColor = active ? COLORS.acid : 'rgba(255,255,255,.15)';
        button.style.background = active ? 'rgba(255,255,255,.10)' : '#171b22';
        button.style.boxShadow = active ? 'inset 0 -2px ' + COLORS.acid : 'none';
      });
      const palette = this.preferences.palettes[this.preferences.style];
      panel.querySelectorAll('[data-colour]').forEach(input => { input.value = palette[input.dataset.colour] || '#ffffff'; });
      const preview = panel.querySelector('[data-colour-preview]');
      if (preview) preview.innerHTML = ['primary', 'secondary', 'highlight', 'light', 'warm'].map(key => '<i style="background:' + palette[key] + '"></i>').join('');
    }

    createSettingsPanel() {
      if (this.settingsPanel) return this.settingsPanel;
      const panel = document.createElement('section');
      panel.className = 'sift-companion-popover';
      panel.setAttribute('data-sift-crawler-ui', 'true');
      panel.setAttribute('aria-label', 'Companion appearance settings');
      panel.hidden = true;
      panel.style.cssText = [
        'position:fixed','z-index:2147483643','width:min(316px,calc(100vw - 24px))','padding:17px',
        'background:rgba(8,10,14,.97)','color:#f1f3ed','border:1px solid rgba(255,255,255,.17)',
        'border-radius:10px','box-shadow:0 18px 50px rgba(0,0,0,.44)','backdrop-filter:blur(16px)','max-height:calc(100vh - 20px)','overflow-y:auto',
        'font:11px/1.4 Inter,ui-sans-serif,system-ui,sans-serif','letter-spacing:0','pointer-events:auto'
      ].join(';');
      panel.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:3px">
          <strong style="font-size:11px;letter-spacing:.09em;text-transform:uppercase">Companion studio</strong>
          <button type="button" data-close style="border:0;background:none;color:#a1a1aa;font-size:19px;line-height:1;cursor:pointer;padding:0 2px">×</button>
        </div>
        <div style="color:#9ca3af;font-size:10px;margin-bottom:13px">Choose a creature, then make its colours yours.</div>
        <label style="display:block;color:#b8bec8;font-size:9px;letter-spacing:.09em;text-transform:uppercase;margin-bottom:5px">Character</label>
        <select data-setting="character" style="width:100%;height:33px;padding:0 9px;background:#171b22;color:#f1f3ed;border:1px solid rgba(255,255,255,.15);border-radius:2px;font:11px inherit;margin-bottom:12px">
          <option value="pip">Pip · articulated centipede</option>
          <option value="mote">Mote · eight-legged arachnid</option>
          <option value="rook">Rook · many-legged millipede</option>
        </select>
        <label style="display:block;color:#b8bec8;font-size:9px;letter-spacing:.09em;text-transform:uppercase;margin-bottom:6px">Active companions</label>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px">
          <label style="display:flex;align-items:center;gap:5px;color:#d0d4dc;font-size:10px"><input type="checkbox" data-active-character="pip" style="accent-color:#9be75a"> Pip</label>
          <label style="display:flex;align-items:center;gap:5px;color:#d0d4dc;font-size:10px"><input type="checkbox" data-active-character="mote" style="accent-color:#9be75a"> Mote</label>
          <label style="display:flex;align-items:center;gap:5px;color:#d0d4dc;font-size:10px"><input type="checkbox" data-active-character="rook" style="accent-color:#9be75a"> Rook</label>
        </div>
        <label style="display:flex;align-items:center;justify-content:space-between;gap:8px;color:#d0d4dc;font-size:10px;margin:0 0 13px">Cursor follow · coordinated formation <input data-follow-enabled type="checkbox" style="accent-color:#9be75a"></label>
        <label style="display:block;color:#b8bec8;font-size:9px;letter-spacing:.09em;text-transform:uppercase;margin-bottom:6px">Colour style</label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:13px">
          <button type="button" data-style="vibrant" aria-pressed="true" style="height:31px;border:1px solid rgba(255,255,255,.15);background:#171b22;color:#f1f3ed;border-radius:2px;font:600 10px inherit;cursor:pointer">Vibrant</button>
          <button type="button" data-style="field" aria-pressed="false" style="height:31px;border:1px solid rgba(255,255,255,.15);background:#171b22;color:#f1f3ed;border-radius:2px;font:600 10px inherit;cursor:pointer">Natural</button>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
          <label style="color:#b8bec8;font-size:9px;letter-spacing:.09em;text-transform:uppercase">Custom colours</label>
          <div data-colour-preview style="display:flex;gap:3px"><i></i><i></i><i></i><i></i></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px 10px">
          <label style="display:flex;align-items:center;justify-content:space-between;gap:8px;color:#d0d4dc;font-size:10px">Primary <input data-colour="primary" type="color" aria-label="Primary colour" style="width:31px;height:23px;padding:1px;background:#171b22;border:1px solid rgba(255,255,255,.18);border-radius:2px;cursor:pointer"></label>
          <label style="display:flex;align-items:center;justify-content:space-between;gap:8px;color:#d0d4dc;font-size:10px">Secondary <input data-colour="secondary" type="color" aria-label="Secondary colour" style="width:31px;height:23px;padding:1px;background:#171b22;border:1px solid rgba(255,255,255,.18);border-radius:2px;cursor:pointer"></label>
          <label style="display:flex;align-items:center;justify-content:space-between;gap:8px;color:#d0d4dc;font-size:10px">Highlight <input data-colour="highlight" type="color" aria-label="Highlight colour" style="width:31px;height:23px;padding:1px;background:#171b22;border:1px solid rgba(255,255,255,.18);border-radius:2px;cursor:pointer"></label>
          <label style="display:flex;align-items:center;justify-content:space-between;gap:8px;color:#d0d4dc;font-size:10px">Light <input data-colour="light" type="color" aria-label="Light colour" style="width:31px;height:23px;padding:1px;background:#171b22;border:1px solid rgba(255,255,255,.18);border-radius:2px;cursor:pointer"></label>
        </div>
        <button type="button" data-reset style="margin-top:12px;padding:5px 0;border:0;background:none;color:#a1a1aa;font-size:10px;cursor:pointer;text-decoration:underline;text-underline-offset:3px">Reset colours for this style</button>
        <label style="display:flex;align-items:center;justify-content:space-between;gap:8px;color:#d0d4dc;font-size:10px;margin-top:8px">Warm accent <input data-colour="warm" type="color" aria-label="Warm accent colour" style="width:31px;height:23px;padding:1px;background:#171b22;border:1px solid rgba(255,255,255,.18);border-radius:2px;cursor:pointer"></label>
        <div style="margin-top:10px;padding-top:9px;border-top:1px solid rgba(255,255,255,.09);color:#737d8c;font-size:9px">Your choices are saved on this browser.</div>`;
      panel.querySelector('[data-close]').addEventListener('click', () => this.closeSettings());
      panel.querySelector('[data-setting="character"]').addEventListener('change', event => this.setCharacter(event.target.value));
      panel.querySelectorAll('[data-active-character]').forEach(input => input.addEventListener('change', event => {
        if (this.manager) this.manager.setCharacterEnabled(event.target.dataset.activeCharacter, event.target.checked);
      }));
      panel.querySelector('[data-follow-enabled]').addEventListener('change', event => {
        if (this.manager) this.manager.setCursorFollow(event.target.checked);
      });
      panel.querySelectorAll('[data-style]').forEach(button => button.addEventListener('click', () => this.setVisualStyle(button.dataset.style)));
      panel.querySelectorAll('[data-colour]').forEach(input => input.addEventListener('input', event => this.setCustomColour(event.target.dataset.colour, event.target.value)));
      panel.querySelector('[data-reset]').addEventListener('click', () => this.resetStyleColours());
      this.settingsPanel = panel;
      (document.body || document.documentElement).appendChild(panel);
      this.refreshSettingsPanel();
      return panel;
    }

    openSettings(anchor) {
      const panel = this.createSettingsPanel();
      const wasOpen = !panel.hidden;
      if (wasOpen) { this.closeSettings(); return; }
      panel.hidden = false;
      const rect = anchor && anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : { left: 12, right: 12, top: 12, bottom: 36 };
      const width = Math.min(316, window.innerWidth - 24);
      const height = Math.min(panel.offsetHeight || 330, window.innerHeight - 20);
      const left = clamp(rect.right - width, 10, Math.max(10, window.innerWidth - width - 10));
      let top = rect.bottom + 8;
      if (top + height > window.innerHeight - 10) top = Math.max(10, rect.top - height - 8);
      panel.style.left = left + 'px'; panel.style.top = top + 'px';
      this.settingsButtons.add(anchor);
      anchor.setAttribute('aria-expanded', 'true');
      this.settingsOutsideHandler = event => {
        if (panel.contains(event.target) || [...this.settingsButtons].some(button => button === event.target || button.contains(event.target))) return;
        this.closeSettings();
      };
      document.addEventListener('pointerdown', this.settingsOutsideHandler, true);
      this.refreshSettingsPanel();
    }

    closeSettings() {
      if (this.settingsPanel) this.settingsPanel.hidden = true;
      if (this.settingsOutsideHandler) document.removeEventListener('pointerdown', this.settingsOutsideHandler, true);
      this.settingsOutsideHandler = null;
      for (const button of this.settingsButtons) button.setAttribute('aria-expanded', 'false');
    }

    onPointerMove(event) {
      if (event && event.pointerType === 'touch') return;
      const x = Number(event.clientX), y = Number(event.clientY);
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      const time = now();
      if (this.cursor.seen && this.cursor.lastTime) {
        const seconds = clamp((time - this.cursor.lastTime) / 1000, 0.008, 0.12);
        const measuredX = clamp((x - this.cursor.x) / seconds, -1800, 1800);
        const measuredY = clamp((y - this.cursor.y) / seconds, -1800, 1800);
        this.cursor.vx = lerp(this.cursor.vx, measuredX, 0.28);
        this.cursor.vy = lerp(this.cursor.vy, measuredY, 0.28);
      } else {
        this.cursor.lagX = x;
        this.cursor.lagY = y;
        this.cursor.lagInitialised = true;
      }
      this.cursor.x = clamp(x, 4, this.width - 4);
      this.cursor.y = clamp(y, 4, this.height - 4);
      this.cursor.lastTime = time;
      this.cursor.seen = true;
      if (this.shape.morphology === 'millipede' && Math.hypot(this.cursor.vx, this.cursor.vy) > 760) {
        const near = this.nearestCreaturePoint({ x, y });
        if (near && near.distance < 142) this.triggerRookCoil(time, x, y, 560);
      }
      if (this.cursorFollowEnabled) this.startLoop();
    }

    onPointerDown(event) {
      if (this.shape.morphology !== 'millipede' || !event) return;
      const x = Number(event.clientX), y = Number(event.clientY);
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      const near = this.nearestCreaturePoint({ x, y });
      if (near && near.distance < 126) this.triggerRookCoil(now(), x, y, 760);
    }

    triggerRookCoil(time, x, y, duration = 640) {
      if (!this.microState) return;
      const forward = { x: Math.cos(this.heading), y: Math.sin(this.heading) };
      const side = { x: -forward.y, y: forward.x };
      const signed = (x - this.head.x) * side.x + (y - this.head.y) * side.y;
      this.microState.rookCoilAt = time;
      this.microState.rookCoilDuration = duration;
      this.microState.rookCoilUntil = Math.max(this.microState.rookCoilUntil || 0, time + duration);
      this.microState.rookCoilSide = signed >= 0 ? -1 : 1;
    }

    setEnabled(value) {
      this.enabled = !!value;
      this.preferences.enabled[this.characterId] = this.enabled;
      this.canvas.style.display = this.enabled ? 'block' : 'none';
      if (!this.enabled) { this.currentTarget = null; this.scanQueue.length = 0; this.navPath = []; this.navIndex = 0; this.movementSpeed = 0; }
      this.saveCompanionSettings();
      this.syncToggleButtons();
      if (this.enabled) this.startLoop();
      else this.stopLoop();
      if (this.manager) this.manager.refreshSettingsPanel();
      return this.enabled;
    }

    toggle() { return this.setEnabled(!this.enabled); }

    setCursorFollow(value) {
      this.cursorFollowEnabled = !!value;
      if (this.cursorFollowEnabled && this.cursor.seen) {
        // Start from the most recent pointer sample. Anchoring from the creature's
        // old position made a newly-enabled follower appear to ignore the cursor
        // while it slowly caught up from across the viewport.
        this.cursor.lagX = this.cursor.x;
        this.cursor.lagY = this.cursor.y;
        this.cursor.lagInitialised = true;
        this.cursor.lastTime = now();
      }
      this.navPath = [];
      this.navIndex = 0;
      this.navKey = '';
      this.syncCursorToggleButtons();
      if (this.cursorFollowEnabled && this.enabled) this.startLoop();
      return this.cursorFollowEnabled;
    }

    toggleCursorFollow() { return this.manager ? this.manager.setCursorFollow(!this.manager.cursorFollowEnabled) : this.setCursorFollow(!this.cursorFollowEnabled); }

    syncToggleButtons() {
      for (const button of this.toggleButtons) {
        const id = button.dataset.character || 'pip';
        const enabled = this.manager ? this.manager.isCharacterEnabled(id) : this.enabled;
        const name = CHARACTER_PROFILES[id].name;
        button.setAttribute('aria-pressed', String(enabled));
        button.textContent = name + (enabled ? ' · ON' : ' · OFF');
        button.setAttribute('aria-label', 'Toggle ' + name + ' visual companion');
        button.title = 'Toggle ' + name + ' visual companion';
        button.dataset.enabled = String(enabled);
        button.style.borderColor = enabled ? 'rgba(155,231,90,.55)' : 'rgba(255,255,255,.16)';
      }
    }

    syncCursorToggleButtons() {
      const enabled = this.manager ? this.manager.cursorFollowEnabled : this.cursorFollowEnabled;
      for (const button of this.cursorToggleButtons) {
        button.setAttribute('aria-pressed', String(enabled));
        button.textContent = enabled ? 'Follow · ON' : 'Follow · OFF';
        button.dataset.enabled = String(enabled);
        button.style.borderColor = enabled ? 'rgba(86,229,245,.55)' : 'rgba(255,255,255,.16)';
      }
    }

    createHeaderButton(host, className, text, click, active) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = className;
      button.setAttribute('data-sift-crawler-ui', 'true');
      button.textContent = text;
      button.setAttribute('aria-pressed', String(active));
      button.style.cssText = [
        'appearance:none', 'border:1px solid rgba(255,255,255,.16)',
        'background:rgba(10,13,16,.84)', 'color:#e7ecef',
        'padding:6px 7px', 'margin-left:4px', 'border-radius:2px',
        'font:600 8px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace',
        'letter-spacing:.02em', 'cursor:pointer', 'white-space:nowrap',
        'pointer-events:auto', 'position:relative', 'backdrop-filter:blur(8px)',
        'transition:border-color .15s ease,color .15s ease,background .15s ease'
      ].join(';');
      button.addEventListener('click', click);
      button.addEventListener('mouseenter', () => { button.style.background = 'rgba(25,30,35,.98)'; });
      button.addEventListener('mouseleave', () => { button.style.background = 'rgba(10,13,16,.84)'; });
      host.appendChild(button);
      return button;
    }

    mountToggle(headerElement) {
      if (!headerElement || !headerElement.appendChild) return null;
      const ensureButton = (key, className, text, click, active) => {
        let button = this.headerButtons.get(key);
        if (!button) {
          button = this.createHeaderButton(headerElement, className, text, click, active);
          this.headerButtons.set(key, button);
        } else if (button.parentNode !== headerElement) {
          headerElement.appendChild(button);
        }
        return button;
      };
      for (const id of ['pip', 'mote', 'rook']) {
        const button = ensureButton('character:' + id, 'igs-crawler-toggle', '', () => this.manager.setCharacterEnabled(id, !this.manager.isCharacterEnabled(id)), this.manager.isCharacterEnabled(id));
        button.dataset.character = id;
        this.toggleButtons.add(button);
      }
      const followButton = ensureButton('follow', 'igs-crawler-follow-toggle', '', () => this.toggleCursorFollow(), this.manager.cursorFollowEnabled);
      this.cursorToggleButtons.add(followButton);
      const settingsButton = ensureButton('settings', 'igs-crawler-style-toggle', 'Companion · SETUP', () => this.openSettings(settingsButton), false);
      settingsButton.setAttribute('aria-label', 'Choose companion characters and colours');
      settingsButton.title = 'Choose active creatures, cursor-follow formation and colours';
      settingsButton.setAttribute('aria-expanded', 'false');
      this.settingsButtons.add(settingsButton);
      this.syncToggleButtons();
      this.syncCursorToggleButtons();
      return this.headerButtons.get('character:pip');
    }

    startTask(label = 'SAVED FEED SCAN') {
      this.taskActive = true;
      this.taskLabel = String(label || 'SAVED FEED SCAN').replace(/[\r\n]+/g, ' ').slice(0, 32);
      this.startLoop();
    }

    finishTask() {
      this.taskActive = false;
      this.taskLabel = this.shape.name.toUpperCase() + ' / PROWL';
      this.microState.digestAt = now();
      this.microState.digestUntil = this.microState.digestAt + 3600;
      this.movementSpeed *= 0.62;
      this.angularVelocity *= 0.6;
      this.startLoop();
    }

    classifySurface(element) {
      if (!element || element.nodeType !== 1) return 'surface';
      const tag = String(element.tagName || '').toLowerCase();
      if (tag === 'img' || tag === 'video' || tag === 'picture' || tag === 'canvas' || element.matches('.recent-image,.post-cover,.cover-cell') || element.closest('figure') || element.querySelector('img,video,picture,canvas')) return 'image';
      if (tag === 'a' || element.closest('a[href]')) return 'link';
      if (['button','input','textarea','select','summary'].includes(tag) || element.getAttribute('role') === 'button' || element.getAttribute('role') === 'textbox') return 'control';
      if (/^h[1-6]$/.test(tag) || ['p','blockquote','li','label','span'].includes(tag)) return 'text';
      if (element.matches('.post-card,.recent-item,.collection-card,article,[role="article"]')) return 'card';
      return 'surface';
    }

    surfaceGroupKey(element) {
      if (!element || element.nodeType !== 1) return '';
      const group = element.closest('article,.post-card,.recent-item,.collection-card,[role="article"],[role="group"],section') || element.parentElement;
      return group ? domPath(group) : domPath(element);
    }

    scanTarget(x, y, meta = {}) {
      const px = Number(x), py = Number(y);
      if (!Number.isFinite(px) || !Number.isFinite(py)) return null;
      if (typeof meta === 'string') meta = { label: meta };
      const ambient = !!meta.ambient;
      if (ambient && (this.currentTarget?.ambient || this.scanQueue.some(item => item.ambient))) return null;
      const label = String(meta.label || 'SAVED ITEM').replace(/[\r\n]+/g, ' ').slice(0, 36);
      const rect = meta.rect && Number.isFinite(meta.rect.left) ? {
        left: Number(meta.rect.left), top: Number(meta.rect.top),
        width: Number(meta.rect.width) || 0, height: Number(meta.rect.height) || 0,
        right: Number.isFinite(Number(meta.rect.right)) ? Number(meta.rect.right) : Number(meta.rect.left) + (Number(meta.rect.width) || 0),
        bottom: Number.isFinite(Number(meta.rect.bottom)) ? Number(meta.rect.bottom) : Number(meta.rect.top) + (Number(meta.rect.height) || 0)
      } : null;
      const target = {
        id: ++this.targetSerial,
        x: clamp(px, 8, this.width - 8),
        y: clamp(py, 8, this.height - 8),
        label, path: String(meta.path || '').slice(0, 72), rect,
        kind: ['image','link','text','control','card'].includes(meta.kind) ? meta.kind : 'surface',
        relationKey: String(meta.relationKey || '').slice(0, 80),
        savedGrid: !!meta.savedGrid,
        viewportRecovery: !!meta.viewportRecovery,
        focusU: Number.isFinite(Number(meta.focusU)) ? clamp(Number(meta.focusU), 0.16, 0.84) : (meta.kind === 'image' ? 0.34 + ((this.targetSerial * 0.173) % 0.32) : 0.5),
        focusV: Number.isFinite(Number(meta.focusV)) ? clamp(Number(meta.focusV), 0.16, 0.84) : (meta.kind === 'image' ? 0.31 + ((this.targetSerial * 0.237) % 0.38) : 0.5),
        lockAt: 0, focusX: px, focusY: py,
        ambient, createdAt: now(), visited: false,
        element: meta.element && meta.element.nodeType === 1 ? meta.element : null
      };
      if (ambient) {
        const duplicate = this.nodes.slice(-8).find(node => node.ambient && dist(node, target) < 64 && now() - node.createdAt < 5200);
        if (duplicate) return duplicate.id;
      }
      this.scanQueue.push(target);
      this.nodes.push(target);
      if (this.scanQueue.length > CONFIG.maxTargets) this.scanQueue.splice(0, this.scanQueue.length - CONFIG.maxTargets);
      if (this.nodes.length > CONFIG.maxTargets) this.nodes.splice(0, this.nodes.length - CONFIG.maxTargets);
      this.lastTarget = target;
      this.startLoop();
      return target.id;
    }

    scanElement(element, label = 'SAVED ITEM', options = {}) {
      if (!element || !element.getBoundingClientRect) return null;
      const rect = options.rect || element.getBoundingClientRect();
      if (!rect || rect.width <= 0 || rect.height <= 0) return null;
      const focusU = Number.isFinite(Number(options.focusU)) ? clamp(Number(options.focusU), 0.18, 0.82) : 0.46;
      const focusV = Number.isFinite(Number(options.focusV)) ? clamp(Number(options.focusV), 0.18, 0.82) : 0.44;
      const px = rect.left + rect.width * focusU;
      const py = rect.top + rect.height * focusV;
      return this.scanTarget(px, py, {
        label, path: domPath(element), ambient: !!options.ambient, element,
        kind: options.kind || this.classifySurface(element), savedGrid: !!options.savedGrid,
        viewportRecovery: !!options.viewportRecovery,
        focusU, focusV, relationKey: this.surfaceGroupKey(element),
        rect: { left: rect.left, top: rect.top, width: rect.width, height: rect.height, right: rect.right ?? rect.left + rect.width, bottom: rect.bottom ?? rect.top + rect.height }
      });
    }

    clampToReach(root, point, maxReach = CONFIG.legUpper + CONFIG.legLower - 2) {
      const dx = point.x - root.x, dy = point.y - root.y;
      const d = Math.hypot(dx, dy) || 0.001;
      if (d <= maxReach) return { x: point.x, y: point.y };
      const scale = maxReach / d;
      return { x: root.x + dx * scale, y: root.y + dy * scale };
    }

    setRouteTo(destination, key) {
      const start = { x: this.head.x, y: this.head.y };
      const end = {
        x: clamp(destination.x, 42, this.width - 42),
        y: clamp(destination.y, 42, this.height - 42)
      };
      const distance = dist(start, end);
      this.navKey = String(key || 'ROAM');
      this.navPath = [];
      this.navIndex = 0;
      if (distance < 4) { this.navPath.push(end); return; }
      if (destination.savedGrid || (this.manager && this.manager.taskScope === 'saved')) {
        const dx = end.x - start.x, dy = end.y - start.y;
        const length = Math.max(1, Math.hypot(dx, dy));
        const nx = -dy / length, ny = dx / length;
        const bow = Math.min(10, distance * 0.035) * (Math.sin((destination.id || 1) * 1.7) >= 0 ? 1 : -1);
        const steps = clamp(Math.ceil(distance / 16), 5, 64);
        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          const arc = Math.sin(Math.PI * t) * bow;
          this.navPath.push({ x: start.x + dx * t + nx * arc, y: start.y + dy * t + ny * arc });
        }
        return;
      }

      const startDir = { x: Math.cos(this.heading), y: Math.sin(this.heading) };
      const endDir = normalise(end.x - start.x, end.y - start.y);
      // Long handles create broad, body-safe arcs, especially when a target lies behind Pip.
      const handle = clamp(distance * 0.38, 64, 205);
      const p0 = start;
      const p1 = { x: start.x + startDir.x * handle, y: start.y + startDir.y * handle };
      const p2 = { x: end.x - endDir.x * handle * 0.72, y: end.y - endDir.y * handle * 0.72 };
      const p3 = end;
      const steps = clamp(Math.ceil(distance / 10), 20, 128);
      for (let i = 1; i <= steps; i++) {
        const t = i / steps, u = 1 - t;
        const x = u*u*u*p0.x + 3*u*u*t*p1.x + 3*u*t*t*p2.x + t*t*t*p3.x;
        const y = u*u*u*p0.y + 3*u*u*t*p1.y + 3*u*t*t*p2.y + t*t*t*p3.y;
        this.navPath.push({ x: clamp(x, 32, this.width - 32), y: clamp(y, 32, this.height - 32) });
      }
      this.navPath[this.navPath.length - 1] = end;
    }

    chooseRoamDestination(time) {
      const angle = time * 0.00011 + this.roamSerial * 2.08 + Math.random() * 0.75;
      const rx = Math.max(88, Math.min(this.width * 0.22, 300));
      const ry = Math.max(68, Math.min(this.height * 0.20, 190));
      const centerX = this.width * (0.49 + Math.sin(this.roamSerial * 0.71) * 0.05);
      const centerY = this.height * (0.49 + Math.cos(this.roamSerial * 0.61) * 0.04);
      this.roamSerial++;
      this.roamDestination = {
        x: clamp(centerX + Math.cos(angle) * rx, 48, this.width - 48),
        y: clamp(centerY + Math.sin(angle * 1.12) * ry, 48, this.height - 48)
      };
      this.setRouteTo(this.roamDestination, 'ROAM-' + this.roamSerial);
      this.nextRoamAt = time + CONFIG.roamInterval + Math.random() * 2200;
    }

    findAmbientDOMTargets() {
      if (this.manager && this.manager.taskScope === 'saved') {
        return this.manager.getSavedGridCandidates(CONFIG.ambientCandidateLimit).map(item => item.element);
      }
      const selectors = [
        '.posts-grid .post-card,.recent-row .recent-item,.post-card,.recent-item,article,[role="article"]',
        'a[href]', 'img,video,figure', 'h1,h2,h3,p,blockquote,li',
        'button,input,textarea,select,[role="button"],[role="textbox"]'
      ];
      const found = new Set();
      let examined = 0;
      for (const selector of selectors) {
        let matches = [];
        try { matches = document.querySelectorAll(selector); } catch (_) {}
        for (const element of matches) {
          if (++examined > 180) return Array.from(found).slice(0, CONFIG.ambientCandidateLimit);
          if (!element || found.has(element)) continue;
          if (element.closest('#ig-sorter-root,[id^="ig-saved-crawler-overlay"],[data-sift-crawler-ui],.igs-panel,.igs-dialog,.modal,[role="dialog"],.pip-telemetry,.pip-crawler-telemetry,.sift-companion-popover')) continue;
          const rect = element.getBoundingClientRect && element.getBoundingClientRect();
          if (!rect || rect.width < 24 || rect.height < 14 || rect.width > Math.min(760, this.width * 0.88) || rect.height > Math.min(560, this.height * 0.84)) continue;
          if (rect.bottom < 0 || rect.top > this.height || rect.right < 0 || rect.left > this.width) continue;
          const style = window.getComputedStyle ? window.getComputedStyle(element) : null;
          if (style && (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) < 0.08)) continue;
          const vw = Math.max(0, Math.min(rect.right, this.width) - Math.max(rect.left, 0));
          const vh = Math.max(0, Math.min(rect.bottom, this.height) - Math.max(rect.top, 0));
          if (vw * vh < Math.max(160, rect.width * rect.height * 0.40)) continue;
          found.add(element);
        }
      }
      return Array.from(found).slice(0, CONFIG.ambientCandidateLimit);
    }

    refreshSurfaceFeatures(time) {
      const shared = this.manager && this.manager.surfaceFeatureCache;
      if (shared && time < shared.expiresAt && Array.isArray(shared.features)) {
        this.surfaceScanAt = shared.expiresAt;
        if (this.surfaceCacheRef !== shared) {
          this.surfaceCacheRef = shared;
          this.surfaceFeatures = shared.features.slice(0, CONFIG.surfaceFeatureLimit);
        }
        return;
      }
      if (time < this.surfaceScanAt) return;
      this.surfaceScanAt = time + CONFIG.surfaceScanInterval;
      const imageFocusOnly = !!(this.manager && this.manager.devTuning && this.manager.devTuning.imageFocusOnly);
      const savedTask = !!(this.manager && this.manager.taskScope === 'saved');
      const selectors = savedTask
        ? '.posts-grid .post-cover,.posts-grid .post-card img,.recent-row .recent-image,.recent-row .recent-item img'
        : imageFocusOnly
          ? 'img,video,picture,canvas,.recent-image,.post-cover,.cover-cell'
          : 'article,[role="article"],button,input,textarea,select,[role="button"],[role="textbox"],h1,h2,h3,h4,p,blockquote,li,label,img,video,figure,canvas,.post-card,.post-cover,.recent-item,.recent-image,.collection-card,.cover-cell,a[href]';
      const seen = new Set();
      const features = [];
      let candidates = [];
      try {
        if (savedTask) {
          const grid = document.querySelector('.posts-grid') || document.querySelector('.recent-row');
          candidates = grid ? Array.from(grid.querySelectorAll(selectors)) : [];
        } else candidates = Array.from(document.querySelectorAll(selectors));
      } catch (_) {}
      let examined = 0;
      for (const element of candidates) {
        if (examined++ >= 112) break;
        if (!element || seen.has(element)) continue;
        seen.add(element);
        if (element.closest('#ig-sorter-root,[id^="ig-saved-crawler-overlay"],[data-sift-crawler-ui],.igs-panel,.igs-dialog,.modal,[role="dialog"],.pip-telemetry,.pip-crawler-telemetry,.sift-companion-popover')) continue;
        const rect = element.getBoundingClientRect && element.getBoundingClientRect();
        if (!rect || rect.width < 18 || rect.height < 10 || rect.width > Math.min(720, this.width * 0.86) || rect.height > Math.min(520, this.height * 0.80)) continue;
        if (rect.right < 0 || rect.bottom < 0 || rect.left > this.width || rect.top > this.height) continue;
        const visibleWidth = Math.max(0, Math.min(rect.right, this.width) - Math.max(rect.left, 0));
        const visibleHeight = Math.max(0, Math.min(rect.bottom, this.height) - Math.max(rect.top, 0));
        if (visibleWidth * visibleHeight < Math.max(140, rect.width * rect.height * 0.38)) continue;
        const style = window.getComputedStyle ? window.getComputedStyle(element) : null;
        if (style && (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) < 0.08)) continue;
        const kind = this.classifySurface(element);
        const groupKey = this.surfaceGroupKey(element);
        const inset = Math.min(5, Math.max(2, Math.min(rect.width, rect.height) * 0.07));
        const left = clamp(rect.left + inset, 0, this.width);
        const right = clamp(rect.right - inset, 0, this.width);
        const top = clamp(rect.top + inset, 0, this.height);
        const bottom = clamp(rect.bottom - inset, 0, this.height);
        if (right - left < 8 || bottom - top < 8) continue;
        let points;
        if (kind === 'text') {
          const y = clamp(top + (bottom - top) * 0.72, top + 2, bottom - 2);
          points = [{x:left+2,y},{x:(left+right)/2,y},{x:right-2,y}];
        } else if (kind === 'image') {
          const cx=(left+right)/2, cy=(top+bottom)/2;
          points = [{x:cx,y:top},{x:right,y:cy},{x:cx,y:bottom},{x:left,y:cy}];
        } else if (kind === 'link' || kind === 'control') {
          points = [{x:left,y:top},{x:right,y:top},{x:right,y:bottom},{x:left,y:bottom}];
        } else {
          points = [{x:left,y:top},{x:right,y:top},{x:right,y:bottom},{x:left,y:bottom}];
        }
        const label = String(element.getAttribute('aria-label') || element.getAttribute('alt') || element.textContent || element.tagName || 'SURFACE')
          .replace(/[\r\n]+/g, ' ').trim().slice(0, 28).toUpperCase();
        features.push({
          id: ++this.surfaceFeatureSerial, element, label, kind, groupKey,
          rect: { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, width: rect.width, height: rect.height },
          x: (rect.left + rect.right) / 2, y: (rect.top + rect.bottom) / 2,
          points, capturedAt: time
        });
      }
      const snapshot = features.slice(0, CONFIG.surfaceCacheLimit);
      if (this.manager) this.manager.surfaceFeatureCache = { expiresAt: this.surfaceScanAt, features: snapshot };
      this.surfaceFeatures = snapshot.slice()
        .sort((a, b) => Math.min(dist(this.head, a), this.distanceToTrail(a)) - Math.min(dist(this.head, b), this.distanceToTrail(b)))
        .slice(0, CONFIG.surfaceFeatureLimit);
    }

    getForageIntakePoint(sideSign = 0) {
      const forward = { x: Math.cos(this.heading), y: Math.sin(this.heading) };
      const side = { x: -forward.y, y: forward.x };
      const forwardOffset = this.shape.morphology === 'arachnid' ? 16 : (this.shape.morphology === 'millipede' ? 12 : 15);
      const lateralOffset = sideSign * (this.shape.morphology === 'arachnid' ? 4.2 : 2.6);
      return { x: this.head.x + forward.x * forwardOffset + side.x * lateralOffset, y: this.head.y + forward.y * forwardOffset + side.y * lateralOffset };
    }

    getForageSource(time) {
      // The active inspection is authoritative: data begins on the exact element/ROI
      // the creature is approaching, not at an unrelated point elsewhere on screen.
      const target = this.currentTarget || this.scanQueue[0] || null;
      const forward = { x: Math.cos(this.heading), y: Math.sin(this.heading) };
      const side = { x: -forward.y, y: forward.x };
      if (target) {
        let rect = target.rect || null;
        if (target.element && target.element.isConnected && target.element.getBoundingClientRect) {
          const r = this.getCachedElementRect(target.element, target, time, 84);
          if (r && r.width > 8 && r.height > 8 && r.bottom > -20 && r.top < this.height + 20 && r.right > -20 && r.left < this.width + 20) rect = r;
        }
        const u = target.focusU == null ? 0.5 : target.focusU;
        const v = target.focusV == null ? 0.5 : target.focusV;
        const x = rect ? rect.left + rect.width * u : target.x;
        const y = rect ? rect.top + rect.height * v : target.y;
        if (Number.isFinite(x) && Number.isFinite(y)) {
          return { x, y, rect, element:target.element || null, u, v, kind:target.kind || 'surface', targetId:target.id || 0, strength:1 };
        }
      }
      // If the crawler is in free exploration, use the closest surface feature in its
      // forward corridor as the temporary source of scavenged information.
      const candidates = [];
      for (const feature of this.surfaceFeatures) {
        if (feature.element && !feature.element.isConnected) continue;
        let rect = this.getFeatureRect(feature, time, 110), x = feature.x, y = feature.y;
        if (feature.element && (!rect || rect.width < 8 || rect.height < 8 || rect.bottom < -20 || rect.top > this.height + 20 || rect.right < -20 || rect.left > this.width + 20)) continue;
        const dx=x-this.head.x,dy=y-this.head.y,ahead=dx*forward.x+dy*forward.y,across=Math.abs(dx*side.x+dy*side.y),d=Math.hypot(dx,dy);
        if(ahead<12||ahead>370||across>ahead*.95+22||d>400)continue;
        candidates.push({feature,rect,x,y,score:d+across*.3-ahead*.06});
      }
      candidates.sort((a,b)=>a.score-b.score);
      const chosen=candidates[0];
      if (!chosen) return null;
      const feature=chosen.feature;
      const u=feature.kind==='image' ? 0.34+((feature.id*.173)%0.32) : 0.5;
      const v=feature.kind==='image' ? 0.31+((feature.id*.237)%0.38) : 0.5;
      return { x:chosen.rect ? chosen.rect.left+chosen.rect.width*u : chosen.x, y:chosen.rect ? chosen.rect.top+chosen.rect.height*v : chosen.y, rect:chosen.rect, element:feature.element || null, u,v,kind:feature.kind || 'surface',targetId:feature.id,strength:.72 };
    }

    updateForaging(dt, time) {
      this.forageParticles = this.forageParticles.filter(p => time - p.born < p.life);
      const tuning = this.manager && this.manager.devTuning ? this.manager.devTuning : { forageRateMultiplier: 1 };
      const multiplier = clamp(Number(tuning.forageRateMultiplier) || 1, 0.35, 2.8);
      const companions = this.manager ? Math.max(1, this.manager.getEnabledInstances().length) : 1;
      if (time < this.nextForageAt) return;
      // A quieter cadence with short, varied feeding bursts.
      this.nextForageAt = time + (1900 + Math.random() * 1350) / multiplier * Math.sqrt(companions);
      const source = this.getForageSource(time);
      if (!source) return;
      const activeTask = this.taskActive || !!this.currentTarget || this.scanQueue.length > 0;
      const count = activeTask ? 4 + Math.floor(Math.random()*3) : 3 + Math.floor(Math.random()*3);
      const forms = ['dot','cross','square','ring','diamond','glyph','triplet','tick'];
      const glyphs = ['+','×','0','1','∴','⊕','⌁','·','□','◇','x','≋','⌖','▪'];
      const r = source.rect;
      for (let i=0;i<count;i++) {
        // Each mote begins inside the same live element/ROI that the crawler is pursuing.
        // Normalised coordinates are retained so the source follows scrolling and layout shifts.
        const u = clamp(source.u + (Math.random()-.5)*(source.kind==='image'?.16:.09), .06, .94);
        const v = clamp(source.v + (Math.random()-.5)*(source.kind==='image'?.16:.09), .06, .94);
        const sx = r ? clamp(r.left+u*r.width, 0, this.width) : source.x+(Math.random()-.5)*8;
        const sy = r ? clamp(r.top+v*r.height, 0, this.height) : source.y+(Math.random()-.5)*8;
        const palette = source.kind==='image' ? COLORS.cyan : (source.kind==='text' ? COLORS.acid : (source.kind==='link' ? COLORS.red : (Math.random()<.48 ? COLORS.lime : COLORS.acid)));
        this.forageParticles.push({
          x:sx,y:sy,sourceX:sx,sourceY:sy,sourceElement:source.element,sourceU:r?u:null,sourceV:r?v:null,
          born:time+i*35,life:1120+Math.random()*760,colour:palette,
          form:forms[Math.floor(Math.random()*forms.length)],glyph:glyphs[Math.floor(Math.random()*glyphs.length)],
          seed:Math.random()*1000,arc:(Math.random()-.5)*52,kind:source.kind||'surface',
          tether:Math.random()<.18,cluster:1+Math.floor(Math.random()*3),spin:(Math.random()-.5)*.28,
          intakeSide:Math.random()<.5?-1:1,sourceId:source.targetId,consumed:false
        });
      }
      if (this.forageParticles.length > 26) this.forageParticles.splice(0,this.forageParticles.length-26);
      this.foragePulse = time;
    }

    drawForaging(ctx, time) {
      if (!this.forageParticles.length) return;
      for (const particle of this.forageParticles) {
        const age=time-particle.born;
        if(age<0 || age>particle.life) continue;
        if (particle.sourceElement && particle.sourceElement.isConnected && particle.sourceU != null) {
          const r=this.getCachedElementRect(particle.sourceElement,particle,time,92);
          if (r && r.width>6 && r.height>6) {
            particle.x=clamp(r.left+r.width*particle.sourceU,0,this.width);
            particle.y=clamp(r.top+r.height*particle.sourceV,0,this.height);
          }
        }
        const t=clamp(age/particle.life,0,1), eased=smooth(t);
        const target=this.getForageIntakePoint(particle.intakeSide||0);
        const dx=target.x-particle.x,dy=target.y-particle.y;
        const distance=Math.hypot(dx,dy)||1;
        const forward={x:Math.cos(this.heading),y:Math.sin(this.heading)};
        const side={x:-forward.y,y:forward.x};
        // Cubic Bezier intake: the stream bends with heading and resolves at the mandibles/palps.
        const bend=particle.arc*(1-.18*clamp(this.movementSpeed/180,0,1));
        const p0={x:particle.x,y:particle.y};
        // The first handle follows the direction the creature is approaching from;
        // the second bends behind its mouthparts so the mote curls into the intake.
        const p1={x:p0.x+dx*.22+forward.x*10+side.x*bend,y:p0.y+dy*.22+forward.y*10+side.y*bend};
        const p2={x:target.x-forward.x*(22+Math.min(15,distance*.045))+side.x*bend*.34,y:target.y-forward.y*(22+Math.min(15,distance*.045))+side.y*bend*.34};
        const inv=1-eased;
        const x=inv*inv*inv*p0.x+3*inv*inv*eased*p1.x+3*inv*eased*eased*p2.x+eased*eased*eased*target.x;
        const y=inv*inv*inv*p0.y+3*inv*inv*eased*p1.y+3*inv*eased*eased*p2.y+eased*eased*eased*target.y;
        const t0=Math.max(0,eased-.065),i0=1-t0;
        const px=i0*i0*i0*p0.x+3*i0*i0*t0*p1.x+3*i0*t0*t0*p2.x+t0*t0*t0*target.x;
        const py=i0*i0*i0*p0.y+3*i0*i0*t0*p1.y+3*i0*t0*t0*p2.y+t0*t0*t0*target.y;
        const fade=Math.sin(Math.PI*t)*.86;
        const size=1.15+Math.sin(particle.seed+t*8)*.35;
        if (t>.94 && !particle.consumed) {
          particle.consumed=true;
          this.microState.intakePulseAt=time;
          this.microState.intakePulseColour=particle.colour;
        }
        ctx.save();ctx.globalAlpha=fade;ctx.strokeStyle=particle.colour;ctx.fillStyle=particle.colour;ctx.lineWidth=.78;
        ctx.shadowColor=particle.colour;ctx.shadowBlur=3.2;
        if (particle.tether) { ctx.globalAlpha*=.56;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(x,y);ctx.stroke();ctx.globalAlpha=fade; }
        ctx.translate(x,y);ctx.rotate((particle.seed%6.28)+t*.45+(particle.spin||0));
        const z=size*(1+Math.sin(t*Math.PI)*.22);
        switch(particle.form){
          case 'dot': ctx.fillRect(-z*.65,-z*.65,z*1.3,z*1.3); if((particle.seed%2)<1){ctx.globalAlpha*=.62;ctx.fillRect(-z*2.5,z*1.35,z*.8,z*.8);ctx.fillRect(z*1.55,-z*1.7,z*.7,z*.7);} break;
          case 'cross': ctx.beginPath();ctx.moveTo(-z*2,0);ctx.lineTo(z*2,0);ctx.moveTo(0,-z*2);ctx.lineTo(0,z*2);ctx.stroke();ctx.fillRect(-z*.55,-z*.55,z*1.1,z*1.1);break;
          case 'square': ctx.strokeRect(-z*1.65,-z*1.65,z*3.3,z*3.3);ctx.fillRect(-z*.45,-z*.45,z*.9,z*.9);break;
          case 'ring': ctx.beginPath();ctx.arc(0,0,z*1.8,0,Math.PI*2);ctx.stroke();ctx.fillRect(z*1.35,-z*.45,z*.85,z*.85);break;
          case 'diamond': ctx.rotate(Math.PI/4);ctx.strokeRect(-z*1.45,-z*1.45,z*2.9,z*2.9);ctx.fillRect(-z*.4,-z*.4,z*.8,z*.8);break;
          case 'triplet': for(let j=0;j<(particle.cluster||2);j++)ctx.fillRect((j-1)*z*2,-z*.55,z*1.1,z*1.1);break;
          case 'tick': ctx.beginPath();ctx.moveTo(-z*1.5,z*.2);ctx.lineTo(-z*.25,z*1.25);ctx.lineTo(z*1.8,-z*1.35);ctx.stroke();break;
          default: ctx.font='8px ui-monospace,SFMono-Regular,monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(particle.glyph||'+',0,0);
        }
        ctx.restore();
      }
    }



    nearestCreaturePoint(point) {
      let best = { x: this.head.x, y: this.head.y, distance: dist(this.head, point) };
      for (const segment of this.body) {
        const d = dist(segment, point);
        if (d < best.distance) best = { x: segment.x, y: segment.y, distance: d };
      }
      for (const leg of this.legs) {
        const d = dist(leg, point);
        if (d < best.distance) best = { x: leg.x, y: leg.y, distance: d };
      }
      return best;
    }

    pickFootContact(goal, anchor, leg) {
      let best = null;
      let bestScore = CONFIG.legSnapDistance;
      const maxReach = this.getLegDimensions().reach - 2;
      const isArachnid = this.shape.morphology === 'arachnid';
      const forward = { x: Math.cos(this.heading), y: Math.sin(this.heading) };
      const side = { x: -forward.y, y: forward.x };
      for (const feature of this.surfaceFeatures) {
        if (!feature.element || !feature.element.isConnected) continue;
        this.getFeatureRect(feature, now(), 160);
        for (let pointIndex = 0; pointIndex < feature.points.length; pointIndex++) {
          const point = feature.points[pointIndex];
          const fromGoal = dist(goal, point);
          const fromAnchor = dist(anchor, point);
          if (fromGoal > CONFIG.legSnapDistance || fromAnchor > maxReach || fromAnchor < 14) continue;
          if (isArachnid && this.isFootContactReserved(point, leg)) continue;
          const lateral = (point.x - anchor.x) * side.x + (point.y - anchor.y) * side.y;
          const sidePenalty = isArachnid && lateral * leg.side < -10 ? 9 : 0;
          const forwardPenalty = isArachnid
            ? Math.max(0, Math.abs((point.x - anchor.x) * forward.x + (point.y - anchor.y) * forward.y) - 38) * 0.055
            : 0;
          const sameSurfaceBonus = isArachnid ? (leg.contactElement === feature.element ? 4 : 0) : (feature.id === leg.contactFeatureId ? 5 : 0);
          const score = fromGoal + sidePenalty + forwardPenalty - sameSurfaceBonus;
          if (score < bestScore) {
            const contact = this.createFootContact(feature, point, pointIndex);
            if (!contact) continue;
            bestScore = score;
            best = contact;
          }
        }
      }
      return best;
    }

    updateTelemetryAnchor(dt) {
      const tagWidth = 136, tagHeight = 26, gap = 9, inset = 8;
      const points = this.body.concat(this.legs.map(leg => ({ x: leg.x, y: leg.y })));
      const f = { x: Math.cos(this.heading), y: Math.sin(this.heading) };
      points.push(
        {x:this.head.x + f.x * 43 - f.y * 25,y:this.head.y + f.y * 43 + f.x * 25},
        {x:this.head.x + f.x * 43 + f.y * 25,y:this.head.y + f.y * 43 - f.x * 25}
      );
      const bounds = points.reduce((box, p) => ({
        left: Math.min(box.left, p.x), top: Math.min(box.top, p.y),
        right: Math.max(box.right, p.x), bottom: Math.max(box.bottom, p.y)
      }), { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity });
      const fits = {
        right: bounds.right + gap + tagWidth <= this.width - inset,
        left: bounds.left - gap - tagWidth >= inset,
        top: bounds.top - gap - tagHeight >= inset,
        bottom: bounds.bottom + gap + tagHeight <= this.height - inset
      };
      let side = this.telemetryAnchor.side || 'right-top';
      const [horizontal, vertical] = side.split('-');
      if ((horizontal === 'right' && !fits.right) || (horizontal === 'left' && !fits.left)) {
        side = fits.right ? 'right-' + (fits.top ? 'top' : 'bottom') : fits.left ? 'left-' + (fits.top ? 'top' : 'bottom') : 'center-' + (fits.top ? 'top' : 'bottom');
      }
      const nextVertical = side.endsWith('top') ? 'top' : 'bottom';
      if ((nextVertical === 'top' && !fits.top) || (nextVertical === 'bottom' && !fits.bottom)) {
        const other = nextVertical === 'top' ? 'bottom' : 'top';
        if (fits[other]) side = side.split('-')[0] + '-' + other;
        else side = side.split('-')[0] + '-' + (bounds.top > this.height - bounds.bottom ? 'top' : 'bottom');
      }
      const [h, v] = side.split('-');
      let x = h === 'right' ? bounds.right + gap : h === 'left' ? bounds.left - gap - tagWidth : bounds.left + (bounds.right - bounds.left - tagWidth) / 2;
      let y = v === 'top' ? bounds.top - gap - tagHeight : bounds.bottom + gap;
      x = clamp(x, inset, Math.max(inset, this.width - tagWidth - inset));
      y = clamp(y, inset, Math.max(inset, this.height - tagHeight - inset));
      const alpha = 1 - Math.exp(-Math.max(0, dt / 1000) / 0.085);
      if (!this.telemetryAnchor.initialised) {
        this.telemetryAnchor.x = x; this.telemetryAnchor.y = y; this.telemetryAnchor.initialised = true;
      } else {
        this.telemetryAnchor.x = lerp(this.telemetryAnchor.x, x, alpha);
        this.telemetryAnchor.y = lerp(this.telemetryAnchor.y, y, alpha);
      }
      this.telemetryAnchor.side = side;
    }

    chooseAmbientCandidate(candidates, time) {
      const forward = { x: Math.cos(this.heading), y: Math.sin(this.heading) };
      const recentlyVisited = new Set(this.nodes.filter(node => time - node.createdAt < 7000).map(node => node.element).filter(Boolean));
      const ranked = candidates.map(element => {
        const rect = element.getBoundingClientRect();
        const point = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
        const dx = point.x - this.head.x, dy = point.y - this.head.y;
        const distance = Math.hypot(dx, dy);
        const direction = distance > 1 ? (dx * forward.x + dy * forward.y) / distance : 0;
        const forwardProjection = dx * forward.x + dy * forward.y;
        const lateralOffset = Math.abs(dx * -forward.y + dy * forward.x);
        const approachCorridor = forwardProjection > 0 && forwardProjection < 250 && lateralOffset < 118;
        const anticipationBonus = approachCorridor ? (1 - forwardProjection / 300) * (1 - lateralOffset / 150) * 72 : 0;
        const last = this.ambientScanned.get(element) || 0;
        const age = last ? time - last : Infinity;
        const freshness = Math.min(1, age / 16000);
        const kind = this.classifySurface(element);
        const kindBias = ({ image: -24, link: -16, text: -10, control: 8, card: -4, surface: 2 })[kind] || 0;
        const repetition = this.lastAmbientKind === kind ? 28 : 0;
        const spatialEcho = this.explorationMemory.reduce((penalty, memory) => {
          const proximity = Math.hypot(point.x - memory.x, point.y - memory.y);
          const recency = clamp(1 - (time - memory.at) / 24000, 0, 1);
          return penalty + (proximity < 190 ? (1 - proximity / 190) * recency * 34 : 0);
        }, 0);
        const score = distance * (1.08 - Math.max(-0.35, direction) * 0.30)
          + (recentlyVisited.has(element) ? 110 : 0) + (age < 12000 ? 270 : 0)
          + repetition + kindBias + spatialEcho - freshness * 28 - anticipationBonus + Math.random() * 12;
        return { element, score, distance, kind };
      }).filter(item => item.distance < Math.max(this.width, this.height) * 0.68)
        .sort((a, b) => a.score - b.score);
      return ranked[0] || null;
    }

    maybeQueueAmbientScan(time) {
      if (this.taskActive && this.manager && this.manager.taskScope === 'saved') {
        this.manager.scanSavedGrid(6);
        return;
      }
      if (this.taskActive || this.currentTarget || this.scanQueue.length || time < this.ambientScanAt) return;
      this.ambientScanAt = time + CONFIG.ambientScanInterval + Math.random() * 1500;
      const candidates = this.findAmbientDOMTargets();
      const eligible = candidates.filter(element => {
        const last = this.ambientScanned.get(element) || 0;
        const notRecentlyScanned = !last || time - last > 12000;
        const notClaimed = !this.manager || !this.manager.isAmbientClaimed(element, time);
        return notRecentlyScanned && notClaimed;
      });
      const choice = this.chooseAmbientCandidate(eligible, time);
      if (choice) {
        const element = choice.element;
        if (this.manager && !this.manager.claimAmbientTarget(this, element, time)) return;
        this.ambientScanned.set(element, time);
        this.lastAmbientKind = choice.kind || this.classifySurface(element);
        const label = element.getAttribute('aria-label')?.trim()
          || element.getAttribute('alt')?.trim()
          || (choice.kind === 'text' ? element.textContent : '')
          || ({ image: 'MEDIA NODE', link: 'HYPERLINK', control: 'INTERACTIVE NODE', card: 'CONTENT CARD' }[choice.kind] || 'PAGE NODE');
        this.scanElement(element, String(label).slice(0, 36), { ambient: true });
      }
    }

    steerHeading(angleDelta, seconds, mode = 'route') {
      const maxRate = this.shape.maxAngularVelocity || 1.8;
      const desired = clamp(angleDelta / Math.max(0.05, seconds * 2.0), -maxRate, maxRate);
      const tau = this.shape.morphology === 'arachnid' ? 0.048 : (this.shape.morphology === 'millipede' ? 0.105 : 0.070);
      const ease = 1 - Math.exp(-Math.max(0, seconds) / tau);
      this.angularVelocity = lerp(this.angularVelocity || 0, desired, ease);
      if (Math.sign(this.angularVelocity) !== Math.sign(angleDelta)) this.angularVelocity *= 0.42;
      const step = Math.sign(angleDelta) * Math.min(Math.abs(angleDelta), Math.abs(this.angularVelocity * seconds));
      this.heading += step;
      this.heading = Math.atan2(Math.sin(this.heading), Math.cos(this.heading));
      return Math.abs(step) / Math.max(seconds, 0.001);
    }

    moveAlongRoute(dt, active) {
      const seconds = clamp(dt / 1000, 0, 0.04);
      let waypoint = this.navPath[this.navIndex];
      while (waypoint) {
        const dx = waypoint.x - this.head.x, dy = waypoint.y - this.head.y;
        const d = Math.hypot(dx, dy);
        const forward = { x: Math.cos(this.heading), y: Math.sin(this.heading) };
        const waypointRadius = this.manager && this.manager.taskScope === 'saved' ? 28 : 14;
        const passed = dx * forward.x + dy * forward.y < -4 && d < (this.manager && this.manager.taskScope === 'saved' ? 34 : 24);
        if (d < waypointRadius || passed) { this.navIndex++; waypoint = this.navPath[this.navIndex]; }
        else break;
      }
      if (!waypoint) {
        const decel = active ? CONFIG.activeAcceleration : CONFIG.idleAcceleration;
        this.movementSpeed = Math.max(0, this.movementSpeed - decel * seconds);
        const travel = this.movementSpeed * seconds;
        this.head.x = clamp(this.head.x + Math.cos(this.heading) * travel, 30, this.width - 30);
        this.head.y = clamp(this.head.y + Math.sin(this.heading) * travel, 30, this.height - 30);
        this.velocity.x = Math.cos(this.heading) * this.movementSpeed;
        this.velocity.y = Math.sin(this.heading) * this.movementSpeed;
        this.lastFrameStep = travel;
        return;
      }

      let lookIndex = this.navIndex;
      while (lookIndex + 1 < this.navPath.length && dist(this.head, this.navPath[lookIndex]) < 54) lookIndex++;
      const aim = this.navPath[lookIndex] || waypoint;
      const separation = this.manager ? this.manager.getSeparationVector(this) : { x: 0, y: 0 };
      const steerAim = { x: aim.x + separation.x * 0.68, y: aim.y + separation.y * 0.68 };
      const desiredHeading = Math.atan2(steerAim.y - this.head.y, steerAim.x - this.head.x);
      const angleDelta = shortestAngle(this.heading, desiredHeading);
      // Species-specific angular caps preserve Mote's quick pivots, Pip's measured turns
      // and Rook's slower, broad-body steering. Braking still controls tight high-speed arcs.
      const turnCap = this.shape.maxAngularVelocity || (active ? CONFIG.activeTurnRate : CONFIG.idleTurnRate);
      const easedDelta = clamp(angleDelta, -turnCap * seconds * 2.8, turnCap * seconds * 2.8);
      this.turnRateNow = this.steerHeading(easedDelta, seconds, 'route');

      const endDistance = dist(this.head, this.navPath[this.navPath.length - 1] || waypoint);
      const devSpeed = this.manager && active ? this.manager.devTuning.speedMultiplier : 1;
      const digestionScale = this.microState.digestUntil > now() ? 0.62 : 1;
      const coilScale = this.shape.morphology === 'millipede' && this.microState.rookCoilUntil > now() ? 0.66 : 1;
      const returnScale = this.viewportRecoveryUntil > now() && this.currentTarget && this.currentTarget.viewportRecovery ? 1.42 : 1;
      const maxSpeed = (active ? CONFIG.activeSpeed : CONFIG.idleSpeed) * (this.shape.travelSpeedScale || 1) * devSpeed * digestionScale * coilScale * returnScale;
      const acceleration = (active ? CONFIG.activeAcceleration : CONFIG.idleAcceleration) * (this.shape.accelerationScale || 1) * devSpeed * returnScale;
      const arrivalBrake = this.currentTarget && this.currentTarget.savedGrid ? 38 : 23;
      const brakingSpeed = Math.sqrt(Math.max(0, 2 * acceleration * Math.max(0, endDistance - arrivalBrake)));
      const turnBrake = lerp(1, 0.50, clamp(Math.abs(angleDelta) / 2.6, 0, 1));
      const desiredSpeed = Math.min(maxSpeed, brakingSpeed) * turnBrake;
      const delta = desiredSpeed - this.movementSpeed;
      this.movementSpeed = Math.max(0, this.movementSpeed + clamp(delta, -acceleration * seconds * 1.25, acceleration * seconds));

      const aimDistance = Math.hypot(aim.x - this.head.x, aim.y - this.head.y) || 1;
      const travel = Math.min(this.movementSpeed * seconds, Math.max(0.35, aimDistance * 0.42));
      this.head.x = clamp(this.head.x + Math.cos(this.heading) * travel, 30, this.width - 30);
      this.head.y = clamp(this.head.y + Math.sin(this.heading) * travel, 30, this.height - 30);
      this.velocity.x = Math.cos(this.heading) * this.movementSpeed;
      this.velocity.y = Math.sin(this.heading) * this.movementSpeed;
      this.lastFrameStep = travel;
    }

    moveTowardCursor(dt) {
      if (!this.cursor.seen) return;
      const seconds = clamp(dt / 1000, 0, 0.04);
      if (!this.cursor.lagInitialised) {
        this.cursor.lagX = this.head.x;
        this.cursor.lagY = this.head.y;
        this.cursor.lagInitialised = true;
      }
      // Keep the user's requested cushioning, but let Pip accelerate decisively when it falls behind.
      const alpha = 1 - Math.exp(-seconds / CONFIG.cursorLagSeconds);
      this.cursor.lagX = lerp(this.cursor.lagX, this.cursor.x, alpha);
      this.cursor.lagY = lerp(this.cursor.lagY, this.cursor.y, alpha);
      const mouseSpeed = Math.hypot(this.cursor.vx, this.cursor.vy);
      const travelDirection = mouseSpeed > 24 ? normalise(this.cursor.vx, this.cursor.vy) : { x: Math.cos(this.heading), y: Math.sin(this.heading) };
      const trail = mouseSpeed > 24 ? clamp(CONFIG.cursorTrailingDistance + mouseSpeed * 0.010, 20, 38) : CONFIG.cursorTrailingDistance;
      const formation = this.manager ? this.manager.getCursorOffset(this) : { x: 0, y: 0 };
      const separation = this.manager ? this.manager.getSeparationVector(this) : { x: 0, y: 0 };
      const destination = {
        x: clamp(this.cursor.lagX - travelDirection.x * trail + formation.x + separation.x, 30, this.width - 30),
        y: clamp(this.cursor.lagY - travelDirection.y * trail + formation.y + separation.y, 30, this.height - 30)
      };
      if (this.currentTarget) {
        const targetDistance = dist(destination, this.currentTarget);
        const attention = 0.24 * clamp(1 - targetDistance / 460, 0, 1);
        destination.x = lerp(destination.x, this.currentTarget.x, attention);
        destination.y = lerp(destination.y, this.currentTarget.y, attention);
      }
      const dx = destination.x - this.head.x, dy = destination.y - this.head.y;
      const distance = Math.hypot(dx, dy);
      const desiredHeading = distance > 4 ? Math.atan2(dy, dx) : this.heading;
      const angleDelta = shortestAngle(this.heading, desiredHeading);
      const turnCap = this.shape.maxAngularVelocity || CONFIG.cursorTurnRate;
      const easedDelta = clamp(angleDelta, -turnCap * seconds * 2.8, turnCap * seconds * 2.8);
      this.turnRateNow = this.steerHeading(easedDelta, seconds, 'cursor');

      const catchUp = clamp((distance - 12) / 118, 0, 1);
      const pointerMotion = clamp(mouseSpeed / 1050, 0, 1);
      const devSpeed = this.manager ? this.manager.devTuning.speedMultiplier : 1;
      const digestionScale = this.microState.digestUntil > now() ? 0.62 : 1;
      const coilScale = this.shape.morphology === 'millipede' && this.microState.rookCoilUntil > now() ? 0.66 : 1;
      const targetSpeed = distance < 10 ? 0 : Math.min(CONFIG.cursorMaxSpeed * (this.shape.travelSpeedScale || 1) * devSpeed * digestionScale * coilScale, (42 + distance * 1.02 + pointerMotion * 82 + catchUp * 56) * (this.shape.travelSpeedScale || 1) * devSpeed * digestionScale * coilScale);
      const turnBrake = lerp(1, 0.68, clamp(Math.abs(angleDelta) / 2.7, 0, 1));
      const desiredSpeed = targetSpeed * turnBrake;
      const acceleration = CONFIG.cursorAcceleration * lerp(0.88, 1.48, Math.max(catchUp, pointerMotion)) * devSpeed;
      const speedDelta = desiredSpeed - this.movementSpeed;
      this.movementSpeed = Math.max(0, this.movementSpeed + clamp(speedDelta, -acceleration * seconds * 1.55, acceleration * seconds));
      const travel = Math.min(this.movementSpeed * seconds, Math.max(0, distance - 3));
      this.head.x = clamp(this.head.x + Math.cos(this.heading) * travel, 30, this.width - 30);
      this.head.y = clamp(this.head.y + Math.sin(this.heading) * travel, 30, this.height - 30);
      this.velocity.x = Math.cos(this.heading) * this.movementSpeed;
      this.velocity.y = Math.sin(this.heading) * this.movementSpeed;
      this.lastFrameStep = travel;
    }

    nextTarget(time) {
      if (this.currentTarget && this.currentTarget.element && time - (this.currentTarget.rectUpdatedAt || 0) > 220) {
        const target = this.currentTarget;
        target.rectUpdatedAt = time;
        if (!target.element.isConnected) {
          target.maxUntil = Math.min(target.maxUntil || time, time + 180);
        } else {
          const rect = this.getCachedElementRect(target.element, target, time, 170);
          if (rect && rect.width > 0 && rect.height > 0) {
            const nextX = rect.left + rect.width * (target.focusU || 0.46);
            const nextY = rect.top + rect.height * (target.focusV || 0.44);
            const shift = Math.hypot(nextX - target.x, nextY - target.y);
            target.rect = { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, width: rect.width, height: rect.height };
            target.x = nextX; target.y = nextY;
            if (shift > 24 && target.savedGrid) this.setRouteTo(target, 'TARGET-' + target.id + '-REFLOW');
          }
        }
      }
      if (this.currentTarget) {
        const d = dist(this.head, this.currentTarget);
        const arrivalRadius = this.currentTarget.savedGrid ? 42 : 26;
        if ((d < arrivalRadius && time >= this.currentTarget.holdUntil) || time >= this.currentTarget.maxUntil) {
          this.currentTarget.visited = true;
          if (this.currentTarget.viewportRecovery) {
            this.viewportRecoveryElement = null;
            this.viewportRecoveryUntil = 0;
            this.viewportRecoveryPending = false;
            this.viewportRecoveryCooldownUntil = time + 1500;
          }
          this.explorationMemory.push({ x: this.currentTarget.x, y: this.currentTarget.y, kind: this.currentTarget.kind || 'surface', at: time });
          if (this.explorationMemory.length > 36) this.explorationMemory.splice(0, this.explorationMemory.length - 36);
          this.currentTarget = null;
          this.navKey = '';
          this.navPath = [];
          this.navIndex = 0;
        }
      }
      if (!this.currentTarget && this.scanQueue.length) {
        const recoveryIndex = this.scanQueue.findIndex(item => item && item.viewportRecovery);
        const next = recoveryIndex >= 0 ? this.scanQueue.splice(recoveryIndex, 1)[0] : this.scanQueue.shift();
        const distance = dist(this.head, next);
        next.holdUntil = time + (next.ambient ? 520 : CONFIG.targetHoldMs);
        next.maxUntil = time + clamp(distance / 112 * 1000 + 2600, 3400, 13500);
        next.lockAt = time;
        this.currentTarget = next;
        if (this.manager && this.manager.broadcastDiscovery) this.manager.broadcastDiscovery(this, next, time);
        this.setRouteTo(next, 'TARGET-' + next.id);
      }
    }

    recordSpinePath() {
      const head = this.head;
      const last = this.spinePath[0];
      if (!last || dist(last, head) >= 1.35) this.spinePath.unshift({ x: head.x, y: head.y });
      const maxHistory = this.shape.bodySpacing * (this.shape.bodySegments + 7) + 180;
      let accumulated = 0, keep = this.spinePath.length;
      for (let i = 1; i < this.spinePath.length; i++) {
        accumulated += dist(this.spinePath[i - 1], this.spinePath[i]);
        if (accumulated > maxHistory) { keep = i + 1; break; }
      }
      if (keep < this.spinePath.length) this.spinePath.length = keep;

      this.body[0].x = head.x;
      this.body[0].y = head.y;
      for (let segment = 1; segment < this.body.length; segment++) {
        let remaining = segment * this.shape.bodySpacing;
        let placed = false;
        for (let i = 0; i < this.spinePath.length - 1; i++) {
          const a = this.spinePath[i], b = this.spinePath[i + 1];
          const length = dist(a, b);
          if (length >= remaining && length > 0.001) {
            const t = remaining / length;
            this.body[segment].x = lerp(a.x, b.x, t);
            this.body[segment].y = lerp(a.y, b.y, t);
            placed = true;
            break;
          }
          remaining -= length;
        }
        if (!placed) {
          const fallback = this.spinePath[this.spinePath.length - 1] || head;
          this.body[segment].x = fallback.x - Math.cos(this.heading) * remaining;
          this.body[segment].y = fallback.y - Math.sin(this.heading) * remaining;
        }
      }
      // The spine already follows the travelled path. This tiny additional offset models
      // weight moving outward through a turn; it is recalculated each frame, never accumulated.
      const lean = clamp(this.bodyLean || 0, -0.19, 0.19);
      if (Math.abs(lean) > 0.002) {
        for (let segment = 1; segment < this.body.length; segment++) {
          const previous = this.body[segment - 1];
          const next = this.body[Math.min(this.body.length - 1, segment + 1)];
          const axis = normalise(previous.x - next.x, previous.y - next.y);
          const normal = { x: -axis.y, y: axis.x };
          const falloff = Math.pow(1 - segment / this.body.length, 1.18);
          const offset = -lean * 9.5 * falloff;
          this.body[segment].x += normal.x * offset;
          this.body[segment].y += normal.y * offset;
        }
      }
    }

    updateLegs(dt, time, active) {
      const speedRatio = clamp(this.movementSpeed / (active ? Math.max(CONFIG.activeSpeed, 1) : CONFIG.cursorMaxSpeed), 0, 1);
      const digestionCadence = this.microState.digestUntil > time ? 0.68 : 1;
      const freezeCadence = this.microState.moteFreezeUntil > time ? 0.34 : 1;
      const cadence = (active ? lerp(CONFIG.gaitCadenceIdle, CONFIG.gaitCadenceActive, speedRatio) : lerp(CONFIG.gaitCadenceIdle * 0.82, CONFIG.gaitCadenceCursor, speedRatio)) * (this.shape.gaitScale || 1) * digestionCadence * freezeCadence;
      const seconds = clamp(dt / 1000, 0, 0.04);
      this.gaitClock = mod1(this.gaitClock + seconds * cadence);
      this.gaitPhase = this.gaitClock;
      const dimensions = this.getLegDimensions();
      const maxReach = dimensions.reach;
      // At most one DOM-backed tactile search per crawler every 125–180ms.
      // This prevents Rook's 36 feet from repeatedly walking the DOM on every frame.
      let tactileProbeBudget = time >= (this.nextTactileProbeAt || 0) ? 1 : 0;

      for (const leg of this.legs) {
        // Recover a malformed foot before it can poison the IK chain or disappear.
        if (!Number.isFinite(leg.x) || !Number.isFinite(leg.y)) {
          const resetRoot = this.getLegRoot(leg) || this.head;
          const resetForward = { x: Math.cos(this.heading), y: Math.sin(this.heading) };
          const resetNormal = { x: -resetForward.y, y: resetForward.x };
          leg.x = resetRoot.x + resetForward.x * 5 + resetNormal.x * leg.side * this.shape.legSpread;
          leg.y = resetRoot.y + resetForward.y * 5 + resetNormal.y * leg.side * this.shape.legSpread;
          leg.fromX = leg.toX = leg.x; leg.fromY = leg.toY = leg.y;
          leg.stepping = false; leg.probeAt = time + 450;
          this.clearFootContact(leg);
        }
        // A planted foot follows its actual DOM surface (including scroll/resize)
        // until that leg is selected to step again.
        this.syncPlantedFoot(leg);
        const anchor = this.getLegRoot(leg);
        const before = this.body[Math.max(0, leg.anchorIndex - 1)];
        const after = this.body[Math.min(this.body.length - 1, leg.anchorIndex + 1)];
        const tangent = this.shape.morphology === 'arachnid'
          ? { x: Math.cos(this.heading), y: Math.sin(this.heading) }
          : normalise(before.x - after.x, before.y - after.y);
        const normal = { x: -tangent.y, y: tangent.x };
        // Small per-limb personality offsets prevent a perfectly mechanical metronome.
        const personality = Math.sin(time * (this.shape.morphology === 'arachnid' ? 0.00049 : 0.00037) + leg.id * 1.73) * (this.shape.morphology === 'arachnid' ? 0.23 : 0.16);
        const stride = CONFIG.strideForward * (this.shape.strideScale || 1) * (0.78 + speedRatio * 0.34) * leg.cadenceScale * (1 + personality);
        const probeBias = Math.sin(time * 0.00051 + leg.id * 2.11) * (this.shape.morphology === 'millipede' ? 1.0 : 2.2);
        const pairBias = this.shape.morphology === 'arachnid' ? (1.5 - leg.pair) * 5.5 : 0;
        const freezeTuck = this.microState.moteFreezeUntil > time && this.shape.morphology === 'arachnid' ? 0.82 : 1;
        const spread = (this.shape.legSpread + probeBias + (this.shape.morphology === 'arachnid' ? Math.sin(leg.pair * .9) * 2.2 : 0)) * freezeTuck;
        const goal = this.clampToReach(anchor, {
          x: anchor.x + tangent.x * (stride + pairBias) + normal.x * leg.side * spread,
          y: anchor.y + tangent.y * (stride + pairBias) + normal.y * leg.side * spread
        }, maxReach - 1);

        // Each limb runs a slightly different local clock. This creates small independent probes
        // without losing the overall travelling wave down the body.
        leg.phase = mod1(leg.phase + seconds * cadence * leg.cadenceScale);
        const phase = leg.phase;
        const swingRatio = CONFIG.gaitSwingRatio * leg.swingScale;
        const swingWindow = phase < swingRatio;
        const extension = dist(anchor, leg);

        const beginStep = (forced = false) => {
          const contact = this.pickFootContact(goal, anchor, leg);
          const landing = contact || goal;
          leg.stepping = true;
          leg.forcedStep = forced;
          leg.fromX = leg.x; leg.fromY = leg.y;
          leg.toX = landing.x; leg.toY = landing.y;
          if (contact) {
            leg.contactFeatureId = contact.featureId;
            leg.contactElement = contact.element;
            leg.contactPointIndex = contact.pointIndex;
            leg.contactU = contact.u; leg.contactV = contact.v;
            leg.contactX = contact.x; leg.contactY = contact.y;
          } else this.clearFootContact(leg);
          leg.tactileLanding = !!contact;
          leg.stepAt = time;
          const base = forced ? CONFIG.forcedStepDurationMs : (Math.max(0.12, swingRatio - phase) / Math.max(0.22, cadence * leg.cadenceScale) * 1000);
          leg.stepDuration = clamp(base * leg.stepScale, forced ? 190 : 145, forced ? 330 : 520);
        };

        // Tactile foraging: a foot occasionally reaches for a nearby real interface edge.
        // Attempts are staggered per foot and budgeted per crawler; unsuccessful probes
        // always receive a cooldown, not just successful landings.
        if (!Number.isFinite(leg.probeAt) || leg.probeAt <= 0) leg.probeAt = time + ((leg.id * 97) % 1250);
        const probeCooldown = this.shape.morphology === 'arachnid'
          ? 1260 + (leg.id % 4) * 145
          : CONFIG.tactileProbeCooldown * (1.18 + (leg.id % 5) * 0.16);
        if (!leg.stepping && tactileProbeBudget > 0 && time >= leg.probeAt) {
          tactileProbeBudget--;
          leg.probeAt = time + probeCooldown + ((leg.id * 37) % 190);
          this.nextTactileProbeAt = time + (this.shape.morphology === 'millipede' ? 180 : 135);
          let tactile = null, tactileScore = CONFIG.tactileProbeRadius;
          if (this.shape.morphology === 'arachnid') {
            // Each Mote foot searches from its own position and cannot claim another foot's point.
            tactile = this.pickFootContact({ x: leg.x, y: leg.y }, anchor, leg);
            if (tactile) tactileScore = dist(leg, tactile);
          } else {
            for (const feature of this.surfaceFeatures) {
              if (!feature.element || !feature.element.isConnected) continue;
              for (let pointIndex=0; pointIndex<feature.points.length; pointIndex++) {
                const point=feature.points[pointIndex];
                const d = dist(leg, point);
                if (d < tactileScore && dist(anchor, point) < maxReach - 5 && dist(anchor, point) > 13) {
                  const contact=this.createFootContact(feature,point,pointIndex);
                  if(contact){tactile=contact;tactileScore=d;}
                }
              }
            }
          }
          const probeChance = this.shape.morphology === 'arachnid' ? -0.12 : 0.35;
          // Independent probe timing lets Mote's feet inspect different nearby page edges.
          if (tactile && Math.sin(time * 0.0011 + leg.id * 2.7) > probeChance) {
            leg.fromX = leg.x; leg.fromY = leg.y;
            leg.toX = tactile.x; leg.toY = tactile.y;
            if (tactile.element) {
              leg.contactFeatureId = tactile.featureId;
              leg.contactElement = tactile.element;
              leg.contactPointIndex = tactile.pointIndex;
              leg.contactU = tactile.u; leg.contactV = tactile.v;
              leg.contactX = tactile.x; leg.contactY = tactile.y;
            }
            leg.tactileLanding = true;
            leg.stepAt = time;
            leg.stepDuration = this.shape.morphology === 'arachnid' ? (235 + (leg.id % 4) * 42) : (260 + (leg.id % 4) * 35);
            leg.stepping = true; leg.forcedStep = false;
          }
        }

        // Planted feet stay still; only step when the leg's own reach or swing phase requires it.
        if (!leg.stepping && extension > maxReach * 0.91) beginStep(true);
        if (leg.stepping) {
          const p = clamp((time - leg.stepAt) / leg.stepDuration, 0, 1);
          const eased = smooth(p);
          const lift = Math.pow(Math.sin(p * Math.PI), 0.92) * ((6.1 + speedRatio * 1.8) * leg.liftScale);
          const lateralArc = Math.sin(p * Math.PI) * leg.side * 1.15;
          leg.x = lerp(leg.fromX, leg.toX, eased) - normal.x * leg.side * lift + tangent.x * lateralArc;
          leg.y = lerp(leg.fromY, leg.toY, eased) - normal.y * leg.side * lift + tangent.y * lateralArc;
          if (p >= 1) {
            leg.x = leg.toX; leg.y = leg.toY;
            leg.stepping = false;
            leg.forcedStep = false;
            if (leg.tactileLanding) {
              leg.contactHoldUntil = time + (this.shape.morphology === 'arachnid' ? (560 + (leg.id % 5) * 74) : (285 + (leg.id % 5) * 38));
              leg.contactX = leg.x; leg.contactY = leg.y;
              leg.tactileLanding = false;
            }
          }
        } else if (time >= (leg.contactHoldUntil || 0) && swingWindow && (!leg.phaseInitialised || leg.lastPhase >= swingRatio)) {
          beginStep(false);
        }

        // A final reach guard prevents stretching while body curvature changes.
        const finalExtension = dist(anchor, leg);
        if (finalExtension > maxReach - 1) {
          const safe = this.clampToReach(anchor, leg, maxReach - 1);
          leg.x = safe.x; leg.y = safe.y;
        }
        const plantedBlendTarget = leg.stepping ? 0 : (time < (leg.contactHoldUntil || 0) ? 1 : 0.72);
        const contactEase = 1 - Math.exp(-Math.max(0, seconds) / 0.055);
        leg.contactBlend = lerp(leg.contactBlend || 0, plantedBlendTarget, contactEase);
        leg.lastPhase = phase;
        leg.phaseInitialised = true;
      }
    }

    twoBoneIK(root, foot, upper, lower, bend) {
      const safeRoot = root && Number.isFinite(root.x) && Number.isFinite(root.y) ? root : this.head;
      if (!safeRoot || !Number.isFinite(safeRoot.x) || !Number.isFinite(safeRoot.y) || !foot || !Number.isFinite(foot.x) || !Number.isFinite(foot.y)) {
        return { x: Number.isFinite(safeRoot?.x) ? safeRoot.x : 0, y: Number.isFinite(safeRoot?.y) ? safeRoot.y : 0 };
      }
      upper = Number.isFinite(upper) ? Math.max(1, upper) : CONFIG.legUpper;
      lower = Number.isFinite(lower) ? Math.max(1, lower) : CONFIG.legLower;
      bend = Number.isFinite(bend) ? clamp(bend, -1.25, 1.25) : 1;
      let dx = foot.x - safeRoot.x, dy = foot.y - safeRoot.y;
      let d = Math.hypot(dx, dy);
      if (!Number.isFinite(d) || d < 0.001) d = 0.001;
      const maxReach = Math.max(2, upper + lower - 1);
      const minReach = Math.min(maxReach, Math.abs(upper - lower) + 1);
      const clampedD = clamp(d, minReach, maxReach);
      dx = dx / d * clampedD; dy = dy / d * clampedD; d = Math.max(0.001, clampedD);
      const ux = dx / d, uy = dy / d;
      const along = (upper * upper - lower * lower + d * d) / (2 * d);
      const height = Math.sqrt(Math.max(0, upper * upper - along * along));
      const px = -uy * bend, py = ux * bend;
      const result = { x: safeRoot.x + ux * along + px * height, y: safeRoot.y + uy * along + py * height };
      return Number.isFinite(result.x) && Number.isFinite(result.y) ? result : { x: safeRoot.x, y: safeRoot.y };
    }

    distanceToTrail(point) {
      if (this.trail.length < 2) return dist(this.head, point);
      let best = Infinity;
      for (let i = 1; i < this.trail.length; i++) {
        const a = this.trail[i - 1], b = this.trail[i];
        const vx = b.x - a.x, vy = b.y - a.y;
        const length2 = vx * vx + vy * vy || 1;
        const t = clamp(((point.x - a.x) * vx + (point.y - a.y) * vy) / length2, 0, 1);
        const px = a.x + vx * t, py = a.y + vy * t;
        best = Math.min(best, Math.hypot(point.x - px, point.y - py));
      }
      return best;
    }

    applyRookCoil(time) {
      if (this.shape.morphology !== 'millipede' || this.microState.rookCoilUntil <= time) return;
      const state = this.microState;
      const duration = Math.max(1, state.rookCoilDuration || 720);
      const progress = clamp((time - state.rookCoilAt) / duration, 0, 1);
      const amplitude = Math.sin(progress * Math.PI) * 13.5;
      const sign = state.rookCoilSide || 1;
      for (let i = 5; i < this.body.length; i++) {
        const previous = this.body[i - 1], next = this.body[Math.min(this.body.length - 1, i + 1)];
        const tangent = normalise(previous.x - next.x, previous.y - next.y);
        const normal = { x: -tangent.y, y: tangent.x };
        const t = (i - 4) / Math.max(1, this.body.length - 4);
        const offset = amplitude * Math.pow(clamp(t, 0, 1), 1.45) * sign;
        this.body[i].x += normal.x * offset;
        this.body[i].y += normal.y * offset;
      }
    }

    update(dt, time) {
      if (this.manager && this.manager.updateViewportRecovery) this.manager.updateViewportRecovery(this, time);
      this.refreshSurfaceFeatures(time);
      this.nextTarget(time);
      const hasScanWork = !!(this.taskActive || this.currentTarget || this.scanQueue.length);
      const oldHead = { x: this.head.x, y: this.head.y };
      const oldHeading = this.heading;

      // Cursor-follow is never starved by scan queues. Scan targets continue to
      // render, pulse and age in parallel; a nearby active target can gently bias
      // the follower without taking over its movement controller.
      const tactilePause = time < (this.microState.edgeTastingUntil || 0) || time < (this.microState.moteFreezeUntil || 0);
      const returningToView = this.viewportRecoveryUntil > time && this.currentTarget && this.currentTarget.viewportRecovery;
      if (returningToView) {
        const key = 'TARGET-' + this.currentTarget.id;
        if (this.navKey !== key || !this.navPath.length) this.setRouteTo(this.currentTarget, key);
        this.moveAlongRoute(dt, true);
      } else if (tactilePause) {
        this.movementSpeed = Math.max(0, this.movementSpeed - CONFIG.activeAcceleration * (dt / 1000) * 1.4);
        this.velocity.x *= 0.62; this.velocity.y *= 0.62;
      } else if (this.cursorFollowEnabled && this.cursor.seen) {
        this.moveTowardCursor(dt);
      } else if (hasScanWork) {
        if (!this.currentTarget && !this.scanQueue.length && this.taskActive && this.manager && this.manager.taskScope === 'saved') {
          this.manager.scanSavedGrid(6);
        }
        if (this.currentTarget) {
          const key = 'TARGET-' + this.currentTarget.id;
          if (this.navKey !== key && this.navKey !== key + '-REFLOW' || !this.navPath.length) this.setRouteTo(this.currentTarget, key);
          this.moveAlongRoute(dt, true);
        } else {
          // Keep sync visibly alive with planted-foot/gait activity, but do not roam
          // away from the saved grid while waiting for the next thumbnail batch.
          this.movementSpeed = Math.max(0, this.movementSpeed - CONFIG.activeAcceleration * (dt / 1000) * 1.8);
          this.velocity.x *= 0.72; this.velocity.y *= 0.72;
          this.lastFrameStep = 0;
        }
      } else {
        const socialFollow = this.characterId === 'rook' && this.microState.socialFollowPoint && this.microState.socialFollowUntil > time;
        if (socialFollow && dist(this.head, this.microState.socialFollowPoint) > 54) {
          const key = this.microState.socialFollowKey || 'SOCIAL-DISCOVERY';
          if (this.navKey !== key || !this.navPath.length || this.navIndex >= this.navPath.length) this.setRouteTo(this.microState.socialFollowPoint, key);
          this.moveAlongRoute(dt, false);
        } else {
          if (this.microState.socialFollowUntil <= time && this.navKey && this.navKey.startsWith('SOCIAL-')) {
            this.microState.socialFollowPoint = null; this.microState.socialFollowKey = ''; this.navKey = ''; this.navPath = []; this.navIndex = 0;
          }
          this.maybeQueueAmbientScan(time);
          this.nextTarget(time);
          if (this.currentTarget) {
            const key = 'TARGET-' + this.currentTarget.id;
            if (this.navKey !== key || !this.navPath.length) this.setRouteTo(this.currentTarget, key);
            this.moveAlongRoute(dt, true);
          } else {
            if ((!this.navPath.length || this.navIndex >= this.navPath.length) && time >= this.nextRoamAt) this.chooseRoamDestination(time);
            this.moveAlongRoute(dt, false);
          }
        }
      }

      const secondsForTurn = Math.max(0.001, dt / 1000);
      this.turnRateNow = clamp(shortestAngle(oldHeading, this.heading) / secondsForTurn, -2.8, 2.8);
      const leanTarget = clamp(this.turnRateNow * 0.12, -0.19, 0.19);
      const leanEase = 1 - Math.exp(-Math.max(0, dt) / 145);
      this.bodyLean = lerp(this.bodyLean || 0, leanTarget, leanEase);
      this.recordSpinePath();
      this.applyRookCoil(time);
      this.updateForaging(dt, time);
      const activeGait = hasScanWork || (this.cursorFollowEnabled && this.cursor.seen);
      this.updateLegs(dt, time, activeGait);
      this.updateMicroBehaviours(dt, time);
      this.updateTelemetryAnchor(dt);
      if (dist(oldHead, this.head) > 0.65) {
        this.trail.push({ x: this.head.x, y: this.head.y, t: time });
        if (this.trail.length > 74) this.trail.shift();
      }
      this.nodes = this.nodes.filter(node => time - node.createdAt < 18000 || node === this.currentTarget);
      this.lastFrameStep = dist(oldHead, this.head);
    }

    updateMicroBehaviours(dt, time) {
      const state = this.microState;
      // Mote intermittently freezes to listen to a surface, then tips its cephalothorax and tests with its palps.
      if (this.shape.morphology === 'arachnid' && time >= (state.nextMoteFreezeAt || 0) && !this.cursorFollowEnabled && !this.taskActive) {
        state.moteFreezeUntil = time + 250 + Math.random() * 170;
        state.nextMoteFreezeAt = time + 4200 + Math.random() * 3600;
        state.headTiltTarget = (Math.random() - .5) * .30;
        state.palpTwitchUntil = time + 420 + Math.random() * 260;
      }
      // Edge tasting: Pip and Mote hesitate briefly when they reach a card/image boundary.
      if (this.shape.morphology !== 'millipede' && time >= (state.edgeTasteCooldownAt || 0) && time > (state.edgeTastingUntil || 0)) {
        for (const feature of this.surfaceFeatures) {
          if (!feature.element || !feature.element.isConnected || !['image','card'].includes(feature.kind)) continue;
          const r=this.getCachedElementRect(feature.element, feature, time, 120);if(!r||r.width<32||r.height<28)continue;
          const inside=this.head.x>=r.left&&this.head.x<=r.right&&this.head.y>=r.top&&this.head.y<=r.bottom;
          let side='top',distance=Infinity;
          const edges=[['top',Math.abs(this.head.y-r.top)],['bottom',Math.abs(this.head.y-r.bottom)],['left',Math.abs(this.head.x-r.left)],['right',Math.abs(this.head.x-r.right)]];
          for(const item of edges)if(item[1]<distance){side=item[0];distance=item[1];}
          const outsideX=Math.max(r.left-this.head.x,0,this.head.x-r.right),outsideY=Math.max(r.top-this.head.y,0,this.head.y-r.bottom);
          const outsideDistance=Math.hypot(outsideX,outsideY);
          if((inside&&distance<15)||(!inside&&outsideDistance<12)){
            state.edgeTastingUntil=time+460+Math.random()*260;state.edgeTasteCooldownAt=time+5600+Math.random()*2400;
            state.edgeTastingRect={left:r.left,top:r.top,right:r.right,bottom:r.bottom};state.edgeTasteSide=side;
            state.headTiltTarget=(side==='left'?-1:side==='right'?1:Math.random()-.5)*.13;
            state.palpTwitchUntil=time+520;
            break;
          }
        }
      }
      const socialCue = this.manager && this.manager.getRecentDiscovery ? this.manager.getRecentDiscovery(this, time) : null;
      if (socialCue && state.socialSignalId !== socialCue.id) {
        state.socialSignalId = socialCue.id;
        state.socialFocusPoint = { x: socialCue.x, y: socialCue.y };
        state.socialFocusUntil = time + (this.characterId === 'mote' ? 1050 : 1450);
        state.socialPulseUntil = time + 1120;
        state.socialResponse = this.characterId === 'pip' ? 'observe' : (this.characterId === 'mote' ? 'inspect' : 'follow');
        state.socialRippleAt = time;
        if (this.characterId === 'pip') state.headTiltTarget = Math.sin(socialCue.id * 1.37) * .105;
        if (this.characterId === 'mote') state.palpTwitchUntil = time + 980;
        if (this.characterId === 'rook' && !this.cursorFollowEnabled && !this.taskActive && !this.currentTarget) {
          const d = dist(this.head, socialCue);
          if (d > 92 && d < 430) {
            state.socialFollowPoint = { x: socialCue.x, y: socialCue.y };
            state.socialFollowUntil = time + 2550;
            state.socialFollowKey = 'SOCIAL-' + socialCue.id;
          }
        }
      }
      if (state.socialFocusUntil <= time) state.socialFocusPoint = null;

      let focus = null;
      if (this.currentTarget) focus = this.currentTarget;
      else if (state.socialFocusPoint && state.socialFocusUntil > time) focus = { ...state.socialFocusPoint, kind: 'companion' };
      else {
        let best = 230;
        for (const feature of this.surfaceFeatures) {
          const d = dist(this.head, feature);
          if (d < best) { best = d; focus = feature; }
        }
      }
      if (focus) {
        const dx = focus.x - this.head.x, dy = focus.y - this.head.y;
        const desired = clamp(shortestAngle(this.heading, Math.atan2(dy, dx)), -0.58, 0.58);
        state.gazeTarget = desired;
        state.focusKind = focus.kind || 'surface';
        state.focusAt = time;
      } else {
        state.gazeTarget = Math.sin(time * 0.00031) * 0.13;
        state.focusKind = 'surface';
      }
      const targetKey = this.currentTarget ? String(this.currentTarget.id || this.currentTarget.label || 'active') : '';
      if (targetKey && targetKey !== state.lastTargetKey) {
        state.lastTargetKey = targetKey;
        state.discoveryAt = time;
        state.discoveryKind = this.currentTarget.kind || 'surface';
        state.headTiltTarget = Math.sin(Number(this.currentTarget.id || 1) * 1.91) * 0.075;
      }
      const discoveryAge = state.discoveryAt ? (time - state.discoveryAt) / 760 : 1;
      state.discoveryPulse = state.discoveryAt ? Math.sin(Math.PI * clamp(discoveryAge, 0, 1)) : 0;
      let desiredHeadTilt = (state.headTiltTarget || 0) * state.discoveryPulse;
      if (this.shape.morphology === 'arachnid') {
        // Mote makes quick curious head-checks while the palps independently test the space.
        desiredHeadTilt += Math.sin(time * .0016) * (this.currentTarget ? .035 : .065);
        if (state.palpTwitchUntil > time) desiredHeadTilt += Math.sin(time * .014) * .045;
      } else if (this.shape.morphology === 'millipede') {
        // Rook's head remains level while a subtle wave travels through the long body.
        desiredHeadTilt *= .55;
      }
      const headEase = 1 - Math.exp(-Math.max(0, dt) / (this.shape.morphology === 'arachnid' ? 92 : 125));
      state.headTilt = lerp(state.headTilt || 0, desiredHeadTilt, headEase);

      const gazeEase = 1 - Math.exp(-Math.max(0, dt) / (focus ? 180 : 720));
      state.gazeAngle += (state.gazeTarget - state.gazeAngle) * gazeEase;
      if (time >= state.nextBlinkAt) {
        state.blinkUntil = time + 105;
        state.nextBlinkAt = time + 2600 + Math.random() * 3100;
      }
      if (!this.taskActive && !this.currentTarget && !this.cursorFollowEnabled && this.movementSpeed < 8 && time >= state.idleGestureAt) {
        state.gesture = (state.gesture + 1) % 4;
        state.idleGestureAt = time + 2400 + Math.random() * 2600;
      }
      state.blink = time < state.blinkUntil ? 1 - (time - (state.blinkUntil - 105)) / 105 : 0;
      state.gestureBlend = lerp(state.gestureBlend || 0, state.gesture, clamp(dt / 900, 0, 1));
      this.explorationMemory = this.explorationMemory.filter(item => time - item.at < 30000);
    }

    drawTrail(ctx) {
      if (this.trail.length < 2) return;
      for (let i = 1; i < this.trail.length; i++) {
        const p = this.trail[i];
        const alpha = i / this.trail.length * 0.17;
        ctx.fillStyle = 'rgba(86,229,245,' + alpha + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, 1 + i / this.trail.length * 1.25, 0, Math.PI * 2); ctx.fill();
      }
    }

    drawTargets(ctx, time) {
      const radius = CONFIG.trackingRadius;
      // The current inspection (or the first queued destination) is the primary focus.
      // It remains visible even while still outside the normal proximity radius.
      const focusNode = this.currentTarget || this.scanQueue[0] || null;
      const allEntries = this.nodes.map(node => {
        if(node.element && node.element.isConnected && node.element.getBoundingClientRect){
          const live=this.getCachedElementRect(node.element,node,time,88);
          if(live&&live.width>0&&live.height>0){
            node.rect=live; node.x=live.left+live.width*.5; node.y=live.top+live.height*.5;
          }
        }
        return {node,proximity:Math.min(dist(this.head,node),this.distanceToTrail(node))};
      });
      let focusEntry = focusNode ? allEntries.find(entry=>entry.node===focusNode) : null;
      if (focusNode && !focusEntry) focusEntry={node:focusNode,proximity:dist(this.head,focusNode)};
      const nearby=allEntries.filter(entry=>entry.node!==focusNode&&entry.proximity<=radius)
        .sort((a,b)=>a.proximity-b.proximity).slice(0,CONFIG.visibleNodes);
      const entries=focusEntry?[focusEntry,...nearby]:nearby;
      for (const entry of entries) {
        const node=entry.node;
        const active=node===focusNode;
        const executing=node===this.currentTarget;
        const age=time-node.createdAt;
        const pathFactor=clamp(1-entry.proximity/radius,0,1),ageFactor=active?1:clamp(1-age/15000,0,1);
        const visualIntensity=this.manager?this.manager.devTuning.visualIntensity:1;
        const alpha=clamp((active?.96:.36)*Math.max(active?.52:.13,pathFactor)*ageFactor*visualIntensity,0,1);
        const color=active?COLORS.red:COLORS.acid;
        ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=active?0.82:.58;ctx.shadowColor=color;ctx.shadowBlur=active?2.4:.8;
        const raw=node.rect;
        const rawValid=raw&&raw.width>8&&raw.height>8&&raw.width<this.width*.92&&raw.height<this.height*.92;
        if(rawValid){
          const r={left:clamp(raw.left,0,this.width),top:clamp(raw.top,0,this.height),right:clamp(raw.right,0,this.width),bottom:clamp(raw.bottom,0,this.height)};
          if(r.right-r.left>=8&&r.bottom-r.top>=8){
            const c=clamp(Math.min(r.right-r.left,r.bottom-r.top)*.075,5,12);
            ctx.beginPath();
            ctx.moveTo(r.left,r.top+c);ctx.lineTo(r.left,r.top);ctx.lineTo(r.left+c,r.top);
            ctx.moveTo(r.right-c,r.top);ctx.lineTo(r.right,r.top);ctx.lineTo(r.right,r.top+c);
            ctx.moveTo(r.right,r.bottom-c);ctx.lineTo(r.right,r.bottom);ctx.lineTo(r.right-c,r.bottom);
            ctx.moveTo(r.left+c,r.bottom);ctx.lineTo(r.left,r.bottom);ctx.lineTo(r.left,r.bottom-c);ctx.stroke();
            if(active){
              // ROI brackets arrive from a 1.4x search frame and settle with a soft spring.
              const progress=clamp((time-(node.lockAt||node.createdAt))/280,0,1);
              const spring=1+(1-progress)*.40+Math.sin(progress*Math.PI)*.045;
              const u=node.kind==='image'?(node.focusU??.5):.5,v=node.kind==='image'?(node.focusV??.5):.5;
              const fx=clamp(r.left+(r.right-r.left)*u,4,this.width-4),fy=clamp(r.top+(r.bottom-r.top)*v,4,this.height-4);
              node.focusX=fx;node.focusY=fy;
              const rw=clamp((r.right-r.left)*.18,13,34)*spring,rh=clamp((r.bottom-r.top)*.19,11,30)*spring,rc=clamp(Math.min(rw,rh)*.48,4,8);
              ctx.globalAlpha=alpha*(.62+.10*Math.sin(time*.004));ctx.lineWidth=.82;ctx.strokeStyle=rgbaFromHex(COLORS.red,.82);ctx.shadowBlur=2.6;
              ctx.beginPath();
              ctx.moveTo(fx-rw,fy-rh+rc);ctx.lineTo(fx-rw,fy-rh);ctx.lineTo(fx-rw+rc,fy-rh);
              ctx.moveTo(fx+rw-rc,fy-rh);ctx.lineTo(fx+rw,fy-rh);ctx.lineTo(fx+rw,fy-rh+rc);
              ctx.moveTo(fx+rw,fy+rh-rc);ctx.lineTo(fx+rw,fy+rh);ctx.lineTo(fx+rw-rc,fy+rh);
              ctx.moveTo(fx-rw+rc,fy+rh);ctx.lineTo(fx-rw,fy+rh);ctx.lineTo(fx-rw,fy+rh-rc);ctx.stroke();
              // Red focuser: restrained optical ring, split ticks, and central crosshair.
              ctx.beginPath();ctx.arc(fx,fy,8.5,0,Math.PI*2);ctx.stroke();
              for(let a=0;a<8;a++){const angle=a*Math.PI/4,inner=11.5,outer=a%2===0?16:14;ctx.beginPath();ctx.moveTo(fx+Math.cos(angle)*inner,fy+Math.sin(angle)*inner);ctx.lineTo(fx+Math.cos(angle)*outer,fy+Math.sin(angle)*outer);ctx.stroke();}
              ctx.beginPath();ctx.moveTo(fx-6,fy);ctx.lineTo(fx+6,fy);ctx.moveTo(fx,fy-6);ctx.lineTo(fx,fy+6);ctx.stroke();ctx.fillRect(fx-1.6,fy-1.6,3.2,3.2);
              // The telemetry route follows the crawler's heading and ends at the inspected ROI.
              const forward={x:Math.cos(this.heading),y:Math.sin(this.heading)},sx=this.head.x+forward.x*17,sy=this.head.y+forward.y*17;
              const mx=sx+(fx-sx)*.52,my=sy+(fy-sy)*.52;
              ctx.globalAlpha=alpha*.66;ctx.lineWidth=.68;ctx.setLineDash([2.2,3.2]);ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(mx,sy);ctx.lineTo(mx,my);ctx.lineTo(fx,my);ctx.lineTo(fx,fy);ctx.stroke();ctx.setLineDash([]);
              const hudW=91,hudH=13,hudX=clamp(fx-rw,4,this.width-hudW-4),hudY=clamp(fy-rh-hudH-5,4,this.height-hudH-4);
              ctx.fillStyle='rgba(8,5,7,.82)';ctx.fillRect(hudX,hudY,hudW,hudH);ctx.strokeStyle=rgbaFromHex(COLORS.red,.62);ctx.lineWidth=.55;ctx.strokeRect(hudX,hudY,hudW,hudH);
              ctx.fillStyle=rgbaFromHex(COLORS.red,.80);ctx.font='600 6px ui-monospace,SFMono-Regular,Menlo,monospace';ctx.textBaseline='middle';ctx.fillText((executing?'ROI LOCK':'ROI ACQUIRE')+' / '+String(node.id).padStart(3,'0'),hudX+4,hudY+6.5,hudW-8);
              const scanY=r.top+((time*.00025+node.id*.11)%1)*(r.bottom-r.top);ctx.globalAlpha=alpha*.34;ctx.beginPath();ctx.moveTo(r.left+4,scanY);ctx.lineTo(r.right-4,scanY);ctx.stroke();
              this.drawTargetReticleCross(ctx,r.left+5,r.top+5,2.1,COLORS.red,alpha*.58);this.drawTargetReticleCross(ctx,r.right-5,r.bottom-5,2.1,COLORS.red,alpha*.58);
            }
          }
        }
        if(active&&!rawValid){
          // Non-DOM targets still receive a visible focus reticle while being approached.
          const fx=clamp(node.focusX??node.x,4,this.width-4),fy=clamp(node.focusY??node.y,4,this.height-4);
          const size=19+(1-clamp((time-(node.lockAt||node.createdAt))/280,0,1))*7;
          ctx.strokeStyle=rgbaFromHex(COLORS.red,.76);ctx.lineWidth=.82;ctx.globalAlpha=alpha*.78;ctx.shadowColor=COLORS.red;ctx.shadowBlur=2.0;
          ctx.beginPath();ctx.arc(fx,fy,8,0,Math.PI*2);ctx.stroke();
          ctx.beginPath();ctx.moveTo(fx-size,fy-size+6);ctx.lineTo(fx-size,fy-size);ctx.lineTo(fx-size+6,fy-size);
          ctx.moveTo(fx+size-6,fy-size);ctx.lineTo(fx+size,fy-size);ctx.lineTo(fx+size,fy-size+6);
          ctx.moveTo(fx+size,fy+size-6);ctx.lineTo(fx+size,fy+size);ctx.lineTo(fx+size-6,fy+size);
          ctx.moveTo(fx-size+6,fy+size);ctx.lineTo(fx-size,fy+size);ctx.lineTo(fx-size,fy+size-6);ctx.stroke();
          ctx.beginPath();ctx.moveTo(fx-6,fy);ctx.lineTo(fx+6,fy);ctx.moveTo(fx,fy-6);ctx.lineTo(fx,fy+6);ctx.stroke();
          const hudX=clamp(fx-size,4,this.width-92),hudY=clamp(fy-size-18,4,this.height-17);
          ctx.fillStyle='rgba(8,5,7,.92)';ctx.fillRect(hudX,hudY,88,12);ctx.strokeRect(hudX,hudY,88,12);ctx.fillStyle=COLORS.red;ctx.font='600 6px ui-monospace,SFMono-Regular,Menlo,monospace';ctx.fillText((executing?'ROI LOCK':'ROI ACQUIRE')+' / '+String(node.id).padStart(3,'0'),hudX+4,hudY+8);
        }
        // Passive remembered features retain small fiducials without competing with the active ROI.
        if(!active){
          const pulse=1+Math.sin(time*.0021+node.id)*.045,hw=8*pulse,hh=6*pulse,c=3.2;
          ctx.beginPath();ctx.moveTo(node.x-hw,node.y-hh+c);ctx.lineTo(node.x-hw,node.y-hh);ctx.lineTo(node.x-hw+c,node.y-hh);ctx.moveTo(node.x+hw-c,node.y-hh);ctx.lineTo(node.x+hw,node.y-hh);ctx.lineTo(node.x+hw,node.y-hh+c);ctx.moveTo(node.x+hw,node.y+hh-c);ctx.lineTo(node.x+hw,node.y+hh);ctx.lineTo(node.x+hw-c,node.y+hh);ctx.moveTo(node.x-hw+c,node.y+hh);ctx.lineTo(node.x-hw,node.y+hh);ctx.lineTo(node.x-hw,node.y+hh-c);ctx.stroke();ctx.fillRect(node.x-1.2,node.y-1.2,2.4,2.4);
        }
        ctx.restore();
      }
    }

    drawTargetReticleCross(ctx,x,y,size,colour,alpha){ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=colour;ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(x-size,y);ctx.lineTo(x+size,y);ctx.moveTo(x,y-size);ctx.lineTo(x,y+size);ctx.stroke();ctx.fillStyle=colour;ctx.fillRect(x-.8,y-.8,1.6,1.6);ctx.restore();}



    drawSurfaceFeatures(ctx, time) {
      if (!this.surfaceFeatures.length) return;
      const radius = CONFIG.trackingRadius;
      const nearby = this.surfaceFeatures.map(feature => ({
        feature,
        proximity: Math.min(dist(this.head, feature), this.distanceToTrail(feature))
      })).filter(entry => entry.proximity <= radius)
        .sort((a, b) => a.proximity - b.proximity)
        .slice(0, CONFIG.surfaceHighlightLimit);
      for (let index = 0; index < nearby.length; index++) {
        const { feature, proximity } = nearby[index];
        if (!feature.element || !feature.element.isConnected) continue;
        const rect = this.getFeatureRect(feature,time,120);
        if (!rect || rect.width < 16 || rect.height < 9 || rect.right < 0 || rect.bottom < 0 || rect.left > this.width || rect.top > this.height) continue;
        const left = clamp(rect.left, 0, this.width), top = clamp(rect.top, 0, this.height);
        const right = clamp(rect.right, 0, this.width), bottom = clamp(rect.bottom, 0, this.height);
        if (right-left < 9 || bottom-top < 7) continue;
        const cx=(left+right)/2, cy=(top+bottom)/2;
        feature.x=cx; feature.y=cy;
        const kind = feature.kind || 'surface';
        const contact = feature.points.reduce((best,p)=>dist(this.head,p)<dist(this.head,best)?p:best,feature.points[0] || {x:cx,y:cy});
        const proximityFactor = clamp(1 - proximity / radius, 0, 1);
        const visualIntensity = this.manager ? this.manager.devTuning.visualIntensity : 1;
        const alpha = clamp((0.08 + proximityFactor * 0.19) * (kind === 'text' ? 0.9 : 1) * visualIntensity, 0, 0.92);
        const color = ({ image: COLORS.cyan, link: COLORS.red, text: COLORS.acid, control: COLORS.white, card: COLORS.lime, surface: COLORS.acid })[kind] || COLORS.acid;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = color; ctx.fillStyle = color;
        ctx.lineWidth = 0.72; ctx.shadowColor = color; ctx.shadowBlur = 2.2;

        if (kind === 'image') {
          // Image surfaces use a small square acquisition frame rather than an organic halo.
          const sideLength = clamp(Math.min(right-left,bottom-top)*0.12,8,17);
          const half = sideLength * (1 + Math.sin(time*.0016+feature.id)*.035);
          const corner = clamp(half*.42,3,6);
          ctx.beginPath();
          ctx.moveTo(contact.x-half,contact.y-half+corner);ctx.lineTo(contact.x-half,contact.y-half);ctx.lineTo(contact.x-half+corner,contact.y-half);
          ctx.moveTo(contact.x+half-corner,contact.y-half);ctx.lineTo(contact.x+half,contact.y-half);ctx.lineTo(contact.x+half,contact.y-half+corner);
          ctx.moveTo(contact.x+half,contact.y+half-corner);ctx.lineTo(contact.x+half,contact.y+half);ctx.lineTo(contact.x+half-corner,contact.y+half);
          ctx.moveTo(contact.x-half+corner,contact.y+half);ctx.lineTo(contact.x-half,contact.y+half);ctx.lineTo(contact.x-half,contact.y+half-corner);ctx.stroke();
          ctx.fillRect(contact.x-1.1,contact.y-1.1,2.2,2.2);
          const sweep=contact.x-half+((time*.00018+feature.id*.137)%1)*sideLength*2;
          ctx.globalAlpha*=.6;ctx.beginPath();ctx.moveTo(sweep,contact.y-half-2);ctx.lineTo(sweep,contact.y+half+2);ctx.stroke();
        } else if (kind === 'link' || kind === 'control') {
          // Hyperlinks and controls resolve to a crisp square/diamond primitive.
          const size = kind === 'link' ? 4.2 : 3.2;
          ctx.save(); ctx.translate(contact.x,contact.y); ctx.rotate(kind==='link'?Math.PI/4:0);
          ctx.strokeRect(-size,-size,size*2,size*2); ctx.restore();
          ctx.beginPath(); ctx.arc(contact.x,contact.y,1.25,0,Math.PI*2); ctx.fill();
        } else if (kind === 'text') {
          // Text is represented by a fine reading trace and a travelling point.
          const scanY = clamp(top+(bottom-top)*0.72,top+2,bottom-2);
          const scanX = lerp(left+3,right-3,(time*0.00012+feature.id*0.137)%1);
          ctx.globalAlpha *= 0.92;
          ctx.beginPath(); ctx.moveTo(left+3,scanY); ctx.lineTo(right-3,scanY); ctx.stroke();
          ctx.beginPath(); ctx.arc(scanX,scanY,1.6,0,Math.PI*2); ctx.fill();
          ctx.fillRect(left,top,2,2); ctx.fillRect(right-2,bottom-2,2,2);
        } else {
          // Cards and generic surfaces receive short corner brackets, never a heavy box.
          const corner = clamp(Math.min(right-left,bottom-top)*0.095,4,9);
          ctx.beginPath();
          ctx.moveTo(left,top+corner);ctx.lineTo(left,top);ctx.lineTo(left+corner,top);
          ctx.moveTo(right-corner,top);ctx.lineTo(right,top);ctx.lineTo(right,top+corner);
          ctx.moveTo(right,bottom-corner);ctx.lineTo(right,bottom);ctx.lineTo(right-corner,bottom);
          ctx.moveTo(left+corner,bottom);ctx.lineTo(left,bottom);ctx.lineTo(left,bottom-corner);ctx.stroke();
        }

        // Pip's nearest leg/body point lightly touches the selected primitive.
        const origin = this.nearestCreaturePoint(contact);
        const tether = dist(contact,origin);
        if (tether < CONFIG.maxLinkDistance && tether > 16) {
          ctx.globalAlpha = alpha*0.65; ctx.lineWidth = 0.55; ctx.setLineDash([1.5,4]);
          ctx.beginPath(); ctx.moveTo(origin.x,origin.y); ctx.quadraticCurveTo((origin.x+contact.x)/2,(origin.y+contact.y)/2-3,contact.x,contact.y); ctx.stroke();
          ctx.setLineDash([]);
          const phase=(time*0.00018+feature.id*0.119)%1;
          ctx.globalAlpha=alpha*1.35;
          ctx.beginPath(); ctx.arc(lerp(origin.x,contact.x,phase),lerp(origin.y,contact.y,phase),1.0,0,Math.PI*2); ctx.fill();
        }
        ctx.restore();
      }
    }

    drawFeatureRelations(ctx, time) {
      const local = this.surfaceFeatures.map(feature => ({
        feature, proximity: Math.min(dist(this.head,feature),this.distanceToTrail(feature))
      })).filter(entry => entry.feature.groupKey && entry.proximity < CONFIG.trackingRadius*0.78)
        .sort((a,b)=>a.proximity-b.proximity).slice(0,10);
      if (local.length < 2) return;
      const edges=[];
      for(let i=0;i<local.length;i++) for(let j=i+1;j<local.length;j++) {
        const a=local[i].feature,b=local[j].feature;
        if(a.groupKey!==b.groupKey) continue;
        const length=dist(a,b);
        if(length<20 || length>CONFIG.featureRelationDistance) continue;
        edges.push({a,b,length,near:Math.max(local[i].proximity,local[j].proximity)});
      }
      edges.sort((a,b)=>a.near-b.near || a.length-b.length);
      ctx.save();
      for(const edge of edges.slice(0,CONFIG.featureRelationLimit)) {
        const {a,b,length,near}=edge;
        const nx=-(b.y-a.y)/(length||1),ny=(b.x-a.x)/(length||1);
        const bend=Math.sin(time*0.00042+a.id*0.71+b.id)*Math.min(7,length*0.028);
        const mx=(a.x+b.x)*0.5+nx*bend,my=(a.y+b.y)*0.5+ny*bend;
        const visualIntensity = this.manager ? this.manager.devTuning.visualIntensity : 1;
        ctx.globalAlpha=clamp((0.055+clamp(1-near/CONFIG.trackingRadius,0,1)*0.10)*visualIntensity,0,0.8);
        ctx.strokeStyle=COLORS.cyan;ctx.lineWidth=0.55;ctx.setLineDash([1.2,4.4]);
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo(mx,my,b.x,b.y);ctx.stroke();ctx.setLineDash([]);
        ctx.fillStyle=COLORS.white;ctx.fillRect(a.x-1,a.y-1,2,2);ctx.fillRect(b.x-1,b.y-1,2,2);
        ctx.strokeStyle=COLORS.acid;ctx.strokeRect(mx-2,my-2,4,4);
        const phase=(time*0.00016+a.id*0.071+b.id*0.037)%1, inv=1-phase;
        const px=inv*inv*a.x+2*inv*phase*mx+phase*phase*b.x;
        const py=inv*inv*a.y+2*inv*phase*my+phase*phase*b.y;
        ctx.fillStyle=COLORS.cyan;ctx.beginPath();ctx.arc(px,py,1.1,0,Math.PI*2);ctx.fill();
      }
      ctx.restore();
    }

    drawBlobNetwork(ctx, time) {
      const local = this.nodes.filter(node =>
        time - node.createdAt < 13000 &&
        Math.min(dist(this.head, node), this.distanceToTrail(node)) < CONFIG.trackingRadius * 0.78
      );
      if (!local.length) return;
      const nearest = local.map(node => ({ node, d: dist(this.head, node) }))
        .filter(entry => entry.d < CONFIG.maxLinkDistance)
        .sort((a, b) => a.d - b.d)
        .slice(0, 2);
      ctx.save();
      ctx.lineWidth = 0.62;
      for (let i = 0; i < nearest.length; i++) {
        const node = nearest[i].node;
        const dx = node.x - this.head.x, dy = node.y - this.head.y;
        const length = Math.hypot(dx, dy) || 1;
        const bend = Math.sin(time * 0.0007 + node.id) * Math.min(10, length * 0.05);
        const cx = (this.head.x + node.x) * 0.5 - dy / length * bend;
        const cy = (this.head.y + node.y) * 0.5 + dx / length * bend;
        const ageFade = clamp(1 - (time - node.createdAt) / 18000, 0, 1);
        const pulse = 0.82 + Math.sin(time * 0.0011 + node.id * 0.63) * 0.18;
        const visualIntensity = this.manager ? this.manager.devTuning.visualIntensity : 1;
        const alpha = clamp((this.taskActive ? 0.17 : 0.09) * clamp(1 - length / CONFIG.maxLinkDistance, 0.1, 1) * ageFade * pulse * visualIntensity, 0, 0.85);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = i === 0 ? COLORS.cyan : COLORS.white;
        ctx.setLineDash([2, 5]);
        ctx.beginPath(); ctx.moveTo(this.head.x, this.head.y); ctx.quadraticCurveTo(cx, cy, node.x, node.y); ctx.stroke();
        const phase = (time * 0.00012 + i * 0.37) % 1;
        const inv = 1 - phase;
        const px = inv*inv*this.head.x + 2*inv*phase*cx + phase*phase*node.x;
        const py = inv*inv*this.head.y + 2*inv*phase*cy + phase*phase*node.y;
        ctx.setLineDash([]);
        ctx.globalAlpha = alpha * 2.1;
        ctx.fillStyle = COLORS.white;
        ctx.beginPath(); ctx.arc(px, py, 1.1, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    drawCreature(ctx, time) {
      const head = this.body[0];
      const forward = { x: Math.cos(this.heading), y: Math.sin(this.heading) };
      const side = { x: -forward.y, y: forward.x };

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const micro = this.microState || {};
      const discoveryPulse = clamp(micro.discoveryPulse || 0, 0, 1);
      if (micro.socialFocusPoint && micro.socialPulseUntil > time) {
        const socialFade = clamp((micro.socialPulseUntil - time) / 1120, 0, 1);
        const cue = micro.socialFocusPoint;
        const dx = cue.x - head.x, dy = cue.y - head.y;
        if (Math.hypot(dx,dy) < 520) {
          const midX = head.x + dx * .52;
          ctx.save(); ctx.globalAlpha = .16 + socialFade * .25;
          ctx.strokeStyle = this.characterId === 'mote' ? COLORS.cyan : (this.characterId === 'rook' ? COLORS.acid : COLORS.white);
          ctx.lineWidth = .62; ctx.setLineDash([2,4]);
          ctx.beginPath(); ctx.moveTo(head.x + forward.x * 9, head.y + forward.y * 9);
          ctx.lineTo(midX, head.y + forward.y * 9); ctx.lineTo(midX, cue.y); ctx.lineTo(cue.x, cue.y); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = COLORS.acid; ctx.fillRect(cue.x - 2, cue.y - 2, 4, 4);
          ctx.strokeStyle = COLORS.white; ctx.strokeRect(cue.x - 4.2, cue.y - 4.2, 8.4, 8.4);
          ctx.restore();
        }
      }
      if (discoveryPulse > 0.015) {
        const discoveryColor = ({ image: COLORS.cyan, link: COLORS.red, text: COLORS.acid, control: COLORS.white, card: COLORS.lime })[micro.discoveryKind] || COLORS.acid;
        const radius = 11 + (1 - discoveryPulse) * 17;
        ctx.save();
        ctx.globalAlpha = discoveryPulse * 0.58;
        ctx.strokeStyle = discoveryColor;
        ctx.lineWidth = 0.72;
        ctx.beginPath(); ctx.arc(head.x, head.y, radius, this.heading - 0.78, this.heading + 0.78); ctx.stroke();
        for (const sign of [-1, 1]) {
          const a = this.heading + sign * 0.78;
          const x1 = head.x + Math.cos(a) * (radius - 2), y1 = head.y + Math.sin(a) * (radius - 2);
          const x2 = head.x + Math.cos(a) * (radius + 2.6), y2 = head.y + Math.sin(a) * (radius + 2.6);
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        }
        ctx.restore();
      }

      // Feeding intake: a 150ms cyan/acid pulse travels from the mouthparts through the first four plates.
      const intakeAge = time - (micro.intakePulseAt || 0);
      if (intakeAge >= 0 && intakeAge < 165) {
        for (let i=0;i<Math.min(4,this.body.length);i++) {
          const local = intakeAge - i*26;
          if (local < 0 || local > 112) continue;
          const p = clamp(local/112,0,1),fade=Math.sin(Math.PI*p)*(1-i*.12);
          const segment=this.body[i];ctx.save();ctx.globalAlpha=fade*.78;ctx.strokeStyle=micro.intakePulseColour||COLORS.cyan;ctx.fillStyle=micro.intakePulseColour||COLORS.cyan;ctx.shadowColor=micro.intakePulseColour||COLORS.cyan;ctx.shadowBlur=5;
          ctx.beginPath();ctx.arc(segment.x,segment.y,2.2+p*3.2,0,Math.PI*2);ctx.stroke();ctx.fillRect(segment.x-1.2,segment.y-1.2,2.4,2.4);ctx.restore();
        }
      }
      if (micro.edgeTastingUntil > time && micro.edgeTastingRect) {
        const r=micro.edgeTastingRect;ctx.save();ctx.globalAlpha=.62;ctx.strokeStyle=COLORS.red;ctx.lineWidth=.85;ctx.shadowColor=COLORS.red;ctx.shadowBlur=3;
        const side=micro.edgeTasteSide||'top';ctx.beginPath();
        if(side==='top'||side==='bottom'){const y=side==='top'?r.top:r.bottom;ctx.moveTo(this.head.x-7,y);ctx.lineTo(this.head.x+7,y);ctx.moveTo(this.head.x,y-3);ctx.lineTo(this.head.x,y+3);}
        else {const x=side==='left'?r.left:r.right;ctx.moveTo(x,this.head.y-7);ctx.lineTo(x,this.head.y+7);ctx.moveTo(x-3,this.head.y);ctx.lineTo(x+3,this.head.y);}
        ctx.stroke();ctx.restore();
      }

      // Thin, paired legs: green articulated lines and small nodes, not chunky struts.
      for (const leg of this.legs) {
        const root = this.getLegRoot(leg);
        const foot = { x: leg.x, y: leg.y };
        const dimensions = this.getLegDimensions();
        if (![root?.x, root?.y, foot.x, foot.y].every(Number.isFinite)) continue;
        const knee = this.twoBoneIK(root, foot, dimensions.upper, dimensions.lower, leg.side);
        if (![knee?.x, knee?.y].every(Number.isFinite)) continue;
        const load = clamp(leg.contactBlend || 0, 0, 1);
        const legColor = rgbaFromHex(COLORS.white, .96);
        if (load > 0.12) {
          ctx.save();
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = load * 0.20;
          ctx.fillStyle = 'rgba(0,0,0,.58)';
          ctx.beginPath(); ctx.ellipse(foot.x + 1.2, foot.y + 2.2, 3.2 + load * 1.1, 1.45 + load * 0.45, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        const mainWidth = this.shape.morphology === 'millipede'
          ? Math.max(1.08, 1.12 + load * 0.12)
          : (this.shape.morphology === 'arachnid' ? Math.max(1.26, 1.30 + load * 0.15) : Math.max(1.02, 1.04 + load * 0.17));
        // Dark separation stroke keeps fine limbs legible over bright Instagram thumbnails.
        ctx.strokeStyle = 'rgba(3,5,8,.72)';
        ctx.lineWidth = mainWidth + 1.25;
        ctx.beginPath(); ctx.moveTo(root.x, root.y); ctx.lineTo(knee.x, knee.y); ctx.lineTo(foot.x, foot.y); ctx.stroke();
        ctx.strokeStyle = legColor;
        ctx.lineWidth = mainWidth;
        ctx.beginPath(); ctx.moveTo(root.x, root.y); ctx.lineTo(knee.x, knee.y); ctx.lineTo(foot.x, foot.y); ctx.stroke();
        ctx.fillStyle = 'rgba(4,6,9,.96)';
        ctx.strokeStyle = COLORS.white;
        ctx.lineWidth = 0.88;
        const kneeNode = this.shape.morphology === 'millipede' ? 2.65 : 3.35;
        ctx.fillRect(knee.x - kneeNode / 2, knee.y - kneeNode / 2, kneeNode, kneeNode);
        ctx.strokeRect(knee.x - kneeNode / 2, knee.y - kneeNode / 2, kneeNode, kneeNode);
        ctx.fillStyle = COLORS.acid;
        ctx.fillRect(foot.x - 1.45 - load * .12, foot.y - 1.45 - load * .12, 2.9 + load * .24, 2.9 + load * .24);
        if (this.shape.morphology === 'arachnid' && leg.contactElement && !leg.stepping) {
          const pull = normalise(root.x - foot.x, root.y - foot.y);
          const across = { x: -pull.y, y: pull.x };
          const hookLength = 3.2;
          ctx.strokeStyle = rgbaFromHex(COLORS.white, .78);
          ctx.lineWidth = .68;
          ctx.beginPath();
          ctx.moveTo(foot.x - pull.x * .4, foot.y - pull.y * .4);
          ctx.quadraticCurveTo(foot.x + pull.x * hookLength + across.x * 1.6, foot.y + pull.y * hookLength + across.y * 1.6, foot.x + pull.x * 1.8 + across.x * 2.0, foot.y + pull.y * 1.8 + across.y * 2.0);
          ctx.moveTo(foot.x - pull.x * .4, foot.y - pull.y * .4);
          ctx.quadraticCurveTo(foot.x + pull.x * hookLength - across.x * 1.6, foot.y + pull.y * hookLength - across.y * 1.6, foot.x + pull.x * 1.8 - across.x * 2.0, foot.y + pull.y * 1.8 - across.y * 2.0);
          ctx.stroke();
        }
        if (!leg.stepping && leg.contactHoldUntil > time) {
          const hold = clamp((leg.contactHoldUntil - time) / 270, 0, 1);
          ctx.globalAlpha = 0.24 + hold * 0.30;
          ctx.strokeStyle = COLORS.white; ctx.lineWidth = 0.55;
          ctx.beginPath(); ctx.arc(foot.x, foot.y, 3.1 + (1 - hold) * 1.8, 0, Math.PI * 2); ctx.stroke();
          ctx.globalAlpha = 1;
        }
        ctx.fillStyle = 'rgba(240,243,237,.85)';
        ctx.beginPath(); ctx.arc(root.x, root.y, 1.15, 0, Math.PI * 2); ctx.fill();
      }

      // Body architecture is species-specific; Pip keeps the original v3.11.3 plates.
      if (this.shape.morphology === 'arachnid') this.drawArachnidShell(ctx, time);
      else if (this.shape.morphology === 'millipede') this.drawMillipedeShell(ctx, time);
      else {
      for (let index = this.body.length - 1; index >= 1; index--) {
        const center = this.body[index];
        const prev = this.body[index - 1] || center;
        const next = this.body[Math.min(this.body.length - 1, index + 1)] || center;
        const axis = normalise(prev.x - next.x, prev.y - next.y);
        const angle = Math.atan2(axis.y, axis.x);
        const width = (index < 3 ? 7.5 : Math.max(5.2, 7.2 - index * 0.12)) * this.shape.bodyWidth;
        const length = (index < 3 ? 6.1 : 5.7) * (this.shape.bodyWidth > 1.1 ? 0.92 : 1);
        const color = rgbaFromHex(COLORS.white, .92);
        ctx.save();
        ctx.translate(center.x, center.y);
        ctx.rotate(angle);
        ctx.fillStyle = 'rgba(4,7,7,.88)';
        ctx.strokeStyle = color;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        if (this.shape.plateStyle === 'orb') {
          ctx.ellipse(0, 0, length, width, 0, 0, Math.PI * 2);
        } else if (this.shape.plateStyle === 'blade') {
          ctx.moveTo(-length, 0); ctx.lineTo(-length * .48, -width); ctx.lineTo(length, -width * .58);
          ctx.lineTo(length * 1.18, 0); ctx.lineTo(length, width * .58); ctx.lineTo(-length * .48, width); ctx.closePath();
        } else {
          ctx.moveTo(-length + 2, -width); ctx.lineTo(length - 2, -width);
          ctx.lineTo(length, -width + 2); ctx.lineTo(length, width - 2);
          ctx.lineTo(length - 2, width); ctx.lineTo(-length + 2, width);
          ctx.lineTo(-length, width - 2); ctx.lineTo(-length, -width + 2); ctx.closePath();
        }
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = rgbaFromHex(COLORS.white, .38);
        ctx.lineWidth = 0.55;
        ctx.beginPath(); ctx.moveTo(-2.8, -width + 2); ctx.lineTo(-2.8, width - 2); ctx.stroke();
        ctx.fillStyle = COLORS.acid;
        ctx.shadowColor = COLORS.acid; ctx.shadowBlur = 3;
        ctx.fillRect(1.3, -1.1, 2.2, 2.2);
        ctx.restore();
      }
      }

      // Character-specific head silhouettes.
      if (this.shape.morphology === 'arachnid') this.drawArachnidFace(ctx, time, head);
      else if (this.shape.morphology === 'millipede') this.drawMillipedeHead(ctx, time, head);
      else {
      ctx.save();
      ctx.translate(head.x, head.y);
      ctx.rotate(this.heading + ((this.microState && this.microState.headTilt) || 0));
      ctx.scale(this.shape.headScale, this.shape.headScale);
      ctx.fillStyle = 'rgba(3,6,7,.96)';
      ctx.strokeStyle = COLORS.white;
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(9, 0); ctx.lineTo(6, 7); ctx.lineTo(-6, 7); ctx.lineTo(-9, 0); ctx.lineTo(-6, -7); ctx.lineTo(6, -7); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = COLORS.white;
      ctx.fillRect(-1.15, -4, 2.3, 8);
      ctx.strokeStyle = COLORS.cyan;
      ctx.lineWidth = 0.65;
      ctx.beginPath(); ctx.moveTo(-4, -9); ctx.lineTo(4, -9); ctx.stroke();
      ctx.fillStyle = COLORS.cyan; ctx.fillRect(-7.5, -1, 1.8, 2);
      ctx.fillStyle = COLORS.acid; ctx.fillRect(5.7, -1, 1.8, 2);
      if (this.microState && this.microState.blink > 0) { ctx.fillStyle = 'rgba(4,6,8,' + clamp(this.microState.blink, 0, 1) + ')'; ctx.fillRect(-4.5, -1.2, 9, 2.4); }
      ctx.restore();
      }

      // Arachnids use short tactile palps; the millipede uses long sweeping antennae.
      if (this.shape.morphology === 'arachnid') this.drawArachnidPalps(ctx, time, head, forward, side);
      else if (this.shape.morphology === 'millipede') this.drawMillipedeAntennae(ctx, time, head, forward, side);
      else {
      const antennaWaver = Math.sin(time * 0.0022) * 2.0;
      const attention = this.currentTarget ? 1 : (this.surfaceFeatures.length ? 0.58 : 0.28);
      // Reuse the micro-state declared at the start of drawCreature().
      const kindResponse = micro.focusKind === 'image' ? 1.22 : micro.focusKind === 'link' ? 0.72 : micro.focusKind === 'text' ? 0.92 : 1;
      const feelerLeft = Math.sin(time * 0.0017 + 0.8) * (2.0 + attention * 2.2) + micro.gazeAngle * 8 * kindResponse;
      const feelerRight = Math.sin(time * 0.00125 + 2.1) * (1.6 + attention * 1.8) + micro.gazeAngle * 5.2;
      const idleFlick = !this.currentTarget && !this.taskActive ? Math.sin(time * 0.0008 + (micro.gesture || 0) * 1.7) * 2.2 : 0;
      for (const sign of [-1, 1]) {
        const antennaScale = this.shape.antennaScale;
        const base = { x: head.x + forward.x * 7 * antennaScale + side.x * sign * 4 * antennaScale, y: head.y + forward.y * 7 * antennaScale + side.y * sign * 4 * antennaScale };
        const feelerMotion = sign < 0 ? feelerLeft : feelerRight;
        const elbow = { x: head.x + forward.x * 20 * antennaScale + side.x * sign * (12 + antennaWaver + feelerMotion * 0.55 + idleFlick) * antennaScale, y: head.y + forward.y * 20 * antennaScale + side.y * sign * (12 + antennaWaver + feelerMotion * 0.55 + idleFlick) * antennaScale };
        const antennaReach = sign < 0 ? antennaScale * 1.10 : antennaScale * 0.94;
        const tip = { x: head.x + forward.x * 34 * antennaReach + side.x * sign * (22 + antennaWaver * 1.3 + feelerMotion + idleFlick * 1.4) * antennaScale, y: head.y + forward.y * 34 * antennaReach + side.y * sign * (22 + antennaWaver * 1.3 + feelerMotion + idleFlick * 1.4) * antennaScale };
        const color = sign < 0 ? COLORS.red : COLORS.cyan;
        ctx.strokeStyle = color; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(elbow.x, elbow.y); ctx.lineTo(tip.x, tip.y); ctx.stroke();
        ctx.fillStyle = 'rgba(5,7,9,.95)'; ctx.strokeStyle = COLORS.white; ctx.lineWidth = 0.65;
        ctx.beginPath(); ctx.arc(elbow.x, elbow.y, 1.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(tip.x, tip.y, 2.05, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = color; ctx.lineWidth = 0.55;
        ctx.beginPath(); ctx.arc(tip.x, tip.y, 4.0, 0, Math.PI * 2); ctx.stroke();
      }
      }

      // A short scan ray only appears during actual work or cursor pursuit.
      if (this.currentTarget || this.taskActive || this.cursorFollowEnabled) {
        const scanLength = 26 + Math.sin(time * 0.0025) * 3;
        ctx.strokeStyle = rgbaFromHex(COLORS.cyan, .42); ctx.lineWidth = 0.6;
        ctx.setLineDash([2, 4]);
        ctx.beginPath();
        ctx.moveTo(head.x + forward.x * 11, head.y + forward.y * 11);
        ctx.lineTo(head.x + forward.x * scanLength, head.y + forward.y * scanLength);
        ctx.stroke(); ctx.setLineDash([]);
      }

      // The original tail node stays with Pip; Rook has a forked pair of terminal cerci.
      const tail = this.body[this.body.length - 1];
      if (tail) {
        if (this.shape.morphology === 'millipede') {
          const pulse = 1.0 + (Math.sin(time * .0014) + 1) * .24;
          ctx.fillStyle = COLORS.acid;
          ctx.beginPath(); ctx.arc(tail.x, tail.y, pulse, 0, Math.PI * 2); ctx.fill();
        } else if (this.shape.morphology !== 'arachnid') {
          const tailPulse = 1.55 + (Math.sin(time * 0.0013) + 1) * 0.42;
          ctx.fillStyle = COLORS.acid;
          ctx.beginPath(); ctx.arc(tail.x, tail.y, tailPulse, 0, Math.PI * 2); ctx.fill();
        }
      }
      const digestionAge=time-(micro.digestAt||0);
      if(digestionAge>=0&&digestionAge<2900){
        const tail=this.body[this.body.length-1],next=this.body[Math.max(0,this.body.length-3)]||tail;
        const fade=clamp(1-digestionAge/2900,0,1);ctx.save();ctx.globalAlpha=fade*.54;ctx.fillStyle=COLORS.cyan;ctx.strokeStyle=COLORS.acid;ctx.shadowColor=COLORS.cyan;ctx.shadowBlur=3;ctx.font='7px ui-monospace,monospace';
        for(let i=0;i<3;i++){const phase=(digestionAge*.026+i*41)%95,px=lerp(tail.x,next.x,phase/95)+Math.sin(digestionAge*.009+i*2)*4,py=lerp(tail.y,next.y,phase/95)-3-i*3;ctx.fillText(i===1?'+':'·',px,py);}
        ctx.restore();
      }
      ctx.restore();
    }

    drawTelemetry(ctx, time) {
      // Compact tag follows the outer corner of the selected creature, with a smoothed anchor.
      const hasWork = !!(this.taskActive || this.currentTarget || this.scanQueue.length);
      const mode = hasWork ? 'SCANNING' : (this.cursorFollowEnabled ? 'FOLLOWING' : 'PROWLING');
      const detail = this.currentTarget ? this.currentTarget.label : (this.cursorFollowEnabled ? 'CURSOR TRACK' : 'LOCAL EXPLORATION');
      const width = 136, height = 26;
      const x = this.telemetryAnchor.x || clamp(this.head.x + 44, 8, this.width - width - 8);
      const y = this.telemetryAnchor.y || clamp(this.head.y - 42, 8, this.height - height - 8);
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.82;
      ctx.fillStyle = 'rgba(4,6,8,.86)';
      ctx.fillRect(x, y, width, height);
      ctx.strokeStyle = hasWork ? rgbaFromHex(COLORS.red, .58) : (this.cursorFollowEnabled ? rgbaFromHex(COLORS.cyan, .52) : rgbaFromHex(COLORS.acid, .42));
      ctx.lineWidth = 0.75;
      ctx.strokeRect(x, y, width, height);
      ctx.fillStyle = hasWork ? COLORS.red : (this.cursorFollowEnabled ? COLORS.cyan : COLORS.acid);
      ctx.beginPath(); ctx.arc(x + 7, y + 8, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.font = '600 7px ui-monospace,SFMono-Regular,Menlo,monospace';
      ctx.textBaseline = 'top';
      ctx.fillStyle = 'rgba(243,246,247,.93)';
      ctx.fillText(this.shape.name.toUpperCase() + ' / ' + mode, x + 13, y + 3, width - 17);
      ctx.font = '6px ui-monospace,SFMono-Regular,Menlo,monospace';
      ctx.fillStyle = 'rgba(213,221,222,.78)';
      ctx.fillText(String(detail).toUpperCase().slice(0, 18), x + 13, y + 14, width - 17);
      ctx.restore();
    }
    render(time) {
      const ctx = this.ctx;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, this.width, this.height);
      ctx.save();
      ctx.globalCompositeOperation = this.preferences.style === 'field' ? 'source-over' : 'lighter';
      const styleDimmer = this.preferences.style === 'field' ? 0.86 : 1;
      ctx.globalAlpha = ((this.taskActive || this.currentTarget || this.scanQueue.length) ? 0.90 : 0.60) * styleDimmer;
      this.drawTrail(ctx);
      this.drawFeatureRelations(ctx, time);
      this.drawSurfaceFeatures(ctx, time);
      this.drawTargets(ctx, time);
      this.drawForaging(ctx, time);
      this.drawBlobNetwork(ctx, time);
      this.drawCreature(ctx, time);
      this.drawTelemetry(ctx, time);
      ctx.restore();
    }

    handleRuntimeFault(stage, error, time) {
      this.runtimeFaultCount++;
      this.consecutiveRuntimeFaults++;
      this.lastRuntimeError = stage + ': ' + String(error && error.message || error || 'unknown error').slice(0, 150);
      if (time - this.lastRuntimeWarningAt > 10000) {
        this.lastRuntimeWarningAt = time;
        try { console.warn('[Sift companion] recovered from ' + this.lastRuntimeError); } catch (_) {}
      }
      // Clear only stale navigation state after repeated faults; keep the creature and canvas alive.
      if (this.consecutiveRuntimeFaults >= 3) {
        if (this.currentTarget && this.currentTarget.element && !this.currentTarget.element.isConnected) this.currentTarget = null;
        this.scanQueue = this.scanQueue.filter(target => !target.element || target.element.isConnected).slice(-CONFIG.maxTargets);
        this.navPath = []; this.navIndex = 0; this.navKey = '';
        this.consecutiveRuntimeFaults = 0;
      }
    }

    renderFallback() {
      const ctx = this.ctx;
      if (!ctx || this.contextLost) return;
      try {
        ctx.setTransform(this.dpr || 1, 0, 0, this.dpr || 1, 0, 0);
        ctx.clearRect(0, 0, this.width, this.height);
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 0.88;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.strokeStyle = COLORS.white; ctx.lineWidth = 1.1;
        const points = this.body && this.body.length ? this.body : [this.head];
        ctx.beginPath();
        points.forEach((point, index) => { if (index === 0) ctx.moveTo(point.x, point.y); else ctx.lineTo(point.x, point.y); });
        ctx.stroke();
        ctx.fillStyle = COLORS.acid;
        for (let i = 0; i < points.length; i += 2) ctx.fillRect(points[i].x - 1.5, points[i].y - 1.5, 3, 3);
        ctx.restore();
      } catch (_) {}
    }

    tick(timestamp) {
      this.raf = 0;
      if (this.destroyed || !this.enabled || document.hidden) return;
      this.ensureCanvasMounted();
      if (!this.ctx || this.contextLost) {
        if (!this.raf && !this.destroyed && this.enabled && !document.hidden) this.raf = requestAnimationFrame(this._tick);
        return;
      }
      const activeCount = Math.max(1, this.manager ? this.manager.getEnabledInstances().length : 1);
      const sharedFps = Math.max(16, Math.round(CONFIG.targetFps / Math.pow(activeCount, 0.58)));
      const targetFps = this.reducedMotion ? Math.min(CONFIG.reducedMotionFps, sharedFps) : sharedFps;
      const frameInterval = 1000 / targetFps;
      if (timestamp - this.lastRenderedAt < frameInterval) {
        if (!this.raf) this.raf = requestAnimationFrame(this._tick);
        return;
      }
      this.lastRenderedAt = timestamp;
      const time = now();
      const dt = clamp(time - (this.lastFrame || time), 0, 40);
      this.lastFrame = time;
      this.frameCount++;
      this.inTick = true;
      let updateFailed = false;
      let renderFailed = false;
      try {
        try {
          this.update(dt, time);
          this.consecutiveUpdateFaults = 0;
        } catch (error) {
          updateFailed = true;
          this.consecutiveUpdateFaults = (this.consecutiveUpdateFaults || 0) + 1;
          this.handleRuntimeFault('update', error, time);
        }
        try {
          this.render(time);
          this.consecutiveRenderFaults = 0;
        } catch (error) {
          renderFailed = true;
          this.consecutiveRenderFaults = (this.consecutiveRenderFaults || 0) + 1;
          this.handleRuntimeFault('render', error, time);
          this.renderFallback();
        }
        if (!updateFailed && !renderFailed) {
          this.consecutiveRuntimeFaults = 0;
          this.stableFrameCount++;
        }
      } finally {
        this.inTick = false;
        // Always schedule the next frame, even after an intermittent DOM/canvas exception.
        if (!this.destroyed && this.enabled && !document.hidden && !this.raf) this.raf = requestAnimationFrame(this._tick);
      }
    }

    getStatus() {
      let maxLegExtension = 0;
      for (const leg of this.legs) {
        const root = this.getLegRoot(leg);
        maxLegExtension = Math.max(maxLegExtension, dist(root, leg));
      }
      return {
        enabled: this.enabled,
        headPosition: { x: Number(this.head.x.toFixed(1)), y: Number(this.head.y.toFixed(1)) },
        cursorFollowEnabled: this.cursorFollowEnabled,
        cursorSeen: this.cursor.seen,
        cursorDistance: this.cursor.seen ? Math.round(dist(this.head, this.cursor)) : null,
        character: this.shape.name,
        characterId: this.characterId,
        morphology: this.shape.morphology,
        visualStyle: this.preferences.style,
        imageFocusOnly: !!(this.manager && this.manager.devTuning && this.manager.devTuning.imageFocusOnly),
        colours: { ...this.preferences.palettes[this.preferences.style] },
        visualGrammar: 'point-square-circle',
        environmentalResponse: 'anticipatory-tactile-evolving-relations',
        behaviourModel: this.shape.morphology === 'arachnid' ? 'eight-leg-diagonal-scuttle-palps-and-eye-cluster' : (this.shape.morphology === 'millipede' ? 'metachronal-many-leg-wave-armoured-ribbon' : 'spatial-memory-attention-gaze-idle-gestures-independent-limbs'),
        explorationMemory: this.explorationMemory.length,
        socialResponse: this.microState ? this.microState.socialResponse : 'none',
        socialFocusActive: !!(this.microState && this.microState.socialFocusUntil > now()),
        socialFollowActive: !!(this.microState && this.microState.socialFollowUntil > now()),
        attentionKind: this.microState ? this.microState.focusKind : null,
        gazeOffset: this.microState ? Number(this.microState.gazeAngle.toFixed(3)) : 0,
        discoveryPulse: this.microState ? Number((this.microState.discoveryPulse || 0).toFixed(3)) : 0,
        bodyLean: Number((this.bodyLean || 0).toFixed(3)),
        plantedFeet: this.legs.filter(leg => !leg.stepping && (leg.contactBlend || 0) > 0.5).length,
        discoveredSurfaceFeatures: this.surfaceFeatures.length,
        activeForageParticles: this.forageParticles.filter(p => now() - p.born >= 0 && now() - p.born < p.life).length,
        activeRoiLock: !!(this.currentTarget && this.currentTarget.element),
        angularVelocity: Number((this.angularVelocity || 0).toFixed(3)),
        edgeTasting: !!(this.microState && this.microState.edgeTastingUntil > now()),
        moteFreeze: !!(this.microState && this.microState.moteFreezeUntil > now()),
        rookCoil: !!(this.microState && this.microState.rookCoilUntil > now()),
        digestion: !!(this.microState && this.microState.digestUntil > now()),
        foraging: true,
        returningToView: !!(this.viewportRecoveryUntil > now()),
        viewportRecoveryPending: !!this.viewportRecoveryPending,
        relatedFeatureGroups: new Set(this.surfaceFeatures.map(feature => feature.groupKey).filter(Boolean)).size,
        mode: this.cursorFollowEnabled ? 'FOLLOW' : (this.taskActive || this.currentTarget || this.scanQueue.length ? 'ACTIVE' : 'IDLE'),
        queuedTargets: this.scanQueue.length,
        visibleNodes: this.nodes.length,
        targetsScanned: this.targetSerial,
        currentTarget: this.currentTarget ? this.currentTarget.label : null,
        moving: this.movementSpeed > 3,
        speed: Math.round(this.movementSpeed),
        heading: Number(this.heading.toFixed(3)),
        bodySegments: this.body.length,
        legPairs: this.shape.legPairs,
        activeLegSteps: this.legs.filter(leg => leg.stepping).length,
        runtimeFaults: this.runtimeFaultCount || 0,
        stableFrames: this.stableFrameCount || 0,
        lastRuntimeError: this.lastRuntimeError || '',
        gaitPhase: Number(this.gaitPhase.toFixed(3)),
        lastFrameStep: Number(this.lastFrameStep.toFixed(2)),
        maxLegExtension: Number(maxLegExtension.toFixed(2)),
        legReachLimit: this.getLegDimensions().reach,
        routeRemaining: Math.max(0, this.navPath.length - this.navIndex)
      };
    }

    destroy() {
      this.destroyed = true;
      this.stopLoop();
      window.removeEventListener('resize', this._resize);
      // The shared manager owns the single pointer listener.
      document.removeEventListener('visibilitychange', this._visibility);
      if (this.autoMountObserver) this.autoMountObserver.disconnect();
      if (this.motionQuery) {
        if (this.motionQuery.removeEventListener) this.motionQuery.removeEventListener('change', this._onMotionPreference);
        else if (this.motionQuery.removeListener) this.motionQuery.removeListener(this._onMotionPreference);
      }
      if (this.canvas) {
        this.canvas.removeEventListener('contextlost', this._onContextLost, false);
        this.canvas.removeEventListener('contextrestored', this._onContextRestored, false);
        if (this.canvas.parentNode) this.canvas.parentNode.removeChild(this.canvas);
      }
      for (const button of this.toggleButtons) if (button.parentNode) button.parentNode.removeChild(button);
      for (const button of this.cursorToggleButtons) if (button.parentNode) button.parentNode.removeChild(button);
      for (const button of this.settingsButtons) if (button.parentNode) button.parentNode.removeChild(button);
      if (this.settingsPanel && this.settingsPanel.parentNode) this.settingsPanel.parentNode.removeChild(this.settingsPanel);
      if (this.settingsOutsideHandler) document.removeEventListener('pointerdown', this.settingsOutsideHandler, true);
      this.toggleButtons.clear();
      this.cursorToggleButtons.clear();
      this.settingsButtons.clear();
      this.settingsPanel = null;
      if (this.settingsPanel && this.settingsPanel.parentNode) this.settingsPanel.parentNode.removeChild(this.settingsPanel);
      if (this.settingsOutsideHandler) document.removeEventListener('pointerdown', this.settingsOutsideHandler, true);
      this.toggleButtons.clear();
      this.cursorToggleButtons.clear();
      this.settingsButtons.clear();
      this.headerButtons.clear();
    }
  }

  const settings = loadCompanionSettings();
  const manager = {
    settings,
    selectedCharacter: settings.character,
    cursorFollowEnabled: !!settings.cursorFollow,
    instances: Object.create(null),
    roundRobinIndex: 0,
    ambientClaims: new WeakMap(),
    surfaceFeatureCache: { expiresAt: 0, features: [] },
    // One short-lived geometry cache shared by all companions avoids repeated layout reads.
    sharedRectCache: new WeakMap(),
    taskScope: 'general',
    taskLabel: '',
    nextSavedGridScanAt: 0,
    savedGridClaims: new WeakMap(),
    discoverySignals: [],
    discoverySignalSerial: 0,
    autoMountObserver: null,
    floatingToolbar: null,
    floatingButtons: new Map(),
    pageScrollX: window.scrollX || window.pageXOffset || 0,
    pageScrollY: window.scrollY || window.pageYOffset || 0,
    scrollOffsets: new WeakMap(),
    pendingScrollDx: 0,
    pendingScrollDy: 0,
    pendingScrollRaf: 0,
    pendingScrollCrawlers: new Set(),
    devTuning: { speedMultiplier: 1, visualIntensity: 1, imageFocusOnly: false, forageRateMultiplier: 1 },
    flushPageScroll() {
      this.pendingScrollRaf = 0;
      const dx=this.pendingScrollDx,dy=this.pendingScrollDy;this.pendingScrollDx=0;this.pendingScrollDy=0;
      if(Math.abs(dx)<0.01&&Math.abs(dy)<0.01){for(const crawler of this.pendingScrollCrawlers)if(crawler.canvas)crawler.canvas.style.transform='';this.pendingScrollCrawlers.clear();return;}
      const time=now();
      for(const crawler of this.pendingScrollCrawlers){
        crawler.translateViewport(dx,dy);crawler.lastPageScrollAt=time;
        if(crawler.canvas)crawler.canvas.style.transform='';
        crawler.startLoop();
      }
      this.pendingScrollCrawlers.clear();
    },
    handlePageScroll(event) {
      const target = event && event.target;
      let dx = 0, dy = 0;
      const viewportScroll = !target || target === window || target === document || target === document.documentElement || target === document.body || target === document.scrollingElement;
      if (viewportScroll) {
        const x = window.scrollX || window.pageXOffset || 0;
        const y = window.scrollY || window.pageYOffset || 0;
        dx = this.pageScrollX - x; dy = this.pageScrollY - y;
        this.pageScrollX = x; this.pageScrollY = y;
      } else if (target && typeof target.scrollTop === 'number') {
        const previous = this.scrollOffsets.get(target);
        const current = { x: Number(target.scrollLeft) || 0, y: Number(target.scrollTop) || 0 };
        this.scrollOffsets.set(target, current);
        if (!previous) return;
        dx = previous.x - current.x; dy = previous.y - current.y;
      } else return;
      if (Math.abs(dx) < 0.25 && Math.abs(dy) < 0.25) return;
      this.sharedRectCache = new WeakMap();
      this.surfaceFeatureCache.expiresAt = 0;
      // Move the already-painted overlay immediately on the compositor; coalesce costly
      // model/IK position shifts into a single RAF even during high-frequency scrolling.
      this.pendingScrollDx += dx;this.pendingScrollDy += dy;
      for(const crawler of this.getEnabledInstances()){
        this.pendingScrollCrawlers.add(crawler);
        if(crawler.canvas){
          const match=/translate3d\((-?[\d.]+)px,\s*(-?[\d.]+)px/.exec(crawler.canvas.style.transform||'');
          const ox=match?Number(match[1]):0,oy=match?Number(match[2]):0;
          crawler.canvas.style.willChange='transform';
          crawler.canvas.style.transform=`translate3d(${ox+dx}px,${oy+dy}px,0)`;
        }
      }
      if(!this.pendingScrollRaf)this.pendingScrollRaf=requestAnimationFrame(()=>this.flushPageScroll());
    },
    isVisibleGridRect(rect) {
      return !!rect && rect.width >= 64 && rect.height >= 64 && rect.right > 20 && rect.left < innerWidth - 20 && rect.bottom > 58 && rect.top < innerHeight - 50;
    },
    updateViewportRecovery(crawler, time) {
      if (!crawler || !crawler.enabled || !this.isInstagramSavedPage()) return;
      const pts = [crawler.head, ...(crawler.body || [])];
      const visibleCount = pts.filter(p => p && p.x >= 18 && p.x <= crawler.width - 18 && p.y >= 48 && p.y <= crawler.height - 44).length;
      const outsideRatio = pts.length ? 1 - visibleCount / pts.length : 0;
      const headOutside = !crawler.head || crawler.head.x < 22 || crawler.head.x > crawler.width - 22 || crawler.head.y < 50 || crawler.head.y > crawler.height - 48;
      const needsRecovery = headOutside || outsideRatio > 0.54;
      if (!needsRecovery) {
        if (crawler.viewportRecoveryUntil && time >= crawler.viewportRecoveryUntil - 5000) {
          crawler.viewportRecoveryUntil = 0;
          crawler.viewportRecoveryElement = null;
        }
        if (crawler.currentTarget && crawler.currentTarget.viewportRecovery) crawler.currentTarget.viewportRecovery = false;
        crawler.viewportRecoveryPending = false;
        return;
      }
      if (crawler.viewportRecoveryUntil > time) return;
      if (time < crawler.viewportRecoveryCooldownUntil) return;
      if (!crawler.viewportRecoveryPending) {
        crawler.viewportRecoveryPending = true;
        crawler.viewportRecoveryAt = Math.max(crawler.viewportRecoveryAt || 0, time + 95 + Math.random() * 125);
        return;
      }
      if (time < crawler.viewportRecoveryAt) return;

      const currentElement = crawler.currentTarget && crawler.currentTarget.element;
      if (currentElement && currentElement.isConnected) {
        const currentRect = currentElement.getBoundingClientRect();
        if (this.isVisibleGridRect(currentRect)) {
          crawler.currentTarget.viewportRecovery = true;
          crawler.currentTarget.maxUntil = Math.max(crawler.currentTarget.maxUntil || 0, time + 7000);
          crawler.viewportRecoveryElement = currentElement;
          crawler.viewportRecoveryUntil = time + 7000;
          crawler.viewportRecoveryPending = false;
          return;
        }
      }

      const active = this.getEnabledInstances();
      const claimedByOthers = new Set(active.filter(other => other !== crawler).map(other => other.currentTarget && other.currentTarget.element).filter(Boolean));
      const candidates = this.getSavedGridCandidates(36).filter(item => this.isVisibleGridRect(item.rect) && item.element !== currentElement && !claimedByOthers.has(item.element));
      if (!candidates.length) { crawler.viewportRecoveryAt = time + 850; return; }
      const cx = crawler.width * 0.54, cy = crawler.height * 0.48;
      candidates.sort((a, b) => {
        const score = item => {
          const x = item.rect.left + item.rect.width * item.focusU;
          const y = item.rect.top + item.rect.height * item.focusV;
          const claim = this.savedGridClaims.get(item.element) || 0;
          const recentlyClaimed = claim && time - claim < 5200 ? 170 : 0;
          return Math.hypot(x - cx, y - cy) * 0.8 + Math.hypot(x - crawler.head.x, y - crawler.head.y) * 0.10 + recentlyClaimed + Math.random() * 12;
        };
        return score(a) - score(b);
      });
      const choice = candidates[0];
      if (crawler.currentTarget && !this.isVisibleGridRect(crawler.currentTarget.rect)) crawler.currentTarget = null;
      crawler.scanQueue = crawler.scanQueue.filter(item => {
        if (!item || !item.element || !item.element.isConnected) return false;
        try { return this.isVisibleGridRect(item.element.getBoundingClientRect()); } catch (_) { return false; }
      });
      const id = crawler.scanElement(choice.element, choice.label || 'SAVED IMAGE', { kind: 'image', rect: choice.rect, focusU: choice.focusU, focusV: choice.focusV, savedGrid: true, viewportRecovery: true });
      if (id) {
        const index = crawler.scanQueue.findIndex(item => item.id === id);
        if (index > 0) crawler.scanQueue.unshift(crawler.scanQueue.splice(index, 1)[0]);
        this.savedGridClaims.set(choice.element, time);
        crawler.viewportRecoveryElement = choice.element;
        crawler.viewportRecoveryUntil = time + 7600;
        crawler.viewportRecoveryPending = false;
        crawler.movementSpeed = Math.max(crawler.movementSpeed || 0, 28);
        crawler.navKey = ''; crawler.navPath = []; crawler.navIndex = 0;
      } else {
        crawler.viewportRecoveryAt = time + 850;
      }
    },
    mountFloatingToolbar() {
      if (this.floatingToolbar && this.floatingToolbar.isConnected) { this.syncFloatingToolbar(); return this.floatingToolbar; }
      if (!document.getElementById('sift-companion-dock-style')) {
        const style=document.createElement('style');style.id='sift-companion-dock-style';style.textContent=`
          #sift-companion-toolbar{position:fixed;left:clamp(12px,2vw,22px);bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:2147483644;display:flex;align-items:center;gap:5px;max-width:calc(100vw - 24px);overflow-x:auto;overflow-y:hidden;padding:7px;border:1px solid rgba(229,238,243,.14);border-radius:14px;background:rgba(10,13,17,.94);box-shadow:0 12px 36px rgba(0,0,0,.38),inset 0 1px 0 rgba(255,255,255,.045);backdrop-filter:blur(20px) saturate(1.15);-webkit-backdrop-filter:blur(20px) saturate(1.15);font:11px/1 Inter,ui-sans-serif,system-ui,sans-serif;pointer-events:auto;scrollbar-width:none;overscroll-behavior:contain;isolation:isolate}
          #sift-companion-toolbar::-webkit-scrollbar{display:none}#sift-companion-toolbar .sift-dock-brand{height:34px;display:flex;align-items:center;gap:7px;padding:0 10px 0 7px;flex:0 0 auto;border-right:1px solid rgba(255,255,255,.09);margin-right:2px;color:#f0f3ed;font-size:9px;font-weight:850;letter-spacing:.14em}
          #sift-companion-toolbar .sift-dock-brand i{width:6px;height:6px;border-radius:50%;background:#9be75a;box-shadow:0 0 0 3px rgba(155,231,90,.10);display:block}
          #sift-companion-toolbar .sift-dock-button{appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:7px;flex:0 0 auto;height:34px;min-width:52px;padding:0 11px;border:1px solid rgba(255,255,255,.10);border-radius:9px;background:rgba(255,255,255,.035);color:#aeb8c2;font:650 10px/1 Inter,ui-sans-serif,system-ui,sans-serif;letter-spacing:.01em;white-space:nowrap;cursor:pointer;transition:background .15s ease,border-color .15s ease,color .15s ease,transform .15s ease}
          #sift-companion-toolbar .sift-dock-button:hover{background:rgba(255,255,255,.08);color:#f3f6f8;transform:translateY(-1px)}#sift-companion-toolbar .sift-dock-button:active{transform:translateY(0)}
          #sift-companion-toolbar .sift-dock-dot{width:6px;height:6px;flex:0 0 6px;border-radius:50%;background:#68727c;box-shadow:none;transition:background .15s,box-shadow .15s}
          #sift-companion-toolbar .sift-dock-button[data-active=true]{background:rgba(155,231,90,.095);border-color:rgba(155,231,90,.34);color:#eaf4df}
          #sift-companion-toolbar .sift-dock-button[data-active=true] .sift-dock-dot{background:#9be75a;box-shadow:0 0 0 3px rgba(155,231,90,.09)}
          #sift-companion-toolbar .sift-dock-button[data-sift-control=follow][data-active=true]{background:rgba(86,229,245,.09);border-color:rgba(86,229,245,.32);color:#e0faff}
          #sift-companion-toolbar .sift-dock-button[data-sift-control=follow][data-active=true] .sift-dock-dot{background:#56e5f5;box-shadow:0 0 0 3px rgba(86,229,245,.09)}
          #sift-companion-toolbar .sift-dock-button[data-sift-control=setup]{min-width:38px;padding:0 10px}
          #sift-companion-toolbar .sift-dock-button svg{width:13px;height:13px;stroke:currentColor;fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
          #sift-companion-toolbar button:focus-visible{outline:2px solid rgba(86,229,245,.72);outline-offset:2px}
          @media(max-width:560px){#sift-companion-toolbar{left:8px;right:8px;bottom:calc(9px + env(safe-area-inset-bottom,0px));max-width:none;justify-content:flex-start;gap:4px;padding:6px;border-radius:12px}#sift-companion-toolbar .sift-dock-brand{padding:0 7px 0 5px;margin-right:0}#sift-companion-toolbar .sift-dock-button{height:33px;min-width:0;padding:0 9px;font-size:9px;gap:6px}#sift-companion-toolbar .sift-dock-button[data-sift-control=setup]{padding:0 9px}}
          @media(prefers-reduced-motion:reduce){#sift-companion-toolbar .sift-dock-button{transition:none}}
        `;document.head.appendChild(style);
      }
      const bar = document.createElement('div');
      bar.id = 'sift-companion-toolbar';bar.setAttribute('data-sift-crawler-ui','true');bar.setAttribute('role','group');bar.setAttribute('aria-label','Sift companion controls');
      const brand=document.createElement('span');brand.className='sift-dock-brand';brand.innerHTML='<i aria-hidden="true"></i><span>SIFT</span>';bar.appendChild(brand);
      const addButton=(key,label,handler,title,icon='')=>{const button=document.createElement('button');button.type='button';button.className='sift-dock-button';button.dataset.siftControl=key;button.setAttribute('aria-label',title||label);button.title=title||label;button.setAttribute('aria-pressed','false');button.innerHTML='<span class="sift-dock-dot" aria-hidden="true"></span><span class="sift-dock-label"></span>';button.querySelector('.sift-dock-label').textContent=label;if(icon){button.insertAdjacentHTML('afterbegin',icon);}button.addEventListener('click',handler);bar.appendChild(button);this.floatingButtons.set(key,button);return button;};
      for(const id of ['pip','mote','rook'])addButton('character:'+id,CHARACTER_PROFILES[id].name,()=>this.setCharacterEnabled(id,!this.isCharacterEnabled(id)),'Toggle '+CHARACTER_PROFILES[id].name);
      addButton('follow','Follow',()=>this.setCursorFollow(!this.cursorFollowEnabled),'Toggle coordinated cursor-follow');
      const setupIcon='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11"/><circle cx="5.1" cy="4.5" r="1.2" fill="#0a0d11"/><circle cx="10.7" cy="8" r="1.2" fill="#0a0d11"/><circle cx="7.2" cy="11.5" r="1.2" fill="#0a0d11"/></svg>';
      const setup=addButton('setup','Setup',()=>this.instances.pip.openSettings(setup),'Companion appearance and behaviour settings',setupIcon);setup.setAttribute('aria-expanded','false');this.instances.pip.settingsButtons.add(setup);
      (document.body||document.documentElement).appendChild(bar);this.floatingToolbar=bar;this.syncFloatingToolbar();return bar;
    },
    syncFloatingToolbar() {
      if(!this.floatingToolbar||!this.floatingToolbar.isConnected)return;
      for(const id of ['pip','mote','rook']){const button=this.floatingButtons.get('character:'+id);if(!button)continue;const active=this.isCharacterEnabled(id);button.setAttribute('aria-pressed',String(active));button.dataset.active=String(active);}
      const follow=this.floatingButtons.get('follow');if(follow){follow.setAttribute('aria-pressed',String(this.cursorFollowEnabled));follow.dataset.active=String(this.cursorFollowEnabled);}
    },
    setDevTuning(next = {}) {
      const speed = Number(next.speedMultiplier);
      const intensity = Number(next.visualIntensity);
      if (Number.isFinite(speed)) this.devTuning.speedMultiplier = clamp(speed, 0.8, 3.2);
      if (Number.isFinite(intensity)) this.devTuning.visualIntensity = clamp(intensity, 0.45, 2.2);
      if (typeof next.imageFocusOnly === 'boolean') this.devTuning.imageFocusOnly = next.imageFocusOnly;
      const forageRate = Number(next.forageRateMultiplier);
      if (Number.isFinite(forageRate)) this.devTuning.forageRateMultiplier = clamp(forageRate, 0.35, 2.8);
      if (this.surfaceFeatureCache) this.surfaceFeatureCache.expiresAt = 0;
      for (const crawler of this.getEnabledInstances()) { crawler.surfaceScanAt = 0; crawler.startLoop(); }
      return { ...this.devTuning };
    },
    getSpawnPosition(id) {
      return ({ pip: { x: .72, y: .55 }, mote: { x: .48, y: .34 }, rook: { x: .46, y: .72 } })[id] || { x: .70, y: .56 };
    },
    isInstagramSavedPage() {
      try { return /(^|\/)saved(?:\/|$)/i.test(window.location.pathname || '') && /(^|\.)instagram\.com$/i.test(window.location.hostname || ''); }
      catch (_) { return false; }
    },
    getSavedGridCandidates(limit = 24) {
      const instagramSaved = this.isInstagramSavedPage();
      const root = instagramSaved
        ? (document.querySelector('main[role="main"]') || document.querySelector('[role="main"]') || document.querySelector('main') || document.body)
        : (document.querySelector('.posts-grid') || document.querySelector('.recent-row'));
      if (!root) return [];

      let cards = [];
      if (instagramSaved) {
        // On Instagram, only post/reel/tv permalinks count as Saved-grid tiles.
        cards = Array.from(root.querySelectorAll('a[href*="/p/"],a[href*="/reel/"],a[href*="/tv/"]')).slice(0, 220);
      } else if (root.matches('.posts-grid')) {
        cards = Array.from(root.querySelectorAll('.post-card'));
      } else if (root.matches('.recent-row')) {
        cards = Array.from(root.querySelectorAll('.recent-item'));
      }

      const rootRect = root.getBoundingClientRect();
      const focusCenterX = instagramSaved
        ? clamp(rootRect.left + rootRect.width * 0.54, innerWidth * 0.30, innerWidth * 0.78)
        : clamp(rootRect.left + rootRect.width * 0.50, 0, innerWidth);
      const focusCenterY = instagramSaved
        ? clamp(Math.max(88, rootRect.top + Math.min(rootRect.height, innerHeight - Math.max(0, rootRect.top)) * 0.47), 72, innerHeight - 72)
        : clamp(rootRect.top + rootRect.height * 0.5, 0, innerHeight);

      const panelRects = [];
      if (instagramSaved) {
        for (const panel of document.querySelectorAll('#igs-panel,#igs-toggle,.igs-panel,[data-sift-crawler-ui],.sift-companion-popover')) {
          if (!panel || !panel.isConnected) continue;
          const pr = panel.getBoundingClientRect();
          if (pr.width > 0 && pr.height > 0) panelRects.push({ left: pr.left, top: pr.top, right: pr.right, bottom: pr.bottom });
        }
      }

      const ranked = [];
      const seenMedia = new Set();
      let examined = 0;
      for (const card of cards) {
        if (++examined > 220) break;
        if (!card || !card.isConnected || card.closest('#ig-sorter-root,#igs-panel,#igs-toggle,[data-sift-crawler-ui],.igs-panel,.sift-companion-popover,[role="dialog"]')) continue;
        const media = card.matches('img,video,picture,canvas,.post-cover,.recent-image')
          ? card
          : (card.querySelector('img,video,picture,canvas,.post-cover,.recent-image') || card);
        if (!media || seenMedia.has(media) || media.closest('#ig-sorter-root,#igs-panel,[data-sift-crawler-ui],.sift-companion-popover')) continue;
        seenMedia.add(media);
        const rect = media.getBoundingClientRect();
        if (!rect || !Number.isFinite(rect.left) || !Number.isFinite(rect.top) || rect.width < 64 || rect.height < 64) continue;
        if (rect.right < 0 || rect.left > innerWidth || rect.bottom < 54 || rect.top > innerHeight - 28) continue;
        const style = window.getComputedStyle ? window.getComputedStyle(media) : null;
        if (style && (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity || 1) < 0.12)) continue;
        const centerX = rect.left + rect.width * 0.5;
        const centerY = rect.top + rect.height * 0.5;
        if (instagramSaved) {
          // Keep steering in the actual centre Saved grid, avoiding side rails and floating controls.
          if (centerX < innerWidth * 0.20 || centerX > innerWidth * 0.88) continue;
          if (centerY < 64 || centerY > innerHeight - 44) continue;
          let covered = false;
          const tileArea = Math.max(1, rect.width * rect.height);
          for (const panel of panelRects) {
            const iw = Math.max(0, Math.min(rect.right, panel.right) - Math.max(rect.left, panel.left));
            const ih = Math.max(0, Math.min(rect.bottom, panel.bottom) - Math.max(rect.top, panel.top));
            if (iw * ih > tileArea * 0.055) { covered = true; break; }
          }
          if (covered) continue;
        }
        const permalink = card.getAttribute && card.getAttribute('href') || '';
        let hash = 0;
        for (let i = 0; i < permalink.length; i++) hash = (hash * 31 + permalink.charCodeAt(i)) >>> 0;
        const focusU = 0.38 + ((hash % 100) / 100) * 0.24;
        const focusV = 0.34 + (((hash * 7) % 100) / 100) * 0.28;
        const label = card.getAttribute?.('aria-label') || media.getAttribute?.('alt') ||
          card.querySelector?.('.post-user,.recent-user')?.textContent?.trim() || 'SAVED IMAGE';
        ranked.push({
          element: media, card,
          rect: { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, width: rect.width, height: rect.height },
          label: String(label).replace(/[\r\n]+/g, ' ').slice(0, 42),
          focusU, focusV,
          score: Math.hypot(centerX - focusCenterX, centerY - focusCenterY)
        });
      }
      ranked.sort((a, b) => a.score - b.score);
      return ranked.slice(0, Math.max(1, Math.min(36, limit)));
    },
    scanSavedGrid(limit = 8, force = false) {
      const time = now();
      if (!force && time < this.nextSavedGridScanAt) return 0;
      this.nextSavedGridScanAt = time + 1050;
      const active = this.getEnabledInstances();
      if (!active.length) return 0;
      const candidates = this.getSavedGridCandidates(Math.max(12, limit * 2));
      this.lastSavedGridCandidateCount = candidates.length;
      let count = 0;
      for (const item of candidates) {
        if (count >= limit) break;
        const claim = this.savedGridClaims.get(item.element) || 0;
        if (time - claim < 9000) continue;
        const owner = active.reduce((best, crawler) => {
          const load = crawler.scanQueue.length * 1.15 + (crawler.currentTarget ? 1.35 : 0) + (crawler.taskActive ? 0.15 : 0);
          return !best || load < best.load ? { crawler, load } : best;
        }, null)?.crawler;
        if (!owner) break;
        const id = owner.scanElement(item.element, item.label, { kind: 'image', rect: item.rect, focusU: item.focusU, focusV: item.focusV, savedGrid: true });
        if (id) { this.savedGridClaims.set(item.element, time); count++; }
      }
      return count;
    },
    getEnabledInstances() { return ['pip', 'mote', 'rook'].map(id => this.instances[id]).filter(item => item && item.enabled); },
    isCharacterEnabled(id) { return !!(this.instances[id] && this.instances[id].enabled); },
    syncControls() {
      const primary = this.instances.pip;
      if (primary) { primary.syncToggleButtons(); primary.syncCursorToggleButtons(); primary.refreshSettingsPanel(); }
      this.syncFloatingToolbar();
    },
    refreshSettingsPanel() { const primary = this.instances.pip; if (primary) primary.refreshSettingsPanel(); },
    setCharacterEnabled(id, value) {
      if (!CHARACTER_PROFILES[id] || !this.instances[id]) return false;
      this.settings.enabled[id] = !!value;
      this.instances[id].setEnabled(!!value);
      for (const crawler of Object.values(this.instances)) crawler.resize();
      this.syncControls();
      return !!value;
    },
    setCursorFollow(value) {
      this.cursorFollowEnabled = !!value;
      this.settings.cursorFollow = this.cursorFollowEnabled;
      for (const crawler of Object.values(this.instances)) crawler.setCursorFollow(this.cursorFollowEnabled);
      for (const crawler of Object.values(this.instances)) if (crawler.enabled && this.cursorFollowEnabled) crawler.startLoop();
      this.settings.character = this.selectedCharacter;
      try { window.localStorage.setItem(COMPANION_SETTINGS_KEY, JSON.stringify(this.settings)); } catch (_) {}
      this.syncControls();
      return this.cursorFollowEnabled;
    },
    getCursorOffset(instance) {
      const followers = this.getEnabledInstances().filter(item => item.cursorFollowEnabled);
      if (followers.length <= 1) return { x: 0, y: 0 };
      const index = followers.indexOf(instance);
      if (index < 0) return { x: 0, y: 0 };
      const count = followers.length;
      // Fixed character-specific orbit slots prevent existing companions swapping places when another is toggled.
      const angle = ({ pip: -Math.PI / 2, mote: Math.PI / 6, rook: 5 * Math.PI / 6 })[instance.characterId];
      const radius = (count === 2 ? 104 : 98) + (instance.characterId === 'rook' ? 34 : 0);
      return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius };
    },
    getSeparationVector(instance) {
      let x=0,y=0;
      const active=this.getEnabledInstances();
      const sampleBody=(body,head)=>{
        if(!body||!body.length)return [{p:head,w:1}];
        const fractions=[0,.16,.34,.52,.70,.86,1];
        const weights=[1,.92,.78,.62,.46,.32,.20];
        return fractions.map((fraction,i)=>({p:body[Math.min(body.length-1,Math.round((body.length-1)*fraction))]||head,w:weights[i]}));
      };
      const ownSamples=sampleBody(instance.body,instance.head);
      for(const other of active){
        if(other===instance)continue;
        const otherSamples=sampleBody(other.body,other.head);
        for(const a of ownSamples)for(const b of otherSamples){
          const dx=a.p.x-b.p.x,dy=a.p.y-b.p.y,d=Math.hypot(dx,dy);
          const radius=Math.max(78,((instance.shape.personalSpace||78)+(other.shape.personalSpace||78))*.66);
          if(d>0.01&&d<radius){
            const penetration=(radius-d)/radius;
            const strength=Math.pow(penetration,1.22)*86*a.w*b.w;
            x+=dx/d*strength;y+=dy/d*strength;
          }
        }
      }
      const length=Math.hypot(x,y);if(length>118){x*=118/length;y*=118/length;}
      if(!instance.separationBias)instance.separationBias={x:0,y:0};
      const ease=.24;
      instance.separationBias.x=lerp(instance.separationBias.x,x,ease);
      instance.separationBias.y=lerp(instance.separationBias.y,y,ease);
      return {x:instance.separationBias.x,y:instance.separationBias.y};
    },

    broadcastDiscovery(owner, target, time) {
      const signal = { id: ++this.discoverySignalSerial, ownerId: owner.characterId, x: Number(target.x) || owner.head.x, y: Number(target.y) || owner.head.y, kind: target.kind || 'surface', at: time };
      this.discoverySignals.push(signal);
      if (this.discoverySignals.length > 18) this.discoverySignals.splice(0, this.discoverySignals.length - 18);
      return signal;
    },
    getRecentDiscovery(instance, time) {
      const signals = this.discoverySignals.filter(signal => signal.ownerId !== instance.characterId && time - signal.at < 5200);
      let best = null, bestScore = Infinity;
      for (const signal of signals) {
        const d = dist(instance.head, signal);
        if (d > 540) continue;
        const score = d + (time - signal.at) * .055;
        if (score < bestScore) { best = signal; bestScore = score; }
      }
      return best;
    },
    isAmbientClaimed(element, time) {
      const claim = this.ambientClaims.get(element);
      return !!(claim && claim.owner !== null && time - claim.at < 7200);
    },
    claimAmbientTarget(owner, element, time) {
      const claim = this.ambientClaims.get(element);
      if (claim && claim.owner !== owner && time - claim.at < 7200) return false;
      this.ambientClaims.set(element, { owner, at: time });
      return true;
    },
    chooseDispatcher() {
      const active = this.getEnabledInstances();
      if (!active.length) return null;
      const chosen = active[this.roundRobinIndex % active.length];
      this.roundRobinIndex = (this.roundRobinIndex + 1) % 1000000;
      return chosen;
    },
    startTask(label) {
      this.taskLabel = String(label || 'SAVED FEED SCAN');
      this.taskScope = /saved|sync|auto.?scroll|capture|reclassif/i.test(this.taskLabel) ? 'saved' : 'general';
      this.nextSavedGridScanAt = 0;
      this.surfaceFeatureCache.expiresAt = 0;
      for (const crawler of this.getEnabledInstances()) { crawler.surfaceScanAt = 0; crawler.startTask(label); }
      if (this.taskScope === 'saved') this.scanSavedGrid(12, true);
    },
    finishTask() {
      for (const crawler of this.getEnabledInstances()) crawler.finishTask();
      this.taskScope = 'general'; this.taskLabel = ''; this.nextSavedGridScanAt = 0;
      this.surfaceFeatureCache.expiresAt = 0;
    },
    scanTarget(x, y, meta) { const crawler = this.chooseDispatcher(); return crawler ? crawler.scanTarget(x, y, meta) : null; },
    scanElement(element, label, options = {}) {
      if (options && options.savedGrid && element) {
        const time = now();
        const claimedAt = this.savedGridClaims.get(element) || 0;
        if (claimedAt && time - claimedAt < 8200) return null;
        const active = this.getEnabledInstances();
        if (!active.length) return null;
        const owner = active.reduce((best, crawler) => {
          const load = crawler.scanQueue.length * 1.15 + (crawler.currentTarget ? 1.35 : 0) + (crawler.taskActive ? 0.15 : 0);
          return !best || load < best.load ? { crawler, load } : best;
        }, null)?.crawler;
        if (!owner) return null;
        const id = owner.scanElement(element, label, options);
        if (id) this.savedGridClaims.set(element, time);
        return id;
      }
      const crawler = this.chooseDispatcher();
      return crawler ? crawler.scanElement(element, label, options) : null;
    },
    scanAmbient(element, label) { return this.scanElement(element, label, { ambient: true }); },
    setSelectedCharacter(id) {
      if (!CHARACTER_PROFILES[id]) return this.selectedCharacter;
      this.selectedCharacter = id; this.settings.character = id;
      try { window.localStorage.setItem(COMPANION_SETTINGS_KEY, JSON.stringify(this.settings)); } catch (_) {}
      this.refreshSettingsPanel();
      return id;
    },
    mountToggle(host) { return this.instances.pip.mountToggle(host); },
    setEnabled(value) { return this.setCharacterEnabled(this.selectedCharacter, value); },
    toggle(id) { const target = id || this.selectedCharacter; return this.setCharacterEnabled(target, !this.isCharacterEnabled(target)); },
    setCharacter(id) { return this.setSelectedCharacter(id); },
    setVisualStyle(style) { return this.instances.pip.setVisualStyle(style); },
    setCustomColour(key, value) { return this.instances.pip.setCustomColour(key, value); },
    getStatus() {
      const selected = this.instances[this.selectedCharacter] || this.instances.pip;
      const status = selected.getStatus();
      status.activeCount = this.getEnabledInstances().length;
      status.cursorFormation = this.cursorFollowEnabled ? 'spaced-orbit' : 'off';
      status.taskScope = this.taskScope;
      status.savedGridTargets = this.lastSavedGridCandidateCount || 0;
      status.companions = Object.fromEntries(Object.entries(this.instances).map(([id, crawler]) => [id, crawler.getStatus()]));
      return status;
    },
    destroy() {
      if (this.autoMountObserver) this.autoMountObserver.disconnect();
      if (this.pointerMoveHandler) window.removeEventListener('pointermove', this.pointerMoveHandler);
      if (this.pointerDownHandler) window.removeEventListener('pointerdown', this.pointerDownHandler);
      if (this.scrollHandler) {
        window.removeEventListener('scroll', this.scrollHandler, { passive: true });
        document.removeEventListener('scroll', this.scrollHandler, { passive: true, capture: true });
      }
      if(this.pendingScrollRaf)cancelAnimationFrame(this.pendingScrollRaf);for(const crawler of this.pendingScrollCrawlers||[])if(crawler.canvas)crawler.canvas.style.transform='';if(this.pendingScrollCrawlers)this.pendingScrollCrawlers.clear();
      if (this.floatingToolbar && this.floatingToolbar.parentNode) this.floatingToolbar.parentNode.removeChild(this.floatingToolbar);
      for (const crawler of Object.values(this.instances)) crawler.destroy();
      if (window[GLOBAL_KEY] === api) delete window[GLOBAL_KEY];
      if (window.SiftPip === api) delete window.SiftPip;
      if (window[INSTANCE_KEY] === api) delete window[INSTANCE_KEY];
    }
  };
  for (const id of ['pip', 'mote', 'rook']) manager.instances[id] = new ProceduralCrawler(id, manager);
  // One global pointer listener gives each crawler the same position and velocity sample.
  manager.pointerMoveHandler = event => {
    for (const crawler of Object.values(manager.instances)) crawler.onPointerMove(event);
  };
  window.addEventListener('pointermove', manager.pointerMoveHandler, { passive: true });
  manager.pointerDownHandler = event => { for (const crawler of Object.values(manager.instances)) crawler.onPointerDown(event); };
  window.addEventListener('pointerdown', manager.pointerDownHandler, { passive: true });
  manager.scrollHandler = event => manager.handlePageScroll(event);
  window.addEventListener('scroll', manager.scrollHandler, { passive: true });
  document.addEventListener('scroll', manager.scrollHandler, { passive: true, capture: true });
  const scrollRoot = document.querySelector('main[role=main]') || document.querySelector('[role=main]') || document.querySelector('main');
  const scrollSeed = document.querySelector('main[role=main] a[href*="/p/"],main[role=main] a[href*="/reel/"],[role=main] a[href*="/p/"],[role=main] a[href*="/reel/"]') || scrollRoot;
  if (scrollSeed) {
    let node = scrollSeed;
    while (node && node !== document.body && node !== document.documentElement) {
      try { const overflow = getComputedStyle(node).overflowY; if (/(auto|scroll|overlay)/i.test(overflow)) manager.scrollOffsets.set(node, { x: Number(node.scrollLeft) || 0, y: Number(node.scrollTop) || 0 }); } catch (_) {}
      node = node.parentElement;
    }
  }
  const instance = manager.instances.pip;
  const api = {
    startTask: label => manager.startTask(label),
    finishTask: () => manager.finishTask(),
    scanTarget: (x, y, meta) => manager.scanTarget(x, y, meta),
    scanElement: (element, label, options) => manager.scanElement(element, label, options),
    scanAmbient: (element, label) => manager.scanAmbient(element, label),
    scanSavedGrid: (limit, force) => manager.scanSavedGrid(limit || 8, !!force),
    mountToggle: headerElement => manager.mountToggle(headerElement),
    setEnabled: value => manager.setEnabled(value),
    setCharacterEnabled: (id, value) => manager.setCharacterEnabled(id, value),
    toggle: id => manager.toggle(id),
    setCursorFollow: value => manager.setCursorFollow(value),
    toggleCursorFollow: () => manager.setCursorFollow(!manager.cursorFollowEnabled),
    setCharacter: id => manager.setCharacter(id),
    setVisualStyle: style => manager.setVisualStyle(style),
    setCustomColour: (key, value) => manager.setCustomColour(key, value),
    getStatus: () => manager.getStatus(),
    // Developer-only hook used by the Sync Lab preview. Not part of the normal UI.
    setDevTuning: tuning => manager.setDevTuning(tuning),
    destroy: () => manager.destroy()
  };
  window[GLOBAL_KEY] = api;
  window.SiftPip = api;
  window[INSTANCE_KEY] = api;

  const autoMount = () => {
    if (manager.isInstagramSavedPage()) {
      manager.mountFloatingToolbar();
      if (manager.autoMountObserver) manager.autoMountObserver.disconnect();
      manager.autoMountObserver = null;
      return true;
    }
    const host = document.querySelector('.igs-header-actions, .igs-header, .library-header-actions, .library-header, .top-right, .topbar-actions, .topbar, #app-header');
    if (!host) return false;
    api.mountToggle(host);
    if (manager.autoMountObserver) manager.autoMountObserver.disconnect();
    manager.autoMountObserver = null;
    return true;
  };
  const beginAutoMount = () => {
    if (autoMount() || typeof MutationObserver === 'undefined') return;
    manager.autoMountObserver = new MutationObserver(() => autoMount());
    manager.autoMountObserver.observe(document.documentElement, { childList: true, subtree: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', beginAutoMount, { once: true });
  else beginAutoMount();
})();








  // -----------------------------
  // Boot
  // -----------------------------
  let taxonomyMigration = migrateTaxonomyV350();
  saveDB();
  saveCreators();
  saveRules();
  installFetchCapture();
  installXHRcapture();

  function showTaxonomyMigrationSummary() {
    if (!getElement('igs-status-text')) return;
    if (sourceResetSummary.reset) {
      updateUIStats();
      refreshDropdowns();
      renderResultsList();
      updateStatus(`Clean source reset complete · archived ${sourceResetSummary.previousCount.toLocaleString()} previous entries${sourceResetSummary.backupSaved ? ' · backup saved' : ''}. The active library is empty and will now import from Instagram Saved only. Click Sync Saved feed.`);
      console.info('[IG Saved Sorter] v3.10.0 clean-source reset:', sourceResetSummary);
      sourceResetSummary.reset = false;
      return;
    }
    if (!taxonomyMigration) return;
    updateUIStats();
    refreshDropdowns();
    renderResultsList();
    updateStatus(`New collections applied · reviewed ${taxonomyMigration.reviewed.toLocaleString()} posts · reclassified ${taxonomyMigration.changed.toLocaleString()} · ${taxonomyMigration.remainingMisc.toLocaleString()} left in Miscellaneous.`);
    console.info('[IG Saved Sorter] Personalised taxonomy v3.5.0 applied:', taxonomyMigration);
    taxonomyMigration = null;
  }

  // Start at document-start so the initial Saved-feed request can be observed.
  // The same observer waits for <body> and restores the panel after SPA changes.
  const uiObserver = new MutationObserver(() => {
    if (!document.getElementById('ig-sorter-root') && document.body) {
      injectUI();
      showTaxonomyMigrationSummary();
    }
  });
  uiObserver.observe(document.body || document.documentElement, { childList: true });
  if (document.body) {
    injectUI();
    showTaxonomyMigrationSummary();
  }

})();

/* Sift v3.11.22 — live Saved-feed sync visuals (v3.11.18 Sync Lab treatment) */

(() => {
  'use strict';
  const api = window.IGSavedCrawler;
  if (!api) return;
  const $ = id => document.getElementById(id);
  const panel = $('sift-sync-lab'), open = $('sift-sync-open');
  const dimmer = document.createElement('div');
  dimmer.id = 'sift-sync-dim';
  dimmer.setAttribute('aria-hidden','true');
  dimmer.style.cssText = 'position:fixed;inset:0;z-index:999998;pointer-events:none;background:rgba(2,4,7,.48);opacity:0;visibility:hidden;transition:opacity .65s ease,visibility .65s ease';
  document.body.appendChild(dimmer);
  function setPageDimming(on){dimmer.style.visibility=on?'visible':'hidden';dimmer.style.opacity=on?'1':'0';}
  const canvas = document.createElement('canvas');
  canvas.id = 'sift-sync-echo-canvas';
  canvas.setAttribute('aria-hidden','true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:1000006;pointer-events:none;background:transparent';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d', { alpha:true, desynchronized:true });
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const lerp=(a,b,t)=>a+(b-a)*t;
  const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
  const rand=(a,b)=>a+Math.random()*(b-a);
  const TAU=Math.PI*2;
  const PALETTE={red:'#ff4052',white:'#f0f3ed',cyan:'#56e5f5',blue:'#56e5f5',yellow:'#9be75a',lime:'#d6ed62',ink:'#05070A',muted:'#a1a1aa'};
  const BASE={pip:PALETTE.white,mote:PALETTE.white,rook:PALETTE.white};
  const state={
    speed:1.9,intensity:1.55,forageRate:1.15,density:1.35,cycle:3.2,showBounds:true,autoSpawn:true,
    realText:true,synthetic:true,trackingFrames:true,consume:true,forageVisible:true,trails:true,
    running:false,imageFocusOnly:false,startedAt:0,nextFeedAt:0,sequence:0,
    fragments:[],pulses:[],particles:[],raf:0,lastFrame:0,metricsAt:0,
    firstSyncPlayed:false,cycleCount:0,externalTask:false,lastCompanionRead:0
  };
  let width=innerWidth,height=innerHeight,dpr=1;
  let companionCache=[];
  let companionColours={...BASE};
  function resize(){dpr=Math.min(devicePixelRatio||1,1.6);width=innerWidth;height=innerHeight;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);canvas.style.width=width+'px';canvas.style.height=height+'px';ctx.setTransform(dpr,0,0,dpr,0,0);}
  addEventListener('resize',resize,{passive:true});resize();
  function activeIds(){const s=getStatus();return ['pip','mote','rook'].filter(id=>{const el=document.querySelector('[data-lab-character="'+id+'"]');return el?!!el.checked:!!s.companions?.[id]?.enabled;});}
  function getStatus(){try{return api.getStatus()||{};}catch(_){return {};}}
  function updateCompanionCache(force=false){
    const t=performance.now();if(!force&&t-state.lastCompanionRead<110)return;state.lastCompanionRead=t;
    const s=getStatus();
    companionCache=activeIds().map(id=>{const info=s.companions?.[id]||{};const colour=info.colours?.primary||BASE[id]||'#f1f3ed';companionColours[id]=colour;return {id,position:info.headPosition||null,colour};}).filter(x=>x.position);
  }
  function getCompanionColour(id){return PALETTE.white;}
  function liveCompanions(){return companionCache;}
  function nearestCompanion(x,y){let best=null,dist=Infinity;for(const c of companionCache){const d=Math.hypot(c.position.x-x,c.position.y-y);if(d<dist){dist=d;best=c;}}return best;}
  function setStatus(label,detail){const a=$('lab-state'),b=$('lab-detail');if(a)a.textContent=label;if(b)b.textContent=detail;refreshMetrics();}
  function refreshMetrics(){const el=$('lab-metrics');if(!el)return;const s=getStatus();el.textContent=(s.activeCount||0)+' active companions · '+state.fragments.length+' tracked frames · '+state.particles.length+' data signals · '+(s.cursorFollowEnabled?(s.cursorSeen?'follow tracking':'waiting for pointer'):'follow off')+' · '+(state.running?'sync harvest':'continuous foraging');}
  function updateControls(){
    if(!$('lab-speed'))return;
    state.speed=Number($('lab-speed').value);state.intensity=Number($('lab-intensity').value);state.forageRate=Number($('lab-forage-rate').value);state.density=Number($('lab-density').value);state.cycle=Number($('lab-cycle').value);
    state.showBounds=$('lab-show-bounds').checked;state.autoSpawn=$('lab-auto-spawn').checked;state.realText=$('lab-real-text').checked;state.synthetic=$('lab-synthetic').checked;state.trackingFrames=$('lab-organic').checked;state.consume=$('lab-consume').checked;state.forageVisible=$('lab-forage-visible').checked;state.trails=$('lab-trails').checked;
    $('lab-speed-value').textContent=state.speed.toFixed(1)+'×';$('lab-intensity-value').textContent=state.intensity.toFixed(2)+'×';$('lab-forage-rate-value').textContent=state.forageRate.toFixed(2)+'×';$('lab-density-value').textContent=state.density.toFixed(1)+'×';$('lab-cycle-value').textContent=state.cycle.toFixed(1)+'s';
    api.setDevTuning({speedMultiplier:state.running?state.speed:1,visualIntensity:state.intensity,forageRateMultiplier:state.forageRate});
  }
  function syncTogglesFromCore(){const s=getStatus();for(const id of ['pip','mote','rook']){const input=document.querySelector('[data-lab-character="'+id+'"]');if(input)input.checked=!!s.companions?.[id]?.enabled;}const follow=$('lab-follow');if(follow)follow.checked=!!s.cursorFollowEnabled;}
  function ensureActive(){let ids=activeIds();if(!ids.length&&panel){const pip=document.querySelector('[data-lab-character="pip"]');if(pip){pip.checked=true;api.setCharacterEnabled('pip',true);ids=['pip'];}}return ids;}
  const thumbnailSelector='.recent-image,.post-cover';
  const tagPool=['PORTRAIT','OBJECT','LANDSCAPE','DETAIL','TEXTURE','STREET','INTERIOR','LIGHT','MOTION','ARCHIVE','STUDY','REFERENCE'];
  function ensureDemoThumbnails(){
    if(document.querySelector(thumbnailSelector))return;
    const grid=$('posts-grid');if(!grid||grid.querySelector('[data-sift-demo-thumbnail]'))return;
    const samples=[
      ['FORM_ARCHIVE','Architectural study / hard light','arch'],
      ['SOFT_STUDIES','Botanical detail / natural texture','botanic'],
      ['OBJECT_INDEX','Sculptural object / material study','object'],
      ['AFTER_IMAGE','Coastal frame / open horizon','coast'],
      ['CITY_FRAMES','Urban geometry / concrete','city'],
      ['STILL_ROOM','Interior light / quiet composition','room']
    ];
    grid.innerHTML=samples.map((item,i)=>`<article class="post-card" data-sift-demo-thumbnail="${i}"><div class="post-cover sift-demo-thumb art-${item[2]}"><span class="sift-demo-stamp">SAVED FRAME · ${String(i+1).padStart(2,'0')}</span><span class="sift-demo-symbol">${['◇','⌁','□','∿','╱','○'][i]}</span></div><div class="post-meta"><div><div class="post-user">@${item[0].toLowerCase()}</div><div class="post-caption">${item[1]}</div></div><span class="post-caption">${String(i+1).padStart(2,'0')}</span></div></article>`).join('');
    const heading=$('posts-heading'),note=$('posts-note');if(heading)heading.textContent='Saved-image preview field';if(note)note.textContent='Sample thumbnails for Sync Lab testing · not saved posts';
  }

  function visibleThumbnails(){
    let nodes=[...document.querySelectorAll(thumbnailSelector)];
    if(!nodes.length)nodes=[...document.querySelectorAll('.cover-cell')];
    if(!nodes.length&&/instagram\.com$/i.test(location.hostname)){
      const links=[...document.querySelectorAll('main a[href*="/p/"] img,main a[href*="/reel/"] img,main a[href*="/tv/"] img,[role=main] a[href*="/p/"] img,[role=main] a[href*="/reel/"] img,[role=main] a[href*="/tv/"] img')];
      nodes=links.map(img=>img.closest('a[href*="/p/"],a[href*="/reel/"],a[href*="/tv/"]')||img);
    }
    return nodes.filter(el=>{
      if(el.closest('#sift-sync-lab,#sift-sync-open,#sift-sync-dim,#sift-sync-echo-canvas,[data-sift-crawler-ui],.sift-companion-popover'))return false;
      const media=el.querySelector?.('img,video')||el;const r=media.getBoundingClientRect(),cs=getComputedStyle(media);
      return r.width>72&&r.height>72&&r.bottom>0&&r.top<height&&r.right>0&&r.left<width&&cs.display!=='none'&&cs.visibility!=='hidden'&&Number(cs.opacity)>.05;
    }).slice(0,36);
  }
  function makeOcrTarget(container,index=0,synthetic=false){
    if(!container)return null;
    const media=container.querySelector('img,video')||container;
    const r=media.getBoundingClientRect();if(r.width<70||r.height<70)return null;
    const card=container.closest('.recent-item,.post-card,.collection-card')||container.parentElement;
    const user=(card?.querySelector('.recent-user,.post-user,.collection-name')?.textContent||'saved-frame').replace(/^@/,'').trim().slice(0,9).replace(/\s+/g,'_').toUpperCase();
    const caption=(card?.querySelector('.recent-caption,.post-caption,.collection-sub')?.textContent||'').trim();
    const candidate=caption.split(/[\s,.;|/]+/).find(x=>x.length>3&&!x.startsWith('@'))||tagPool[Math.floor(rand(0,tagPool.length))];
    const tag=(candidate.replace(/[^a-z0-9_-]/gi,'').slice(0,8)||tagPool[Math.floor(rand(0,tagPool.length))]).toUpperCase();
    const frame=Math.floor(rand(10,99)).toString(16).toUpperCase();
    const tokens=[`FRAME ${frame}`,`@${user}`,`TAG:${tag}`,`CONF ${Math.floor(rand(92,100))}%`];
    const w=clamp(r.width*rand(.70,.84),112,164),h=clamp(r.height*.205,40,48);
    const left=clamp(rand(r.width*.04,r.width*.15),3,Math.max(3,r.width-w-3));
    const top=clamp(rand(r.height*.20,r.height*.66),3,Math.max(3,r.height-h-3));
    const rel={x:left/Math.max(1,r.width),y:top/Math.max(1,r.height),w:w/Math.max(1,r.width),h:h/Math.max(1,r.height)};
    return {el:media,rel,x:r.left+left+w/2,y:r.top+top+h/2,w,h,label:tokens.join('  '),tokens,type:'IMAGE OCR',synthetic:!!synthetic,image:true,rect:{left:r.left+left,top:r.top+top,width:w,height:h}};
  }
  function collectTargets(){
    if(!state.realText)return [];
    const out=[];let index=0;
    for(const container of visibleThumbnails()){
      const t=makeOcrTarget(container,index++,false);if(t)out.push(t);
      if(out.length>=14)break;
    }
    return out;
  }
  function makeSynthetic(anchorTarget=null){
    const containers=visibleThumbnails();
    let container=anchorTarget?.el||null;
    if(container&&container.tagName==='IMG')container=container.closest('.recent-image,.post-cover,.cover-cell')||container;
    if(!container&&containers.length)container=containers[Math.floor(rand(0,containers.length))];
    if(container){
      const target=makeOcrTarget(container,Math.floor(rand(0,99)),true);
      if(target){target.tokens=[`NODE ${Math.floor(rand(100,999))}`,`PIX ${Math.floor(rand(10,99))}%`,`TAG:${tagPool[Math.floor(rand(0,tagPool.length))]}`,`IDX ${Math.floor(rand(1000,9999)).toString(16).toUpperCase()}`];target.label=target.tokens.join('  ');target.type='SYNTH OCR';return target;}
    }
    // Last-resort fallback is constrained to the saved-post grid, never the full viewport.
    const root=document.querySelector('.posts-grid,.recent-row,.collections-grid')||document.querySelector('main[role=main]')||document.querySelector('[role=main]')||document.querySelector('main');
    const raw=root?.getBoundingClientRect();const r=raw?{left:Math.max(18,raw.left),right:Math.min(width-18,raw.right),top:Math.max(52,raw.top),bottom:Math.min(height-44,raw.bottom)}:null;
    const x=r&&r.right-r.left>80?rand(r.left+24,r.right-24):width*.52;
    const y=r&&r.bottom-r.top>80?rand(r.top+24,r.bottom-24):height*.58;
    const tokens=[`NODE ${Math.floor(rand(100,999))}`,`PIX ${Math.floor(rand(10,99))}%`,`TAG:${tagPool[Math.floor(rand(0,tagPool.length))]}`,`IDX ${Math.floor(rand(1000,9999)).toString(16).toUpperCase()}`];
    return {el:root||null,x,y,w:128,h:44,label:tokens.join('  '),tokens,type:'SYNTH OCR',synthetic:true,image:true,rel:r&&r.width>80?{x:(x-64-r.left)/r.width,y:(y-22-r.top)/r.height,w:128/r.width,h:44/r.height}:null,rect:null};
  }
  function spawnFragment(target, colour){
    const now=performance.now(),id='F'+Math.floor(rand(100,9999)).toString(16).toUpperCase();
    const f={id,targetEl:target.el||null,synthetic:!!target.synthetic,x:target.x,y:target.y,baseX:target.x,baseY:target.y,w:target.w,h:target.h,label:target.label,tokens:target.tokens||String(target.label||'').split(/\s{2,}/),type:target.type,rel:target.rel||null,colour:PALETTE.yellow,born:now,life:state.cycle*1000+2600,phase:rand(0,TAU),flow:rand(0,TAU),trail:[],particlesMade:false,seed:rand(0,1000),feedId:null};
    if(target.el){f.feedId=api.scanElement(target.el,target.label.slice(0,36));}
    else {f.feedId=api.scanTarget(target.x,target.y,{label:target.label,kind:'text',rect:{left:target.x-target.w/2,top:target.y-target.h/2,width:target.w,height:target.h}});}
    state.fragments.push(f);if(state.fragments.length>6)state.fragments.splice(0,state.fragments.length-6);
    state.pulses.push({x:f.x,y:f.y,colour:f.colour,born:now,life:900,radius:6});
    return f;
  }
  function emitDataBurst(count){
    const ids=ensureActive(),targets=collectTargets();
    const occupied=new Set(state.fragments.map(f=>f.targetEl).filter(el=>el&&el.isConnected));
    const available=targets.filter(t=>t.el&&!occupied.has(t.el)).sort(()=>Math.random()-.5);
    let made=0;
    const amount=Math.min(available.length,Math.max(1,Math.round(count)));
    for(let i=0;i<amount;i++){
      const anchor=available[i];
      const target=state.synthetic&&Math.random()<.34?makeSynthetic(anchor):anchor;
      spawnFragment(target,PALETTE.yellow);made++;
    }
    // If the page genuinely has no saved media, retain a restrained synthetic field in the grid area.
    if((!targets.length||made<Math.max(1,Math.round(count*.55)))&&state.synthetic&&state.fragments.length<5){
      const fill=Math.min(2,Math.max(1,Math.round(count*.55)));
      for(let i=0;i<fill;i++)spawnFragment(makeSynthetic(),PALETTE.yellow);
    }
    refreshMetrics();
  }
  function addParticle(f,count=6){
    const target=nearestCompanion(f.x,f.y);const to=target?.position||{x:width*.5,y:height*.5};
    for(let i=0;i<count;i++)state.particles.push({x:f.x+rand(-f.w*.32,f.w*.32),y:f.y+rand(-f.h*.3,f.h*.3),toId:target?.id||null,toX:to.x,toY:to.y,born:performance.now()+i*34,life:rand(760,1450),colour:i%4===0?PALETTE.blue:PALETTE.yellow,glyph:['·','/','+','0','1','x','□','○'][Math.floor(rand(0,8))],seed:rand(0,100)});
    if(state.particles.length>190)state.particles.splice(0,state.particles.length-190);
  }
  function emitForageBurst(count=8){
    const sources=state.fragments.length?state.fragments:[spawnFragment(makeSynthetic(),PALETTE.yellow)];
    const companions=liveCompanions();if(!companions.length)return;
    const now=performance.now();
    for(let i=0;i<Math.min(28,count);i++){
      const source=sources[i%sources.length],target=companions[i%companions.length];
      const x=source.x+rand(-source.w*.38,source.w*.38),y=source.y+rand(-source.h*.35,source.h*.35);
      state.particles.push({x,y,toId:target.id,toX:target.position.x,toY:target.position.y,born:now+i*38,life:rand(760,1450),colour:[PALETTE.cyan,PALETTE.yellow,PALETTE.white,PALETTE.red][i%4],glyph:['·','+','/','0','1','□'][Math.floor(rand(0,6))],seed:rand(0,100)});
    }
    if(state.particles.length>220)state.particles.splice(0,state.particles.length-220);
    ensureFrame();refreshMetrics();
  }
  function startSync(first=true,apiAlreadyStarted=false,external=false){
    ensureActive();state.sequence++;const seq=state.sequence;state.running=true;state.externalTask=!!external;setPageDimming(true);state.startedAt=performance.now();state.nextFeedAt=0;state.cycleCount=0;state.fragments=[];state.pulses=[];state.particles=[];
    updateControls();state.imageFocusOnly=true;api.setDevTuning({speedMultiplier:state.speed,visualIntensity:state.intensity,imageFocusOnly:true,forageRateMultiplier:state.forageRate});if(!apiAlreadyStarted)api.startTask(first?'IMAGE HARVEST / FIRST SYNC':'IMAGE HARVEST / RESCAN');state.firstSyncPlayed=state.firstSyncPlayed||first;
    setStatus(first?'FIRST SYNC / IMAGE ACQUISITION':'RESCAN / IMAGE HARVEST','The companions are foraging continuously. Sync intensifies image acquisition, square tracking frames and OCR-style token reading.');
    const targets=collectTargets();
    const seedCount=Math.max(2,Math.min(3,targets.length||2));
    for(let i=0;i<seedCount;i++){
      const target=targets[i]||makeSynthetic(targets[i%Math.max(1,targets.length)]||null);
      const f=spawnFragment(target,PALETTE.yellow);
      state.pulses.push({x:f.x,y:f.y,colour:i%2?PALETTE.white:PALETTE.yellow,born:performance.now(),life:1050,radius:4,spawn:true});
    }
    emitForageBurst(15);feedLoop(seq);if(!state.raf)state.raf=requestAnimationFrame(frame);
  }
  function feedLoop(seq){
    if(!state.running||seq!==state.sequence)return;
    const t=performance.now();
    if(t>=state.nextFeedAt){
      emitDataBurst(Math.max(2,Math.round(state.density*.62)));
      emitForageBurst(Math.max(3,Math.round(state.forageRate*3.2)));
      state.nextFeedAt=t+(state.externalTask?clamp(1540/state.density,980,1750):clamp(1080/state.density,320,1080));
    }
    if(!state.externalTask&&t-state.startedAt>18000){stopSync(false);return;}
    setTimeout(()=>feedLoop(seq),state.externalTask?220:85);
  }
  function stopSync(clear=false,apiAlreadyFinished=false){
    state.running=false;state.externalTask=false;state.sequence++;
    if(!apiAlreadyFinished)api.finishTask();
    state.imageFocusOnly=false;
    api.setDevTuning({speedMultiplier:1,visualIntensity:state.intensity,imageFocusOnly:false,forageRateMultiplier:state.forageRate});
    setTimeout(()=>{if(!state.running)setPageDimming(false);},clear?0:850);
    if(clear){state.fragments=[];state.pulses=[];state.particles=[];}
    setStatus('RESTORE / SETTLING','The data veil is clearing. Continuous companion foraging remains active; tracked frames and trails gently decay.');
    if(!state.raf&&(!clear&&(state.fragments.length||state.particles.length)))state.raf=requestAnimationFrame(frame);
  }
  function fragmentGeometry(f,now){
    let x=f.x,y=f.y,w=f.w,h=f.h;
    if(f.targetEl?.isConnected){const r=f.targetEl.getBoundingClientRect();if(r.width>4&&r.height>4){if(f.rel){x=r.left+r.width*(f.rel.x+f.rel.w*.5);y=r.top+r.height*(f.rel.y+f.rel.h*.5);w=clamp(r.width*f.rel.w,52,260);h=clamp(r.height*f.rel.h,14,32);}else{x=r.left+r.width/2;y=r.top+r.height/2;w=clamp(r.width,30,260);h=clamp(r.height,16,50);}f.x=lerp(f.x,x,.26);f.y=lerp(f.y,y,.26);f.w=lerp(f.w,w,.26);f.h=lerp(f.h,h,.26);}}
    const wobble=state.organic?1+Math.sin(now*.0024+f.phase)*.035:1;
    return {x:f.x+Math.sin(now*.0016+f.phase)*2.2,y:f.y+Math.cos(now*.0019+f.phase)*2.1,w:f.w,h:f.h,wobble};
  }
  function fragmentProgress(f,now){const age=now-f.born,appear=360,consume=state.cycle*310,hold=260,restore=state.cycle*500;const start=appear;const eat=smooth((age-start)/consume);const restoreP=smooth((age-start-consume-hold)/restore);return {age,eat,restore:restoreP,mask:state.consume?eat*(1-restoreP):0,fade:clamp(Math.min(age/260,(f.life-age)/900),0,1),done:age>appear+consume+hold+restore+1550};}
  function drawTrackingFrame(f,g,p,now){
    const l=g.x-g.w*.5-5,t=g.y-g.h*.5-5,r=g.x+g.w*.5+5,b=g.y+g.h*.5+5;
    const pulse=1+Math.sin(now*.002+f.phase)*.018,ox=(r-l)*(pulse-1)*.5,oy=(b-t)*(pulse-1)*.5;
    const L=l-ox,T=t-oy,R=r+ox,B=b+oy,cut=clamp(Math.min(R-L,B-T)*.17,5,11);
    ctx.save();ctx.globalAlpha=p.fade*state.intensity;ctx.strokeStyle=PALETTE.white;ctx.lineWidth=.72;ctx.shadowColor=PALETTE.cyan;ctx.shadowBlur=3;
    ctx.beginPath();
    ctx.moveTo(L,T+cut);ctx.lineTo(L,T);ctx.lineTo(L+cut,T);
    ctx.moveTo(R-cut,T);ctx.lineTo(R,T);ctx.lineTo(R,T+cut);
    ctx.moveTo(R,B-cut);ctx.lineTo(R,B);ctx.lineTo(R-cut,B);
    ctx.moveTo(L+cut,B);ctx.lineTo(L,B);ctx.lineTo(L,B-cut);ctx.stroke();
    ctx.shadowBlur=0;ctx.strokeStyle=PALETTE.cyan;ctx.globalAlpha*=.5;ctx.setLineDash([2,3]);ctx.strokeRect(L+4,T+4,Math.max(2,R-L-8),Math.max(2,B-T-8));ctx.setLineDash([]);
    const sx=L+((now*.00022+f.phase)%1)*(R-L);ctx.globalAlpha=p.fade*.74;ctx.strokeStyle=PALETTE.yellow;ctx.beginPath();ctx.moveTo(sx,T-3);ctx.lineTo(sx,B+3);ctx.stroke();
    const marks=[[L,T],[R,T],[R,B],[L,B]];for(let i=0;i<marks.length;i++){ctx.fillStyle=i===1?PALETTE.cyan:PALETTE.yellow;ctx.fillRect(marks[i][0]-1.25,marks[i][1]-1.25,2.5,2.5);}
    ctx.restore();
  }
  function drawCrosshair(x,y,size=3,colour=PALETTE.yellow,alpha=.8){ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=colour;ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(x-size,y);ctx.lineTo(x+size,y);ctx.moveTo(x,y-size);ctx.lineTo(x,y+size);ctx.stroke();ctx.fillStyle=PALETTE.white;ctx.fillRect(x-.7,y-.7,1.4,1.4);ctx.restore();}
  function drawBox(f,g,p,now){
    const l=g.x-g.w/2,t=g.y-g.h/2,r=g.x+g.w/2,b=g.y+g.h/2;const cut=clamp(Math.min(g.w,g.h)*.22,4,9);ctx.save();ctx.globalAlpha=p.fade*state.intensity;
    // Small translucent OCR card floats directly over each saved-image preview.
    ctx.fillStyle='rgba(3,6,10,.84)';ctx.fillRect(l,t,g.w,g.h);ctx.strokeStyle=PALETTE.white;ctx.lineWidth=.68;ctx.strokeRect(l,t,g.w,g.h);
    const corners=[[l,t,1,1],[r,t,-1,1],[l,b,1,-1],[r,b,-1,-1]];ctx.lineWidth=1.15;for(const [x,y,sx,sy] of corners){ctx.beginPath();ctx.moveTo(x+sx*cut,y);ctx.lineTo(x,y);ctx.lineTo(x,y+sy*cut);ctx.stroke();}
    ctx.font='6px ui-monospace,SFMono-Regular,Consolas,monospace';ctx.textBaseline='top';ctx.fillStyle=PALETTE.yellow;ctx.fillText('OCR / IMAGE NODE',l+5,t+3,g.w*.62);
    ctx.fillStyle='rgba(255,255,255,.66)';ctx.textAlign='right';ctx.fillText(f.id,l+g.w-5,t+3);ctx.textAlign='left';
    const tokens=(f.tokens&&f.tokens.length?f.tokens:['FRAME 00','@SAVED','TAG:OBJECT','CONF 96%']).slice(0,4);const active=Math.floor(now/145+f.seed)%tokens.length;
    const rowY=[t+15,t+29],colX=[l+5,l+g.w*.53];
    tokens.forEach((token,i)=>{
      const row=i<2?0:1,col=i%2,x=colX[col],y=rowY[row],text=String(token).slice(0,15);ctx.font='6.7px ui-monospace,SFMono-Regular,Consolas,monospace';const chipW=Math.min(g.w*.43,ctx.measureText(text).width+8),chipH=9;
      const hot=i===active,accent=(i+Math.floor(now/290))%4===0?PALETTE.blue:PALETTE.yellow;
      if(hot){ctx.fillStyle=accent;ctx.fillRect(x-2,y-1,chipW,chipH);ctx.fillStyle='#05080D';}
      else {ctx.fillStyle=i%2===0?PALETTE.white:'rgba(255,255,255,.66)';if(i===1)ctx.fillStyle=PALETTE.blue;}
      ctx.fillText(text,x,y,g.w*.46);
    });
    // A narrow reading sweep crosses the OCR card; consumption reveals the image again.
    const sweep=g.w*p.mask;if(p.mask>0){ctx.save();ctx.beginPath();ctx.rect(l,t,sweep,g.h);ctx.clip();ctx.fillStyle='rgba(155,231,90,.20)';ctx.fillRect(l,t,sweep,g.h);ctx.fillStyle='rgba(3,6,10,.38)';ctx.fillRect(l,t,sweep,g.h);ctx.restore();ctx.strokeStyle=PALETTE.yellow;ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(l+sweep,t-2);ctx.lineTo(l+sweep,b+2);ctx.stroke();}
    const sx=l+((now*.00028+f.phase)%1)*g.w;ctx.globalAlpha=p.fade*.5;ctx.strokeStyle=PALETTE.blue;ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(sx,t-2);ctx.lineTo(sx,b+2);ctx.stroke();
    drawCrosshair(l,t,3,PALETTE.white,p.fade*.82);drawCrosshair(r,b,3,PALETTE.yellow,p.fade*.75);
    ctx.restore();
  }
  function drawTrails(f,p){if(!state.trails||f.trail.length<2)return;ctx.save();ctx.lineCap='round';ctx.lineJoin='round';for(let i=1;i<f.trail.length;i++){const a=f.trail[i-1],b=f.trail[i],fade=i/f.trail.length;ctx.globalAlpha=p.fade*.24*fade;ctx.strokeStyle=PALETTE.white;ctx.lineWidth=.55+fade*.7;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo((a.x+b.x)/2+Math.sin(i*.8+f.phase)*4,(a.y+b.y)/2+Math.cos(i*.6+f.phase)*4,b.x,b.y);ctx.stroke();}ctx.restore();}
  function addConsumedParticles(f){if(f.particlesMade||!state.consume)return;f.particlesMade=true;addParticle(f,Math.round(rand(5,9)));}
  function drawParticle(p,now){const age=now-p.born;if(age<0||age>p.life)return;const t=smooth(age/p.life);let target=p.toId?liveCompanions().find(c=>c.id===p.toId)?.position:null;target=target||{x:p.toX,y:p.toY};const x=lerp(p.x,target.x,t),y=lerp(p.y,target.y,t)-Math.sin(t*Math.PI)*22;ctx.save();ctx.globalAlpha=(1-t)*.88;ctx.fillStyle=p.colour;ctx.shadowColor=p.colour;ctx.shadowBlur=8;ctx.font='10px ui-monospace,monospace';ctx.fillText(p.glyph,x,y);ctx.restore();}
  function drawPulse(p,now){const t=clamp((now-p.born)/p.life,0,1);ctx.save();ctx.globalAlpha=(1-t)*.55;ctx.strokeStyle=p.colour;ctx.lineWidth=p.spawn?1.0:.7;ctx.shadowColor=p.colour;ctx.shadowBlur=4;for(let k=0;k<(p.spawn?3:1);k++){const side=(p.radius+t*(p.spawn?34:18)+k*7)*2;ctx.strokeRect(p.x-side*.5,p.y-side*.5,side,side);}ctx.restore();}
  function drawFieldLink(f,now,p){
    const target=nearestCompanion(f.x,f.y);if(!target)return;const dx=target.position.x-f.x,dy=target.position.y-f.y,d=Math.hypot(dx,dy);if(d>420)return;
    const side=target.position.x>=f.x?1:-1,startX=f.x+side*f.w*.38,startY=f.y,midX=startX+(target.position.x-startX)*.54,colour=(Math.floor(f.seed)%3===0)?PALETTE.blue:PALETTE.white;
    ctx.save();ctx.globalAlpha=p.fade*(.22+.14*Math.sin(now*.004+f.phase));ctx.strokeStyle=colour;ctx.lineWidth=.62;ctx.setLineDash([2,3]);ctx.beginPath();ctx.moveTo(startX,startY);ctx.lineTo(midX,startY);ctx.lineTo(midX,target.position.y);ctx.lineTo(target.position.x,target.position.y);ctx.stroke();ctx.setLineDash([]);
    const phase=(now*.00022+f.phase)%1,px=lerp(startX,target.position.x,phase),py=phase<.5?startY:lerp(startY,target.position.y,(phase-.5)*2);ctx.fillStyle=PALETTE.yellow;ctx.fillRect(px-1.25,py-1.25,2.5,2.5);drawCrosshair(target.position.x,target.position.y,3,PALETTE.blue,p.fade*.7);ctx.restore();
  }
  function draw(now){updateCompanionCache();ctx.clearRect(0,0,width,height);
    // Retained signal trails first, so fresh blobs and text bounds sit visually above them.
    for(const f of state.fragments){const p=fragmentProgress(f,now);if(p.done)continue;const g=fragmentGeometry(f,now);f.x=g.x;f.y=g.y;if(state.trails){f.trail.push({x:g.x+Math.sin(now*.002+f.phase)*3,y:g.y+Math.cos(now*.002+f.phase)*3});if(f.trail.length>24)f.trail.shift();}drawTrails(f,p);drawFieldLink(f,now,p);if(state.trackingFrames)drawTrackingFrame(f,g,p,now);if(state.showBounds)drawBox(f,g,p,now);if(p.mask>.74&&!f.particlesMade)addConsumedParticles(f);}
    state.fragments=state.fragments.filter(f=>!fragmentProgress(f,now).done);
    for(const p of state.pulses)drawPulse(p,now);state.pulses=state.pulses.filter(p=>now-p.born<p.life);
    if(state.forageVisible)for(const p of state.particles)drawParticle(p,now);state.particles=state.particles.filter(p=>now-p.born<p.life);

    // No full-screen scanner rings: all visible activity stays anchored to saved-image previews.
  }
  function frame(ts){state.raf=0;if(state.lastFrame&&ts-state.lastFrame<33){state.raf=requestAnimationFrame(frame);return;}state.lastFrame=ts;draw(ts);if(ts-state.metricsAt>420){state.metricsAt=ts;refreshMetrics();}if(state.running||state.fragments.length||state.pulses.length||state.particles.length)state.raf=requestAnimationFrame(frame);}
  function ensureFrame(){if(!state.raf)state.raf=requestAnimationFrame(frame);}
  function openPanel(value){if(panel)panel.hidden=!value;}
  if(panel&&open){
    open.addEventListener('click',()=>openPanel(panel.hidden));
    panel.querySelector('[data-lab-close]')?.addEventListener('click',()=>openPanel(false));
    for(const input of document.querySelectorAll('[data-lab-character]'))input.addEventListener('change',()=>{api.setCharacterEnabled(input.dataset.labCharacter,input.checked);syncTogglesFromCore();});
    $('lab-follow')?.addEventListener('change',e=>api.setCursorFollow(e.target.checked));
    for(const id of ['lab-speed','lab-intensity','lab-forage-rate','lab-density','lab-cycle','lab-show-bounds','lab-auto-spawn','lab-real-text','lab-synthetic','lab-organic','lab-consume','lab-forage-visible','lab-trails'])$(id)?.addEventListener('input',updateControls);
    $('lab-first-sync')?.addEventListener('click',()=>startSync(true));$('lab-rescan')?.addEventListener('click',()=>startSync(false));$('lab-stop')?.addEventListener('click',()=>stopSync(false));$('lab-feed-burst')?.addEventListener('click',()=>{emitForageBurst(18);ensureFrame();});$('lab-clear')?.addEventListener('click',()=>stopSync(true));
    $('lab-reset')?.addEventListener('click',()=>{const vals={'lab-speed':'1.9','lab-intensity':'1.55','lab-forage-rate':'1.15','lab-density':'1.35','lab-cycle':'3.2'};for(const [id,v] of Object.entries(vals))if($(id))$(id).value=v;for(const id of ['lab-show-bounds','lab-auto-spawn','lab-real-text','lab-synthetic','lab-organic','lab-consume','lab-forage-visible','lab-trails'])if($(id))$(id).checked=true;updateControls();});
    setTimeout(ensureDemoThumbnails,350);setTimeout(ensureDemoThumbnails,1100);
    syncTogglesFromCore();updateControls();setStatus('CONTINUOUS FORAGING / STANDBY','Companions continuously gather small data signals while exploring. First sync intensifies acquisition, OCR-style square tracking and token consumption.');
  }
  // The same Sync Lab visual system automatically accompanies real Saved-feed syncs on Instagram.
  const originalStartTask=api.startTask.bind(api),originalFinishTask=api.finishTask.bind(api);
  api.startTask=function(label){const result=originalStartTask(label);if(!state.running&&/(SYNC SAVED FEED|SAVED GRID SYNC|IMAGE HARVEST|SAVED FEED SYNC)/i.test(String(label||'')))startSync(!state.firstSyncPlayed,true,true);return result;};
  api.finishTask=function(){const wasRunning=state.running;const result=originalFinishTask();if(wasRunning&&state.running)stopSync(false,true);return result;};
  window.SiftSyncLab={runFirstSync:()=>startSync(true),runRescan:()=>startSync(false),stop:()=>stopSync(false),emit:count=>emitForageBurst(Math.min(28,Math.max(1,Number(count)||12))),getState:()=>({running:state.running,externalTask:state.externalTask,fragments:state.fragments.length,particles:state.particles.length,synthetic:state.fragments.filter(f=>f.synthetic).length,real:state.fragments.filter(f=>!f.synthetic).length,thumbnailTargets:visibleThumbnails().length,imageFocusOnly:state.imageFocusOnly})};
})();

