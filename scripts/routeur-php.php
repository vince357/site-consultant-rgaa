<?php
// Routeur du serveur PHP intégré (php -S), pour le développement et les tests :
// reproduit les règles du .htaccess utilisé chez LWS (Apache).
$chemin = urldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '/');
$racine = $_SERVER['DOCUMENT_ROOT'];

// Dossier privé : jamais accessible depuis le Web.
if (str_starts_with($chemin, '/prive/') || str_contains($chemin, '/.')) {
    http_response_code(403);
    exit('Accès interdit');
}
// Dossier : index.php, puis index.html.
if (str_ends_with($chemin, '/')) {
    foreach (['index.php', 'index.html'] as $index) {
        if (is_file($racine . $chemin . $index)) {
            if ($index === 'index.php') {
                chdir($racine . $chemin);
                require $racine . $chemin . $index;
                return true;
            }
            return false; // Fichier statique servi par php -S.
        }
    }
}
if (is_file($racine . $chemin)) {
    return false;
}
// Page d'erreur personnalisée.
http_response_code(404);
readfile($racine . '/404.html');
