<?php

namespace App\Models;

use App\Support\Concerns\HasLocalizedContent;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class SiteText extends Model
{
    use HasLocalizedContent;

    /**
     * Libellés FR des sections détectées dans les clés (ex. "home.hero.title" → "hero").
     * Une clé sans section reconnue retombe sur son slug mis en forme.
     */
    private const SECTION_LABELS = [
        'seo' => 'Référencement (SEO)',
        'hero' => 'Hero',
        'trust' => 'Section confiance',
        'services' => 'Aperçu des services',
        'chatbots' => 'Section chatbots',
        'testimonials' => 'Témoignages',
        'offices' => 'Agences',
        'header' => 'En-tête de page',
        'method' => 'Notre méthode',
        'featured' => 'Bloc à la une',
        'cta' => 'Bannière finale',
        'section' => 'Grille des certifications',
        'manifesto' => 'Manifeste',
        'stats' => 'Chiffres clés',
        'loyalty' => 'Fidélité',
        'values' => 'Nos valeurs',
        'case_study' => 'Étude de cas',
        'intro' => 'Introduction',
        'perks' => 'Arguments',
        'steps' => 'Étapes',
        'accroche' => 'Haut de page',
        'agence' => 'L\'agence',
        'chatbot' => 'Chatbot',
        'agences' => 'Agences',
        'expertises' => 'Nos expertises',
        'blog' => 'Derniers articles',
        'faq_titre' => 'Questions fréquentes',
        'faq' => 'Questions fréquentes',
    ];

    protected $fillable = [
        'group',
        'key',
        'label',
        'order_column',
        'value_fr',
        'value_en',
    ];

    /**
     * Slug de section dérivé de la clé (ex. "home.hero.title" → "hero",
     * "quote.perks.perk1_title" → "perks"). Sert uniquement à regrouper
     * visuellement les champs dans l'admin.
     */
    public function section(): string
    {
        $rest = Str::after($this->key, $this->group.'.');
        $segments = explode('.', $rest);

        return $segments[0];
    }

    /**
     * Longueur maximale : les textes de l'accueil 3D doivent tenir dans la scène.
     */
    public function maxLength(): int
    {
        return match (true) {
            $this->group !== 'accueil3d' => 5000,
            str_contains($this->key, '.conversation.') => 90,
            str_ends_with($this->key, '.bouton') => 40,
            str_ends_with($this->key, 'titre'), str_ends_with($this->key, '.0'), str_ends_with($this->key, '.blog') => 100,
            default => 600,
        };
    }

    public function sectionLabel(): string
    {
        $slug = $this->section();

        return self::SECTION_LABELS[$slug] ?? ucfirst(str_replace('_', ' ', $slug));
    }
}
