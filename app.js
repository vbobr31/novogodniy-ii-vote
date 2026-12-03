const FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSdGGSyXhwMAMMiayYnmbOpu-x7O2azuwMaX8mpUU2ZsTj91gA/viewform';
const FORM_ENTRY = 'entry.1975450129';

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
let activeFilter = 0;
let activeWork = 0;

function choiceLabel(work) {
  return `${work.id} · ${work.title} — ${categories[work.category]}`;
}

function voteUrl(work) {
  return `${FORM_URL}?usp=pp_url&${FORM_ENTRY}=${encodeURIComponent(choiceLabel(work))}`;
}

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
    const vote = document.createElement('a');
    vote.className = 'work-vote';
    vote.href = voteUrl(work);
    vote.target = '_blank';
    vote.rel = 'noopener noreferrer';
    vote.textContent = `Голосовать за №${work.id} ↗`;
    vote.setAttribute('aria-label', `Голосовать за работу ${work.id}: ${work.title}`);
    info.append(category, heading, description, vote);
    const number = document.createElement('span');
    number.className = 'work-number';
    number.textContent = work.id;
    card.append(imageButton, number, info);
    return card;
  }));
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
  document.querySelector('#viewer-vote').href = voteUrl(work);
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
for (const id of ['nav-vote', 'hero-vote']) {
  const link = document.getElementById(id);
  link.href = FORM_URL;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
}

renderFilters();
renderGallery();
