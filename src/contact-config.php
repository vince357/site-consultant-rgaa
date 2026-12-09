<?php
/**
 * Réglages du formulaire de contact (voir contact.php).
 * À adapter avant la mise en ligne.
 */
return [
    // Adresse qui reçoit les messages du formulaire.
    'destinataire' => 'contact@exemple.fr',

    // Adresse d'expédition : doit appartenir au domaine du site (SPF/DKIM),
    // sinon les messages risquent d'être classés en indésirables.
    // La réponse partira vers la personne grâce à l'en-tête Reply-To.
    'expediteur' => 'Site web <no-reply@exemple.fr>',
];
