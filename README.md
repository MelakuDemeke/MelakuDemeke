<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/MelakuDemeke/MelakuDemeke/output/today-dark-narrow.svg">
  <source media="(max-width: 600px)" srcset="https://raw.githubusercontent.com/MelakuDemeke/MelakuDemeke/output/today-light-narrow.svg">
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/MelakuDemeke/MelakuDemeke/output/today-dark.svg">
  <img width="100%" src="https://raw.githubusercontent.com/MelakuDemeke/MelakuDemeke/output/today-light.svg" alt="Melaku Demeke. Open-source tools for the Ethiopian calendar and Ethiopian payments. The banner shows today's Ethiopian date, with one woven diamond for each day of the month.">
</picture>

<br>

I'm a full-stack developer in Ethiopia. Ethiopia has its own calendar, its own numerals and its own payment network, and most software supports none of them. I write the libraries that fix that, and I'm open to remote work.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-1f6b45?style=for-the-badge)](https://www.linkedin.com/in/melaku-demeke/) [![Email](https://img.shields.io/badge/Email-1f6b45?style=for-the-badge&logo=gmail&logoColor=white)](mailto:melaku.demeke789@gmail.com) [![X](https://img.shields.io/badge/Twitter-1f6b45?style=for-the-badge&logo=x&logoColor=white)](https://twitter.com/MelakuDemeke_) [![Instagram](https://img.shields.io/badge/Instagram-1f6b45?style=for-the-badge&logo=instagram&logoColor=white)](https://www.instagram.com/m314ku/) [![Kenat website](https://img.shields.io/badge/kenat.et-1f6b45?style=for-the-badge)](https://kenat.et) [![GitHub followers](https://img.shields.io/github/followers/MelakuDemeke?style=for-the-badge&logo=github&logoColor=white&label=followers&labelColor=1c1a17&color=b8291c)](https://github.com/MelakuDemeke?tab=followers) ![Profile views](https://komarev.com/ghpvc/?username=MelakuDemeke&style=for-the-badge&label=profile+views&color=b8291c)

## Top projects

| Project | What it does | Stars | Forks |
| :-- | :-- | :-: | :-: |
| **[Kenat](https://github.com/MelakuDemeke/kenat)** | The Ethiopian calendar for JavaScript and TypeScript | ![stars](https://img.shields.io/github/stars/MelakuDemeke/kenat?style=flat-square&label=&color=b97a08) | ![forks](https://img.shields.io/github/forks/MelakuDemeke/kenat?style=flat-square&label=&color=59636e) |
| **[Telebirr for PHP](https://github.com/MelakuDemeke/telebirr-php)** | Telebirr web checkout and in-app payments | ![stars](https://img.shields.io/github/stars/MelakuDemeke/telebirr-php?style=flat-square&label=&color=b97a08) | ![forks](https://img.shields.io/github/forks/MelakuDemeke/telebirr-php?style=flat-square&label=&color=59636e) |
| **[ALX plan to Google Calendar](https://github.com/MelakuDemeke/Alx-plan-to-google-calendar)** | Chrome extension that puts ALX schedules in your calendar | ![stars](https://img.shields.io/github/stars/MelakuDemeke/Alx-plan-to-google-calendar?style=flat-square&label=&color=b97a08) | ![forks](https://img.shields.io/github/forks/MelakuDemeke/Alx-plan-to-google-calendar?style=flat-square&label=&color=59636e) |
| **[Telebirr helper](https://github.com/MelakuDemeke/telebirr)** | Web tool that prepares telebirr requests for Postman | ![stars](https://img.shields.io/github/stars/MelakuDemeke/telebirr?style=flat-square&label=&color=b97a08) | ![forks](https://img.shields.io/github/forks/MelakuDemeke/telebirr?style=flat-square&label=&color=59636e) |
| **[Telebirr for JS](https://github.com/MelakuDemeke/telebirr-js)** | Telebirr payments for Node.js, fully typed | ![stars](https://img.shields.io/github/stars/MelakuDemeke/telebirr-js?style=flat-square&label=&color=b97a08) | ![forks](https://img.shields.io/github/forks/MelakuDemeke/telebirr-js?style=flat-square&label=&color=59636e) |
| **[Kenat for Dart](https://github.com/MelakuDemeke/kenat-dart)** | The Ethiopian calendar for Dart and Flutter | ![stars](https://img.shields.io/github/stars/MelakuDemeke/kenat-dart?style=flat-square&label=&color=b97a08) | ![forks](https://img.shields.io/github/forks/MelakuDemeke/kenat-dart?style=flat-square&label=&color=59636e) |

## GitHub stats

<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/MelakuDemeke/MelakuDemeke/output/stats-dark-narrow.svg">
  <source media="(max-width: 600px)" srcset="https://raw.githubusercontent.com/MelakuDemeke/MelakuDemeke/output/stats-light-narrow.svg">
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/MelakuDemeke/MelakuDemeke/output/stats-dark.svg">
  <img width="100%" src="https://raw.githubusercontent.com/MelakuDemeke/MelakuDemeke/output/stats-light.svg" alt="GitHub stats, updated daily: contributions in the past year, stars, current and longest streak, and the five languages used most in public code.">
</picture>

## Kenat ቀናት

[![Kenat on npm](https://img.shields.io/npm/v/kenat?style=flat&label=npm&color=b8291c)](https://www.npmjs.com/package/kenat)

A complete Ethiopian calendar for code: date conversion, 13-month arithmetic, Ge'ez numerals, and public holidays. Movable feasts are worked out with Bahire Hasab, the traditional church computation.

```js
import Kenat, { getHoliday, toGeez } from 'kenat';

const today = new Kenat('2019/4/7');

today.format({ lang: 'english', showWeekday: true }); // "Wednesday, Tahsas 7 2019"
today.add(3, 'months').getGregorian();                // { year: 2027, month: 3, day: 16 }
getHoliday('fasika', 2019).gregorian;                 // { year: 2027, month: 5, day: 2 }
toGeez(2019);                                         // "፳፻፲፱"
```

| Where you work | Install | Source |
| :-- | :-- | :-- |
| JavaScript, TypeScript | `npm install kenat` | [kenat](https://github.com/MelakuDemeke/kenat) |
| Python | `pip install kenat` | [kenat_py](https://github.com/MelakuDemeke/kenat_py) |
| Dart, Flutter | `dart pub add kenat` | [kenat-dart](https://github.com/MelakuDemeke/kenat-dart) |
| PHP | `composer require melakudemeke/kenat-php` | [kenat-php](https://github.com/MelakuDemeke/kenat-php) |
| React | `npm install kenat-ui` | [kenat-ui](https://github.com/MelakuDemeke/kenat-ui) |
| Terminal | `npm install -g kenat-cli` | [kenat-cli](https://github.com/MelakuDemeke/kenat-cli) |
| Chrome and Firefox new tab | Build from source | [kenat_chrome-extension](https://github.com/MelakuDemeke/kenat_chrome-extension) |

## Telebirr

[![telebirr-php downloads](https://img.shields.io/packagist/dt/melaku/telebirr?style=flat&label=packagist%20downloads&color=b8291c)](https://packagist.org/packages/melaku/telebirr)

Unofficial libraries for taking payments with telebirr, Ethio telecom's mobile money service. The server libraries handle tokens, signing, web checkout and payment notifications. The Flutter plugin opens the telebirr app and returns the result.

| Where you work | Install | Source |
| :-- | :-- | :-- |
| PHP | `composer require melaku/telebirr` | [telebirr-php](https://github.com/MelakuDemeke/telebirr-php) |
| Node.js, TypeScript | `npm install @melakudemeke/telebirr-js` | [telebirr-js](https://github.com/MelakuDemeke/telebirr-js) |
| Flutter | `flutter pub add telebirr_inapp` | [telebirr_inapp](https://github.com/MelakuDemeke/telebirr_inapp) |

## Also working on

- **[EOTC Bible](https://github.com/EOTCOpenSource/bible_mobile_app)**: a Flutter reader for the 81-book Ethiopian Orthodox canon. I contribute to the app, its [backend](https://github.com/EOTCOpenSource/EOTCbibleBE) and its [dataset](https://github.com/EOTCOpenSource/bible-dataset).
- **[kenat-java](https://github.com/henaorth16/kenat-java)**: a community port of Kenat. I helped bring it up to date with the TypeScript version.
- **[LendLoop](https://github.com/MelakuDemeke/lendloop)**: a tool-lending board for neighbours, built with Next.js, Convex, Clerk and n8n.

<br>

<sub>The banner and stats are redrawn just after midnight in Addis Ababa by <a href="scripts">two short scripts</a>; the date comes from Kenat. Green days have passed, red is today, gold is a public holiday.</sub>
