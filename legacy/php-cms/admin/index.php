<?php
declare(strict_types=1);
require_once dirname(__DIR__) . '/config.php';
if (!cms_is_admin()) {
    header('Location: /login');
    exit;
}
$csrf = htmlspecialchars(cms_csrf_token(), ENT_QUOTES, 'UTF-8');
$adminName = htmlspecialchars((string)($_SESSION['cms_admin_name'] ?? 'Administrador'), ENT_QUOTES, 'UTF-8');
?>
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="#f8eeee" />
  <title>Administrar contenido · DermoApp</title>
  <link rel="icon" type="image/png" href="/assets/logo-dermoapp.png" />
  <link rel="stylesheet" href="/admin/admin.css" />
  <script src="/admin/admin.js" defer></script>
</head>
<body class="admin-page" data-csrf="<?= $csrf ?>">
  <aside class="admin-sidebar">
    <a class="admin-brand" href="/"><img src="/assets/logo-dermoapp.png" alt="" /><span>Dermo<strong>App</strong><small>Gestión web</small></span></a>
    <p class="sidebar-caption">CONTENIDO DEL SITIO</p>
    <nav id="editor-navigation" aria-label="Secciones para editar"><a href="#editor-main">Cargando secciones…</a></nav>
    <div class="sidebar-bottom"><a href="/" target="_blank" rel="noopener">Ver página pública <span aria-hidden="true">↗</span></a><form method="post" action="/logout.php"><input type="hidden" name="csrf_token" value="<?= $csrf ?>" /><button type="submit">Cerrar sesión <span aria-hidden="true">↗</span></button></form></div>
  </aside>

  <main class="admin-main" id="editor-main">
    <header class="admin-topbar"><div><p class="login-eyebrow">PANEL DE ADMINISTRACIÓN</p><h1>Contenido de la web</h1></div><div class="admin-user"><span class="admin-avatar" aria-hidden="true">●</span><span><?= $adminName ?><small>Administrador</small></span></div></header>
    <div class="admin-welcome"><span class="welcome-icon" aria-hidden="true">✦</span><div><b>Hola, <?= $adminName ?></b><p>Desde aquí puedes actualizar los textos, imágenes y video que se muestran en la página pública.</p></div></div>
    <div class="admin-toolbar"><p><span class="connection-indicator"></span> Los cambios de texto se publican al guardarlos.</p><button type="button" class="primary-button save-button" id="save-content">Guardar cambios <span aria-hidden="true">✓</span></button></div>
    <div id="editor-message" class="editor-message" role="status" aria-live="polite"></div>
    <div id="editor-sections" class="editor-sections"><section class="editor-loading"><span class="loading-orb"></span><p>Preparando el editor…</p></section></div>
    <p class="admin-footer-note">Las imágenes se almacenan en esta web. Para que se vean los cambios al publicar, conserva la carpeta <code>assets/uploads</code> y la base de datos MySQL.</p>
  </main>
</body>
</html>
