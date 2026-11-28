<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

if (cms_is_admin()) {
    header('Location: /admin');
    exit;
}

$errorMessage = '';
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    if (!cms_verify_csrf()) {
        $errorMessage = 'La sesión venció. Recarga el formulario e inténtalo de nuevo.';
    } else {
        $attempts = $_SESSION['cms_login_attempts'] ?? [];
        $attempts = array_values(array_filter($attempts, static fn($time) => is_int($time) && $time > time() - 900));
        if (count($attempts) >= 8) {
            $errorMessage = 'Se realizaron varios intentos. Espera 15 minutos y vuelve a probar.';
        } else {
            $email = strtolower(trim((string)($_POST['email'] ?? '')));
            $password = (string)($_POST['password'] ?? '');
            if (filter_var($email, FILTER_VALIDATE_EMAIL) && $password !== '') {
                try {
                    $query = cms_db()->prepare('SELECT id, display_name, password_hash FROM admins WHERE email = :email AND is_active = 1 LIMIT 1');
                    $query->execute(['email' => $email]);
                    $admin = $query->fetch();
                    if ($admin && password_verify($password, $admin['password_hash'])) {
                        session_regenerate_id(true);
                        $_SESSION['cms_admin_id'] = (int)$admin['id'];
                        $_SESSION['cms_admin_name'] = $admin['display_name'];
                        $_SESSION['cms_csrf'] = bin2hex(random_bytes(32));
                        unset($_SESSION['cms_login_attempts']);
                        header('Location: /admin');
                        exit;
                    }
                } catch (Throwable $exception) {
                    error_log('DermoApp CMS login: ' . $exception->getMessage());
                    $errorMessage = 'No se pudo conectar con la base de datos. Revisa la configuración del sitio.';
                }
            }
            if ($errorMessage === '') {
                $attempts[] = time();
                $_SESSION['cms_login_attempts'] = $attempts;
                $errorMessage = 'Correo o contraseña incorrectos.';
            }
        }
    }
}

$csrf = htmlspecialchars(cms_csrf_token(), ENT_QUOTES, 'UTF-8');
?>
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="#fff8f6" />
  <title>Acceso de administración · DermoApp</title>
  <link rel="icon" type="image/png" href="/assets/logo-dermoapp.png" />
  <link rel="stylesheet" href="/admin/admin.css" />
</head>
<body class="login-page">
  <main class="login-card">
    <a class="login-brand" href="/" aria-label="Volver a DermoApp"><img src="/assets/logo-dermoapp.png" alt="" /><span>Dermo<strong>App</strong></span></a>
    <p class="login-eyebrow">PANEL PRIVADO</p>
    <h1>Iniciar sesión</h1>
    <p class="login-description">Ingresa con la cuenta administradora para actualizar el contenido de la web.</p>
    <?php if ($errorMessage !== ''): ?><p class="form-error" role="alert"><?= htmlspecialchars($errorMessage, ENT_QUOTES, 'UTF-8') ?></p><?php endif; ?>
    <form method="post" action="/login" autocomplete="on">
      <input type="hidden" name="csrf_token" value="<?= $csrf ?>" />
      <label for="email">Correo administrador</label>
      <input id="email" name="email" type="email" autocomplete="username" maxlength="190" required />
      <label for="password">Contraseña</label>
      <input id="password" name="password" type="password" autocomplete="current-password" required />
      <button class="primary-button" type="submit">Entrar al panel <span aria-hidden="true">→</span></button>
    </form>
    <a class="back-link" href="/">Volver a la página pública</a>
  </main>
</body>
</html>
