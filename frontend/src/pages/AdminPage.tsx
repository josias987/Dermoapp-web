import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, ChevronRight, FileImage, LayoutDashboard, LoaderCircle, LogOut, Save, ShieldCheck, Upload, Video } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

type Field = { key: string; label: string; type: 'text' | 'textarea' | 'video' | 'image'; default: string };
type Group = { name: string; fields: Field[] };
type EditorData = { groups: Group[]; content: Record<string, string> };

function publicPath(value: string) { return value.startsWith('/') ? value : `/${value}`; }

async function apiResponse(response: Response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(Array.isArray(data.message) ? data.message.join(' ') : data.message ?? 'No se pudo guardar.');
  return data;
}

export function AdminPage() {
  const { loading, authenticated, email, csrf, logout } = useAuth();
  const [editor, setEditor] = useState<EditorData | null>(null);
  const [content, setContent] = useState<Record<string, string>>({});
  const [loadingContent, setLoadingContent] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeGroup, setActiveGroup] = useState(0);
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);
  const [uploadingKey, setUploadingKey] = useState('');

  useEffect(() => {
    if (!authenticated) return;
    fetch('/api/content/schema', { credentials: 'include', cache: 'no-store' })
      .then(apiResponse)
      .then((data: EditorData) => { setEditor(data); setContent(data.content); })
      .catch((error: Error) => setNotice({ text: error.message, error: true }))
      .finally(() => setLoadingContent(false));
  }, [authenticated]);

  const fieldCount = useMemo(() => editor?.groups.reduce((sum, group) => sum + group.fields.length, 0) ?? 0, [editor]);

  if (loading) return <div className="admin-loading"><LoaderCircle className="spin" size={28} /><span>Comprobando sesión…</span></div>;
  if (!authenticated) return <Navigate to="/login" replace />;

  async function saveContent() {
    setSaving(true);
    setNotice(null);
    try {
      await apiResponse(await fetch('/api/content', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
        body: JSON.stringify({ content }),
      }));
      setNotice({ text: 'Los cambios ya están guardados.' });
    } catch (error) {
      setNotice({ text: error instanceof Error ? error.message : 'No se pudo guardar.', error: true });
    } finally {
      setSaving(false);
      window.setTimeout(() => setNotice(null), 4200);
    }
  }

  async function handleAssetUpload(field: Field, file?: File) {
    if (!file) return;
    const body = new FormData();
    body.append('key', field.key);
    body.append('asset', file);
    setUploadingKey(field.key);
    try {
      const result = await apiResponse(await fetch('/api/content/upload', {
        method: 'POST', credentials: 'include', headers: { 'X-CSRF-Token': csrf }, body,
      }));
      setContent((current) => ({ ...current, [field.key]: result.path }));
      setNotice({ text: `${field.type === 'video' ? 'Video' : 'Imagen'} actualizado: ${field.label}.` });
    } catch (error) {
      setNotice({ text: error instanceof Error ? error.message : 'No se pudo subir el archivo.', error: true });
    } finally {
      setUploadingKey('');
      window.setTimeout(() => setNotice(null), 4200);
    }
  }

  async function handleLogout() {
    try { await logout(); } catch (error) { setNotice({ text: error instanceof Error ? error.message : 'No se pudo cerrar sesión.', error: true }); }
  }

  return <div className="cms-layout">
    <aside className="cms-sidebar">
      <a href="/" className="cms-brand"><img src="/assets/logo-dermoapp.png" alt="" /><span>Dermo<span>App</span><small>Studio de contenido</small></span></a>
      <div className="cms-menu-label">ESPACIO DE TRABAJO</div>
      <a className="cms-side-link cms-side-link-active" href="#cms-overview"><LayoutDashboard size={17} /> Resumen</a>
      <div className="cms-menu-label cms-menu-label-spaced">EDITAR SECCIONES</div>
      <nav className="cms-section-nav" aria-label="Secciones del editor">
        {editor?.groups.map((group, index) => <a key={group.name} className={activeGroup === index ? 'is-active' : ''} href={`#content-section-${index}`} onClick={() => setActiveGroup(index)}><span className="cms-nav-dot" />{group.name}<ChevronRight size={14} /></a>)}
      </nav>
      <div className="cms-sidebar-bottom"><a href="/" target="_blank" rel="noreferrer">Ver sitio público <ArrowUpRight size={15} /></a><button type="button" onClick={handleLogout}><LogOut size={16} /> Cerrar sesión</button><p><span /> Conexión segura · MySQL</p></div>
    </aside>

    <main className="cms-main" id="cms-overview">
      <header className="cms-topbar"><div className="cms-breadcrumb"><span>DERMOAPP</span><ChevronRight size={14} /><b>Administrador del sitio</b></div><div className="cms-account"><span className="cms-account-avatar">{email.slice(0, 1).toUpperCase()}</span><span>{email}<small>Cuenta administradora</small></span><button type="button" aria-label="Cerrar sesión" onClick={handleLogout}><LogOut size={17} /></button></div></header>
      <section className="cms-welcome"><div><span className="cms-welcome-kicker">PANEL DE CONTENIDO</span><h1>Todo tu sitio,<br /><em>bajo control.</em></h1><p>Actualiza la información pública de DermoApp sin tocar el código ni sus funciones.</p><div className="cms-welcome-meta"><span><ShieldCheck size={15} /> Cambios protegidos</span><i /><span><FileImage size={15} /> Imágenes y video</span></div></div><div className="cms-welcome-art" aria-hidden="true"><span className="art-orbit orbit-one" /><span className="art-orbit orbit-two" /><img src="/assets/logo-dermoapp.png" alt="" /><div className="art-glass-card glass-card-one"><span /><span /><span /></div><div className="art-glass-card glass-card-two"><Check size={18} /></div></div></section>
      <section className="cms-stats" aria-label="Resumen del editor"><article><span className="cms-stat-icon"><LayoutDashboard size={17} /></span><div><b>{editor?.groups.length ?? '—'}</b><small>Secciones editables</small></div></article><article><span className="cms-stat-icon"><FileImage size={17} /></span><div><b>{fieldCount || '—'}</b><small>Campos disponibles</small></div></article><article><span className="cms-stat-icon"><Video size={17} /></span><div><b>Live</b><small>API NestJS · MySQL</small></div></article></section>

      <div className="cms-content-heading"><div><span className="cms-section-kicker">CONTENIDO PÚBLICO</span><h2>Editor de secciones</h2><p>Escribe el contenido y guarda para reflejarlo en la web.</p></div><button className="cms-save-button" type="button" onClick={() => void saveContent()} disabled={saving || loadingContent || !editor}>{saving ? <LoaderCircle className="spin" size={17} /> : <Save size={17} />}{saving ? 'Guardando…' : 'Guardar cambios'}</button></div>
      {notice && <div className={`cms-toast ${notice.error ? 'cms-toast-error' : ''}`} role="status"><span>{notice.error ? '!' : <Check size={16} />}</span>{notice.text}</div>}

      {loadingContent ? <div className="cms-loading"><LoaderCircle className="spin" size={24} /> Cargando el editor…</div> : <form className="cms-groups" onSubmit={(event) => { event.preventDefault(); void saveContent(); }}>
        {editor?.groups.map((group, index) => <section className="cms-group-card" key={group.name} id={`content-section-${index}`} onMouseEnter={() => setActiveGroup(index)}>
          <header className="cms-group-heading"><div className="cms-group-number">{String(index + 1).padStart(2, '0')}</div><div><span>SECCIÓN EDITABLE</span><h3>{group.name}</h3></div><ChevronRight className="cms-group-chevron" size={18} /></header>
          <div className="cms-field-grid">{group.fields.map((field) => <label className={`cms-field ${field.type === 'image' || field.type === 'video' ? 'cms-image-field' : ''} ${field.type === 'textarea' || field.type === 'video' ? 'cms-field-wide' : ''}`} key={field.key}>
            <span className="cms-field-label">{field.label}</span>
            {field.type === 'image' ? <>
              <img className="cms-image-preview" src={publicPath(content[field.key] ?? field.default)} alt={`Vista previa de ${field.label}`} loading="lazy" />
              <span className="cms-upload-row"><span>{uploadingKey === field.key ? 'Subiendo imagen…' : 'JPG, PNG o WebP · hasta 8 MB'}</span><span className="cms-upload-button"><Upload size={14} /> Subir imagen<input type="file" accept="image/jpeg,image/png,image/webp" aria-label={`Subir ${field.label}`} disabled={uploadingKey === field.key} onChange={(event) => { void handleAssetUpload(field, event.target.files?.[0]); event.currentTarget.value = ''; }} /></span></span>
            </> : field.type === 'video' ? <>
              {content[field.key] && /^\/api\/uploads\/[\da-f-]+\.(mp4|webm)$/i.test(content[field.key])
                ? <video className="cms-video-preview" src={publicPath(content[field.key])} controls preload="metadata" />
                : <div className="cms-video-empty"><Video size={28} /><span>No hay un video cargado</span></div>}
              <span className="cms-upload-row"><span>{uploadingKey === field.key ? 'Subiendo video…' : 'MP4 o WebM · hasta 100 MB'}</span><span className="cms-upload-button"><Upload size={14} /> Subir video<input type="file" accept="video/mp4,video/webm,.mp4,.webm" aria-label="Subir video demostrativo" disabled={uploadingKey === field.key} onChange={(event) => { void handleAssetUpload(field, event.target.files?.[0]); event.currentTarget.value = ''; }} /></span></span>
            </> : field.type === 'textarea' ? <textarea value={content[field.key] ?? field.default} maxLength={6000} rows={4} onChange={(event) => setContent((current) => ({ ...current, [field.key]: event.target.value }))} /> : <input type="text" value={content[field.key] ?? field.default} maxLength={6000} onChange={(event) => setContent((current) => ({ ...current, [field.key]: event.target.value }))} />}
          </label>)}</div>
        </section>)}
        <div className="cms-bottom-save"><span>Los cambios se guardan en la base de datos del sitio.</span><button className="cms-save-button" type="submit" disabled={saving || !editor}>{saving ? <LoaderCircle className="spin" size={17} /> : <Save size={17} />}{saving ? 'Guardando…' : 'Guardar todos los cambios'}</button></div>
      </form>}
      <footer className="cms-footer"><span>DermoApp Studio</span><span>Panel privado · NestJS + React</span></footer>
    </main>
  </div>;
}
