const inquiryForm = document.getElementById('inquiry-form');

inquiryForm.addEventListener('submit', (event) => {
  event.preventDefault();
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
    `GOALS, AVAILABILITY, OR QUESTIONS\n${value('questions') || 'Not provided'}`,
  ].join('\n\n');

  window.location.href = `mailto:mak009@ucsd.edu?subject=${encodeURIComponent('Research mentorship inquiry')}&body=${encodeURIComponent(body)}`;
  document.getElementById('inquiry-status').textContent =
    'Your email app should open with a draft. Please review and send it there—nothing has been sent yet. If it does not open, email your answers to mak009@ucsd.edu. Your answers remain in this form.';
});
