const loginView = document.querySelector('#login-view');
const galleryView = document.querySelector('#gallery-view');
const loginForm = document.querySelector('#login-form');
const loginMessage = document.querySelector('#login-message');
const loginButton = document.querySelector('#login-button');
const usernameInput = document.querySelector('#username');
const passwordInput = document.querySelector('#password');
const logoutButton = document.querySelector('#logout-button');
const galleryStatus = document.querySelector('#gallery-status');
const photoGrid = document.querySelector('#photo-grid');
const photoDetail = document.querySelector('#photo-detail');
const detailTitle = document.querySelector('#detail-title');
const detailImage = document.querySelector('#detail-image');
const backButton = document.querySelector('#back-button');

const USERS_API = 'https://jsonplaceholder.typicode.com/users';
const PHOTOS_API = 'https://jsonplaceholder.typicode.com/photos';
const TEST_USERNAME = 'Bret';
const TEST_PASSWORD = 'Sincere@april.biz';
const PHOTO_LIMIT = 24;
let photos = [];

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const username = usernameInput.value.trim();
  const password = passwordInput.value.trim();

  if (!username || !password) {
    showLoginMessage('Preencha o usuário e a senha.', 'error');
    return;
  }

  loginButton.disabled = true;
  loginButton.textContent = 'Verificando...';
  showLoginMessage('Validando seus dados...', 'info');

  try {
    const response = await fetch(USERS_API);
    if (!response.ok) throw new Error('Falha ao consultar os usuários');

    const users = await response.json();
    const apiUser = users.find((item) => item.username === username);
    const apiLogin = apiUser && apiUser.email === password;
    const testLogin = username === TEST_USERNAME && password === TEST_PASSWORD;

    if (apiLogin || testLogin) {
      showLoginMessage('', '');
      openGallery();
    } else {
      showLoginMessage('Usuário ou senha incorretos.', 'error');
    }
  } catch (error) {
    showLoginMessage('Não foi possível realizar o login. Tente novamente.', 'error');
  } finally {
    loginButton.disabled = false;
    loginButton.textContent = 'Entrar';
  }
});

function showLoginMessage(text, type) {
  loginMessage.textContent = text;
  loginMessage.className = `message ${type}`.trim();
}

async function openGallery() {
  loginView.classList.add('hidden');
  galleryView.classList.remove('hidden');
  photoDetail.classList.add('hidden');
  photoGrid.classList.remove('hidden');

  if (photos.length === 0) {
    await loadPhotos();
  }
}

async function loadPhotos() {
  galleryStatus.textContent = 'Carregando fotos...';
  galleryStatus.className = 'status-message';
  galleryStatus.classList.remove('hidden');
  photoGrid.classList.add('hidden');
  photoGrid.replaceChildren();

  try {
    const response = await fetch(PHOTOS_API);
    if (!response.ok) throw new Error('Falha ao consultar as fotos');

    const data = await response.json();
    photos = data.slice(0, PHOTO_LIMIT);

    if (photos.length === 0) throw new Error('Nenhuma foto encontrada');

    photos.forEach((photo) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'photo-card';
      button.setAttribute('aria-label', `Ampliar foto: ${photo.title}`);

      const image = document.createElement('img');
      image.src = photo.thumbnailUrl;
      image.alt = '';
      image.width = 32;
      image.height = 32;

      const title = document.createElement('span');
      title.className = 'photo-title';
      title.textContent = photo.title;

      button.append(image, title);
      button.addEventListener('click', () => showPhoto(photo));
      photoGrid.append(button);
    });

    galleryStatus.classList.add('hidden');
    photoGrid.classList.remove('hidden');
  } catch (error) {
    galleryStatus.textContent = 'Não foi possível carregar as fotos. Verifique sua conexão e tente novamente.';
    galleryStatus.className = 'status-message error';
  }
}

function showPhoto(photo) {
  photoGrid.classList.add('hidden');
  galleryStatus.classList.add('hidden');
  photoDetail.classList.remove('hidden');
  detailTitle.textContent = photo.title;
  detailImage.src = photo.url;
  detailImage.alt = photo.title;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

backButton.addEventListener('click', () => {
  photoDetail.classList.add('hidden');
  photoGrid.classList.remove('hidden');
});

logoutButton.addEventListener('click', () => {
  galleryView.classList.add('hidden');
  loginView.classList.remove('hidden');
  photoDetail.classList.add('hidden');
  photoGrid.classList.add('hidden');
  passwordInput.value = '';
  showLoginMessage('', '');
  usernameInput.focus();
});
