const $ = id => document.getElementById(id);
const DAY = 864e5;
const today = new Date();
today.setHours(0, 0, 0, 0);
const lastOldExam = new Date(2027, 1, 2); // last day to sit CCNA v1.1

const daysLeft = Math.round((lastOldExam - today) / DAY);
$('countdown').textContent =
  daysLeft > 1 ? `You have ${daysLeft} days left to take version 1.1.` :
  daysLeft === 1 ? 'Tomorrow is the last day to take version 1.1.' :
  daysLeft === 0 ? 'Today is the last day to take version 1.1.' :
  'Version 1.1 has now ended, so study for version 2.0.';

function update() {
  const perWeek = Number($('hours').value);
  const weeks = Math.ceil(Number($('level').value) / perWeek);
  const ready = new Date(today);
  ready.setDate(ready.getDate() + weeks * 7);

  // Leave a week's margin before the old exam ends.
  const oldExamFits = lastOldExam - ready >= 7 * DAY;
  const extras = [...document.querySelectorAll('#form input:checked')]
    .reduce((sum, box) => sum + Number(box.value), 0);

  $('hoursOut').textContent = `${perWeek} hours a week`;
  $('weeks').textContent = `${weeks} week${weeks === 1 ? '' : 's'}`;
  $('ready').textContent = ready.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  $('ver').textContent = oldExamFits ? 'Version 1.1' : 'Version 2.0';
  $('cost').textContent = `$${300 + extras}`;
}
$('form').addEventListener('input', update);
$('form').addEventListener('submit', e => e.preventDefault());
update();

// Outside links open a dialog that says where they go. Add an entry here
// for each new link; without one, the dialog shows a general description.
const SITES = {
  'https://www.netacad.com/': ['Cisco Networking Academy',
    'This is Cisco’s own training site, where you’ll find Networking Basics, the first step in this plan. The course is free, but you need to create an account to take it.'],
  'https://www.youtube.com/@JeremysITLab': ['Jeremy’s IT Lab on YouTube',
    'This independent instructor’s YouTube channel has the full, free CCNA course used in step 2.'],
  'https://developer.cisco.com/docs/modeling-labs/cml-free/': ['Cisco Modeling Labs Free',
    'This is Cisco’s documentation for the free version of its network lab software. It explains what’s included and how many devices you can run.'],
  'https://www.boson.com/exsim-max-for-cisco-200-301-ccna': ['Boson',
    'Boson sells practice exams, labs and training for IT certifications. This is the product page for the optional $99-a-year CCNA practice exams in step 4.'],
  'https://www.cisco.com/site/us/en/learn/training-certifications/exams/ccna.html': ['Cisco: CCNA exam',
    'This is Cisco’s official page for the 200-301 CCNA exam. Use it to confirm the current price and topics, and to find out how to book.'],
  'https://www.cisco.com/site/us/en/learn/training-certifications/certifications/enterprise/ccna/index.html': ['Cisco: CCNA certification',
    'This is Cisco’s official page for the CCNA certification. It gives the last day to take version 1.1 and the first day for version 2.0.'],
  'https://mkto.cisco.com/exam-safeguard-offer.html': ['Cisco: Exam Safeguard',
    'This is Cisco’s page for buying the CCNA exam with a retake included. Check the price and terms there before you choose it over the standard exam.'],
  'https://www.cbtnuggets.com/blog/ccna-2-0-what-s-new-and-how-to-prepare': ['CBT Nuggets blog',
    'This article explains what changes in version 2.0 of the CCNA. CBT Nuggets sells IT training videos, but you don’t need to buy them to follow this plan.'],
  'https://www.cisco.com/site/us/en/learn/training-certifications/exams/ccst-networking.html': ['Cisco: CCST Networking exam',
    'This is Cisco’s official page for its entry-level networking exam. It can help you decide whether you want a gentler exam before the CCNA.'],
  'https://www.secuspark.com/blog/network-plus-exam-cost': ['SecuSpark blog',
    'This article is the source for the Network+ price in this guide. SecuSpark sells CompTIA exam practice and isn’t run by CompTIA.'],
  'https://www.apprenticeship.gov/apprenticeship-industries/technology': ['Apprenticeship.gov',
    'This is the US government’s official apprenticeship site. It lists technology roles you can train for while being paid.'],
  'https://www.careeronestop.org/LocalHelp/AmericanJobCenters/find-american-job-centers.aspx': ['CareerOneStop',
    'This career and job search site is sponsored by the US Department of Labor. Use it to find your nearest American Job Center and ask about training funds.'],
};

const leave = $('leave');
document.addEventListener('click', e => {
  const link = e.target.closest('a[href]');
  if (!link || leave.contains(link) || !/^https?:$/.test(link.protocol) || link.origin === location.origin || /(^|\.)mrweb\.dev$/.test(link.hostname)) return;
  // Ctrl, Cmd and Shift clicks already ask the browser for a new tab or window.
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  const [name, about] = SITES[link.href] ||
    [link.hostname, 'This is a separate website with more detail on this topic. It isn’t run by this guide.'];
  $('leaveTitle').textContent = name;
  $('leaveHost').textContent = link.hostname;
  $('leaveAbout').textContent = about;
  $('leaveGo').href = link.href;
  leave.showModal();
});
$('leaveCancel').addEventListener('click', () => leave.close());
$('leaveGo').addEventListener('click', () => setTimeout(() => leave.close()));
leave.addEventListener('click', e => {
  const box = leave.getBoundingClientRect();
  const outside = e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom;
  if (e.target === leave && outside) leave.close();
});
