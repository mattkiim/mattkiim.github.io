const inquiryForm = document.getElementById('inquiry-form');

const timeOptions = document.getElementById('time-options');
const addTime = document.getElementById('add-time');
const zone = 'America/Los_Angeles';
const pacificClock = new Intl.DateTimeFormat('en-US', {
  timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

function pacificTime(date) {
  const parts = Object.fromEntries(pacificClock.formatToParts(date).map(p => [p.type, p.value]));
  return parts.year + '-' + parts.month + '-' + parts.day + 'T' + parts.hour + ':' + parts.minute;
}

function consultationStart(date, time) {
  // Round-trip both Pacific offsets to skip nonexistent times during spring forward.
  const local = date + 'T' + time;
  for (const offset of ['-07:00', '-08:00']) {
    const candidate = new Date(local + offset);
    if (candidate > new Date() && pacificTime(candidate) === local) return candidate;
  }
}

const pad = number => String(number).padStart(2, '0');

function addOption() {
  const row = document.createElement('div');
  row.className = 'time-option';
  row.innerHTML = `
    <div class="form-field"><label>Date<input type="date" /></label></div>
    <div class="form-field"><label>Start time (PT)<select><option value="">Select a time</option></select></label></div>
    <button type="button">Remove</button>`;
  const date = row.querySelector('input');
  const time = row.querySelector('select');
  date.min = pacificTime(new Date()).slice(0, 10);
  for (let hour = 0; hour < 24; hour++) {
    for (const minutes of ['00', '30']) {
      time.add(new Option(`${hour % 12 || 12}:${minutes} ${hour < 12 ? 'AM' : 'PM'}`, `${pad(hour)}:${minutes}`));
    }
  }
  row.querySelector('button').onclick = () => {
    row.remove();
    clearTimeErrors();
    addTime.hidden = false;
    if (!timeOptions.children.length) addOption();
    addTime.focus();
  };
  timeOptions.append(row);
  addTime.hidden = timeOptions.children.length >= 3;
  return date;
}

addOption();
addTime.onclick = () => addOption().focus();
function clearTimeErrors() {
  timeOptions.querySelectorAll('select, input').forEach(field => field.setCustomValidity(''));
}
timeOptions.addEventListener('input', clearTimeErrors);

function preferredTimes() {
  const times = new Set();
  for (const row of timeOptions.children) {
    const date = row.querySelector('input');
    const time = row.querySelector('select');
    if (!date.value && !time.value) continue;
    const start = consultationStart(date.value, time.value);
    if (!date.value) date.setCustomValidity('Please choose a date.');
    else if (!time.value) time.setCustomValidity('Please choose a start time.');
    else if (!start) {
      time.setCustomValidity('Choose a valid future time.');
    } else {
      const label = start.toLocaleString('en-US', { timeZone: zone, dateStyle: 'full', timeStyle: 'long' });
      if (times.has(label)) time.setCustomValidity('Choose a different time or remove this duplicate.');
      times.add(label);
    }
  }
  return times.size ? [...times].join('\n') : 'Flexible / arrange by email';
}

inquiryForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const availability = preferredTimes();
  if (!inquiryForm.reportValidity()) return;

  const fields = new FormData(inquiryForm);
  const value = (name) => String(fields.get(name) || '').trim();
  const body = [
    'Hi Matthew,',
    "I'm interested in a free introductory consultation for research mentorship.",
    `YOUR DETAILS\nName: ${value('contactName')}\nEmail: ${value('email')}\nRole: ${value('role')}`,
    `STUDENT DETAILS\nName: ${value('studentName')}\nGrade: ${value('grade')}`,
    `PROGRAMMING EXPERIENCE\n${value('experience')}`,
    `RESEARCH INTERESTS\n${value('interests') || 'Not provided'}`,
    `GOALS OR QUESTIONS\n${value('questions') || 'Not provided'}`,
    `PREFERRED CONSULTATION TIMES (unconfirmed)\n${availability}`,
  ].join('\n\n');

  window.location.href = `mailto:mak009@ucsd.edu?subject=${encodeURIComponent('Research mentorship inquiry')}&body=${encodeURIComponent(body)}`;
  document.getElementById('inquiry-status').textContent =
    'Your email app should open with a draft. Please review and send it there—nothing has been sent yet. If it does not open, email your answers to mak009@ucsd.edu. Your answers remain in this form.';
});
