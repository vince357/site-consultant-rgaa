<?php
/**
 * Traitement du formulaire de contact.
 *
 * Seul fichier dynamique d'un site par ailleurs statique : il reçoit le
 * formulaire de /contact/, le valide et l'envoie par courriel avec mail().
 * - Requête « Accept: application/json » (envoi en JavaScript) : réponse JSON.
 * - Sinon (envoi classique, sans JavaScript) : redirection vers
 *   /contact/merci/ ou /contact/erreur/.
 *
 * Réglages : contact-config.php (adresse de destination, expéditeur).
 */

declare(strict_types=1);

$config = require __DIR__ . '/contact-config.php';

$veutJson = str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json');

function repondre(bool $ok, array $erreurs = [], string $message = '', int $code = 200): never
{
    global $veutJson;
    if ($veutJson) {
        http_response_code($code);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $ok, 'erreurs' => $erreurs ?: null, 'message' => $message], JSON_UNESCAPED_UNICODE);
    } else {
        header('Location: ' . ($ok ? '/contact/merci/' : '/contact/erreur/'), true, 303);
    }
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    repondre(false, [], 'Méthode non autorisée.', 405);
}

/** Texte d'une ligne : sans retours à la ligne (évite l'injection d'en-têtes). */
function ligne(string $cle, int $max = 200): string
{
    $valeur = trim((string) ($_POST[$cle] ?? ''));
    $valeur = preg_replace('/[\r\n\t]+/', ' ', $valeur) ?? '';
    return mb_substr($valeur, 0, $max);
}

$nom          = ligne('nom');
$courriel     = ligne('courriel');
$organisation = ligne('organisation');
$objet        = ligne('objet');
$message      = mb_substr(trim((string) ($_POST['message'] ?? '')), 0, 5000);

// Anti-spam discret, sans CAPTCHA (souvent inaccessible) :
// champ piège invisible, et délai minimal quand l'horodatage JavaScript est présent.
$horodatage = (int) ($_POST['horodatage'] ?? 0);
$tropRapide = $horodatage > 0 && (microtime(true) * 1000 - $horodatage) < 3000;
if (($_POST['site_web'] ?? '') !== '' || $tropRapide) {
    // On répond « succès » pour ne pas renseigner les robots.
    repondre(true);
}

$objetsAutorises = ['Audit RGAA', 'Accompagnement', 'Formation ou sensibilisation', 'Autre demande'];
if (!in_array($objet, $objetsAutorises, true)) {
    $objet = 'Autre demande';
}

$erreurs = [];
if ($nom === '') {
    $erreurs['nom'] = 'Renseignez le champ « Nom ».';
}
if ($courriel === '') {
    $erreurs['courriel'] = 'Renseignez le champ « Adresse électronique ».';
} elseif (!filter_var($courriel, FILTER_VALIDATE_EMAIL)) {
    $erreurs['courriel'] = 'Saisissez une adresse électronique valide, par exemple nom@domaine.fr.';
}
if ($message === '') {
    $erreurs['message'] = 'Renseignez le champ « Message ».';
}
if ($erreurs) {
    repondre(false, $erreurs, '', 422);
}

$sujet = '[Site] ' . $objet . ' – ' . $nom;
$corps = "Nom : {$nom}\n"
       . "Adresse électronique : {$courriel}\n"
       . 'Organisation : ' . ($organisation !== '' ? $organisation : 'non précisée') . "\n"
       . "Objet : {$objet}\n\n"
       . "{$message}\n";

$entetes = [
    'From'                      => $config['expediteur'],
    'Reply-To'                  => $courriel,
    'Content-Type'              => 'text/plain; charset=UTF-8',
    'Content-Transfer-Encoding' => '8bit',
    'X-Mailer'                  => 'Formulaire de contact',
];

$envoye = mail(
    $config['destinataire'],
    mb_encode_mimeheader($sujet, 'UTF-8'),
    $corps,
    $entetes
);

if (!$envoye) {
    error_log('Formulaire de contact : échec de mail().');
    repondre(false, [], "Le message n'a pas pu être envoyé. Réessayez plus tard ou écrivez directement par courriel.", 500);
}

repondre(true);
