# FINLIT Youth website: owner's guide

Live site: **https://finlityouth.netlify.app**

The FINLIT Youth website is a static site. It has no database and no build step, and it is free to host on Netlify. All text lives in the `content/` folder, in English and Azerbaijani.

---

## 1. What is where

| You want to change… | Edit this file |
| --- | --- |
| Mentors (add, edit, remove) | `content/mentors.js` |
| Events (new workshop, date confirmed, results after an event) | `content/events.js` |
| Founder and team | `content/team.js` |
| Email, Instagram, survey link, default language, site address | `content/settings.js` (then run `node tools/build-seo.js`) |
| Any interface text (buttons, headings, descriptions) | `content/strings.js` |
| Quiz questions | `content/quiz.js` |
| Learning guides | `content/guides-src/en/*.md` and `content/guides-src/az/*.md`, then run `python3 tools/build-guides.py` |
| Mentor photos | `images/mentors/` |

Rules the site was built on:
- **Mentors appear only with their permission.** A mentor shows on the site only when their entry has `confirmed: true`.
- **No invented numbers, partners, testimonials or results.** Past events show only real, verified outcomes.
- **Both languages.** Every new text needs an English (`en`) and an Azerbaijani (`az`) version.

---

## 2. How updates work

The files live in the GitHub repository **github.com/ismayiloff4402/finlit-youth** (public, so Netlify's free plan publishes changes from every collaborator). The Netlify project `finlityouth` is linked to it: every change saved to the `main` branch goes live at https://finlityouth.netlify.app within about a minute.

To edit a text without Claude: open the file on GitHub (for example `content/events.js`), click the pencil icon, change it, and click **Commit changes**.

### Updating with Claude

Connect GitHub in Claude and ask in plain words, for example:

- *"Add a new mentor to the FINLIT Youth site: Leyla Mammadova, Financial Analyst at Example Bank, Azerbaijan, expertise budgeting and investing, LinkedIn … She has agreed to be listed. Photo attached."*
- *"The first workshop is confirmed for 20 January 2027. Update the events page."*
- *"The workshop is finished. Add these outcomes: …"*
- *"Write a new guide about credit and debt in English and Azerbaijani."*

Claude edits the right file in both languages and saves it to GitHub, and Netlify publishes the change. Instructions for Claude are in `CLAUDE.md`.

---

## 3. Getting form messages by email

The contact form and the mentor application form use **Netlify Forms** (free plan).

1. In Netlify, open **Forms** and enable form detection. If the site was already live, deploy it once more afterwards.
2. Go to **Project configuration → Notifications → Emails and webhooks → Form submission notifications** and add an **email notification** with the address that should receive messages.
3. Netlify sends a confirmation email to that address. Click **Confirm**, or no notifications will arrive.

Every message and mentor application is also listed under **Forms** in Netlify. Notification emails come from Netlify's address. To reply to someone, write to the email address they entered in the form.

Each submission includes a `language` field (`en` or `az`) showing which version of the site the person used.

---

## 4. Who controls what

| Service | Owner / access |
| --- | --- |
| GitHub repository | Owner: ismayiloff4402. Collaborator (can edit): finlityouth.az@gmail.com |
| Netlify hosting | ismayiloff4402's Netlify team (free plan: only one member; inviting others needs a paid plan) |
| Form messages | Emailed to finlityouth.az@gmail.com |
| Google Search Console | Owners: the founder's Google account and finlityouth.az@gmail.com |

To hand everything over completely later: GitHub **Settings → Transfer ownership**, then the new owner imports the repository into their own free Netlify account and takes over the `finlityouth` site name (release it on the old project first under **Project configuration → Change project name**), and re-adds the form email notifications.

### For the new editor: using Claude

1. Accept the GitHub invitation sent to finlityouth.az@gmail.com (create a GitHub account with that email if needed).
2. Go to **claude.ai/code** (needs a paid Claude plan), connect GitHub, and choose `finlit-youth`.
3. Ask in plain words, as in the examples above. If Claude opens a pull request, open it on GitHub and click **Merge**; the site updates a minute later.

Without a paid Claude plan, edit the files directly on GitHub as described in section 2.

---

## 5. Things to fill in when ready

- `content/events.js` → the workshop's exact date (change `when` and set `status: "confirmed"`).
- `content/team.js` → team members and photos.
- Official logo: the site draws a simplified version of the Instagram emblem. To use the original logo file instead, replace `favicon.svg`, `favicon.ico` and `apple-touch-icon.png`, and swap the emblem drawing in `app.js` (`EMBLEM`).

## 6. Google and other search engines

- The site is registered in **Google Search Console** (search.google.com/search-console) for `https://finlityouth.netlify.app/`. There you can see whether Google has indexed the site, which searches show it, and ask Google to re-check a page.
- To give the new owner access: Search Console → **Settings → Users and permissions → Add user** (choose *Owner*).
- Keep the `google-site-verification` line in `index.html`; removing it removes ownership.
- After changing the homepage text, guides, email or Instagram, run `node tools/build-seo.js` so search engines see the same text. Claude does this automatically when it updates the site.
- Biggest boost: put the site link in the Instagram bio, and ask the school or partners to link to it.

---

## Azerbaijani summary / Qısa təlimat (AZ)

- **Mentor əlavə etmək:** `content/mentors.js` faylında nümunəni kopyalayın, məlumatları həm ingilis (`en`), həm Azərbaycan (`az`) dilində yazın və `confirmed: true` qoyun. Mentor yalnız razılığı olduqda əlavə edilməlidir.
- **Tədbirlər:** `content/events.js`. Tarix təsdiqlənəndə `status: "confirmed"`, tədbir bitəndə `status: "completed"` yazın və real nəticələri əlavə edin.
- **Formalardan gələn mesajlar:** Netlify → **Forms** bölməsində form aşkarlanmasını aktiv edin, sonra **Project configuration → Notifications → Emails and webhooks → Form submission notifications** bölməsində e-poçt ünvanı əlavə edin və gələn təsdiq məktubunda **Confirm** düyməsini sıxın.
- **Claude ilə yeniləmə:** saytı GitHub-a yükləyin və Netlify-a qoşun. Sonra Claude-a sadə dillə yazın, məsələn: *"Sayta yeni mentor əlavə et: …"*. Claude faylı dəyişəcək, Netlify isə saytı avtomatik yeniləyəcək.
- **Axtarış sistemləri (Google):** sayt Google Search Console-da qeydiyyatdadır. Sayt linkini Instagram bio-ya əlavə edin, bu Google-un saytı tez tapmasına kömək edir. `index.html`-dəki `google-site-verification` sətrini silməyin.
- **Yeni redaktor üçün:** finlityouth.az@gmail.com ünvanına gələn GitHub dəvətini qəbul edin. Sonra **claude.ai/code** səhifəsində GitHub-u qoşun, `finlit-youth` layihəsini seçin və dəyişikliyi sadə dillə yazın. Claude pull request açarsa, GitHub-da **Merge** düyməsini sıxın. Pulsuz planda faylları birbaşa GitHub-da (karandaş işarəsi) redaktə edə bilərsiniz.
