// переключение экранов по хэшу
function handleHash() {
  let id = window.location.hash.replace('#', '');
  if (!id) id = 'main';

  const target = document.getElementById(id) || document.getElementById('main');
  const screens = document.querySelectorAll('.screen');
  if (!target) return;

  let screen = target.classList.contains('screen') ? target : target.closest('.screen');
  if (!screen) screen = document.getElementById('main');

  screens.forEach(s => s.classList.toggle('active', s === screen));

  if (target !== screen) {
    setTimeout(() => target.scrollIntoView(), 0);
  } else {
    window.scrollTo(0, 0);
  }
}

window.addEventListener('hashchange', handleHash);

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', handleHash);
} else {
  handleHash();
}

// создание пользователя с проверкой полей
function createUser() {
  const login = document.getElementById('regLogin').value.trim();
  const pass = document.getElementById('regPass').value.trim();
  const fio = document.getElementById('regFio').value.trim();
  const phone = document.getElementById('regPhone').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const msg = document.getElementById('regMsg');

  const loginOk = /^[a-zA-Z0-9]{6,}$/.test(login);
  const passOk = pass.length >= 8;
  const fioOk = /^[А-Яа-яЁё\s]+$/.test(fio) && fio.length >= 5;
  const phoneOk = /^8\(\d{3}\)\d{3}-\d{2}-\d{2}$/.test(phone);
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (!loginOk || !passOk || !fioOk || !phoneOk || !emailOk) {
    msg.textContent = 'проверьте корректность заполнения полей';
    msg.className = 'msg err';
    return;
  }

  msg.textContent = 'пользователь успешно создан, переходим к входу';
  msg.className = 'msg ok';
  document.getElementById('loginName').value = login;

  setTimeout(() => {
    window.location.hash = '#login';
  }, 500);
}

// авторизация пользователя или администратора
function loginUser() {
  const login = document.getElementById('loginName').value.trim();
  const pass = document.getElementById('loginPass').value.trim();
  const msg = document.getElementById('loginMsg');

  if (login === 'Admin' && pass === 'KorokNET') {
    window.location.hash = '#admin';
    return;
  }

  if (login.length < 6 || pass.length < 8) {
    msg.textContent = 'некорректный логин или пароль';
    msg.className = 'msg err';
    return;
  }

  msg.textContent = 'вход выполнен';
  msg.className = 'msg ok';
  setTimeout(() => {
    window.location.hash = '#applications';
  }, 300);
}

// отправка заявки на участие в турнире
function sendRequest() {
  const name = document.getElementById('turnirName').value.trim();
  const date = document.getElementById('turnirDate').value.trim();
  const msg = document.getElementById('createMsg');

  if (!name || !date) {
    msg.textContent = 'заполните наименование турнира и дату';
    msg.className = 'msg err';
    return;
  }

  const payRadio = document.querySelector('input[name="pay"]:checked');
  const pay = payRadio ? payRadio.value : 'Наличными';
  const tbody = document.getElementById('applicationsBody');
  const rowNum = tbody.rows.length + 1;

  const tr = document.createElement('tr');
  tr.innerHTML =
    '<td>' + rowNum + '</td>' +
    '<td>' + escapeHtml(name) + '</td>' +
    '<td>' + escapeHtml(date) + '</td>' +
    '<td>' + pay + '</td>' +
    '<td><span class="badge badge-blue">Новая</span></td>' +
    '<td><a href="#applications" class="link" onclick="openReview(event)">Оставить отзыв</a></td>';
  tbody.appendChild(tr);

  document.getElementById('turnirName').value = '';
  document.getElementById('turnirDate').value = '';
  msg.textContent = 'заявка отправлена администратору';
  msg.className = 'msg ok';

  window.location.hash = '#applications';
}

// фильтрация каталога
function applyFilters() {
  const sports = Array.from(document.querySelectorAll('.f-sport:checked')).map(cb => cb.value);
  const dates = Array.from(document.querySelectorAll('.f-date:checked')).map(cb => cb.value);
  const statuses = Array.from(document.querySelectorAll('.f-status:checked')).map(cb => cb.value);
  const from = parseInt(document.getElementById('priceFrom').value, 10);
  const to = parseInt(document.getElementById('priceTo').value, 10);

  document.querySelectorAll('#catalogGrid .card-row').forEach(card => {
    const sport = card.dataset.sport;
    const date = card.dataset.date;
    const status = card.dataset.status;
    const price = parseInt(card.dataset.price, 10);

    let ok = true;
    if (sports.length && !sports.includes(sport)) ok = false;
    if (dates.length && !dates.includes(date)) ok = false;
    if (statuses.length && !statuses.includes(status)) ok = false;
    if (!isNaN(from) && price < from) ok = false;
    if (!isNaN(to) && price > to) ok = false;

    card.style.display = ok ? '' : 'none';
  });
}

// сброс фильтров
function resetFilters() {
  document.querySelectorAll('.f-sport, .f-date, .f-status').forEach(cb => cb.checked = false);
  document.getElementById('priceFrom').value = '';
  document.getElementById('priceTo').value = '';
  document.querySelectorAll('#catalogGrid .card-row').forEach(card => card.style.display = '');
}

// смена статуса заявки администратором
function changeStatus(select) {
  const row = select.closest('tr');
  const badge = row.querySelector('.badge');
  if (!badge) return;

  const val = select.value;
  badge.textContent = val;
  badge.className = 'badge';

  if (val === 'Новая') badge.classList.add('badge-blue');
  else if (val === 'Участие подтверждено') badge.classList.add('badge-orange');
  else badge.classList.add('badge-green');
}

// открытие формы отзыва
function openReview(event) {
  if (event) event.preventDefault();
  const box = document.getElementById('reviewBox');
  if (!box) return;
  box.style.display = 'block';
  box.scrollIntoView();
}

// отправка отзыва
function sendReview() {
  const text = document.getElementById('reviewText').value.trim();
  const msg = document.getElementById('reviewMsg');
  if (!text) {
    msg.textContent = 'введите текст отзыва';
    msg.className = 'msg err';
    return;
  }
  msg.textContent = 'спасибо, отзыв отправлен';
  msg.className = 'msg ok';
  document.getElementById('reviewText').value = '';
}

// кнопка избранного
function toggleFav(btn) {
  if (btn.textContent === 'Добавить в избранное') {
    btn.textContent = 'В избранном';
  } else {
    btn.textContent = 'Добавить в избранное';
  }
}

// экранирование html
function escapeHtml(str) {
  return str.replace(/[&<>"']/g, function(m) {
    return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m];
  });
}