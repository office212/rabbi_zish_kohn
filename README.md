<a href="https://office212.github.io/rabbi_zish_kohn/">
  <img src=".github/assets/hero.svg" alt="Mekor Chaim Shiurim — weekly shiurim by Rabbi Zish Kohn, Mekor Chaim Staten Island" width="100%">
</a>

<p align="center">
  <b>The weekly shiur, always at hand.</b><br>
  Watch or listen, pick up exactly where you stopped, write notes as you learn —<br>
  in English or Hebrew, on any phone, with nothing to install from a store.
</p>

<p align="center">
  <a href="https://office212.github.io/rabbi_zish_kohn/"><img src="https://img.shields.io/badge/Open_the_app-%E2%96%B6-dcb768?style=for-the-badge&labelColor=082a35" alt="Open the app"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/PWA-installable-14677f?style=flat-square&labelColor=082a35" alt="Installable PWA">
  <img src="https://img.shields.io/badge/offline-ready-14677f?style=flat-square&labelColor=082a35" alt="Offline ready">
  <img src="https://img.shields.io/badge/English-%D7%A2%D7%91%D7%A8%D7%99%D7%AA-14677f?style=flat-square&labelColor=082a35" alt="English and Hebrew">
  <img src="https://img.shields.io/badge/build_step-none-b88a37?style=flat-square&labelColor=082a35" alt="No build step">
  <img src="https://img.shields.io/badge/framework-none-b88a37?style=flat-square&labelColor=082a35" alt="No framework">
</p>

<p align="center">
  <a href="#features">Features</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#publishing-a-shiur">Publishing a shiur</a> ·
  <a href="#run-it-locally">Run it locally</a> ·
  <a href="README.he.md">עברית</a>
</p>

<br>

<p align="center">
  <img src=".github/assets/screen-listen.png" alt="Listening mode: one large gold play button, skip, speed, dark screen and sleep timer" width="30%">
  &nbsp;&nbsp;
  <img src=".github/assets/screen-quote.png" alt="Quote card studio with four styles and square or story formats" width="30%">
  &nbsp;&nbsp;
  <img src=".github/assets/screen-settings-he.png" alt="Settings in Hebrew, right-to-left, in dark mode" width="30%">
</p>

<p align="center">
  <sub>Listening mode &nbsp;·&nbsp; Quote card studio &nbsp;·&nbsp; Hebrew, right-to-left, dark</sub>
</p>

<img src=".github/assets/divider.svg" alt="" width="100%">

## Features

<table>
<tr>
<td width="50%" valign="top">

### Listen

- **Continues where you stopped** — every shiur remembers its place
- **Listening mode** — big buttons and no video, for the car or a walk
- **Dark screen** — keeps a YouTube shiur playing in your pocket
- **Screen-off audio** — real background playback with lock-screen controls for shiurim that have an audio file
- **Speed** from 0.75× to 2×, and a **sleep timer** (15, 30, 60 minutes or end of shiur)
- **Autoplay** into the next shiur

</td>
<td width="50%" valign="top">

### Learn

- **Topics** — timestamps in a shiur's description become tappable chapters
- **Notes** that save by themselves, with one-tap time marks
- **Search** across titles, topics and your own notes
- **Filters** — unwatched, saved, with notes — plus **Surprise me**
- **My learning** — day streak, hours, a seven-day chart and milestones

</td>
</tr>
<tr>
<td width="50%" valign="top">

### Share

- **Quote card studio** — turn a line from the shiur into an image, in four styles, square or story
- **Link at the current time**, copy link, or straight to WhatsApp
- **New-shiur alerts** by push notification, or by email

</td>
<td width="50%" valign="top">

### Yours

- **English and Hebrew**, with full right-to-left layout and Hebrew dates
- **Light, dark or automatic**, and three text sizes
- **Installs to the home screen** and opens offline
- **Backup and restore** — move notes and progress to a new phone
- **Private by design** — notes, progress and saved shiurim stay on the device

</td>
</tr>
</table>

### Keyboard

| Key | Action |
| :-- | :-- |
| <kbd>Space</kbd> or <kbd>K</kbd> | Play / pause |
| <kbd>←</kbd> or <kbd>J</kbd> | Back 15 seconds |
| <kbd>→</kbd> or <kbd>L</kbd> | Forward 30 seconds |
| <kbd>Esc</kbd> | Close the open panel |

<img src=".github/assets/divider.svg" alt="" width="100%">

## How it works

The whole app is one HTML file. There is no server, no database and no build — the YouTube playlist *is* the content system.

```mermaid
flowchart LR
    YT["YouTube playlist"] -->|"YouTube Data API"| APP["index.html"]
    AJ["audio.json"] -.->|"optional audio files"| APP
    APP <-->|"notes · progress · saved"| LS[("On-device storage")]
    SW["sw.js"] -->|"offline copy"| APP
    OS["OneSignal"] -->|"new-shiur alerts"| APP
```

| File | What it does |
| :-- | :-- |
| [`index.html`](index.html) | The entire app — markup, styles, logic and both languages |
| [`audio.json`](audio.json) | Optional map of YouTube video ID → audio file, for screen-off playback |
| [`sw.js`](sw.js) | Service worker. Network first, falling back to the cached copy when offline |
| [`manifest.json`](manifest.json) | Name, colors and icons for installing to the home screen |
| `OneSignalSDK*.js` | Push notification workers |

## Publishing a shiur

**Add the video to the YouTube playlist.** That is the whole release process — it appears in the app on the next load, with a **NEW** badge.

Two optional touches:

**Chapters.** Put timestamps in the video description, one per line, and they become the *Topics* list:

```text
0:00 Introduction
4:35 The first question
18:20 Halacha l'maaseh
```

**Screen-off audio.** YouTube stops when a phone locks. To let a shiur keep playing with the screen off, host an audio file and add it to `audio.json`:

```json
{
  "YOUTUBE_VIDEO_ID": "https://example.com/shiur.mp3"
}
```

## Run it locally

Any static file server will do:

```bash
git clone https://github.com/office212/rabbi_zish_kohn.git
cd rabbi_zish_kohn
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Deployment is GitHub Pages serving the repository root — pushing to the default branch publishes.

> [!NOTE]
> The playlist ID, API key and contact address are constants at the top of the script in `index.html`. Push notifications are configured for the `/rabbi_zish_kohn/` path, so they only register on the published site.

## Design

Ivory paper, harbor-night teal and gold leaf — set in Frank Ruhl Libre and Inter, with Heebo for Hebrew.

<img src=".github/assets/palette.svg" alt="Palette: Paper #f4efe4, Ink #13232a, Harbor teal #14677f, Harbor night #082a35, Brass #86590f, Gold leaf #dcb768" width="100%">

<img src=".github/assets/divider.svg" alt="" width="100%">

<p align="center">
  <img src="icon-192.png" alt="Mekor Chaim logo" width="72"><br>
  <b>Mekor Chaim · Staten Island</b><br>
  <sub>Weekly shiurim by Rabbi Zish Kohn</sub>
</p>
