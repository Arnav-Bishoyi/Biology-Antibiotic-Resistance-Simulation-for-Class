'use strict';

const $ = selector => document.querySelector(selector);
const captions = [
  'Both groups start with 18 plain and 2 marked counters.',
  'In B, the same 2 marked counters now make up half the group.',
  'Both groups have 4 marked counters. That’s 10% of A and 50% of B.',
];
const actions = [
  '',
  'Watch 16 plain counters disappear from B. A stays the same.',
  'Each remaining counter becomes two of the same type.',
];
const questions = [
  {
    prompt: 'Group B loses 16 plain counters. What share of the remaining group is marked?',
    options: ['10%', '25%', '50%'],
    answer: '50%',
    explanation: 'Two marked counters remain out of four total. That makes half the group.',
  },
  {
    prompt: 'Every counter doubles. How many marked counters will each group have?',
    options: ['2 in A and 4 in B', '4 in both groups', '4 in A and 8 in B'],
    answer: '4 in both groups',
    explanation: 'Both groups had two marked counters. Each becomes two of the same type.',
  },
];

function createGroup(group, index) {
  const card = $('#group').content.firstElementChild.cloneNode(true);
  const letter = String.fromCharCode(65 + index);
  card.setAttribute('aria-label', `Group ${letter}, ${group.name}`);
  card.querySelector('.letter').textContent = letter;
  card.querySelector('h2').textContent = group.name;
  const draw = drawDish(card.querySelector('.counters'), group, index ? 128 : 0);
  $('#groups').append(card);
  let previousLabel;
  return (position, seconds) => {
    const removed = draw(position, seconds);
    const copying = position > 1 && position < 2;
    const removing = position > 0 && position < 1 && group.stages[0].total !== group.stages[1].total;
    card.classList.toggle('changing', copying || removing);
    const result = group.stages[Math.floor(position)];
    const total = removing ? result.total - removed : result.total;
    const next = group.stages[2];
    const label = copying ? `${total} → ${next.total}` : `${total} total`;
    if (label === previousLabel) return;
    previousLabel = label;
    const percent = removing ? Math.round(100 * result.marked / total) : result.percent;
    card.classList.toggle('copying', copying);
    card.querySelector('.total').textContent = label;
    card.querySelector('.plain').textContent = copying ? `${result.plain}→${next.plain} plain` : `${total - result.marked} plain`;
    card.querySelector('.marked').textContent = copying ? `${result.marked}→${next.marked} marked` : `${result.marked} marked`;
    card.querySelector('.share strong').textContent = `${percent}%`;
    card.querySelector('.bar div').style.width = `${100 - percent}%`;
  };
}

// Integers are complete stages. The fraction between them is the amount
// of the transition already drawn, shared by the dishes and the timeline.
const last = captions.length - 1;
const steps = document.querySelectorAll('.timeline li');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let groups;
let position = 0;
let seconds = 0;
let frame;
let previousTime;
let running = false;
let continuous = false;
let hold = 0;
let caption;

function controls() {
  const [icon, label] = running ? ['pause', 'Pause'] : position === last ? ['reset', 'Replay'] : ['play', 'Play'];
  $('#run use').setAttribute('href', '#' + icon);
  $('#run span').textContent = label;
  $('#back').disabled = position === 0;
  $('#next').disabled = position === last;
}

function pause() {
  cancelAnimationFrame(frame);
  running = false;
  controls();
}

function render() {
  groups.forEach(draw => draw(position, seconds));
  const stage = Math.ceil(position);
  const message = Number.isInteger(position) ? captions[stage] : actions[stage];
  if (message !== caption) {
    caption = message;
    $('#description').textContent = message;
    steps.forEach((step, i) => {
      if (i === stage) step.setAttribute('aria-current', 'step');
      else step.removeAttribute('aria-current');
      step.classList.toggle('done', i < stage);
      step.querySelector('span').textContent = i < stage ? '✓' : i + 1;
    });
    controls();
  }
  steps.forEach((step, i) => {
    step.style.setProperty('--fill', 100 * fraction(position - i + 1) + '%');
  });
}

function jump(target) {
  pause();
  hold = 0;
  position = target;
  render();
}

function tick(now) {
  const elapsed = Math.min(100, now - previousTime);
  previousTime = now;
  if (!reducedMotion.matches) seconds += elapsed / 1000;
  if (hold > 0) {
    hold -= elapsed;
  } else {
    const target = Math.floor(position) + 1;
    position = reducedMotion.matches ? target : Math.min(target, position + elapsed / 3000);
    if (position === target) {
      if (!continuous || target === last) return jump(target);
      hold = 3200;
    }
  }
  render();
  frame = requestAnimationFrame(tick);
}

function start(autoplay) {
  continuous = autoplay && !$('#quiz').checked;
  if (!continuous) hold = 0;
  else if (position === 0 && hold <= 0) hold = 800;
  running = true;
  controls();
  previousTime = performance.now();
  frame = requestAnimationFrame(tick);
}

function ask() {
  const question = questions[position];
  $('#question').textContent = question.prompt;
  $('#feedback').textContent = '';
  $('#choices').replaceChildren();
  $('#reveal').textContent = 'Show result';
  for (const option of question.options) {
    const button = document.createElement('button');
    button.textContent = option;
    button.onclick = () => {
      for (const choice of $('#choices').children) {
        choice.disabled = true;
        if (choice.textContent === question.answer) choice.classList.add('correct');
      }
      const correct = option === question.answer;
      if (!correct) button.classList.add('incorrect');
      $('#feedback').textContent = (correct ? 'Correct! ' : 'The answer is ' + question.answer + '. ') + question.explanation;
      $('#reveal').textContent = 'Continue';
      $('#reveal').focus();
    };
    $('#choices').append(button);
  }
  $('#prediction').showModal();
}

function advance(autoplay) {
  pause();
  if (position === last) jump(0);
  if (!autoplay && !Number.isInteger(position)) return jump(Math.ceil(position));
  if ($('#quiz').checked && Number.isInteger(position)) return ask();
  start(Number.isInteger(position) ? autoplay : continuous);
}

$('#help').onclick = () => {
  pause();
  $('#guide').showModal();
};
$('#quiz').onchange = () => {
  pause();
  if ($('#quiz').checked && position === last) jump(0);
};
$('#reveal').onclick = () => {
  $('#prediction').close();
  start(false);
};
$('#restart').onclick = () => { seconds = 0; jump(0); };
$('#run').onclick = () => running ? pause() : advance(true);
$('#back').onclick = () => jump(Math.ceil(position) - 1);
$('#next').onclick = () => advance(false);

try {
  groups = exerciseGroups.map(createGroup);
  render();
  $('#status').hidden = true;
  $('.controller').hidden = false;
} catch (error) {
  $('#status').textContent = 'Could not display the exercise. Check that groups.js, dish.js and app.js are beside index.html, then reload.';
  console.error(error);
}
