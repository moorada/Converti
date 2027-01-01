# CONVERTI

A free web game for learning the **Major System**, the memory technique that turns numbers into words. Play in English, Italian, Spanish or French. It installs as an app and works offline.

**Play now:** [English](https://converti.alongale.com/en/) · [Italiano](https://converti.alongale.com/) · [Español](https://converti.alongale.com/es/) · [Français](https://converti.alongale.com/fr/)

**Practical guide:** [English](https://converti.alongale.com/en/major-system-guide) · [Italiano](https://converti.alongale.com/allenamento-conversione-fonetica) · [Español](https://converti.alongale.com/es/guia-codigo-fonetico) · [Français](https://converti.alongale.com/fr/guide-code-chiffres-sons)

![Converti](images/share-en.png)

## How the Major System works

Every digit stands for one or more consonant sounds. Add vowels wherever you like and a number becomes a word, which is much easier to picture and remember.

| Digit | English sounds | Examples |
| --- | --- | --- |
| 0 | S, Z | sea, zoo |
| 1 | T, D, TH | tie, day |
| 2 | N | new, knee |
| 3 | M | my, home |
| 4 | R | ray, row |
| 5 | L | law, oil |
| 6 | CH, SH, J | shoe, jaw |
| 7 | K, hard G | cow, key |
| 8 | F, V | foe, ivy |
| 9 | P, B | pie, bee |

- Vowels, and the sounds of W, H and Y, have no digit.
- Only the sound counts, not the spelling: *knight* is 21 and *ring* is 427.
- A double consonant is one sound: *mummy* is 33.

### Example: 32 decimals of pi

3.14159265358979323846264338327950

> The TRUTH about ALPINE JELLY came by MAIL to a man with a PHOBIA of every COWBOY. Under the MOON, as in a MOVIE, he felt RICH, until an INCH-long WORM from the MAFIA stole his MONEY, his CUP and his LACE.

```
TRUTH   141
ALPINE  592
JELLY    65
MAIL     35
PHOBIA   89
COWBOY   79
MOON     32
MOVIE    38
RICH     46
INCH     26
WORM     43
MAFIA    38
MONEY    32
CUP      79
LACE     50
```

## Languages

Each language has its own code, rules and dictionaries.

| | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| English | S, Z | T, D, TH | N | M | R | L | CH, SH, J | K, hard G | F, V | P, B |
| Italian | S, SC, Z | T, D | N, GN | M | R | L, GL | soft C, G | hard C, G, K | F, V | P, B |
| Spanish | R, RR | T, D | N, Ñ | M | hard C, K, Q | L, LL, Y | S, Z, soft C | F | CH, G, J | B, V, P |

- **English:** spelling is not enough, so dictionary words use their American pronunciation. Spelling rules only cover unknown words.
- **Spanish:** sources disagree on J. Here it is 8, like G, because it has the same sound.
- **French:** sounds count, following the pronunciations in Lexique. Silent letters, nasal vowels and the final sound of *fille* have no digit (*temps* = 1, *fille* = 8).

## Features

**Game**
- **From numbers:** find one or more words with the sounds of the number.
- **From words:** type the matching number.
- Timed or untimed, with fixed or rising difficulty (one more sound every 3 right answers).
- **Starter lesson:** the ten digits, two at a time, with multiple-choice questions.
- **Daily challenge:** five questions based on the date, the same for everyone playing in that language.
- Skipping shows a solution, and you can practice your mistakes at the end.

**Lab**
- **Convert:** turn a number, date or phone number into ready-made phrases, or build one word by word. Turn a word into its number, letter by letter.
- **00–99 table:** your own word for every number, with practice.
- **Saved:** phrases with a note, kept only on your device.

## Development

The site is static and needs no build step to run. Serve the folder with any web server:

```bash
python3 -m http.server 8000
```

The home, guide, privacy and sitemap pages are **generated**, so do not edit them by hand. After changing texts, rules or any JS or CSS file, run:

```bash
node tools/build-pages.mjs
```

| To change | Edit |
| --- | --- |
| Page texts | `tools/page-texts.mjs` |
| Rules, 00–99 table and game texts | `js/lang/<language>.js` |
| Game, daily challenge, lesson, Lab, dictionaries | `js/game.js`, `js/daily.js`, `js/learn.js`, `js/lab.js`, `js/dictionaries.js` |
| Words hidden in the Android app | `js/app-words.js` |
| Link preview images (needs Chrome and internet) | `node tools/build-share-images.mjs` |
| Play Store images and texts | `tools/build-store-images.mjs`, `store/listing.md` |
| Android app | [android/README.md](android/README.md) |

Before publishing, update `VERSION` in `tools/build-pages.mjs`. If you change rules or words, rebuild the dictionaries with `tools/build-dictionaries.mjs` and raise `dictionaryVersions` in the language file.

### Dictionaries

The full dictionary checks that words exist, and the common one supplies questions and ideas. The common one loads first and is enough to start; the full one follows in the background. Both are kept in the browser (IndexedDB) and can be exported or replaced from the settings (`.txt`, one word per line).

## Contributing

Bug reports, missing words and corrections from native speakers are welcome: [open an issue](https://github.com/moorada/Converti/issues). Please write in English if you can.

## License

The code is under the [GNU GPL v3](LICENSE). Dictionaries have their own sources and licenses, listed in [dictionaries/CREDITS.txt](dictionaries/CREDITS.txt).
