# "Talker" AAC App for Kira: Development Plan

*Based on "Talker video" (4 min 47 s): a walkthrough of Kira's current AAC app on her iPad, **with your spoken narration taken as product direction.***

**Goal:** an iPad app Kira can use on her own. She taps picture buttons to build sentences and the iPad speaks them. The iPad stays locked to this app. Unlike the current app, **the family controls the vocabulary**: you can add words, reorganize sections and improve the layout over time.

> **Scope:** the app in the video is a commercial AAC app (its layout and "QuickFires" naming match Smartbox's *Grid for iPad*). We copy what works in it, fix what you said doesn't, and use our own design, free symbols and your photos, not its artwork.

---

## 1. Product direction (from your narration)

| # | What you said | What it means for the product |
|---|---|---|
| 1 | *"The whole purpose… is creating a good taxonomy that's very intuitive for a child to navigate so that they can click through and put together sentences… I don't feel like this is necessarily optimized."* | **The main design work is how the words are organized.** We design a new structure around Kira's real life and fewest taps, not a generic list of ~30 school topics (see §3). |
| 2 | *"There has to be somewhere where you can add a vocabulary… improve it."* *"I'd want to have an admin screen where I'd be able to add words… change the sections."* The current app's edit code is held by someone else, so you can't add "treat". | **A family-owned admin screen is a core feature, not an extra.** You can add, edit, move and hide words, create, rename and reorder sections, and use your own photos and voice. You set the passcode. It's built early (Phase 3), not last. |
| 3 | *"I don't like the fact that you can't scroll up and down… You should just be able to scroll."* | **Category pages scroll vertically** instead of paging. Core Words stays a **fixed, non-scrolling grid** so Kira's finger memory for her most-used words stays reliable (see §4). |
| 4 | *"Press it and it basically just says it right off the bat"* (QuickFires) | Phrase buttons speak **straight away**. Keep this. |
| 5 | *"It says 'I like playing'… touch that and it plays the entire section… you can clear it."* | Keep the **sentence bar**: tap it to replay, with Clear and Delete-last. Keep automatic word endings (play → playing). |
| 6 | *"Actions… this is very popular by Kira."* | Actions get **more room and higher placement**, with more verbs reachable in one tap from Core Words. |
| 7 | *"Lina and Cindy doll and Elmo… all things that Kira has already."* *"Songs that she really likes."* | **Personal content comes first:** Kira's own toys, shows, books, songs, people and foods, shown as photos. |
| 8 | Read and Sing: *"It's not really that intuitive."* | Core Words gets **Read** and **Sing** buttons that speak the verb *and* open the book or song list. Tapping "Read → Brown Bear" builds the sentence **"read Brown Bear"** automatically. |
| 9 | *"I don't know what that keyboard's for."* | **Drop the keyboard from Kira's main screen.** Its left-column slot goes to something she uses (for example **People** or **My Stuff**). Typing moves to the admin screen. A letters page can come back later if spelling becomes a goal. |
| 10 | Search *"shows you where to find it… that's kind of cool."* | **Keep Search** as a tool mainly for adults: type a word, see the button and its path, jump to it. It also flags missing words, e.g. *"treat" not found → [Add it]*, which opens the admin screen. |
| 11 | *"Vegetables. I don't know why a kid would say that."* | **Every button must be something Kira would actually say.** Drop generic labels. Pages start with the items she uses, and words nobody taps get hidden or moved down (see §3, usage review). |

---

## 1b. Lessons from the three leading AAC apps

The three most-recommended symbol-based AAC apps for iPad, and the ideas we adopt (in our own design, not copied):

| App (maker) | What it's known for | What we adopt |
|---|---|---|
| **LAMP Words for Life** (PRC-Saltillo) | Built on the *Language Acquisition through Motor Planning* therapy method. Each word has **one fixed position, for life**, on a consistent 84-location grid. No more than **3 taps to any word**. **Vocabulary Builder** hides words for teaching *without changing the layout*. **Data logging** with a privacy password. Every symbol is paired with text. | ① **Every word gets a permanent spot.** Adding words never moves existing ones. ② **Any word in 3 taps or fewer** is a hard design rule. ③ A **"Reveal" mode**: hidden words leave blank spaces, so the layout Kira learns now is the layout she keeps. ④ **Private usage log** (PIN-protected, exportable) for reviews with her SLP. ⑤ Picture **and** word on every button. |
| **Proloquo2Go** (AssistiveWare) | Crescendo vocabulary with **levels** (basic → intermediate → advanced) that keep your custom edits when you move up a level. **Progressive Language** starts with a **large grid** and reveals words gradually in developmental order. AssistiveWare's position is that there's no evidence for starting with only a few buttons. **Word-forms pop-up** (*play → plays / played / playing*). It warns that buttons whose word changes automatically can confuse children who are still learning grammar. Fast, easy editing. The message window is kept visible so adults' modeled words stay on screen. | ⑥ **Start with a big grid (about 6×8 or 7×9), mostly hidden**, and reveal words in stages. Don't start with a tiny grid that has to be rebuilt later. ⑦ **Long-press any word to choose another form** (plays / played / playing). Automatic changes become an optional setting, off by default. ⑧ **Levels**: "Starter → Growing → Full" presets that keep all family edits. ⑨ **Modeling support**: a "Partner model" toggle that briefly highlights each button an adult taps, so Kira sees where the word lives. |
| **TD Snap Core First** (Tobii Dynavox) | Combines **Core words + Topics + QuickFires**. Topics are pages for a place or situation (school, camping) that mix core and topic words. QuickFires are fast, predictable phrases. **Search** shows whether a word exists **and the path to find it**. A **Dashboard** holds tools and settings. | ⑩ The three-part structure: **Core** (fixed) + **Activities/Topics** (bath, playdoh, park, mealtime, each with core verbs on the page) + **Chat** (QuickFires). ⑪ **"Show me the way" search**: after a search, the app **highlights each button in turn** (e.g. Play ➜ Toys ➜ Elmo), so Kira and adults *learn the route* instead of jumping straight there. ⑫ A dashboard for volume, voice and battery, kept out of Kira's main path. |

**Shared best practices across all three:** consistent color coding by word type; large buttons with symbol plus text; a "message window" sentence bar; backups; switch and accessibility options for the future; and a strong emphasis on **adults modeling** on the device. AssistiveWare suggests partners model 1–2 words beyond what the child currently says.

**Where this meets your narration:** you asked for scrolling. All three leaders avoid scrolling on core pages, because a word that moves can't be found by finger memory. **Our compromise:** Core and Chat never scroll. Long *personal lists* (toys, songs, books, foods) may scroll, but **items keep a fixed order**: new items go at the end and nothing re-sorts by itself, so even a scrolled list has a stable "map".

---

## 2. What the current app does (from the video)

**Screen frame (keep this):** a sentence bar along the top with Speak, Clear and Delete, where each word appears with its picture and the word being spoken is highlighted. A fixed column on the left: Back, Core Words, QuickFires, Keyboard, Dashboard. A grid of picture buttons, where a ➜ badge means the button opens another page. A top toolbar with Back, Home, Search and Edit.

| Time | Page | Contents |
|---|---|---|
| 0:15 | QuickFires | Hello, Bye, How are you?, I need space, I need to use the bathroom, I need a break, high five, fist bump, chase me, See you later alligator, In a while crocodile, Good morning/night, please, thank you, my turn, your turn, I love you, sorry, I want a hug. Plus **Feelings** and **About Me/You**. |
| 0:20 | Feelings | I feel, happy, sad, tired, sick, hungry, thirsty, mad, scared, silly, bored, proud, hot, cold |
| 0:25 | About Me | my name, my birthday, What's your name?, When's your birthday?, siblings? |
| 0:40 | Toys & Games | bubbles, book, Lego, playdoh, Magna-Tiles, pop-up pirate, trains, colouring, puzzle, car ramp, Mr Potato Head, play kitchen, Leena doll, Cindy doll, Elmo/Stitch/Daisy stuffies, blocks, dress up, dance, iPad, ball |
| 0:50 | My Categories | About 30 topic folders: Animals, Art, Body & Health, Clothing, Colours, Calendar, Hygiene, Food & Drink, Furniture, Holidays, Music, Instruments, Nature, Numbers, Money, Phonics, Places, School, Shapes, Sports, Toys, Transportation, TV & Movies, Weather |
| 1:00 | Food & Drink | Fruit, Drinks, Vegetables, Snacks & Sweets, Pizza… |
| 1:40 | TV & Movies | Blippi, Ms Rachel, Elmo, Sesame Street, YouTube, Netflix |
| 2:05 | Actions | see, sit, close, eat, wash, feel, find, fix, get, read, stop, look, hurt, jump… |
| 2:20 / 2:30 | Read / Sing | Kira's books; her songs (Wheels on the Bus, Baby Shark, Twinkle Twinkle, Itsy Bitsy, Five Little Ducks, Golden…) |
| 2:35 | Core Words | me, you, it, PEOPLE · want, go, like, play, eat, drink, open, see, read, watch, help, sing, Actions · not, more, and, all done · potty, Description, Positions, My Categories |
| 2:50 | Edit | 4-digit passcode that closes after 10 s. The code is held by someone else, so **the family can't edit.** |
| 3:05 / 4:10 | Search | Results show the button and its location ("Core Words → play", "Main List: Toys & Games") |
| 4:25 | Activity pages | e.g. Playdoh: roll, cut, squash, stretch, pat, make, ball, pancake, pizza, snake, my turn, your turn, all done |

---

## 3. New taxonomy (draft for you and Kira's SLP to adjust)

Rules: **(a)** the most-used words take 1 tap; **(b)** any word takes 3 taps or fewer (LAMP); **(c)** names come from Kira's world, not school-subject names; **(d)** every word has a **permanent position**, and new words fill empty slots instead of pushing others (LAMP); **(e)** Core is sized for growth (about 7×9) but starts mostly hidden, and words are revealed in stages (Proloquo2Go Progressive Language); **(f)** structure = **Core + Activities + Chat** (TD Snap).

```
LEFT COLUMN (always visible):  Back · Core · Chat · People · My Stuff · ⚙(hidden)

CORE (fixed grid, no scroll; about 36 slots)
├─ People words:  I/me · you · it · that · Mom · Dad
├─ Actions (green, biggest group, Kira's favourite):
│    want · go · like · play · eat · drink · open · help · look · watch
│    read➜ · sing➜ · get · make · stop · come · more actions➜
├─ Small words:   not · more · and · all done · again · my turn · your turn
├─ Describing:    big · little · fast · hot · cold · yucky · yummy · describe➜
└─ Folders (pink): Food➜ · Play➜ · Places➜ · Feelings➜ · Body/Potty➜

CHAT (was QuickFires; phrases that speak straight away)
   Hello · Bye · I need a break · I need space · bathroom · I want a hug ·
   high five · chase me · I love you · sorry · please · thank you · Feelings➜ · About me➜

FOOD (scrolls)          PLAY (scrolls)              PLACES
 Meals Kira eats         Toys (her photos)          home · park · school ·
 Snacks & treats ← new   Shows (Blippi, Ms Rachel…)  car · grandma's · store
 Drinks                  Books (read ➜ title)
 Fruit                   Songs (sing ➜ title)
 (vegetables only if     Activities: Playdoh, Bubbles,
  she eats them)           Bath, Outside…

PEOPLE (photos): Mom, Dad, siblings, grandparents, teachers, friends, pets
MY STUFF: her toys/shows/books gathered in one place for quick access
DESCRIBE / POSITIONS / COLOURS / NUMBERS: inside "describe➜" on Core, not top level
```
**Usage review (monthly):** the app counts taps on the device. The admin screen shows the **most-used words** (move them closer to Core) and **never-used words** (hide or move them down). This is how the organization keeps improving, as you asked.

---

## 4. Scrolling without losing finger memory
- **Core Words:** fixed grid, no scrolling. Kira learns where words are by feel.
- **Category and list pages** (Food, Toys, Songs, Books): **smooth vertical scroll**, with a large scroll area and no tiny scrollbars. A tap that starts a scroll doesn't trigger a button.
- **Stable order:** new items are added at the end and lists never re-sort by themselves. Only an adult, in the admin screen, can deliberately move an item.
- **Option in admin settings:** "paged" or "scroll" for each page, in case her SLP prefers paging for some pages.

---

## 5. Admin screen (family-owned)
- **Access:** hidden gesture (hold the ⚙ corner for 3 s) → **your own** 4-digit PIN. The PIN can be changed and reset by you.
- **Words:** add, edit, hide or delete. Each word has a label, spoken text, a symbol (from the built-in free set) **or a camera photo**, a color, an optional **recorded voice clip**, and an optional link to another page.
- **Sections:** create, rename, reorder or delete pages. Drag a button to a new spot or another page. "Move to…" picker.
- **Search → Add:** searching a word that doesn't exist offers **"Add 'treat' → choose section"**.
- **Bulk add:** type or paste a list ("treat, cookie, goldfish crackers") into a section and pick symbols afterward.
- **Reveal mode:** show or hide words while keeping every position, with presets *Starter / Growing / Full* that keep all your edits.
- **Usage log & insights:** most-used and never-used words, plus a log of sentences Kira built, protected by the admin PIN and exportable as a CSV file for her SLP. Can be turned off.
- **Partner modeling toggle:** briefly highlights each button an adult taps, so Kira sees where it lives.
- **Backup:** export and import everything (including photos) as one file. Restore onto a new iPad.
- **Undo** for the last edits, so a mistake never loses vocabulary.

---

## 6. Technical decisions

| Decision | Choice |
|---|---|
| App type | **Web app installed to the Home Screen (a PWA)**: HTML, CSS and JavaScript, fully offline, no server or account. A native app is possible later. |
| Speech | `speechSynthesis` with on-device iPad voices, plus optional recorded clips per button |
| Symbols | **Mulberry Symbols** (free, CC BY-SA) plus family photos |
| Storage | IndexedDB on the iPad, JSON plus photos for backup |
| Word endings | A table of word forms (-ing / -ed / -s) plus irregular verbs. **Default: long-press a word for a forms pop-up** (Proloquo2Go). Optional setting: change forms automatically after *like / am / is*, as in the video. |
| Locking | iPadOS **Guided Access**, plus our admin PIN |

Data model: `pages → buttons { label, speak, symbol|photo, color, goTo, clip, hidden, row/col }`, plus `settings`, plus `usage { buttonId: count }`.

---

## 7. Build phases

| Phase | What's delivered | Done when |
|---|---|---|
| **0. Taxonomy workshop** | Fill in §3 with Kira's real toys, foods, people, shows, books and songs. Review with her SLP. | A written word list per page |
| **1. Shell + speech** | Screen frame (sentence bar, left column, grid), tap to speak, sentence bar with replay, Clear and Delete-last, word highlighting | "I like play" is built and spoken |
| **2. Core + Chat** | Fixed Core grid with Actions emphasized. Chat phrases speak straight away. Feelings and About Me. | All §3 Core and Chat buttons work |
| **3. Admin screen v1** | PIN, add, edit, hide and move words, camera photos, new sections, backup | You can add "treat" with a photo in under 1 minute **without anyone else's code** |
| **4. Categories with scrolling** | Food, Play, Places, People and My Stuff pages that scroll vertically. Scroll vs. tap handled correctly. | Long lists scroll smoothly. No accidental taps while scrolling. |
| **5. Read & Sing done right** | Read➜ and Sing➜ build "read *Brown Bear*" / "sing *Baby Shark*". Optional song snippet clip. | Kira can ask for a specific book or song in 2 taps |
| **6. Word endings** | Long-press forms pop-up (play → plays / played / playing), irregular verbs, optional automatic mode | "I like playing" in 3 taps |
| **7. Search, "show me the way"** | Find a button with its page path. Step-by-step highlighting of the route. "Add it" when missing. | Searching "elmo" lights up Play ➜ Toys ➜ Elmo stuffie in turn |
| **7b. Reveal, levels & logging** | Hide and reveal while keeping positions. Starter / Growing / Full presets. PIN-protected usage log with CSV export. Partner-model highlight. | Revealing 10 new words moves none of the existing buttons |
| **8. Offline & install** | Service worker, app icon, Home Screen install | Works in Airplane Mode after a reboot |
| **9. Child-proofing & lock-down** | No zoom, selection or pop-ups. Tap filtering. Guided Access guide. | 30 minutes of "button mashing" without getting out or breaking it |
| **10. Trial & tuning** | 2 weeks of use, then a usage review, rearranging words and adding missing ones | Most-used words are 1 tap from Core |
| **Later** | Letters page for spelling, multiple voices, sync between two iPads, phrase favourites | — |

## 8. Child-proofing
- Turn off zoom, text selection, the long-press menu and pull-to-refresh.
- Buttons on Core **never move**. Hidden words leave a blank space.
- Ignore repeated taps (about 250 ms, adjustable). Clear needs a short hold.
- Large buttons (at least 90 px) in a high-contrast, consistent color code.

## 9. Locking the iPad
1. **Settings → Accessibility → Guided Access → On**, then set a passcode.
2. Set **Display Auto-Lock → Never** under Guided Access.
3. Open Talker → triple-click the side or Home button → Start.
4. **Screen Time → Content & Privacy Restrictions:** block app deletion and purchases.

## 10. Test checklist
- [ ] Every word, phrase and sentence speaks. Tapping the sentence bar replays it.
- [ ] A new word can be added, moved and hidden by the family. Undo works.
- [ ] Category pages scroll smoothly. Core never shifts.
- [ ] Read➜Brown Bear and Sing➜Baby Shark build the right sentences.
- [ ] Search finds words with their path and offers "Add" for missing ones.
- [ ] Works offline after a reboot. Backup and restore is complete, photos included.
- [ ] Guided Access keeps Kira inside the app. The admin PIN keeps her out of editing.

## 11. Notes
- Bring this plan to Kira's SLP. The Core Words layout and scrolling choices work best with their input, and they may already have Kira's word list in the current app.
- Song, show and book images are fine for private use on Kira's iPad. Don't share boards that contain other people's artwork.
