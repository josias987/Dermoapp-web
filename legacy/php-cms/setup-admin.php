<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

$message = '';
$created = false;
try {
    $adminCount = (int)cms_db()->query('SELECT COUNT(*) FROM admins')->fetchColumn();
} catch (Throwable $error) {
    $adminCount = -1;
    $message = 'Configura la conexión MySQL e importa database/schema.sql antes de iniciar el panel.';
}

if ($adminCount === 0 && ($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    $configKey = (string)($config['setup_key'] ?? '');
    $submittedKey = (string)($_POST['setup_key'] ?? '');
    $name = trim((string)($_POST['display_name'] ?? ''));
    $email = strtolower(trim((string)($_POST['email'] ?? '')));
    $password = (string)($_POST['password'] ?? '');
    $confirm = (string)($_POST['confirm_password'] ?? '');

    if (!cms_verify_csrf()) {
        $message = 'La sesión venció. Recarga la página e inténtalo de nuevo.';
    } elseif ($configKey === '' || str_starts_with($configKey, 'CAMBIA-') || !hash_equals($configKey, $submittedKey)) {
        $message = 'La clave inicial no coincide con config.local.php.';
    } elseif ($name === '' || cms_length($name) > 120 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $message = 'Completa un nombre y un correo válidos.';
    } elseif (strlen($password) < 12) {
        $message = 'Crea una contraseña de al menos 12 caracteres.';
    } elseif (!hash_equals($password, $confirm)) {
        $message = 'Las contraseñas no coinciden.';
    } else {
        try {
            $statement = cms_db()->prepare('INSERT INTO admins (email, display_name, password_hash) VALUES (:email, :name, :hash)');
            $statement->execute(['email' => $email, 'name' => $name, 'hash' => password_hash($password, PASSWORD_DEFAULT)]);
            $created = true;
            $message = 'Cuenta creada. Borra setup_key de config.local.php y luego inicia sesión en /login.';
        } catch (Throwable $error) {
            error_log('DermoApp CMS setup: ' . $error->getMessage());
            $message = 'No se pudo crear la cuenta. Verifica la tabla admins y que el correo no exista.';
        }
    }
}

if ($adminCount > 0) $message = 'El panel ya tiene una cuenta administradora. Esta configuración inicial está cerrada.';
$csrf = htmlspecialchars(cms_csrf_token(), ENT_QUOTES, 'UTF-8');
?>
<!doctype html>
<html lang="es"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>Configuración inicial · DermoApp</title><link rel="stylesheet" href="/admin/admin.css" /></head>
<body class="login-page"><main class="login-card setup-card"><a class="login-brand" href="/"><img src="/assets/logo-dermoapp.png" alt="" /><span>Dermo<strong>App</strong></span></a><p class="login-eyebrow">CONFIGURACIÓN ÚNICA</p><h1>Crear administrador</h1>
<?php if ($message !== ''): ?><p class="<?= $created ? 'form-success' : 'form-error' ?>" role="status"><?= htmlspecialchars($message, ENT_QUOTES, 'UTF-8') ?></p><?php endif; ?>
<?php if ($adminCount === 0 && !$created): ?>
<form method="post" action="/setup-admin.php" autocomplete="off"><input type="hidden" name="csrf_token" value="<?= $csrf ?>" /><label for="setup_key">Clave inicial de config.local.php</label><input id="setup_key" name="setup_key" type="password" required /><label for="display_name">Nombre</label><input id="display_name" name="display_name" maxlength="120" required /><label for="email">Correo administrador</label><input id="email" name="email" type="email" maxlength="190" required /><label for="password">Contraseña (mínimo 12 caracteres)</label><input id="password" name="password" type="password" minlength="12" required /><label for="confirm_password">Repite la contraseña</label><input id="confirm_password" name="confirm_password" type="password" minlength="12" required /><button class="primary-button" type="submit">Crear cuenta segura <span aria-hidden="true">→</span></button></form>
<?php endif; ?><a class="back-link" href="/login">Ir al inicio de sesión</a></main></body></html>
