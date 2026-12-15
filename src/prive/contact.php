<?php
// Traitement du formulaire de contact, côté serveur.
//
// La page /contact/ est du HTML statique (générée par Eleventy). Seul l'envoi
// est traité en PHP, par contact/envoi.php, qui appelle ce fichier :
//   - si tout est correct : envoi du message puis redirection vers
//     /contact/merci/ (motif Post/Redirect/Get) ;
//   - sinon : la page statique contact/index.html est renvoyée, complétée des
//     valeurs saisies, de chaque erreur reliée à son champ (aria-invalid,
//     aria-describedby) et d'un récapitulatif avec des liens vers les champs.
//
// Messages d'erreur (critère RGAA 11.11) : l'erreur, puis le format attendu
// et un exemple, mot pour mot comme dans la validation JavaScript
// (assets/js/formulaire-contact.js).
//
// Anti-spam, sans cookie ni service tiers :
//   - champ piège invisible (« site_internet ») : un robot qui le remplit est
//     redirigé comme si l'envoi avait réussi, sans que rien soit envoyé ;
//   - au plus 5 envois par heure et par adresse IP (stockée sous forme d'empreinte) ;
//   - au plus 3 liens dans le message.

declare(strict_types=1);

final class FormulaireContact
{
    public const OBJETS = ['Audit RGAA', 'Accompagnement', 'Autre demande'];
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

    /** Point d'entrée : traite l'envoi, puis redirige ou renvoie la page avec les erreurs. */
    public function traiter(string $page): void
    {
        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
            $this->rediriger('./');
        }
        foreach (array_keys($this->valeurs) as $nom) {
            $valeur = $_POST[$nom] ?? '';
            $this->valeurs[$nom] = is_string($valeur) ? $this->nettoyer($valeur, $nom === 'message') : '';
        }
        // Robot probable (champ piège rempli) : on fait comme si tout s'était
        // bien passé, sans rien envoyer.
        if (($_POST['site_internet'] ?? '') !== '') {
            $this->rediriger('merci/');
        }

        $this->valider();
        if (!$this->erreurs) {
            if (!$this->limiteRespectee()) {
                $this->erreurGenerale = "Trop de messages ont été envoyés depuis votre connexion au cours de la dernière heure. Réessayez plus tard ou écrivez directement par courriel.";
            } elseif (!$this->envoyer()) {
                $this->erreurGenerale = "Le message n'a pas pu être envoyé à cause d'un problème technique. Vos informations ont été conservées : réessayez dans quelques minutes.";
            } else {
                $this->rediriger('merci/');
            }
        }

        $html = @file_get_contents($page);
        if ($html === false) {
            http_response_code(500);
            exit('Page de contact introuvable.');
        }
        header('Content-Type: text/html; charset=UTF-8');
        echo $this->completerPage($html);
        exit;
    }

    // --- Page renvoyée en cas d'erreur ----------------------------------------

    /** Complète la page statique : titre, récapitulatif, valeurs, erreurs. */
    private function completerPage(string $html): string
    {
        // Le titre de la page signale l'erreur (critère RGAA 8.6).
        $nombre = count($this->erreurs);
        $prefixe = $nombre > 1 ? "$nombre erreurs – " : 'Erreur – ';
        $html = preg_replace('~<title>~', '<title>' . $this->echapper($prefixe), $html, 1);

        // Récapitulatif : visible, avec titre et liste des erreurs.
        $html = preg_replace_callback(
            '~(<div[^>]*data-recapitulatif-erreurs[^>]*?)\s+hidden(\s*>).*?</div>~s',
            fn (array $m) => $m[1] . $m[2] . $this->recapitulatif() . '</div>',
            $html,
            1
        );

        foreach (self::CHAMPS as $nom => $champ) {
            $id = $champ['id'];
            $valeur = $this->echapper($this->valeurs[$nom]);
            $invalide = isset($this->erreurs[$nom]) ? ' aria-invalid="true"' : '';
            // Champ (input) : valeur et état invalide.
            $html = preg_replace_callback(
                '~<input([^>]*\sid="' . $id . '"[^>]*)>~',
                fn (array $m) => '<input' . $m[1] . ' value="' . $valeur . '"' . $invalide . '>',
                $html,
                1
            );
            // Zone de texte : contenu et état invalide.
            $html = preg_replace_callback(
                '~<textarea([^>]*\sid="' . $id . '"[^>]*)></textarea>~',
                fn (array $m) => '<textarea' . $m[1] . $invalide . '>' . $valeur . '</textarea>',
                $html,
                1
            );
            // Liste déroulante : option choisie et état invalide.
            $html = preg_replace_callback(
                '~<select([^>]*\sid="' . $id . '"[^>]*)>(.*?)</select>~s',
                function (array $m) use ($nom, $invalide) {
                    $options = preg_replace_callback(
                        '~<option value="([^"]*)"~',
                        fn (array $o) => $o[0] . (html_entity_decode($o[1], ENT_QUOTES | ENT_HTML5, 'UTF-8') === $this->valeurs[$nom] ? ' selected' : ''),
                        $m[2]
                    );
                    return '<select' . $m[1] . $invalide . '>' . $options . '</select>';
                },
                $html,
                1
            );
            // Message d'erreur du champ.
            if (isset($this->erreurs[$nom])) {
                $message = $this->echapper($this->erreurs[$nom]);
                $html = preg_replace_callback(
                    '~<p id="' . $id . '-erreur"([^>]*?)\s+hidden>\s*</p>~',
                    fn (array $m) => '<p id="' . $id . '-erreur"' . $m[1] . '>' . $message . '</p>',
                    $html,
                    1
                );
            }
        }
        return $html;
    }

    /** Contenu du récapitulatif des erreurs : titre puis liste de liens vers les champs. */
    private function recapitulatif(): string
    {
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

    /** Redirection relative à /contact/ : fonctionne aussi dans un sous-dossier. */
    private function rediriger(string $adresse): never
    {
        header('Location: ' . $adresse, true, 303);
        exit;
    }

    private function echapper(string $texte): string
    {
        return htmlspecialchars($texte, ENT_QUOTES | ENT_HTML5, 'UTF-8');
    }
}
