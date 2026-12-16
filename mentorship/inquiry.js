const inquiryForm = document.getElementById('inquiry-form');

const timeOptions = document.getElementById('time-options');
const addTime = document.getElementById('add-time');
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
if (zone) document.getElementById('time-zone').textContent = zone.replace(/_/g, ' ');
const pad = number => String(number).padStart(2, '0');

function addOption() {
  const row = document.createElement('div');
  row.className = 'time-option';
  row.innerHTML = `
    <div class="form-field"><label>Date<input type="date" /></label></div>
    <div class="form-field"><label>Start time<select><option value="">Select a time</option></select></label></div>
    <button type="button">Remove</button>`;
  const date = row.querySelector('input');
  const time = row.querySelector('select');
  const now = new Date();
  date.min = [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join('-');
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
    const start = new Date(date.value + 'T' + time.value);
    if (!date.value) date.setCustomValidity('Please choose a date.');
    else if (!time.value) time.setCustomValidity('Please choose a start time.');
    else if (start <= new Date() || start.getHours() !== Number(time.value.slice(0, 2))) {
      time.setCustomValidity('Choose a valid future time.');
    } else {
      const label = start.toLocaleString('en-US', { dateStyle: 'full', timeStyle: zone ? 'short' : 'long' });
      if (times.has(label)) time.setCustomValidity('Choose a different time or remove this duplicate.');
      times.add(label);
    }
  }
  return times.size ? [...times].join('\n') + (zone ? ' (' + zone + ')' : '') : 'Flexible / arrange by email';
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
