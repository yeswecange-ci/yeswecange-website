<?php

namespace Tests\Feature\Reference;

use App\Models\Article;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Tests\Concerns\PreparesSiteContent;
use Tests\TestCase;

class PublicRoutesTest extends TestCase
{
    use PreparesSiteContent, RefreshDatabase;

    /**
     * Les adresses, noms et méthodes publics ne doivent pas changer pendant la refonte.
     */
    public function test_public_routes_keep_their_name_method_and_url(): void
    {
        $expected = [
            'home' => ['GET', '/'],
            'services' => ['GET', 'services'],
            'realisations' => ['GET', 'realisations'],
            'certifications' => ['GET', 'certifications'],
            'about' => ['GET', 'a-propos'],
            'faq' => ['GET', 'faq'],
            'blog.index' => ['GET', 'blog'],
            'blog.show' => ['GET', 'blog/{article}'],
            'expertise.show' => ['GET', 'expertise/{slug}'],
            'local.show' => ['GET', 'agence-digitale-{ville}'],
            'secteur.show' => ['GET', 'secteurs/{slug}'],
            'contact' => ['GET', 'contact'],
            'contact.store' => ['POST', 'contact'],
            'quote' => ['GET', 'devis'],
            'quote.slots' => ['GET', 'devis/creneaux'],
            'legal.mentions' => ['GET', 'mentions-legales'],
            'legal.privacy' => ['GET', 'politique-de-confidentialite'],
            'legal.terms' => ['GET', 'conditions-generales'],
            'legal.cookies' => ['GET', 'politique-de-cookies'],
            'locale.switch' => ['GET', 'locale/{locale}'],
            'sitemap' => ['GET', 'sitemap.xml'],
            'robots' => ['GET', 'robots.txt'],
        ];

        foreach ($expected as $name => [$method, $uri]) {
            $route = Route::getRoutes()->getByName($name);

            $this->assertNotNull($route, "La route {$name} a disparu.");
            $this->assertSame($uri, $route->uri());
            $this->assertContains($method, $route->methods());
        }
    }

    public function test_unknown_or_unpublished_pages_return_404(): void
    {
        $this->seedSiteContent();
        Article::first()->update(['is_published' => false]);

        foreach (['/page-inconnue', '/expertise/inconnue', '/agence-digitale-inconnue', '/secteurs/inconnu', '/blog/article-de-reference'] as $url) {
            $this->get($url)->assertNotFound();
        }
    }

    public function test_language_choice_is_remembered(): void
    {
        $this->seedSiteContent();

        $this->from('/faq')->get('/locale/en', ['Accept-Language' => 'fr'])->assertRedirect('/faq');
        $this->get('/faq', ['Accept-Language' => 'fr'])->assertSee('<html lang="en">', false);

        $this->from('/faq')->get('/locale/fr')->assertRedirect('/faq');
        $this->get('/faq', ['Accept-Language' => 'en'])->assertSee('<html lang="fr">', false);
    }

    public function test_unsupported_language_is_ignored(): void
    {
        $this->from('/')->get('/locale/de', ['Accept-Language' => 'fr'])->assertRedirect('/');

        $this->assertSame('fr', session('locale'));
    }

    public function test_sitemap_lists_public_pages_that_all_respond(): void
    {
        $this->seedSiteContent();

        $response = $this->get('/sitemap.xml')->assertOk()->assertHeader('Content-Type', 'application/xml');
        $urls = array_map(
            fn (string $entry) => rtrim(str_replace(url('/'), '', $entry), '/') ?: '/',
            $this->locations($response->getContent()),
        );

        // /certifications manque dans le sitemap actuel (voir AUDIT.md, partie 6) : non exigée ici.
        $expected = array_diff(array_keys(self::publicPages()), ['/certifications']);
        $this->assertSame([], array_values(array_diff($expected, $urls)), 'Des pages ont disparu du sitemap.');

        foreach ($urls as $url) {
            $this->get($url)->assertOk();
        }
    }

    public function test_robots_allows_the_site_and_points_to_the_sitemap(): void
    {
        $this->get('/robots.txt')->assertOk()->assertSee('Sitemap: '.route('sitemap'), false);

        // En production, nginx sert ce fichier avant d'atteindre la route Laravel.
        $file = file_get_contents(public_path('robots.txt'));
        $this->assertStringContainsString('Sitemap: https://yeswecange.com/sitemap.xml', $file);
        $this->assertDoesNotMatchRegularExpression('#^Disallow:\s*/\s*$#m', $file);
    }

    /**
     * @return list<string>
     */
    private function locations(string $xml): array
    {
        preg_match_all('#<loc>([^<]+)</loc>#', $xml, $matches);

        return $matches[1];
    }
}
