# Instructions for Claude: FINLIT Youth website

The FINLIT Youth website is a static site hosted on Netlify. There is no build step: the files in this repository are published as they are. Pushing to the main branch publishes the site.

## Structure
- `index.html`: page shell, styles, hidden Netlify form definitions.
- `app.js`: renders every section from the content files. Hash routes: `#home`, `#learn`, `#guide-<slug>`, `#mentorship`, `#apply`, `#events`, `#tools-budget|savings|compound|quiz`, `#about`, `#contact`.
- `content/*.js`: all editable content. Every user-facing text has `en` and `az` versions.
- `content/guides.js` is GENERATED. Edit `content/guides-src/en|az/<slug>.md`, then run `python3 tools/build-guides.py` (needs `markdown`, `pyyaml`).

## Rules (do not break)
1. Mentors: add a person to `content/mentors.js` only when the owner confirms that the mentor agreed to be listed. Set `confirmed: true`. Never invent mentors, bios, organisations or photos.
2. Never add invented statistics, partners, testimonials, awards or event outcomes. Past-event `outcomes` must come from the owner.
3. Always write both languages (`en` and `az`). Azerbaijani must use proper letters (ə, ğ, ı, ö, ü, ş, ç).
4. Mentor `country` must be the English country name (for example "Azerbaijan", "Turkey", "United Kingdom"). It is translated on the page automatically.
5. If the visible forms in `app.js` change, update the hidden forms at the bottom of `index.html` with the same field names, or Netlify will drop those fields.
6. Keep changes small and check `node --check app.js` before pushing.

## Common tasks
- Add a mentor: copy the commented example in `content/mentors.js`. Put the photo in `images/mentors/` (square, about 400 px, under 200 KB).
- Confirm an event date: in `content/events.js`, update `when` (both languages) and set `status: "confirmed"`.
- After an event: set `status: "completed"` and add `outcomes: { en: [...], az: [...] }`.
- New guide: add `content/guides-src/en/<slug>.md` (frontmatter: title, summary, category, level, order, keyIdeas, tool.label, tool.href) and the matching `az` file, then run the build script. Add an icon for the slug in `tools/build-guides.py` (`ICONS`) if you like.
