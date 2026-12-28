<?php

namespace Tests\Concerns;

use App\Models\Article;
use Database\Seeders\CertificationSeeder;
use Database\Seeders\CompanyValueSeeder;
use Database\Seeders\HomeContentSeeder;
use Database\Seeders\LegalPageSeeder;
use Database\Seeders\PagesContentSeeder;
use Database\Seeders\ServiceSeeder;
use Illuminate\Support\Facades\Storage;
use Illuminate\Testing\TestResponse;

/**
 * Remplit la base de test avec le contenu initial du site, et liste les pages publiques.
 */
trait PreparesSiteContent
{
    protected function seedSiteContent(): void
    {
        // Les seeders copient des images : on les détourne du vrai dossier storage.
        Storage::fake('public');

        $this->seed([
            ServiceSeeder::class,
            CertificationSeeder::class,
            CompanyValueSeeder::class,
            LegalPageSeeder::class,
            HomeContentSeeder::class,
            PagesContentSeeder::class,
        ]);

        Article::create([
            'slug' => 'article-de-reference',
            'title_fr' => 'Article de référence',
            'title_en' => 'Reference article',
            'excerpt_fr' => 'Extrait de référence.',
            'excerpt_en' => 'Reference excerpt.',
            'content_fr' => '<p>Introduction.</p><h2>Premier point</h2><p>Texte.</p>',
            'content_en' => '<p>Introduction.</p><h2>First point</h2><p>Text.</p>',
            'is_published' => true,
            'published_at' => '2026-01-15 09:00:00',
        ]);
    }

    /**
     * La langue vient de la session, puis du navigateur : on simule un nouveau visiteur.
     */
    protected function visit(string $url, string $locale): TestResponse
    {
        $this->flushSession();

        return $this->get($url, ['Accept-Language' => $locale]);
    }

    /**
     * @return array<string, array{string}>
     */
    public static function publicPages(): array
    {
        $urls = [
            '/', '/services', '/realisations', '/certifications', '/a-propos', '/faq',
            '/blog', '/blog/article-de-reference', '/contact', '/devis',
            '/mentions-legales', '/politique-de-confidentialite', '/conditions-generales', '/politique-de-cookies',
            '/expertise/growth-performance-marketing-afrique', '/expertise/ia-marketing-automatisation',
            '/expertise/whatsapp-business-api', '/expertise/google-ads-meta-ads-afrique',
            '/expertise/tracking-data-ga4-gtm', '/expertise/seo-geo-aeo',
            '/agence-digitale-abidjan', '/agence-digitale-dakar', '/agence-digitale-kinshasa',
            '/secteurs/banque', '/secteurs/telecom', '/secteurs/fintech', '/secteurs/assurance',
        ];

        return array_combine($urls, array_map(fn (string $url) => [$url], $urls));
    }
}
