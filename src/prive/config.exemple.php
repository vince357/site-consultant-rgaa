<?php
// Modèle de configuration du formulaire de contact.
// Copier ce fichier en « config.php » (dans ce même dossier) et l'adapter.
// config.php n'est jamais versionné (dépôt public) : en production, il est
// écrit par le workflow de déploiement à partir des secrets GitHub.
return [
    // « courriel » : envoi avec la fonction mail() de PHP (hébergement LWS) ;
    // « fichier »  : enregistrement dans prive/messages/ (développement local).
    'mode' => 'fichier',

    // Adresse qui reçoit les messages.
    'destinataire' => 'vous@exemple.fr',

    // Adresse d'expédition : elle doit appartenir au domaine hébergé chez LWS
    // (par exemple contact@votre-domaine.fr), sinon le courriel risque d'être
    // refusé ou classé en indésirable. La personne qui écrit est mise en Reply-To.
    'expediteur' => 'site@exemple.fr',

    // Clé secrète qui sert à anonymiser les adresses IP (limite d'envois) : longue chaîne aléatoire,
    // par exemple : php -r 'echo bin2hex(random_bytes(32)), "\n";'
    'secret' => 'a-remplacer-par-une-longue-chaine-aleatoire',
];
