const WIDTH = 1080;
const MIN_HEIGHT = 1528;
const STORAGE_KEY = 'timecapsule-letter';

const FONTS = [
  { name: '나눔손글씨 펜', family: 'Nanum Pen Script', size: 54 },
  { name: '개구체', family: 'Gaegu', size: 46 },
  { name: '감자꽃', family: 'Gamja Flower', size: 46 },
  { name: '하이멜로디', family: 'Hi Melody', size: 46 },
  { name: '푸어스토리', family: 'Poor Story', size: 42 },
  { name: '나눔손글씨 붓', family: 'Nanum Brush Script', size: 54 },
];

const COLORS = ['#3b2f2f', '#1f2a5c', '#2f5d46', '#8a2f4a', '#6b4a8c', '#b0562f', '#222222'];

// 같은 편지지는 항상 같은 무늬가 나오도록 고정 시드 난수를 사용
function seededRandom(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

function gradient(ctx, h, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  stops.forEach((color, i) => g.addColorStop(i / (stops.length - 1), color));
  return g;
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// 꽃잎 여러 장을 돌려 그려 꽃 한 송이를 만든다
function flower(ctx, x, y, r, petals, petalColor, centerColor, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = petalColor;
  for (let i = 0; i < petals; i++) {
    ctx.rotate((Math.PI * 2) / petals);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.55, r * 0.34, r * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  circle(ctx, 0, 0, r * 0.2, centerColor);
  ctx.restore();
}

// 글이 올라가는 가운데 종이
function sheet(ctx, h, color) {
  ctx.save();
  ctx.shadowColor = 'rgba(40, 30, 30, 0.25)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(80, 90, WIDTH - 160, h - 180, 24);
  ctx.fill();
  ctx.restore();
}

const PAPERS = [
  {
    name: '벚꽃',
    line: 'rgba(214, 120, 145, 0.25)',
    draw(ctx, h) {
      const rand = seededRandom(7);
      ctx.fillStyle = gradient(ctx, h, ['#ffe3ec', '#fff3f0', '#ffd9e6']);
      ctx.fillRect(0, 0, WIDTH, h);
      sheet(ctx, h, 'rgba(255, 252, 251, 0.94)');
      // 흩날리는 꽃잎
      for (let i = 0; i < 40; i++) {
        const left = rand() < 0.5;
        const x = left ? rand() * 100 : WIDTH - rand() * 100;
        flower(ctx, x, rand() * h, 9 + rand() * 14, 5, '#f7a8c0', '#e86f93', rand() * 6);
      }
      // 모서리의 꽃송이
      [[70, 80, 80], [180, 50, 48], [45, 200, 40], [1010, h - 80, 85], [890, h - 45, 50], [1040, h - 210, 42]]
        .forEach(([x, y, r]) => flower(ctx, x, y, r, 5, '#f9b4ca', '#d9577f', rand() * 6));
    },
  },
  {
    name: '밤하늘',
    line: 'rgba(80, 90, 160, 0.2)',
    draw(ctx, h) {
      const rand = seededRandom(21);
      ctx.fillStyle = gradient(ctx, h, ['#141b41', '#343a75', '#8a6fa8']);
      ctx.fillRect(0, 0, WIDTH, h);
      for (let i = 0; i < 260; i++) {
        circle(ctx, rand() * WIDTH, rand() * h, rand() * 2.6 + 0.5, `rgba(255, 248, 220, ${0.4 + rand() * 0.6})`);
      }
      sheet(ctx, h, 'rgba(252, 249, 240, 0.96)');
      // 초승달
      ctx.save();
      ctx.translate(975, 85);
      ctx.fillStyle = '#ffe9a3';
      ctx.shadowColor = '#ffe9a3';
      ctx.shadowBlur = 30;
      ctx.beginPath();
      ctx.arc(0, 0, 55, -Math.PI * 0.35, Math.PI * 0.85);
      ctx.bezierCurveTo(-15, 35, 20, 0, 25, -49);
      ctx.fill();
      ctx.restore();
      // 반짝이는 큰 별
      [[75, 70, 26], [180, 45, 14], [45, h - 200, 18], [1010, h - 110, 24], [900, h - 45, 13]].forEach(([x, y, r]) => {
        ctx.fillStyle = '#fff3bd';
        ctx.beginPath();
        ctx.moveTo(x, y - r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.quadraticCurveTo(x, y, x, y + r);
        ctx.quadraticCurveTo(x, y, x - r, y);
        ctx.quadraticCurveTo(x, y, x, y - r);
        ctx.fill();
      });
    },
  },
  {
    name: '들꽃',
    line: 'rgba(100, 130, 90, 0.25)',
    draw(ctx, h) {
      const rand = seededRandom(99);
      ctx.fillStyle = gradient(ctx, h, ['#dcecf2', '#f4f1de', '#cfe0bd']);
      ctx.fillRect(0, 0, WIDTH, h);
      sheet(ctx, h, 'rgba(255, 253, 245, 0.95)');
      // 아래쪽 풀과 들꽃
      const petals = ['#ffffff', '#ffd166', '#f4978e', '#b8a1d9', '#8ecae6'];
      for (let x = 10; x < WIDTH; x += 22) {
        const edge = x < 240 || x > WIDTH - 240;
        const top = h - 30 - rand() * (edge ? 105 : 50);
        const bend = (rand() - 0.5) * 50;
        ctx.strokeStyle = rand() < 0.5 ? '#7a9e62' : '#96b47a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x, h);
        ctx.quadraticCurveTo(x, (h + top) / 2, x + bend, top);
        ctx.stroke();
        if (rand() < 0.7) {
          const color = petals[Math.floor(rand() * petals.length)];
          flower(ctx, x + bend, top, 13 + rand() * 14, 6, color, '#e09f3e', rand() * 6);
        }
      }
    },
  },
];

const $ = (id) => document.getElementById(id);
const canvas = $('letter');
const state = { paper: 0, font: 0, color: COLORS[0], to: '', body: '', from: '', showDate: true };

// 띄어쓰기 단위로 줄을 나누고, 한 단어가 너무 길면 글자 단위로 자른다
function wrapText(ctx, text, maxWidth) {
  const lines = [];
  for (const paragraph of text.split('\n')) {
    let line = '';
    for (const token of paragraph.split(/(\s+)/)) {
      if (ctx.measureText(line + token).width <= maxWidth) {
        line += token;
        continue;
      }
      if (line.trim()) lines.push(line);
      line = '';
      if (!token.trim()) continue;
      for (const ch of token) {
        if (line && ctx.measureText(line + ch).width > maxWidth) {
          lines.push(line);
          line = '';
        }
        line += ch;
      }
    }
    lines.push(line);
  }
  return lines;
}

function today() {
  const d = new Date();
  return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`;
}

function render() {
  const paper = PAPERS[state.paper];
  const font = FONTS[state.font];
  const fontSpec = `${font.size}px "${font.family}"`;
  const lineHeight = Math.round(font.size * 1.5);
  const left = 160;
  const textWidth = WIDTH - left * 2;

  let ctx = canvas.getContext('2d');
  ctx.font = fontSpec;
  const lines = wrapText(ctx, state.body, textWidth);

  // 내용이 길면 편지지가 아래로 늘어난다
  const bodyTop = 330;
  const footer = 370;
  const height = Math.max(MIN_HEIGHT, bodyTop + lines.length * lineHeight + footer);
  canvas.width = WIDTH;
  canvas.height = height;
  ctx = canvas.getContext('2d');

  paper.draw(ctx, height);

  // 편지지 줄
  ctx.strokeStyle = paper.line;
  ctx.lineWidth = 2;
  for (let y = bodyTop; y <= height - footer + lineHeight; y += lineHeight) {
    ctx.beginPath();
    ctx.moveTo(left - 20, y + 12);
    ctx.lineTo(WIDTH - left + 20, y + 12);
    ctx.stroke();
  }

  ctx.fillStyle = state.color;
  ctx.font = fontSpec;
  ctx.textAlign = 'left';
  ctx.fillText(`To. ${state.to}`, left, 220, textWidth);
  lines.forEach((line, i) => ctx.fillText(line, left, bodyTop + i * lineHeight));

  ctx.textAlign = 'right';
  ctx.fillText(`From. ${state.from}`, WIDTH - left, height - 230, textWidth);
  if (state.showDate) ctx.fillText(today(), WIDTH - left, height - 230 + lineHeight);
}

// 한글 웹폰트는 필요한 글자 조각만 내려받으므로, 실제 글자를 넘겨 로드한 뒤 다시 그린다
async function update() {
  render();
  const font = FONTS[state.font];
  const text = `To.From.${state.to}${state.body}${state.from}${today()}`;
  try {
    await document.fonts.load(`${font.size}px "${font.family}"`, text);
    render();
  } catch (e) {
    console.warn('폰트를 불러오지 못했습니다.', e);
  }
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('임시 저장을 사용할 수 없습니다.', e);
  }
}

function restore() {
  try {
    Object.assign(state, JSON.parse(localStorage.getItem(STORAGE_KEY)));
  } catch (e) {
    console.warn('임시 저장 내용을 읽지 못했습니다.', e);
  }
  if (!PAPERS[state.paper]) state.paper = 0;
  if (!FONTS[state.font]) state.font = 0;
}

function set(key, value) {
  state[key] = value;
  persist();
  markSelected();
  update();
}

function markSelected() {
  document.querySelectorAll('[data-key]').forEach((button) => {
    const selected = String(state[button.dataset.key]) === button.dataset.value;
    button.setAttribute('aria-pressed', selected);
  });
}

function optionButton(container, key, value) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.key = key;
  button.dataset.value = value;
  button.addEventListener('click', () => set(key, value));
  container.append(button);
  return button;
}

function buildOptions() {
  PAPERS.forEach((paper, i) => {
    const button = optionButton($('papers'), 'paper', i);
    const thumb = document.createElement('canvas');
    thumb.width = 216;
    thumb.height = 306;
    const ctx = thumb.getContext('2d');
    ctx.scale(0.2, 0.2);
    paper.draw(ctx, MIN_HEIGHT);
    button.append(thumb, paper.name);
  });

  FONTS.forEach((font, i) => {
    const button = optionButton($('fonts'), 'font', i);
    button.textContent = font.name;
    button.style.fontFamily = `"${font.family}"`;
  });

  const custom = $('colors').querySelector('.custom');
  COLORS.forEach((color) => {
    const button = optionButton($('colors'), 'color', color);
    button.style.background = color;
    button.setAttribute('aria-label', `글씨 색 ${color}`);
    $('colors').insertBefore(button, custom);
  });
}

async function saveImage() {
  const button = $('save');
  button.disabled = true;
  try {
    await update();
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    const fileName = `letter-${new Date().toLocaleDateString('sv')}.png`;
    const file = new File([blob], fileName, { type: 'image/png' });

    // 휴대폰에서는 공유 창을 통해 사진첩에 저장할 수 있게 한다
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        return;
      } catch (e) {
        if (e.name === 'AbortError') return;
      }
    }

    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  } finally {
    button.disabled = false;
  }
}

restore();
buildOptions();
markSelected();

['to', 'body', 'from'].forEach((key) => {
  $(key).value = state[key];
  $(key).addEventListener('input', (e) => set(key, e.target.value));
});
$('showDate').checked = state.showDate;
$('showDate').addEventListener('change', (e) => set('showDate', e.target.checked));
$('customColor').addEventListener('input', (e) => set('color', e.target.value));
$('save').addEventListener('click', saveImage);

update();
