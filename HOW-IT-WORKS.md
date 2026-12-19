# How the Birthday Calendar Works

A simple guide to read when you come back to practice.
Take it one part at a time. You don't have to understand everything at once.

---

## The 3 files (think of a house)

| File | Job | In the house... |
|---|---|---|
| `index.html` | **What** is on the page (title, calendar, buttons, boxes) | the walls and furniture |
| `styles.css` | **How it looks** (colors, sizes, spacing) | the paint and decoration |
| `script.js` | **What it does** (clicking, saving, deleting) | the electricity |

The HTML gives things a name with `id="..."`, for example `id="saveBtn"`.
The CSS uses that name to style it (`#saveBtn { ... }`).
The JavaScript uses that name to find it (`document.getElementById("saveBtn")`).
**The `id` is how the 3 files talk to each other.**

---

## Where the birthdays are kept

All birthdays live in one list called `birthdays`. Each birthday looks like this:

```js
{ month: 11, day: 25, name: "Woosung" }
```

(Months start counting at 0, so January is 0 and December is 11.)

To remember the list after you close the page, it is saved in the browser's
**localStorage**. It works like a small notebook inside the browser:

```js
localStorage.setItem("birthdays", JSON.stringify(birthdays)); // write in the notebook
JSON.parse(localStorage.getItem("birthdays"));                // read from the notebook
```

`JSON.stringify` turns the list into plain text (the notebook can only hold text).
`JSON.parse` turns the text back into a list.

---

## The main functions (each one does ONE job)

A **function** is a small recipe with a name. You write it once, then "call" it
whenever you need it.

| Function | What it does |
|---|---|
| `showMonth()` | Draws the calendar grid for the current month and puts a dot on days with birthdays |
| `showDayBirthdays()` | Draws the numbered list of birthdays for the day you clicked |
| `nextMonth()` / `prevMonth()` | Move one month forward or back, then call `showMonth()` |
| `showWeekdays()` | Writes Sun, Mon, Tue... at the top |

---

## What we changed, step by step (and why)

### 1. The list got its own function: `showDayBirthdays()`
**Before:** the list was only drawn when you clicked a day. After Save or Delete,
the list didn't update.
**After:** we moved that code into its own function, so we can call it any time:
when you click a day, and after Delete.
**Lesson:** if you need the same code in many places, put it in a function.

### 2. Names left the grid boxes, and a dot appeared
The boxes only show the day number now. If a day has birthdays, JavaScript adds a
class:

```js
item.classList.add("has-birthday");
```

The CSS draws a small blue dot for anything with that class.
**Lesson:** JavaScript adds or removes a class, and CSS decides how it looks.

### 3. Show and hide the panel with `hidden`
The CSS rule `.hidden { display: none; }` makes something invisible.

```js
dayPanel.classList.remove("hidden"); // show it (when you click a day)
dayPanel.classList.add("hidden");    // hide it (Close, changing month)
```

**Lesson:** to show or hide something, add or remove one class.

### 4. Start on today's month

```js
const today = new Date();            // today's date
let currentYear = today.getFullYear();
let currentMonth = today.getMonth();
```

Before, it always started on November 2026.

### 5. Minimalist look and blue buttons (all in `styles.css`)
- The panel lost its box and only has a thin line on top (`border-top`).
- The inputs only have a line under them (`border-bottom`).
- The buttons use a blue gradient: `linear-gradient(to right, #1f3a5f, #3a6ea5)`.
- The corners are sharp: `border-radius: 3px` (a big number makes them round).
- Close and the backup buttons are "outlined": `background: transparent` plus a border.

### 6. A numbered list

```js
dayBirthdays.forEach((birthday, index) => { ... })
```

`forEach` gives every item its position (`index`), starting at **0**.
So we show `index + 1` to start at **1**.

### 6b. Two different numbers: `index` and `realIndex`
Inside the Delete button code there are two positions:
- `index` is the birthday's number **in that day's list** (used to show 1., 2., 3.).
- `realIndex` is its position **in the whole `birthdays` list** (used to find
  the right one to delete with `splice`).

At first both were called `index`. It worked, but it was confusing, so the inner
one was renamed.
**Lesson:** give different things different names, even when the code still works.

### 7. Backup buttons (bottom of the page)
- **Download backup**: turns the list into text (`JSON.stringify`), wraps it as a
  file (`Blob`) and downloads it as `birthdays-backup.json`.
- **Load backup**: opens a file picker, reads the file (`FileReader`), turns the
  text back into a list (`JSON.parse`) and adds any birthdays you don't already
  have.

**Why:** localStorage only lives in *one browser on one computer*. A backup file
can be copied anywhere (USB, email, Google Drive) and loaded on another computer.

---

### 8. Save keeps the panel open
After Save, the panel stays open, the new name shows up in the list, and the
cursor jumps back to the Name box. That way you can add many people to the
same day quickly. Close (or ‹ ›) closes the panel.

```js
showDayBirthdays();                           // redraw the list
document.getElementById("nameValue").focus(); // put the cursor in the Name box
```

### 9. Helper functions (one job each, used in many places)
Some code was written two or three times, so it got its own function:

| Helper | Job |
|---|---|
| `saveBirthdays()` | write the list into localStorage |
| `alreadyHave(b)` | answer **true/false**: do we already have this person (same name + same birthday)? |
| `addBirthdays(list)` | add many birthdays, skip duplicates, redraw, count them |
| `showMessage(text)` | show a short message at the bottom of the page |

**Lesson:** if you copy-paste code, it probably wants to be a function.
Now Save, Delete, Load backup and Import CSV all use the same helpers.

### 10. Import from Excel (CSV)

**What is CSV?** It's a spreadsheet saved as plain text. Every row is one
line, and the cells are separated by commas:

```
Name,Birthday
Kim Minji,14/03
```

**How the client gets one:** open the sheet in Excel, then
**File → Save As → "CSV UTF-8 (Comma delimited)"**.
Pick **UTF-8**! Otherwise Korean names can turn into ��� symbols.

**How the code reads it, in 5 steps** (the function `readCsv`):

1. **Split into lines:** `text.split(/\r?\n/)` gives one line per row.
   (`\r?\n` means "a line break", and Windows uses `\r\n`.)
2. **Find the separator:** some Excels use `;` instead of `,`, so the code counts
   which one appears more in the first line.
3. **Split each line into cells** (`splitCsvLine`). It goes letter by letter.
   A `,` ends a cell, except inside quotes, so `"Kim, Minji"` stays together.
4. **Read the title row** (`findColumns`). It looks for words like *name*,
   *birthday*, *date*, *day*, *month* (in Korean too: 이름, 생일, 생년월일...).
   Any other column is ignored.
   If there are no titles, it guesses: column A = name, B = birthday.
5. **Turn each row into a birthday:**
   - `readDate` understands `14/03`, `14/03/2001`, `2001-03-14`, `3월 14일`,
     `14-Mar` and `March 14`. It assumes **day first** (14/03 = 14 March).
     If the second number is over 12 (like 3/25), it knows it was month first.
   - `checkDate` refuses dates that don't exist (31 February, month 13...).
   - **Month minus 1!** In Excel March = 3, but in our app March = 2.
   - A time column, if the sheet has one, is ignored (see section 12).

**The client's real sheet** has the headings `Full Name` and `Date of Birth`.
Excel *shows* dates like `12/13/2006`, but the CSV *saves* them as `2006-12-13`
(year-month-day). Both already work:
- The headings are found with `.includes()`, not an exact match: `"full name"`
  contains `"name"`, and `"date of birth"` contains `"birth"`. So small changes
  to a heading don't break the import.
- `2006-12-13` starts with 4 digits, so `readDate` knows it's year, month, day.

Rows it can't read are skipped, and the message tells you their row numbers, so
you can fix them in Excel and import again. Importing twice is safe, because
`alreadyHave` skips anything already in the calendar.

**Try it:** `sample-birthdays.csv` in this folder has 5 made-up people. Row 6
has a broken date on purpose, so you can see the "could not be read" message.

### 11. Country and City (added, then removed)
We added Country and City boxes, then decided the client only needs the
**name** and the **date of birth**, so they were removed again. The date is
simply the day you click in the calendar.

A birthday now looks like this:

```js
{ month: 2, day: 14, name: "Kim Minji" }
```

**Lesson:** keep only what the client really needs. Less to fill in, less code,
fewer bugs. It's easy to add things back later if they ask.

(Birthdays saved while the boxes existed may still have a country or city
inside them. That's harmless, because nothing reads it anymore.)

### 12. Reminders: no more Time box

Every birthday gets the **same two reminders**, on the **day before** the
birthday, at **12:00** and **21:00**. So the Time box is gone, and a birthday
no longer saves a time.

```js
const REMINDER_TIMES = ["12:00", "21:00"]; // change the times here, in one place
```

When you click a day, the panel shows when its reminders go off, for example
*"Reminders: DEC 13, 2026 at 12:00 and 21:00"*.

**The day before, made easy.** `new Date(year, month, day - 1)` gives the day
before. If `day - 1` is 0, JavaScript **rolls back** into the month before by itself:

| Birthday | Reminder | Why it works |
|---|---|---|
| 15 March | 14 March | normal |
| 1 January 2027 | **31 December 2026** | day 0 of January = last day of December, and the year goes back too |
| 1 March 2027 | **28 February** | 2027 has no 29 Feb, and JavaScript knows it |
| 1 March 2028 | **29 February** | 2028 is a leap year |

**29 February birthdays.** In years without a 29 February, we say the birthday
is on **28 February**, so the reminder is on **27 February**. That needs one
extra line, because JavaScript alone would say 28 February:

```js
if (month === 1 && day === 29 && !isLeapYear(year)) day = 28;
```

(If the client prefers "birthday on 1 March, reminder on 28 Feb", just delete
that line.)

`isLeapYear(year)` uses a trick: it asks JavaScript for 29 February. If the
answer rolls over to 1 March, that year has no 29 February.

**Deleting got simpler too.** Before, Delete searched the whole list for a
birthday with the same month, day, name *and* time. Now it uses
`birthdays.indexOf(birthday)`, which finds **that exact birthday** directly,
because the list on screen holds the very same objects as the full list.

### 13. Search box

It sits **between the title and the calendar**, the same width as the calendar,
and looks like the Name box: just a line with a small magnifying glass.

**How to use it:**
- Type part of a name, like `kim`, to see everyone whose name contains "kim".
- Type a date, like `14/03`, `14 Mar` or `3월 14일`, to see everyone born that day.
- Click a person: the calendar jumps to their month and opens their day.
- `Esc`, or clicking somewhere else, closes the list.

**How it works** (the function `showSearchResults`, which runs on every key you type):
1. If the box is empty, hide the list.
2. **Is it a date?** It reuses `readDate` from the CSV import, so search
   understands the same date styles as the import. One function, two jobs!
3. If it's a date, keep the birthdays with that month and day. If not, keep the
   ones whose name **includes** what you typed (lowercase on both sides, so
   `KIM` and `kim` both work).
4. Sort by date, then by name, and show at most **20** (with "...and 40 more").

**A new helper: `openDay(day)`.** Opening a day used to live *inside* the day's
click code. Now a search result needs to open a day too, so the code moved into
its own function, and both use it. (Same lesson as section 9!)

**Style tricks** (in `styles.css`, under `SEARCH`):
- `position: relative` on the box and `position: absolute; top: 100%` on the
  list make the results **float** over the calendar instead of pushing it down.
- On focus, the line turns blue with `box-shadow`, not a thicker border, so
  nothing on the page jumps.

### 14. Turning it into an Android app (setup)

We use **Capacitor**. It puts our web page inside a real Android app, like
putting a picture in a frame. Same HTML, CSS and JS, but now it has an app icon
and can send phone notifications.

**New things in the folder:**

| Thing | What it is |
|---|---|
| `package.json` | the project's "ID card": its name, the tools it uses, and shortcut commands |
| `node_modules/` | the downloaded tools (Capacitor). Never edit it; `npm install` can rebuild it |
| `capacitor.config.json` | app name (`Birthday Calendar`), app ID (`com.birthdaycalendar.app`), and where the web files are (`www`) |
| `copy-web.js` | copies `index.html`, `styles.css`, `script.js` into `www/` |
| `www/` | the **copy** of the website that goes inside the app. Don't edit it, because it gets overwritten! |
| `android/` | the real Android project that Android Studio opens |

**The golden rule:** keep editing the 3 files in the **main folder**, as always.
Then run one command to send your changes into the app:

```
npm run sync     (copy the 3 files into www/, then into the Android project)
npm run open     (open the Android project in Android Studio)
```

**Why a copy?** Capacitor wants the web files in their own folder. If we
pointed it at the main folder, it would also stuff `node_modules` and `android`
inside the app. Copying just the 3 files keeps Live Server and Vercel working
exactly as before.

**Installed tool:** `@capacitor/local-notifications` lets the app ask the
phone to show a reminder at a set date and time, even when the app is closed.

## Practice ideas (easy to harder)

1. Change the dot color in `styles.css` (look for `.has-birthday::after`).
2. Make the Delete button red, only inside the list (`#birthdayList button`).
3. Show today's date in a different color in the grid.
   *Hint:* in `showMonth()`, compare `i`, `currentMonth` and `currentYear` with `new Date()`.
4. Show how many birthdays a day has instead of a dot.
   *Hint:* `birthdayList.length`.

## What's next: turning it into an Android app

The client wants an app on their phone. The plan:

1. **Install Android Studio** (developer.android.com/studio). It builds Android apps.
2. **Capacitor** wraps our HTML/CSS/JS inside a real Android app. Same code, new "box".
3. **Notifications:** the phone itself reminds the client on each birthday, even
   when the app is closed. Some phones allow only ~500 scheduled reminders per
   app, so we schedule the next ~30 days and top them up each time the app opens.
4. **Test it on a phone** (USB cable, or the pretend phone in Android Studio).
5. **Give the app to the client** as an install file (APK), or later through the Play Store.
