<?php
// Traitement du formulaire de contact, côté serveur.
//
// La page /contact/ (contact/index.php, générée par Eleventy) inclut ce fichier
// avant tout affichage :
//   - en GET : formulaire vide ;
//   - en POST : validation ; si tout est correct, envoi du message puis
//     redirection vers /contact/merci/ (motif Post/Redirect/Get) ; sinon, la
//     page est réaffichée avec les valeurs saisies, chaque erreur reliée à son
//     champ et un récapitulatif avec des liens vers les champs.
//
// Messages d'erreur (critère RGAA 11.11) : l'erreur, puis le format attendu
// et un exemple, mot pour mot comme dans la validation JavaScript
// (assets/js/formulaire-contact.js).
//
// Anti-spam, sans cookie ni service tiers :
//   - champ piège invisible (« site_internet ») ;
//   - jeton signé (HMAC) portant l'heure d'affichage : un envoi en moins de
//     3 secondes est ignoré, un jeton de plus de 2 heures est refusé ;
//   - au plus 5 envois par heure et par adresse IP (stockée sous forme d'empreinte) ;
//   - au plus 3 liens dans le message.

declare(strict_types=1);

final class FormulaireContact
{
    public const OBJETS = ['Audit RGAA', 'Accompagnement', 'Autre demande'];
    private const DELAI_MIN = 3;          // secondes
    private const DELAI_MAX = 7200;       // secondes
    private const ENVOIS_PAR_HEURE = 5;
    private const LIENS_MAX = 3;

    /** Description des champs : libellé, obligatoire, longueur maximale, format, exemple. */
    private const CHAMPS = [
        'nom' => ['id' => 'nom', 'libelle' => 'Nom', 'obligatoire' => true, 'max' => 200,
            'format' => 'prénom et nom', 'exemple' => 'Marie Dupont'],
        'email' => ['id' => 'courriel', 'libelle' => 'Adresse électronique', 'obligatoire' => true, 'max' => 200,
            'format' => 'nom@domaine.fr', 'exemple' => 'marie.dupont@example.org'],
        'organisation' => ['id' => 'organisation', 'libelle' => 'Organisation', 'obligatoire' => false, 'max' => 200,
            'format' => 'texte libre, 200 caractères au maximum', 'exemple' => 'Mairie de Rennes'],
        'objet' => ['id' => 'objet', 'libelle' => 'Objet de la demande', 'obligatoire' => false, 'max' => 50,
            'format' => 'une des propositions de la liste', 'exemple' => 'Audit RGAA'],
        'message' => ['id' => 'message', 'libelle' => 'Message', 'obligatoire' => true, 'max' => 5000,
            'format' => 'texte libre, 5 000 caractères au maximum',
            'exemple' => "Bonjour, je souhaite un devis pour l'audit RGAA de notre site"],
    ];

    /** @var array<string,string> */
    private array $valeurs = ['nom' => '', 'email' => '', 'organisation' => '', 'objet' => 'Audit RGAA', 'message' => ''];
    /** @var array<string,string> erreurs par nom de champ */
    private array $erreurs = [];
    private ?string $erreurGenerale = null;
    private array $config;
    private string $dossier;

    public function __construct()
    {
        date_default_timezone_set('Europe/Paris');
        // Dossier des messages enregistrés et des compteurs d'envois.
        $this->dossier = getenv('CONTACT_TMP') ?: __DIR__;
        $fichier = __DIR__ . '/config.php';
        $config = is_file($fichier) ? require $fichier : [];
        $this->config = array_merge([
            'mode' => 'fichier',
            'destinataire' => '',
            'expediteur' => '',
            // Sans configuration (développement local), clé propre à cette copie du site.
            'secret' => hash('sha256', __DIR__ . php_uname()),
        ], is_array($config) ? $config : []);
        // Réglages réservés aux tests automatisés (scripts/serveur.js).
        if (getenv('CONTACT_MODE')) {
            $this->config['mode'] = getenv('CONTACT_MODE');
        }
    }

    /** Point d'entrée : à appeler avant tout affichage. */
    public function traiter(): void
    {
        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
            return;
        }
        foreach (array_keys($this->valeurs) as $nom) {
            $valeur = $_POST[$nom] ?? '';
            $this->valeurs[$nom] = is_string($valeur) ? $this->nettoyer($valeur, $nom === 'message') : '';
        }

        // Robot probable (champ piège rempli, envoi trop rapide) : on fait
        // comme si tout s'était bien passé, sans rien envoyer.
        $piege = $_POST['site_internet'] ?? '';
        $age = $this->ageJeton(is_string($_POST['jeton'] ?? null) ? $_POST['jeton'] : '');
        if ($piege !== '' || ($age !== null && $age < $this->delaiMin())) {
            $this->rediriger();
        }

        $this->valider();
        if ($age === null || $age > self::DELAI_MAX) {
            $this->erreurGenerale = "La page est restée ouverte trop longtemps ou n'a pas pu être vérifiée. Vos informations ont été conservées : relisez-les puis renvoyez le formulaire.";
            return;
        }
        if ($this->erreurs) {
            return;
        }
        if (!$this->limiteRespectee()) {
            $this->erreurGenerale = "Trop de messages ont été envoyés depuis votre connexion au cours de la dernière heure. Réessayez plus tard ou écrivez directement par courriel.";
            return;
        }
        if (!$this->envoyer()) {
            $this->erreurGenerale = "Le message n'a pas pu être envoyé à cause d'un problème technique. Vos informations ont été conservées : réessayez dans quelques minutes.";
            return;
        }
        $this->rediriger();
    }

    // --- Affichage (appelé depuis le gabarit) ------------------------------

    public function aDesErreurs(): bool
    {
        return $this->erreurs !== [] || $this->erreurGenerale !== null;
    }

    public function valeur(string $nom): string
    {
        return $this->echapper($this->valeurs[$nom] ?? '');
    }

    public function selectionne(string $nom, string $option): string
    {
        return ($this->valeurs[$nom] ?? '') === $option ? ' selected' : '';
    }

    /** Attribut aria-invalid pour un champ en erreur. */
    public function invalide(string $nom): string
    {
        return isset($this->erreurs[$nom]) ? ' aria-invalid="true"' : '';
    }

    public function erreur(string $nom): string
    {
        return $this->echapper($this->erreurs[$nom] ?? '');
    }

    /** Attribut hidden tant qu'il n'y a pas d'erreur à afficher. */
    public function masque(?string $nom = null): string
    {
        $visible = $nom === null ? $this->aDesErreurs() : isset($this->erreurs[$nom]);
        return $visible ? '' : ' hidden';
    }

    /** Contenu du récapitulatif des erreurs : titre puis liste de liens vers les champs. */
    public function recapitulatif(): string
    {
        if (!$this->aDesErreurs()) {
            // Gabarit vide, rempli par la validation JavaScript.
            return '<h2 id="titre-erreurs" tabindex="-1">Le formulaire contient des erreurs</h2><ul></ul>';
        }
        $nombre = count($this->erreurs);
        if ($this->erreurGenerale !== null && $nombre === 0) {
            return '<h2 id="titre-erreurs" tabindex="-1">Le message n\'a pas été envoyé</h2><ul><li>' . $this->echapper($this->erreurGenerale) . '</li></ul>';
        }
        $titre = $nombre > 1 ? "Le formulaire contient $nombre erreurs" : 'Le formulaire contient 1 erreur';
        $html = '<h2 id="titre-erreurs" tabindex="-1">' . ($nombre ? $titre : 'Le formulaire contient des erreurs') . '</h2><ul>';
        if ($this->erreurGenerale !== null) {
            $html .= '<li>' . $this->echapper($this->erreurGenerale) . '</li>';
        }
        foreach ($this->erreurs as $nom => $message) {
            $html .= '<li><a href="#' . self::CHAMPS[$nom]['id'] . '">' . $this->echapper($message) . '</a></li>';
        }
        return $html . '</ul>';
    }

    /** Préfixe du titre de la page (critère RGAA 8.6 : titre pertinent). */
    public function prefixeTitre(): string
    {
        if (!$this->aDesErreurs()) {
            return '';
        }
        $nombre = count($this->erreurs);
        return $nombre > 1 ? "$nombre erreurs – " : 'Erreur – ';
    }

    /** Jeton anti-robots : heure d'affichage signée. */
    public function jeton(): string
    {
        $heure = (string) time();
        return $heure . '.' . hash_hmac('sha256', $heure, (string) $this->config['secret']);
    }

    // --- Validation ---------------------------------------------------------

    private function valider(): void
    {
        foreach (self::CHAMPS as $nom => $champ) {
            $valeur = $this->valeurs[$nom];
            $suite = " Format attendu : {$champ['format']}. Exemple : {$champ['exemple']}.";
            if ($valeur === '') {
                if ($champ['obligatoire']) {
                    $this->erreurs[$nom] = "Le champ « {$champ['libelle']} » est obligatoire et n'est pas renseigné." . $suite;
                }
                continue;
            }
            if (mb_strlen($valeur) > $champ['max']) {
                $this->erreurs[$nom] = "Le champ « {$champ['libelle']} » est trop long." . $suite;
            } elseif ($nom === 'email' && filter_var($valeur, FILTER_VALIDATE_EMAIL) === false) {
                $this->erreurs[$nom] = "L'adresse électronique saisie n'est pas valide." . $suite;
            } elseif ($nom === 'objet' && !in_array($valeur, self::OBJETS, true)) {
                $this->erreurs[$nom] = "L'objet choisi ne fait pas partie de la liste." . $suite;
            } elseif ($nom === 'message' && preg_match_all('~https?://|www\.~i', $valeur) > self::LIENS_MAX) {
                $this->erreurs[$nom] = 'Le message contient plus de ' . self::LIENS_MAX . ' liens. Format attendu : texte libre, avec 3 liens au maximum. Exemple : Bonjour, je souhaite un devis pour l\'audit de https://www.example.org.';
            }
        }
    }

    /** Supprime les caractères de contrôle (et les retours à la ligne, sauf dans le message). */
    private function nettoyer(string $valeur, bool $multiligne): string
    {
        $valeur = mb_convert_encoding($valeur, 'UTF-8', 'UTF-8');
        $valeur = str_replace("\r\n", "\n", $valeur);
        $motif = $multiligne ? '/[\x00-\x09\x0B-\x1F\x7F]/u' : '/[\x00-\x1F\x7F]/u';
        return trim((string) preg_replace($motif, '', $valeur));
    }

    private function ageJeton(string $jeton): ?int
    {
        if (!preg_match('/^(\d{10})\.([a-f0-9]{64})$/', $jeton, $m)) {
            return null;
        }
        $attendu = hash_hmac('sha256', $m[1], (string) $this->config['secret']);
        return hash_equals($attendu, $m[2]) ? time() - (int) $m[1] : null;
    }

    private function delaiMin(): int
    {
        $test = getenv('CONTACT_DELAI_MIN');
        return $test !== false ? (int) $test : self::DELAI_MIN;
    }

    private function limiteRespectee(): bool
    {
        $dossier = $this->dossier . '/limites';
        if (!is_dir($dossier) && !@mkdir($dossier, 0700, true)) {
            return true; // Pas de stockage possible : on ne bloque personne.
        }
        $fichier = $dossier . '/' . hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? '', (string) $this->config['secret']);
        $maintenant = time();
        // Les compteurs de plus d'une heure sont supprimés (mentions légales).
        foreach (glob($dossier . '/*') ?: [] as $ancien) {
            if (filemtime($ancien) < $maintenant - 3600) {
                @unlink($ancien);
            }
        }
        $envois = is_file($fichier) ? array_map('intval', file($fichier, FILE_IGNORE_NEW_LINES) ?: []) : [];
        $envois = array_values(array_filter($envois, fn (int $t) => $t > $maintenant - 3600));
        if (count($envois) >= self::ENVOIS_PAR_HEURE) {
            return false;
        }
        $envois[] = $maintenant;
        @file_put_contents($fichier, implode("\n", $envois), LOCK_EX);
        return true;
    }

    // --- Envoi ----------------------------------------------------------------

    private function envoyer(): bool
    {
        $v = $this->valeurs;
        $corps = "Nouveau message depuis le formulaire de contact du site.\n\n"
            . "Nom : {$v['nom']}\n"
            . "Adresse électronique : {$v['email']}\n"
            . 'Organisation : ' . ($v['organisation'] !== '' ? $v['organisation'] : '(non renseignée)') . "\n"
            . "Objet : {$v['objet']}\n"
            . 'Date : ' . date('d/m/Y H:i') . "\n\n"
            . "Message :\n{$v['message']}\n";
        $sujet = "[Site] {$v['objet']} – {$v['nom']}";

        if ($this->config['mode'] === 'courriel') {
            $destinataire = (string) $this->config['destinataire'];
            $expediteur = (string) $this->config['expediteur'];
            if (!filter_var($destinataire, FILTER_VALIDATE_EMAIL) || !filter_var($expediteur, FILTER_VALIDATE_EMAIL)) {
                error_log('Formulaire de contact : destinataire ou expéditeur absent de prive/config.php');
                return false;
            }
            // Les valeurs d'en-tête ne contiennent aucun retour à la ligne
            // (nettoyer() et FILTER_VALIDATE_EMAIL) : pas d'injection d'en-têtes.
            $entetes = [
                'From' => mb_encode_mimeheader('Site web', 'UTF-8') . " <$expediteur>",
                'Reply-To' => $v['email'],
                'MIME-Version' => '1.0',
                'Content-Type' => 'text/plain; charset=UTF-8',
                'Content-Transfer-Encoding' => '8bit',
            ];
            return mail($destinataire, mb_encode_mimeheader($sujet, 'UTF-8'), $corps, $entetes, '-f' . $expediteur);
        }

        // Mode « fichier » : un fichier texte par jour dans prive/messages/.
        $dossier = $this->dossier . '/messages';
        if (!is_dir($dossier) && !@mkdir($dossier, 0700, true)) {
            return false;
        }
        $texte = str_repeat('=', 72) . "\nObjet : $sujet\n\n$corps\n";
        return file_put_contents($dossier . '/' . date('Y-m-d') . '.txt', $texte, FILE_APPEND | LOCK_EX) !== false;
    }

    private function rediriger(): never
    {
        header('Location: /contact/merci/', true, 303);
        exit;
    }

    private function echapper(string $texte): string
    {
        return htmlspecialchars($texte, ENT_QUOTES | ENT_HTML5, 'UTF-8');
    }
}
