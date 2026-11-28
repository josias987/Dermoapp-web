<?php
declare(strict_types=1);

// Copia este archivo como config.local.php y escribe los datos de tu MySQL.
// No subas config.local.php al repositorio.
return [
    'db' => [
        'host' => '127.0.0.1',
        'port' => 3306,
        'database' => 'dermoapp_web',
        'username' => 'root',
        'password' => '',
        'charset' => 'utf8mb4',
    ],
    // Genera una clave larga aleatoria para crear la primera cuenta y luego bórrala.
    'setup_key' => 'CAMBIA-POR-UNA-CLAVE-ALEATORIA-LARGA-Y-BORRALA-DESPUES',
];
