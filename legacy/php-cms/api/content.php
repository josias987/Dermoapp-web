<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/config.php';

function cms_store_value(string $key, string $value): void
{
    $query = cms_db()->prepare(
        'INSERT INTO site_content (content_key, content_value) VALUES (:key, :value) '
        . 'ON DUPLICATE KEY UPDATE content_value = VALUES(content_value)'
    );
    $query->execute(['key' => $key, 'value' => $value]);
}

function cms_allowed_video(string $value): bool
{
    if ($value === '') return true;
    if (!filter_var($value, FILTER_VALIDATE_URL)) return false;
    $parts = parse_url($value);
    if (($parts['scheme'] ?? '') !== 'https') return false;
    $host = strtolower($parts['host'] ?? '');
    if (in_array($host, ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'www.youtube-nocookie.com'], true)) return true;
    return preg_match('/\.mp4$/i', $parts['path'] ?? '') === 1;
}

try {
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    $mode = $_GET['mode'] ?? 'public';

    if ($method === 'GET' && $mode === 'public') {
        cms_json(['content' => cms_values()]);
    }

    if (!cms_is_admin()) cms_json(['error' => 'Inicia sesión para continuar.'], 401);

    if ($method === 'GET' && $mode === 'admin') {
        cms_json([
            'groups' => cms_schema(),
            'content' => cms_values(),
            'csrf' => cms_csrf_token(),
        ]);
    }

    if ($method !== 'POST') cms_json(['error' => 'Método no permitido.'], 405);
    if (!cms_verify_csrf()) cms_json(['error' => 'La sesión caducó. Recarga e inténtalo de nuevo.'], 403);

    if ($mode === 'save') {
        $payload = json_decode(file_get_contents('php://input') ?: '', true);
        if (!is_array($payload) || !isset($payload['content']) || !is_array($payload['content'])) {
            cms_json(['error' => 'El contenido recibido no es válido.'], 400);
        }

        $fields = cms_fields();
        $update = cms_db()->prepare(
            'INSERT INTO site_content (content_key, content_value) VALUES (:key, :value) '
            . 'ON DUPLICATE KEY UPDATE content_value = VALUES(content_value)'
        );
        cms_db()->beginTransaction();
        try {
            foreach ($payload['content'] as $key => $rawValue) {
                if (!isset($fields[$key]) || !is_string($rawValue)) continue;
                $field = $fields[$key];
                $value = trim(strip_tags($rawValue));
                if (cms_length($value) > 6000) {
                    throw new InvalidArgumentException('Uno de los textos supera el máximo de 6000 caracteres.');
                }
                if ($field['type'] === 'video' && !cms_allowed_video($value)) {
                    throw new InvalidArgumentException('El video debe ser un enlace HTTPS de YouTube o un archivo MP4.');
                }
                if ($field['type'] === 'image') {
                    if (str_contains($value, '..') || !preg_match('/^assets\/[a-zA-Z0-9_./-]+\.(png|jpe?g|webp)$/i', $value)) {
                        throw new InvalidArgumentException('La ruta de una imagen no es válida. Usa el botón para subirla.');
                    }
                }
                $update->execute(['key' => $key, 'value' => $value]);
            }
            cms_db()->commit();
        } catch (Throwable $error) {
            if (cms_db()->inTransaction()) cms_db()->rollBack();
            throw $error;
        }
        cms_json(['message' => 'Cambios guardados.']);
    }

    if ($mode === 'upload') {
        $key = $_POST['key'] ?? '';
        $field = cms_fields()[$key] ?? null;
        if (!$field || $field['type'] !== 'image') cms_json(['error' => 'El campo de imagen no es válido.'], 400);
        $file = $_FILES['image'] ?? null;
        if (!$file || $file['error'] !== UPLOAD_ERR_OK) cms_json(['error' => 'Selecciona una imagen válida.'], 400);
        if ($file['size'] > 8 * 1024 * 1024) cms_json(['error' => 'La imagen debe pesar menos de 8 MB.'], 413);

        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->file($file['tmp_name']);
        $extensions = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
        if (!isset($extensions[$mime]) || @getimagesize($file['tmp_name']) === false) {
            cms_json(['error' => 'Formato no admitido. Usa JPG, PNG o WebP.'], 415);
        }

        $uploadDir = dirname(__DIR__) . '/assets/uploads';
        if (!is_dir($uploadDir) && !mkdir($uploadDir, 0755, true) && !is_dir($uploadDir)) {
            cms_json(['error' => 'No se pudo preparar la carpeta de imágenes.'], 500);
        }
        $filename = bin2hex(random_bytes(16)) . '.' . $extensions[$mime];
        if (!move_uploaded_file($file['tmp_name'], $uploadDir . '/' . $filename)) {
            cms_json(['error' => 'No se pudo guardar la imagen. Revisa permisos de assets/uploads.'], 500);
        }
        $path = 'assets/uploads/' . $filename;
        cms_store_value($key, $path);
        cms_json(['message' => 'Imagen subida.', 'path' => $path]);
    }

    cms_json(['error' => 'Acción desconocida.'], 404);
} catch (InvalidArgumentException $error) {
    cms_json(['error' => $error->getMessage()], 400);
} catch (Throwable $error) {
    error_log('DermoApp CMS: ' . $error->getMessage());
    cms_json(['error' => 'No se pudo completar la operación. Verifica la conexión MySQL y vuelve a intentarlo.'], 500);
}
