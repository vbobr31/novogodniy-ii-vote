const VOTE_ENDPOINT = 'https://script.google.com/macros/s/AKfycbwPTcS1kWQU_3FPixHGgRFBOvr00IkZtg3AG3rEAS9wHRFZOCpDrm_j5HLG-yVQgWaj-g/exec';

const categories = [
  'Все работы',
  'Новогодняя сказка',
  'Морозные узоры',
  'Праздничный портрет',
  'Новогодние смешинки',
  'Домашний питомец в Новый год',
  'Ретро-Новый год',
];

const works = [
  { id: '01', image: '01_fairytale_library.webp', category: 1, title: 'Библиотека в сказку', description: 'За дверью маленького киоска начинается невозможный зимний лес.', alt: 'Девочка открывает дверь деревянного книжного киоска, за которой светится сказочный заснеженный лес.' },
  { id: '02', image: '02_fairytale_stars.webp', category: 1, title: 'Звёзды во дворе', description: 'Тихое чудо, увиденное вместе.', alt: 'Бабушка и девочка смотрят на сотни светящихся звёзд над заснеженным двором.' },
  { id: '03', image: '03_frost_city.webp', category: 2, title: 'Ледяной город', description: 'Городская сказка вырастает прямо из кристаллов инея.', alt: 'Кристаллы инея складываются в крыши и улицы зимнего города; вдали сияет ёлка.' },
  { id: '04', image: '04_frost_stained_glass.webp', category: 2, title: 'Витражное окно', description: 'Ледяные ветви обрамляют домашний свет.', alt: 'Цветной иней на стекле окружает силуэты семьи у новогодней ёлки.' },
  { id: '05', image: '05_portrait_generations.webp', category: 3, title: 'Игрушка поколений', description: 'Одна ёлочная игрушка связывает две улыбки.', alt: 'Бабушка и внучка улыбаются друг другу, вместе вешая стеклянный шар на ёлку.' },
  { id: '06', image: '06_portrait_homecoming.webp', category: 3, title: 'Возвращение домой', description: 'Мгновение перед долгожданной встречей.', alt: 'Девушка со снежинками в волосах стоит в дверях дома и держит бумажную звезду.' },
  { id: '07', image: '07_funny_garland.webp', category: 4, title: 'Непокорная гирлянда', description: 'Пока взрослые планируют, праздник уже случился.', alt: 'Взрослые распутывают большой клубок гирлянды, а ребёнок уже украсил ею комнату.' },
  { id: '08', image: '08_funny_snowman.webp', category: 4, title: 'Новый гость', description: 'Пёс привёл домой самого неожиданного друга.', alt: 'Собака торжественно сидит рядом с маленьким снеговиком у входа в дом, семья удивлена.' },
  { id: '09', image: '09_pet_cat.webp', category: 5, title: 'Красный шар', description: 'У кота свои планы на ёлочные украшения.', alt: 'Рыжий кот выглядывает из ветвей ёлки и тянется лапой к красному шару.' },
  { id: '10', image: '10_pet_dog.webp', category: 5, title: 'Потерянная варежка', description: 'Четвероногий помощник возвращает праздник домой.', alt: 'Собака в красном шарфе несёт варежку через снег к хозяйке у освещённой двери.' },
  { id: '11', image: '11_retro_postcard.webp', category: 6, title: 'Звезда на санках', description: 'Авторская новогодняя открытка в духе 1960-х.', alt: 'В стиле старой открытки дети везут на деревянных санках большую красную звезду.' },
  { id: '12', image: '12_retro_family.webp', category: 6, title: 'Семейный снимок', description: 'Домашнее ожидание Нового года конца 1970-х.', alt: 'Плёночный семейный снимок: взрослые и ребёнок украшают ёлку в квартире 1970-х годов.' },
];

const grid = document.querySelector('#gallery-grid');
const filters = document.querySelector('#filters');
const dialog = document.querySelector('#viewer');
const voteForm = document.querySelector('#vote-form');
const voteToast = document.querySelector('#vote-toast');
const viewerVote = document.querySelector('#viewer-vote');
let activeFilter = 0;
let activeWork = 0;
let pendingVote = null;
let selectedWorkId = localStorage.getItem('newyear-vote-work');

function getClientId() {
  let id = localStorage.getItem('newyear-vote-client');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('newyear-vote-client', id);
  }
  return id;
}

function showToast(message, error = false) {
  voteToast.textContent = message;
  voteToast.classList.toggle('is-error', error);
  voteToast.hidden = false;
}

function updateVoteButtons() {
  document.querySelectorAll('[data-vote-id]').forEach(button => {
    const id = button.dataset.voteId;
    const selected = id === selectedWorkId;
    button.disabled = Boolean(pendingVote) || selected;
    button.textContent = pendingVote?.workId === id ? 'Сохраняем голос…' : selected ? 'Ваш голос ✓' : `Голосовать за №${id} →`;
  });
  viewerVote.disabled = Boolean(pendingVote) || works[activeWork].id === selectedWorkId;
  viewerVote.textContent = pendingVote?.workId === works[activeWork].id ? 'Сохраняем голос…' : works[activeWork].id === selectedWorkId ? 'Ваш голос ✓' : 'Голосовать за эту работу →';
}

function submitVote(work) {
  if (pendingVote || work.id === selectedWorkId) return;
  const nonce = crypto.randomUUID();
  pendingVote = { workId: work.id, nonce };
  updateVoteButtons();
  voteToast.hidden = true;
  voteForm.action = VOTE_ENDPOINT;
  voteForm.elements.workId.value = work.id;
  voteForm.elements.clientId.value = getClientId();
  voteForm.elements.nonce.value = nonce;
  pendingVote.timeout = setTimeout(() => {
    pendingVote = null;
    updateVoteButtons();
    showToast('Не удалось подтвердить голос. Проверьте соединение и попробуйте ещё раз.', true);
  }, 25000);
  voteForm.submit();
}

window.addEventListener('message', event => {
  if (event.origin !== 'https://script.google.com' && !/^https:\/\/(?:[a-z0-9-]+-)?script\.googleusercontent\.com$/i.test(event.origin)) return;
  const result = event.data;
  if (!pendingVote || result?.type !== 'newyear-vote-result' || result.nonce !== pendingVote.nonce) return;
  clearTimeout(pendingVote.timeout);
  pendingVote = null;
  if (result.ok && works.some(work => work.id === result.workId)) {
    selectedWorkId = result.workId;
    localStorage.setItem('newyear-vote-work', selectedWorkId);
    const work = works.find(item => item.id === selectedWorkId);
    showToast(`Голос за «${work.title}» сохранён. Спасибо!`);
  } else {
    showToast(result.message || 'Не удалось сохранить голос. Попробуйте ещё раз.', true);
  }
  updateVoteButtons();
});

function renderFilters() {
  filters.replaceChildren(...categories.map((label, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'filter';
    button.textContent = label;
    button.setAttribute('aria-pressed', String(index === activeFilter));
    button.addEventListener('click', () => {
      activeFilter = index;
      renderFilters();
      renderGallery();
    });
    return button;
  }));
}

function renderGallery() {
  grid.replaceChildren(...works.filter(work => !activeFilter || work.category === activeFilter).map(work => {
    const card = document.createElement('article');
    card.className = 'work-card';
    const imageButton = document.createElement('button');
    imageButton.type = 'button';
    imageButton.className = 'work-image';
    imageButton.setAttribute('aria-label', `Рассмотреть работу ${work.id}: ${work.title}`);
    const image = document.createElement('img');
    image.src = `assets/${work.image}`;
    image.alt = work.alt;
    image.loading = 'lazy';
    image.decoding = 'async';
    imageButton.append(image);
    imageButton.addEventListener('click', () => openViewer(works.indexOf(work)));

    const info = document.createElement('div');
    info.className = 'work-info';
    const heading = document.createElement('h3');
    heading.textContent = work.title;
    const category = document.createElement('p');
    category.className = 'work-category';
    category.textContent = categories[work.category];
    const description = document.createElement('p');
    description.className = 'work-description';
    description.textContent = work.description;
    const vote = document.createElement('button');
    vote.type = 'button';
    vote.className = 'work-vote';
    vote.dataset.voteId = work.id;
    vote.textContent = `Голосовать за №${work.id} →`;
    vote.setAttribute('aria-label', `Голосовать за работу ${work.id}: ${work.title}`);
    vote.addEventListener('click', () => submitVote(work));
    info.append(category, heading, description, vote);
    const number = document.createElement('span');
    number.className = 'work-number';
    number.textContent = work.id;
    card.append(imageButton, number, info);
    return card;
  }));
  updateVoteButtons();
}

function openViewer(index) {
  activeWork = (index + works.length) % works.length;
  const work = works[activeWork];
  document.querySelector('#viewer-image').src = `assets/${work.image}`;
  document.querySelector('#viewer-image').alt = work.alt;
  document.querySelector('#viewer-number').textContent = `${work.id} / 12`;
  document.querySelector('#viewer-category').textContent = categories[work.category];
  document.querySelector('#viewer-title').textContent = work.title;
  document.querySelector('#viewer-description').textContent = work.description;
  viewerVote.dataset.voteId = work.id;
  updateVoteButtons();
  if (!dialog.open) dialog.showModal();
}

document.querySelector('#viewer-close').addEventListener('click', () => dialog.close());
document.querySelector('#viewer-prev').addEventListener('click', () => openViewer(activeWork - 1));
document.querySelector('#viewer-next').addEventListener('click', () => openViewer(activeWork + 1));
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
document.addEventListener('keydown', event => {
  if (!dialog.open) return;
  if (event.key === 'ArrowLeft') openViewer(activeWork - 1);
  if (event.key === 'ArrowRight') openViewer(activeWork + 1);
});
viewerVote.addEventListener('click', () => submitVote(works[activeWork]));

renderFilters();
renderGallery();
