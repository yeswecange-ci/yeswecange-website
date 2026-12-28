<?php

/*
| Textes de l'accueil 3D qui n'existent ni en base ni dans site.php.
| Ceux qui viennent de la maquette sont listés dans docs/refonte-3d/TEXTES-A-VALIDER.md.
*/
return [

    'passer' => 'Passer',
    'voir_3d' => 'Voir en 3D',
    'contenu' => 'Aller au contenu',
    'menu_principal' => 'Menu principal',
    'accueil_logo' => 'YesWeCange, accueil',

    'accroche' => 'Stratégie, publicité, data, contenu et technique : montez avec nous, on vous montre la route.',

    'agence' => [
        'titre' => 'Une agence 360°, pensée pour les réalités du marché africain',
        'texte' => "Beaucoup d'entreprises en Afrique francophone jonglent avec plusieurs prestataires spécialisés : un pour la publicité, un autre pour le site web, un troisième pour les réseaux sociaux. YesWeCange réunit ces expertises sous un même toit, avec une équipe qui comprend les usages locaux, la forte pénétration mobile, le poids de WhatsApp dans la relation client, la montée en puissance du paiement digital.",
    ],

    'chatbot' => [
        'titre' => 'Il est 23 h 42. Un client vous écrit.',
        'texte' => 'Votre boutique est fermée, votre assistant répond. Il renseigne, il qualifie la demande, et votre équipe reprend la main le matin.',
        'note' => 'Exemple de conversation.',
        'bouton' => 'Créer mon assistant',
        // [0 = client, 1 = assistant, message]
        'conversation' => [
            [0, 'Bonsoir, vous livrez à Cocody ?'],
            [1, 'Bonsoir ! Oui, dès demain matin. Quel article vous plaît ?'],
            [0, 'Le sac bleu. Je paie par mobile money.'],
            [1, 'C’est noté. Votre sac est réservé.'],
        ],
    ],

    // Mots dessinés dans la scène
    'scene' => [
        'marque' => 'Votre marque',
        'acheter' => 'Acheter',
        'boutique' => 'Votre boutique',
        'assistant' => 'Assistant en ligne',
        'message' => 'Message',
    ],

    // Clés = nom français en base, sans accents ni espaces
    'canaux' => [
        'chaine-whatsapp' => 'Vos nouveautés arrivent directement chez ceux qui vous suivent.',
        'assistant-web' => 'Chaque visiteur de votre site est accueilli et orienté.',
        'messenger' => 'Les messages de votre page Facebook trouvent une réponse.',
        'call-sms-bot' => 'Vous touchez aussi les clients qui n’ont pas internet.',
        'data-mining' => 'Ce que vos clients demandent alimente vos données.',
        'gamification' => 'Des jeux concours qui donnent envie de revenir.',
    ],

    'chiffres' => [
        'projets-livres' => 'Des marques accompagnées en Afrique et en Europe.',
        'continents' => 'Une seule équipe, entre Abidjan et Paris.',
        'de-clients-fideles' => 'Ils ne repartent pas ailleurs.',
    ],

    'certifications' => [
        'facebook' => 'Vos campagnes Facebook et Instagram entre des mains reconnues.',
        'google' => 'Vos annonces Google suivies par un partenaire certifié.',
        'tiktok' => 'Votre marque à l’aise dans les formats courts.',
        'fdfp' => 'Des formations pour vos équipes, dans un cadre reconnu.',
    ],

    'agences' => [
        'presence' => 'Et une présence à',
        'et' => 'et à',
        'texte' => 'La rigueur du marketing européen, l’énergie des marchés africains.',
        'bouton' => 'Discuter de mon projet',
        'plan' => 'Voir le plan',
    ],

    'ailleurs' => 'Ailleurs',

    'expertises' => [
        'whatsapp-business-api' => ['WhatsApp Business API', 'On automatise la conversation 24/7 et on transforme WhatsApp en canal de vente.'],
        'growth-performance-marketing-afrique' => ['Growth & Performance Marketing', 'Tests rapides, données et canaux d’acquisition qui convertissent.'],
        'seo-geo-aeo' => ['SEO, GEO & AEO', 'Visible sur Google et cité par les IA génératives (ChatGPT, Claude, Perplexity).'],
        'ia-marketing-automatisation' => ['IA Marketing & Automatisation', 'Automatisez leads, contenu et reporting sans perdre en personnalisation.'],
        'google-ads-meta-ads-afrique' => ['Google Ads & Meta Ads', 'Campagnes Google Ads et Meta Ads pilotées par la donnée.'],
        'tracking-data-ga4-gtm' => ['Tracking, Data & GTM/GA4', 'Tracking server-side et GA4 pour des données fiables et conformes RGPD.'],
    ],

    'genres' => [
        'chatbots' => 'Chatbots',
        'communication' => 'Communication',
        'social' => 'Social Media',
        'branding' => 'Branding',
        'publicite' => 'Publicité',
    ],

    'liens' => [
        'apropos' => 'Découvrir l’agence',
        'realisations' => 'Voir toutes nos réalisations',
        'certifications' => 'Voir nos certifications',
        'blog' => 'Voir tous les articles',
        'faq' => 'Voir toutes les questions',
        'contact' => 'Ouvrir la page contact',
        'lire' => 'Lire l’article',
    ],

    'blog' => 'Nos derniers articles',
    'faq_titre' => 'Questions fréquentes',
    'defile' => 'Réalisations, liste à faire défiler',
    'etoiles' => '5 étoiles sur 5',

    'formulaire' => [
        'facultatif' => '(facultatif)',
        'service' => 'Service souhaité',
        'service_vide' => 'Je ne sais pas encore',
        'services' => [
            'Stratégie digitale' => 'Stratégie digitale',
            'Social Media & Communication' => 'Social Media & Communication',
            'Chatbots & WhatsApp' => 'Chatbots & WhatsApp',
            'Référencement SEO' => 'Référencement SEO',
            'Branding' => 'Branding',
            'Formation' => 'Formation',
            'Autre' => 'Autre',
        ],
        'politique' => 'Politique de confidentialité',
        'whatsapp' => 'Écrire sur WhatsApp',
        'whatsapp_message' => "Bonjour 👋, je viens du site YesWeCange et j'aimerais en savoir plus.",
        'envoyee' => 'Demande envoyée',
        'recommencer' => 'Faire une autre demande',
        'erreurs' => [
            'name' => 'Indiquez votre nom complet.',
            'email' => 'Vérifiez l’adresse email, par exemple vous@entreprise.ci.',
            'phone' => 'Vérifiez le téléphone.',
            'company' => 'Le nom de l’entreprise est trop long.',
            'message' => 'Décrivez votre projet en une phrase.',
            'consent' => 'Cochez la case d’accord pour que nous puissions traiter votre demande.',
        ],
    ],

    // Affiché dans les mentions légales
    'credits' => 'Crédits',
    'voiture' => 'Voiture 3D : Car Concept, Eric Chadwick et DGG,',
    'voiture_modifiee' => 'modifiée.',

    'photos' => [
        'strategie' => 'Un doigt montre un point sur une carte dépliée',
        'equipe' => 'Une équipe discute autour d’un grand bureau',
        'data' => 'Un graphique en barres qui progresse',
        'campagne' => 'Une femme souriante aux longues tresses, sur fond bleu',
        'video' => 'Une main filme une réunion avec un téléphone sur trépied',
        'seo' => 'Une page de recherche où votre entreprise arrive en premier',
        'ia' => 'Un visage éclairé en bleu dans la nuit',
        'code' => 'Du code affiché sur un écran sombre',
        'tableau' => 'Un tableau de bord avec un anneau, une courbe et des barres',
        'repondre' => 'Un homme rit franchement devant un mur blanc',
        'branding' => 'Un nuancier de couleurs ouvert en éventail',
        'formation' => 'Une équipe travaille sur ordinateur autour d’une table',
    ],

    // Vide en français : les questions viennent de config/strategic_pages.php
    'faq' => [],

];
