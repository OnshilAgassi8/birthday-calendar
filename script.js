const today = new Date();
let currentYear = today.getFullYear();
let currentMonth = today.getMonth(); // months start at 0, so 0 means January
const monthNames = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
];
const weekdaysNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
let selectedMonth = null;
let selectedDay = null;
const birthdays = JSON.parse(localStorage.getItem("birthdays")) || [];

// Draws the list of birthdays for the selected day inside the day panel.
function showDayBirthdays() {
  // 1. filter birthdays for selectedMonth and selectedDay
  const dayBirthdays = birthdays.filter(
    (birthday) =>
      birthday.month === selectedMonth && birthday.day === selectedDay,
  );

  // 2. clear birthdayList
  document.getElementById("birthdayList").textContent = "";

  // 3. loop: make the item + delete button
  dayBirthdays.forEach((birthday, index) => {
    const birthdayItem = document.createElement("div");
    birthdayItem.textContent = `${index + 1}. ${birthday.name}`;
    document.getElementById("birthdayList").appendChild(birthdayItem);

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    birthdayItem.appendChild(deleteButton);

    deleteButton.addEventListener("click", () => {
      // realIndex = where this birthday sits in the FULL birthdays list
      // (different from index, which is its number in this day's list).
      // indexOf finds this exact birthday object in the full list.
      const realIndex = birthdays.indexOf(birthday);
      if (realIndex !== -1) {
        birthdays.splice(realIndex, 1);
        saveBirthdays();
      }
      showMonth();
      showDayBirthdays();
    });
  });
}

function showMonth() {
  const firstDay = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  document.getElementById("daysGrid").textContent = "";

  document.getElementById("monthTitle").textContent =
    `${monthNames[currentMonth]} ${currentYear}`;

  for (let i = 0; i < firstDay; i++) {
    const item = document.createElement("div");
    item.textContent = "";
    document.getElementById("daysGrid").appendChild(item);
  }

  for (let i = 1; i <= daysInMonth; i++) {
    const item = document.createElement("div");
    item.textContent = i;

    const birthdayList = birthdays.filter(
      (birthday) => birthday.month === currentMonth && birthday.day === i,
    );

    // Mark days that have at least one birthday (shown as a dot in CSS)
    if (birthdayList.length > 0) {
      item.classList.add("has-birthday");
    }

    item.addEventListener("click", () => {
      openDay(i);
    });

    document.getElementById("daysGrid").appendChild(item);
  }
}

// Open the panel for one day of the month that is on screen.
// Used when you click a day, and when you click a search result.
function openDay(day) {
  selectedMonth = currentMonth;
  selectedDay = day;
  document.getElementById("popupTitle").textContent =
    `Add Birthday - ${monthNames[currentMonth]} ${day}, ${currentYear}`;

  // Show when the reminders for this day will go off
  const reminder = getReminderDate(currentMonth, day, currentYear);
  document.getElementById("reminderInfo").textContent =
    `Reminders: ${monthNames[reminder.getMonth()]} ${reminder.getDate()}, ` +
    `${reminder.getFullYear()} at ${REMINDER_TIMES.join(" and ")}`;
  document.getElementById("dayPanel").classList.remove("hidden");
  showDayBirthdays();
}
showMonth();

function nextMonth() {
  currentMonth++;
  if (currentMonth > 11) {
    currentMonth = 0;
    currentYear++;
  }
  document.getElementById("dayPanel").classList.add("hidden");
  showMonth();
}

function prevMonth() {
  if (currentMonth === 0) {
    currentMonth = 11;
    currentYear--;
  } else {
    currentMonth--;
  }
  document.getElementById("dayPanel").classList.add("hidden");
  showMonth();
}

function showWeekdays() {
  for (const weekdays of weekdaysNames) {
    const item = document.createElement("div"); // make a new empty div
    item.textContent = weekdays; // put the weekday names in the div
    document.getElementById("weekdays").appendChild(item); // add the div to the page.
  }
}
showWeekdays();

const prevButton = document.getElementById("prevBtn");
prevButton.addEventListener("click", prevMonth);

const nextButton = document.getElementById("nextBtn");
nextButton.addEventListener("click", nextMonth);

const saveButton = document.getElementById("saveBtn");

saveButton.addEventListener("click", () => {
  const nameValue = document.getElementById("nameValue").value.trim();

  // Only the name is needed. The date is the day you clicked.
  if (nameValue) {
    birthdays.push({
      month: selectedMonth,
      day: selectedDay,
      name: nameValue,
    });

    saveBirthdays();

    showMonth();
    showDayBirthdays(); // keep the panel open and show the new name in the list

    document.getElementById("nameValue").value = "";
    document.getElementById("nameValue").focus(); // ready to type the next person
  }
});

const closeButton = document.getElementById("closeBtn");

closeButton.addEventListener("click", () => {
  document.getElementById("dayPanel").classList.add("hidden");
});

// ---------- HELPERS (small functions used in many places) ----------

// Write the birthdays into the browser's notebook (localStorage).
function saveBirthdays() {
  localStorage.setItem("birthdays", JSON.stringify(birthdays));
}

// Is this person (same name, same birthday) already in our list?
// Used to stop duplicates.
function alreadyHave(b) {
  return birthdays.some(
    (old) =>
      old.month === b.month &&
      old.day === b.day &&
      old.name === b.name,
  );
}

// ---------- REMINDERS ----------

// Every birthday gets the same two reminders, on the day BEFORE the birthday.
const REMINDER_TIMES = ["12:00", "21:00"];

// Does this year have a 29 February?
// Trick: ask for 29 Feb. If JavaScript rolls over to 1 March, it doesn't exist.
function isLeapYear(year) {
  return new Date(year, 1, 29).getMonth() === 1;
}

// The date of the reminder for a birthday (month 0-11, day) in a given year.
// It is always the day before the birthday. JavaScript handles the edges:
//   1 January  -> 31 December of the year before
//   1 March    -> 28 or 29 February
function getReminderDate(month, day, year) {
  // Born on 29 February, but this year has no 29 February:
  // the birthday is on 28 February, so the reminder is on 27 February.
  // (To switch to "birthday on 1 March, reminder on 28 Feb", delete this line.)
  if (month === 1 && day === 29 && !isLeapYear(year)) day = 28;

  return new Date(year, month, day - 1); // day - 1 = the day before
}

// Add a list of birthdays, skipping ones we already have.
// Returns how many were added and how many were skipped.
function addBirthdays(newBirthdays) {
  let added = 0;
  let skipped = 0;
  for (const b of newBirthdays) {
    if (alreadyHave(b)) {
      skipped++;
    } else {
      birthdays.push(b);
      added++;
    }
  }
  saveBirthdays();
  showMonth();
  return { added, skipped };
}

// Show a short message under the buttons at the bottom of the page.
function showMessage(text) {
  document.getElementById("importMessage").textContent = text;
}

// ---------- BACKUP ----------

// "Download backup": turn the birthdays into text and save it as a file.
const exportButton = document.getElementById("exportBtn");

exportButton.addEventListener("click", () => {
  const text = JSON.stringify(birthdays, null, 2); // the list as readable text
  const file = new Blob([text], { type: "application/json" }); // wrap the text as a file

  const link = document.createElement("a"); // a hidden download link
  link.href = URL.createObjectURL(file);
  link.download = "birthdays-backup.json"; // the file name
  link.click(); // "click" it so the browser downloads the file
  URL.revokeObjectURL(link.href); // tidy up
});

// "Load backup": open the hidden file picker.
const importButton = document.getElementById("importBtn");
const importFile = document.getElementById("importFile");

importButton.addEventListener("click", () => {
  importFile.click();
});

// When a file is picked: read it and add its birthdays to ours.
importFile.addEventListener("change", () => {
  const file = importFile.files[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onload = () => {
    try {
      const loaded = JSON.parse(reader.result); // text back into a list
      const result = addBirthdays(loaded);
      showMessage(
        `Backup loaded: ${result.added} added, ${result.skipped} were already there.`,
      );
    } catch {
      showMessage("That file is not a birthday backup.");
    }

    importFile.value = ""; // so the same file can be picked again later
  };

  reader.readAsText(file);
});

// ---------- IMPORT FROM EXCEL (CSV) ----------
//
// In Excel: File -> Save As -> "CSV UTF-8 (Comma delimited)".
// The file must have a name and a birthday. Other columns are ignored.
// The first row can be titles (like "Name, Birthday") or data.

const MONTH_WORDS = ["jan", "feb", "mar", "apr", "may", "jun",
  "jul", "aug", "sep", "oct", "nov", "dec"];

// Split ONE line of a CSV into its cells.
// It understands quotes, so "Kim, Minji" stays one cell.
function splitCsvLine(line, separator) {
  const cells = [];
  let cell = "";
  let insideQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const letter = line[i];

    if (letter === '"') {
      if (insideQuotes && line[i + 1] === '"') {
        cell += '"'; // two quotes "" mean one real quote
        i++;
      } else {
        insideQuotes = !insideQuotes; // a quote opens or closes
      }
    } else if (letter === separator && !insideQuotes) {
      cells.push(cell.trim()); // end of a cell
      cell = "";
    } else {
      cell += letter;
    }
  }
  cells.push(cell.trim()); // the last cell
  return cells;
}

// Check that month (1-12) and day make a real date.
// Returns { month, day } if it's real, or null if it isn't.
// (2024 is a leap year, so 29 February is allowed.)
function checkDate(month, day) {
  if (!(month >= 1 && month <= 12)) return null;
  const daysInMonth = new Date(2024, month, 0).getDate();
  if (!(day >= 1 && day <= daysInMonth)) return null;
  return { month, day };
}

// Read a date written in many styles. Returns { month (1-12), day } or null.
function readDate(text) {
  text = text.trim();
  let m;

  // Korean style: 3월 14일
  m = text.match(/(\d{1,2})\s*월\s*(\d{1,2})\s*일/);
  if (m) return checkDate(Number(m[1]), Number(m[2]));

  // Year first: 2001-03-14, 2001/03/14, 2001. 3. 14.
  m = text.match(/^(\d{4})[\/\-.\s]+(\d{1,2})[\/\-.\s]+(\d{1,2})/);
  if (m) return checkDate(Number(m[2]), Number(m[3]));

  // Month as a word: 14-Mar, 14 March 2001, March 14
  m = text.toLowerCase().match(/[a-z]{3,}/);
  if (m) {
    const monthNumber = MONTH_WORDS.indexOf(m[0].slice(0, 3)) + 1;
    const dayNumber = text.match(/\b(\d{1,2})\b/);
    if (monthNumber > 0 && dayNumber) {
      return checkDate(monthNumber, Number(dayNumber[1]));
    }
    return null;
  }

  // Day first: 14/03, 14/03/2001, 14-03, 14.03
  m = text.match(/^(\d{1,2})[\/\-.]\s*(\d{1,2})/);
  if (m) {
    const first = Number(m[1]);
    const second = Number(m[2]);
    // If the 2nd number is over 12 it can't be a month, so it was month/day.
    if (second > 12 && first <= 12) return checkDate(first, second);
    return checkDate(second, first);
  }

  return null; // we couldn't understand it
}

// Look at the title row and find which column holds what.
// -1 means "not found".
function findColumns(titles) {
  const columns = { name: [], date: -1, day: -1, month: -1 };

  titles.forEach((title, i) => {
    const t = title.toLowerCase();
    if (t === "day" || t === "일") columns.day = i;
    else if (t === "month" || t === "월") columns.month = i;
    else if (t.includes("name") || t.includes("이름") || t.includes("성명"))
      columns.name.push(i); // can be 2 columns, like First name + Last name
    else if (
      t.includes("birth") || t.includes("date") || t.includes("dob") ||
      t.includes("생일") || t.includes("생년월일") || t.includes("날짜")
    )
      columns.date = i;
  });

  return columns;
}

// Turn the whole CSV text into birthdays.
// Returns { found: [...birthdays], problems: [...row numbers we couldn't read] }
function readCsv(text) {
  text = text.replace(/^\uFEFF/, ""); // remove an invisible mark Excel adds at the start
  const lines = text.split(/\r?\n/).filter((line) => line.trim() !== "");
  if (lines.length === 0) return { found: [], problems: [] };

  // Excel uses ; instead of , in some countries. Pick whichever appears more.
  const firstLine = lines[0];
  let separator = ",";
  if (firstLine.split(";").length > firstLine.split(",").length) separator = ";";
  if (firstLine.split("\t").length > firstLine.split(separator).length) separator = "\t";

  // Is the first row titles? If we recognise any title, yes.
  let columns = findColumns(splitCsvLine(firstLine, separator));
  let startRow = 1;
  const hasTitles =
    columns.name.length > 0 ||
    columns.date !== -1 ||
    (columns.day !== -1 && columns.month !== -1);

  if (!hasTitles) {
    // No titles: guess column A = name, B = birthday
    columns = { name: [0], date: 1, day: -1, month: -1 };
    startRow = 0;
  }

  const found = [];
  const problems = [];

  for (let i = startRow; i < lines.length; i++) {
    const cells = splitCsvLine(lines[i], separator);

    const name = columns.name.map((c) => cells[c] || "").join(" ").trim();

    let date = null;
    if (columns.day !== -1 && columns.month !== -1) {
      date = checkDate(Number(cells[columns.month]), Number(cells[columns.day]));
    } else if (columns.date !== -1) {
      date = readDate(cells[columns.date] || "");
    }

    if (!name || !date) {
      problems.push(i + 1); // i + 1 = the row number you see in Excel
      continue; // skip this row, go to the next one
    }

    found.push({
      month: date.month - 1, // the sheet says March = 3, our app says March = 2
      day: date.day,
      name: name,
    });
  }

  return { found, problems };
}

// The "Import Excel (CSV)" button opens the hidden file picker.
const csvButton = document.getElementById("csvBtn");
const csvFile = document.getElementById("csvFile");

csvButton.addEventListener("click", () => {
  csvFile.click();
});

// When a CSV file is picked: read it, add the birthdays, show a message.
csvFile.addEventListener("change", () => {
  const file = csvFile.files[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onload = () => {
    const { found, problems } = readCsv(reader.result);
    const result = addBirthdays(found);

    let message = `Imported: ${result.added} added, ${result.skipped} were already there.`;
    if (problems.length > 0) {
      message += ` ${problems.length} rows could not be read (rows ${problems
        .slice(0, 10)
        .join(", ")}${problems.length > 10 ? ", ..." : ""}).`;
    }
    showMessage(message);

    csvFile.value = ""; // so the same file can be picked again later
  };

  reader.readAsText(file); // reads as UTF-8, so save the CSV as "CSV UTF-8"
});

// ---------- SEARCH ----------
//
// Type a name ("kim") or a date ("14/03", "14 Mar", "3월 14일").
// Matching people drop down under the box. Click one to open their day.

const searchInput = document.getElementById("searchInput");
const searchResults = document.getElementById("searchResults");
const MAX_RESULTS = 20; // show at most 20, so the list stays short

function showSearchResults() {
  const query = searchInput.value.trim();
  searchResults.textContent = ""; // clear the old results

  // Empty box: hide the list
  if (query === "") {
    searchResults.classList.add("hidden");
    return;
  }

  // Is it a date? readDate (from the CSV import) already understands dates.
  // If yes, find everyone born that day. If not, search the names.
  const date = readDate(query);
  let matches;
  if (date) {
    matches = birthdays.filter(
      (b) => b.month === date.month - 1 && b.day === date.day,
    );
  } else {
    const lowerQuery = query.toLowerCase();
    matches = birthdays.filter((b) =>
      (b.name || "").toLowerCase().includes(lowerQuery),
    );
  }

  // Sort by date (January first), then by name
  matches.sort(
    (a, b) => a.month - b.month || a.day - b.day || a.name.localeCompare(b.name),
  );

  if (matches.length === 0) {
    const empty = document.createElement("div");
    empty.className = "search-note";
    empty.textContent = "No one found.";
    searchResults.appendChild(empty);
  }

  // One row per person: name on the left, birthday on the right
  for (const b of matches.slice(0, MAX_RESULTS)) {
    const row = document.createElement("div");
    row.className = "search-result";

    const nameSpan = document.createElement("span");
    nameSpan.textContent = b.name;

    const dateSpan = document.createElement("span");
    dateSpan.className = "search-date";
    dateSpan.textContent = `${b.day} ${monthNames[b.month]}`;

    row.appendChild(nameSpan);
    row.appendChild(dateSpan);

    // Click a person: go to their month and open their day
    row.addEventListener("click", () => {
      currentMonth = b.month;
      showMonth();
      openDay(b.day);
      closeSearch();
      document
        .getElementById("dayPanel")
        .scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    searchResults.appendChild(row);
  }

  // Too many to show? Say how many more.
  if (matches.length > MAX_RESULTS) {
    const more = document.createElement("div");
    more.className = "search-note";
    more.textContent = `…and ${matches.length - MAX_RESULTS} more. Keep typing to narrow it down.`;
    searchResults.appendChild(more);
  }

  searchResults.classList.remove("hidden");
}

// Empty the box and hide the list
function closeSearch() {
  searchInput.value = "";
  searchResults.classList.add("hidden");
}

searchInput.addEventListener("input", showSearchResults); // every key you type
searchInput.addEventListener("focus", showSearchResults); // clicking back into the box

// Esc key closes the search
searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeSearch();
});

// Clicking anywhere outside the search box hides the list
document.addEventListener("click", (event) => {
  if (!document.getElementById("searchBox").contains(event.target)) {
    searchResults.classList.add("hidden");
  }
});
