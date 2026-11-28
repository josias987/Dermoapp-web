const csrf = document.body.dataset.csrf || '';
const sectionsRoot = document.querySelector('#editor-sections');
const navigationRoot = document.querySelector('#editor-navigation');
const messageRoot = document.querySelector('#editor-message');
const saveButton = document.querySelector('#save-content');
let cmsContent = {};

function showMessage(message, kind = 'success') {
  if (!messageRoot) return;
  messageRoot.textContent = message;
  messageRoot.className = `editor-message is-visible ${kind}`;
  window.clearTimeout(showMessage.timer);
  showMessage.timer = window.setTimeout(() => messageRoot.classList.remove('is-visible'), 4500);
}

function makeField(field, value) {
  const wrapper = document.createElement('div');
  wrapper.className = `editor-field ${field.type === 'image' ? 'editor-image-field' : ''}`;
  const label = document.createElement('label');
  label.textContent = field.label;
  wrapper.append(label);

  if (field.type === 'image') {
    const hidden = document.createElement('input');
    hidden.type = 'hidden';
    hidden.dataset.cmsKey = field.key;
    hidden.value = value || field.default;
    const preview = document.createElement('img');
    preview.className = 'editor-image-preview';
    preview.src = `/${hidden.value.replace(/^\//, '')}`;
    preview.alt = `Vista previa: ${field.label}`;
    preview.loading = 'lazy';
    const imageControls = document.createElement('div');
    imageControls.className = 'image-upload-controls';
    const file = document.createElement('input');
    file.type = 'file';
    file.accept = 'image/jpeg,image/png,image/webp';
    file.setAttribute('aria-label', `Seleccionar archivo para ${field.label}`);
    const status = document.createElement('small');
    status.className = 'upload-status';
    status.textContent = 'JPG, PNG o WebP · máximo 8 MB';
    file.addEventListener('change', async () => {
      const selected = file.files?.[0];
      if (!selected) return;
      const body = new FormData();
      body.append('key', field.key);
      body.append('image', selected);
      status.textContent = 'Subiendo imagen…';
      try {
        const response = await fetch('/api/content.php?mode=upload', { method: 'POST', headers: { 'X-CMS-CSRF': csrf }, body });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'No se pudo subir la imagen.');
        hidden.value = result.path;
        preview.src = `/${result.path}`;
        status.textContent = 'Imagen actualizada. Guarda los demás cambios para publicarlos.';
      } catch (error) {
        status.textContent = error.message;
        showMessage(error.message, 'error');
      } finally {
        file.value = '';
      }
    });
    imageControls.append(file, status);
    wrapper.append(hidden, preview, imageControls);
    return wrapper;
  }

  const input = document.createElement(field.type === 'textarea' ? 'textarea' : 'input');
  if (field.type !== 'textarea') input.type = field.type === 'video' ? 'url' : 'text';
  input.value = value ?? field.default ?? '';
  input.dataset.cmsKey = field.key;
  input.maxLength = 6000;
  if (field.type === 'video') input.placeholder = 'https://www.youtube.com/watch?v=…';
  if (field.type === 'textarea') input.rows = Math.max(3, Math.min(6, Math.ceil((input.value.length || 80) / 90)));
  wrapper.append(input);
  if (field.type === 'video') {
    const hint = document.createElement('small');
    hint.textContent = 'Pega un enlace HTTPS de YouTube. El campo vacío conserva el recuadro de demostración.';
    wrapper.append(hint);
  }
  return wrapper;
}

function renderEditor(groups, values) {
  sectionsRoot.replaceChildren();
  navigationRoot.replaceChildren();
  Object.entries(groups).forEach(([groupName, fields], groupIndex) => {
    const id = `editor-${groupIndex + 1}`;
    const navLink = document.createElement('a');
    navLink.href = `#${id}`;
    navLink.textContent = groupName;
    navigationRoot.append(navLink);

    const section = document.createElement('section');
    section.className = 'editor-section';
    section.id = id;
    const heading = document.createElement('div');
    heading.className = 'editor-section-heading';
    const number = document.createElement('span');
    number.textContent = String(groupIndex + 1).padStart(2, '0');
    const title = document.createElement('h2');
    title.textContent = groupName;
    heading.append(number, title);
    const grid = document.createElement('div');
    grid.className = 'editor-fields';
    fields.forEach((field) => grid.append(makeField(field, values[field.key])));
    section.append(heading, grid);
    sectionsRoot.append(section);
  });
}

async function loadEditor() {
  try {
    const response = await fetch('/api/content.php?mode=admin', { cache: 'no-store' });
    if (response.status === 401) {
      window.location.replace('/login');
      return;
    }
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'No se pudo cargar el editor.');
    cmsContent = data.content;
    renderEditor(data.groups, data.content);
  } catch (error) {
    sectionsRoot.innerHTML = '';
    const warning = document.createElement('p');
    warning.className = 'form-error';
    warning.textContent = `${error.message} Si es la primera vez, configura MySQL e inicia setup-admin.php.`;
    sectionsRoot.append(warning);
  }
}

saveButton?.addEventListener('click', async () => {
  const values = {};
  document.querySelectorAll('[data-cms-key]').forEach((input) => { values[input.dataset.cmsKey] = input.value; });
  saveButton.disabled = true;
  saveButton.classList.add('is-saving');
  saveButton.firstChild.textContent = 'Guardando… ';
  try {
    const response = await fetch('/api/content.php?mode=save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CMS-CSRF': csrf },
      body: JSON.stringify({ content: values }),
    });
    const result = await response.json();
    if (response.status === 401) {
      window.location.replace('/login');
      return;
    }
    if (!response.ok) throw new Error(result.error || 'No se pudieron guardar los cambios.');
    cmsContent = values;
    showMessage('¡Contenido guardado! La página pública mostrará los cambios.', 'success');
  } catch (error) {
    showMessage(error.message, 'error');
  } finally {
    saveButton.disabled = false;
    saveButton.classList.remove('is-saving');
    saveButton.firstChild.textContent = 'Guardar cambios ';
  }
});

loadEditor();
