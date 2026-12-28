<?php

return [

    /*
    | Accueil 3D. false = ancien accueil : revenir en arrière ne demande que de changer ACCUEIL_3D.
    */
    'accueil_3d' => (bool) env('ACCUEIL_3D', false),

    /*
    | Logos clients de l'accueil 3D (public/images/clients), dans l'ordre de l'accueil actuel (resources/js/app.js).
    */
    'logos_clients' => [
        'biofar.png' => 'Biofar',
        'mercedes.png' => 'Mercedes',
        'bridge-bank.png' => 'Bridge Bank',
        'suzuki.png' => 'Suzuki',
        'nsia.png' => 'NSIA',
        'total-energie.png' => 'Total Énergie',
        'yamaha.png' => 'Yamaha',
        'toyota.png' => 'Toyota CI',
        'mitsubishi.png' => 'Mitsubishi',
        'bad.png' => 'BAD',
        'ecobank.png' => 'Ecobank',
        'bni.png' => 'BNI',
        'nhood.png' => 'nhood',
        'logo-air-civ.png' => "Air Côte d'Ivoire",
        'sunu.png' => 'Sunu Assurance',
        'techno.jpg' => 'Techno',
        'lavachequirit.jpg' => 'La vache qui rit',
        'loreal.png' => "L'oreal",
        'PROPARCO.png' => 'Proparco',
        'robank.jpeg' => 'Robank',
        'sangel.jpeg' => 'Sans Gel',
        'Kiabi.jpg' => 'Kiabi',
        'tv5.jpeg' => 'Tv5 Monde',
        'yango.png' => 'Yango',
    ],

];
