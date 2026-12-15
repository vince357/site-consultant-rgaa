<?php
// Seul fichier PHP public du site : reçoit l'envoi du formulaire de la page
// statique /contact/ (voir prive/contact.php).
require __DIR__ . '/../prive/contact.php';
(new FormulaireContact())->traiter(__DIR__ . '/index.html');
