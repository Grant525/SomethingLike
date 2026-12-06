import type { Anime } from './api'

// Hand-picked titles copied from the anime table, for browsing without a search.
export const featuredGroups: { name: string; anime: Anime[] }[] = [
  {
    name: "Adventures",
    anime: [
      {"id": 154587, "title_romaji": "Sousou no Frieren", "title_english": "Frieren: Beyond Journey’s End", "episodes": 28, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx154587-qQTzQnEJJ3oB.jpg"},
      {"id": 16498, "title_romaji": "Shingeki no Kyojin", "title_english": "Attack on Titan", "episodes": 25, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx16498-buvcRTBx4NSm.jpg"},
      {"id": 11061, "title_romaji": "HUNTER×HUNTER (2011)", "title_english": "Hunter x Hunter (2011)", "episodes": 148, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx11061-y5gsT1hoHuHw.png"},
      {"id": 5114, "title_romaji": "Hagane no Renkinjutsushi: FULLMETAL ALCHEMIST", "title_english": "Fullmetal Alchemist: Brotherhood", "episodes": 64, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx5114-nSWCgQlmOMtj.jpg"},
      {"id": 101348, "title_romaji": "VINLAND SAGA", "title_english": "Vinland Saga", "episodes": 24, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx101348-2fhDFPCuMNiz.jpg"},
      {"id": 21, "title_romaji": "ONE PIECE", "title_english": "ONE PIECE", "episodes": null, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx21-ELSYx3yMPcKM.jpg"},
      {"id": 97986, "title_romaji": "Made in Abyss", "title_english": "Made in Abyss", "episodes": 13, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx97986-TQ7dCgbS3y5s.jpg"},
      {"id": 101922, "title_romaji": "Kimetsu no Yaiba", "title_english": "Demon Slayer: Kimetsu no Yaiba", "episodes": 26, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx101922-WBsBl0ClmgYL.jpg"},
      {"id": 113415, "title_romaji": "Jujutsu Kaisen", "title_english": "JUJUTSU KAISEN", "episodes": 24, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx113415-LHBAeoZDIsnF.jpg"},
      {"id": 127230, "title_romaji": "Chainsaw Man", "title_english": "Chainsaw Man", "episodes": 12, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx127230-DdP4vAdssLoz.png"},
      {"id": 1, "title_romaji": "Cowboy Bebop", "title_english": "Cowboy Bebop", "episodes": 26, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx1-GCsPm7waJ4kS.png"},
      {"id": 205, "title_romaji": "Samurai Champloo", "title_english": "Samurai Champloo", "episodes": 26, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx205-7tHVFu6dPBm9.png"},
      {"id": 21087, "title_romaji": "One Punch Man", "title_english": "One-Punch Man", "episodes": 12, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx21087-B5DHjqZ3kW4b.jpg"},
    ],
  },
  {
    name: "Everyday life",
    anime: [
      {"id": 98444, "title_romaji": "Yuru Camp△", "title_english": "Laid-Back Camp", "episodes": 12, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx98444-Vzysp1EsrzgD.jpg"},
      {"id": 130003, "title_romaji": "Bocchi the Rock!", "title_english": "BOCCHI THE ROCK!", "episodes": 12, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx130003-HTDmeL4RGeJ4.png"},
      {"id": 140960, "title_romaji": "SPY×FAMILY", "title_english": "SPY x FAMILY", "episodes": 12, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx140960-Kb6R5nYQfjmP.jpg"},
      {"id": 21827, "title_romaji": "Violet Evergarden", "title_english": "Violet Evergarden", "episodes": 13, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx21827-ubzq619ZA2E9.png"},
      {"id": 20665, "title_romaji": "Shigatsu wa Kimi no Uso", "title_english": "Your lie in April", "episodes": 22, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx20665-TLgkL8T8IRFd.png"},
      {"id": 20464, "title_romaji": "Haikyuu!!", "title_english": "HAIKYU!!", "episodes": 25, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx20464-ooZUyBe4ptp9.png"},
      {"id": 457, "title_romaji": "Mushishi", "title_english": "MUSHI-SHI", "episodes": 26, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx457-l6cTtNgI9Bi6.png"},
    ],
  },
  {
    name: "Mysteries",
    anime: [
      {"id": 1535, "title_romaji": "DEATH NOTE", "title_english": "Death Note", "episodes": 37, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx1535-kUgkcrfOrkUM.jpg"},
      {"id": 19, "title_romaji": "MONSTER", "title_english": "Monster", "episodes": 74, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx19-gtMC64182sm4.jpg"},
      {"id": 9253, "title_romaji": "Steins;Gate", "title_english": "Steins;Gate", "episodes": 24, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx9253-tIUXF2gfU8Sg.jpg"},
      {"id": 21234, "title_romaji": "Boku dake ga Inai Machi", "title_english": "ERASED", "episodes": 12, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx21234-XmqW39aQ9o7O.jpg"},
      {"id": 339, "title_romaji": "serial experiments lain", "title_english": "Serial Experiments Lain", "episodes": 13, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx339-xF2wp1NQuQ4r.png"},
      {"id": 161645, "title_romaji": "Kusuriya no Hitorigoto", "title_english": "The Apothecary Diaries", "episodes": 24, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx161645-QLbzHXiYRgV2.jpg"},
      {"id": 30, "title_romaji": "Shin Seiki Evangelion", "title_english": "Neon Genesis Evangelion", "episodes": 26, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx30-AI1zr74Dh4ye.jpg"},
      {"id": 150672, "title_romaji": "[Oshi no Ko]", "title_english": "OSHI NO KO", "episodes": 11, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx150672-WqmmwZ4nMzAy.png"},
    ],
  },
  {
    name: "Films",
    anime: [
      {"id": 199, "title_romaji": "Sen to Chihiro no Kamikakushi", "title_english": "Spirited Away", "episodes": 1, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx199-sWefXJvXkDOb.jpg"},
      {"id": 164, "title_romaji": "Mononoke-hime", "title_english": "Princess Mononoke", "episodes": 1, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx164-ySuGzCWVw2cL.jpg"},
      {"id": 431, "title_romaji": "Howl no Ugoku Shiro", "title_english": "Howl‘s Moving Castle", "episodes": 1, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx431-o8Lj3XkjHm2k.jpg"},
      {"id": 21519, "title_romaji": "Kimi no Na wa.", "title_english": "Your Name.", "episodes": 1, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx21519-SUo3ZQuCbYhJ.png"},
      {"id": 20954, "title_romaji": "Koe no Katachi", "title_english": "A Silent Voice", "episodes": 1, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx20954-sYRfE5jQRtSB.jpg"},
      {"id": 47, "title_romaji": "AKIRA", "title_english": "Akira", "episodes": 1, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx47-4CR68arv452h.jpg"},
      {"id": 523, "title_romaji": "Tonari no Totoro", "title_english": "My Neighbor Totoro", "episodes": 1, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx523-fErBvxOHP7IX.jpg"},
      {"id": 437, "title_romaji": "PERFECT BLUE", "title_english": "Perfect Blue", "episodes": 1, "cover_url": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx437-69NMlXKFeuse.jpg"},
    ],
  },
]

const ORDER_LENGTH = Math.max(...featuredGroups.map((group) => group.anime.length))

// Alternates between groups so the full grid opens with a mix.
export const allFeatured: Anime[] = Array.from({ length: ORDER_LENGTH }, (_, i) =>
  featuredGroups.flatMap((group) => group.anime.slice(i, i + 1)),
).flat()
