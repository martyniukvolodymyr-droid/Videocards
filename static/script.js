// Мобільне меню
const menuBtn = document.querySelector('#menu-btn');
const menu = document.querySelector('#menu');

function setMenu(open) {
  menu.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.textContent = open ? 'Закрити' : 'Меню';
}
menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', (event) => {
  if (event.target.tagName === 'A') setMenu(false);
});

// Зміна вмісту
const moreBtn = document.querySelector('#more-btn');
const moreText = document.querySelector('#more-text');

moreBtn.addEventListener('click', () => {
  moreText.hidden = !moreText.hidden;
  moreBtn.textContent = moreText.hidden ? 'Дізнатися більше' : 'Сховати';
});

// Валідація форми
const form = document.querySelector('#contact-form');
const success = document.querySelector('#success');

function getError(field) {
  const value = field.value.trim();
  if (value === '') return 'Заповніть це поле';
  if (field.id === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return 'Введіть коректний email';
  }
  return '';
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  success.textContent = '';
  let isValid = true;
  form.querySelectorAll('input, textarea').forEach((field) => {
    const error = getError(field);
    document.querySelector('#' + field.id + '-error').textContent = error;
    if (error) isValid = false;
  });
  if (!isValid) return;

  try {
    const response = await fetch(form.action, { method: 'POST', body: new FormData(form) });
    const result = await response.json();
    success.textContent = result.success || result.error;
    if (response.ok) form.reset();
  } catch {
    success.textContent = 'Помилка: сервер недоступний';
  }
});
// Мобільне меню: відкриває та закриває навігацію
// Зміна вмісту: показує й ховає додатковий текст
// Перемикання теми: світла / темна
// Валідація форми: перевіряє поля та показує помилки

// Перемикання теми + localStorage
const themeBtn = document.querySelector('#theme-btn');

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeBtn.textContent = theme === 'light' ? 'Темна тема' : 'Світла тема';
  localStorage.setItem('theme', theme);
}
themeBtn.addEventListener('click', () => {
  setTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light');
});
setTheme(localStorage.getItem('theme') || 'dark');

// Картки з масиву об'єктів, додавання та видалення
let models = [
  { name: 'GeForce RTX 5060', memory: 8 },
  { name: 'GeForce RTX 5070', memory: 12 },
  { name: 'GeForce RTX 5090', memory: 32 }
];
const list = document.querySelector('#model-list');
const addForm = document.querySelector('#add-form');

function showModels() {
  list.textContent = '';
  models.forEach((model, index) => {
    const card = document.createElement('article');
    card.className = 'card';
    const title = document.createElement('h3');
    title.textContent = model.name;
    const memory = document.createElement('p');
    memory.className = 'memory';
    memory.textContent = model.memory + ' ГБ';
    const removeBtn = document.createElement('button');
    removeBtn.className = 'button';
    removeBtn.textContent = 'Видалити';
    removeBtn.addEventListener('click', () => {
      models.splice(index, 1);
      showModels();
    });
    card.append(title, memory, removeBtn);
    list.append(card);
  });
}

addForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = document.querySelector('#model').value.trim();
  const memory = Number(document.querySelector('#memory').value);
  if (name === '' || memory <= 0) return;
  models.push({ name: name, memory: memory });
  addForm.reset();
  showModels();
});
showModels();