OMAR — PORTFOLIO (v2)
=====================

HOW TO OPEN
  1. Unzip the folder.
  2. Double-click index.html. It opens in your browser. Nothing to install.

FILES
  index.html   all the text and sections
  style.css    colours, spacing, layout, animations
  script.js    the interactions (intro, scroll reveal, counters, glow, accordion)
  assets/      your photo, icons, your song, and screenshots of your live projects
  README.txt   this file

WHAT TO EDIT (every spot is marked with a comment that starts with "EDIT:")
  1. Hero headline (4 short lines) — your words.
  2. Hero paragraph — keep it about 3 lines.
  3. Social links (GitHub is already yours; add LinkedIn etc).
  4. Contact — your email is already in place (codemarvei11@gmail.com) in the
     contact button and the hero links. To change it, update the mailto: link
     AND the visible text in both places.
     The WhatsApp line is already yours: it shows 01284717220 and opens wa.me.
     If the number ever changes, update it in two places: the contact button and
     the socials list in the hero.
  5. About — the big sentence should sound like you.
  6. Skills chips — delete any you do not use.
  7. Project text — read each line and fix anything that is not true.
  8. Services accordion — the four items describe what you take on.
  9. The song — replace assets/track.mp3 to use a different track (same filename).

PROJECTS
  Four projects, each with a real screenshot of the actual site:
    EduSchedule  (featured)  live + code
    Shaarawi     live + code
    Linea        live + code (own repo: omar-tech1/Linea)
    Repo Finder  code
  To add a project: copy one whole <article class="project ..."> block, change
  the text, the links, and swap the screenshot in assets/.
  Alternate rows use class="project flip" so the image sits on the right.

SCREENSHOTS
  assets/shot-*.jpg were captured from the real sites (and from the Repo Finder
  code running locally). If you redesign a project, replace its screenshot.
  assets/shot-linea.jpg is a real capture of the live Linea site (linea-eg.vercel.app).

COLOURS AND FONTS
  Top of style.css, in :root. --lime is the accent colour, --bg is the black.
  Headings use Roboto Condensed, body text uses Inter (loaded from Google Fonts).

THE SIGNATURE
  "Omar Mohamed" is written in the loader and again under the hero photo.
  It is not a font on the page: it is one SVG of the real outlines, so nothing
  is downloaded for it and it looks the same on every device.
  To change the face: pip install fonttools, then run
      python3 tools/signature.py YourScript-Regular.ttf
  and paste the output over the block marked SIGNATURE in index.html. Both
  places change together, because both use that one SVG.

THE ANIMATIONS
  0. The intro: the signature writes itself, the overlay then splits open and
     the page is behind it. About 2 seconds, once per tab, tap to skip, and it
     does not replay on a reload. With reduced motion the name is just there.
  1. Headline lines slide up behind a mask on load.
  2. Sections fade and rise as they scroll into view.
  3. The "Available for work" pill fades in after the hero and stays on screen.
  4. The nav bar is see-through with a soft 8px blur (no solid colour), hides
     when you scroll down and comes back with a faint dark fade when you scroll up.
  5. A thin lime line at the top shows how far down the page you are.
  6. Project screenshots lift and straighten when you hover them.
  7. Buttons lean slightly towards the mouse.
  8. A soft light follows the cursor.
  9. Numbers count up when the stats appear.
  10. The services list opens one item at a time.
  11. The round music button at the bottom right plays your song and turns
      into a pause icon. A soft ring pulses while it plays. It never autoplays.

PUBLISH IT (free, GitHub Pages)
  1. Create a repository named omar-tech1.github.io
  2. Upload index.html, style.css, script.js and the assets folder.
  3. Settings > Pages > Source: "Deploy from a branch" > main > / (root) > Save.
  4. After a minute: https://omar-tech1.github.io

NOTES
  MUSIC: assets/track.mp3 is the song you sent (about 31 seconds). It only plays
  after someone clicks the button, and it loops. Two things to know: the file is
  fairly heavy (about 480 KB) so it is the biggest thing in the folder, and if you
  did not make the song yourself, check you are allowed to put it on a public site
  before you publish. A royalty-free track from a site like Pixabay or Free Music
  Archive avoids the question.

  The photo is black and white on purpose so it blends into the page. To keep
  colour, delete the "filter: grayscale(1) ..." line in the .hero-photo img rule.
  If you swap the photo keep the filename assets/omar.jpg, or update the hero <img>. The small pill picture is assets/avatar.jpg, a tight face crop;
  replace it too if you change the photo.
