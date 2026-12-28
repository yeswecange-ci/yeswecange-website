<?php

namespace Tests\Feature\Reference;

use DOMDocument;
use DOMXPath;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\Concerns\PreparesSiteContent;
use Tests\TestCase;

/**
 * Compare les balises SEO de chaque page à la référence prise avant la refonte.
 *
 * Changement voulu ? Relancer avec la variable d'environnement MAJ_REFERENCE_SEO=1,
 * puis relire le diff de docs/refonte-3d/reference/seo.json avant de le valider.
 */
class SeoReferenceTest extends TestCase
{
    use PreparesSiteContent, RefreshDatabase;

    private const REFERENCE = 'docs/refonte-3d/reference/seo.json';

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedSiteContent();
    }

    #[DataProvider('publicPages')]
    public function test_page_responds_and_keeps_its_seo_tags(string $url): void
    {
        $actual = [];

        foreach (['fr', 'en'] as $locale) {
            $response = $this->visit($url, $locale)->assertOk();
            $actual[$locale] = $this->extractSeo($response->getContent());

            $this->assertSame($locale, $actual[$locale]['lang']);
            $this->assertCount(1, $actual[$locale]['h1'], "Il faut un seul <h1> sur {$url} ({$locale}).");
            $this->assertNotSame('', $actual[$locale]['title']);
            $this->assertNotSame('', $actual[$locale]['description']);
        }

        $path = base_path(self::REFERENCE);
        $reference = is_file($path) ? json_decode(file_get_contents($path), true) : [];

        if (getenv('MAJ_REFERENCE_SEO')) {
            $reference[$url] = $actual;
            ksort($reference);
            file_put_contents($path, json_encode($reference, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE)."\n");
        }

        $this->assertArrayHasKey($url, $reference, "{$url} est absente de la référence SEO.");
        $this->assertSame($reference[$url], $actual);
    }

    /**
     * @return array<string, mixed>
     */
    private function extractSeo(string $html): array
    {
        // Les adresses sont enregistrées sans le domaine, qui change d'un poste à l'autre.
        $html = str_replace(url('/'), '', $html);

        $dom = new DOMDocument;
        @$dom->loadHTML('<?xml encoding="UTF-8">'.$html);
        $xpath = new DOMXPath($dom);

        $text = fn (string $value) => trim(preg_replace('/\s+/u', ' ', $value));
        $value = fn (string $query) => $text($xpath->evaluate("string({$query})"));

        $h1 = [];
        foreach ($xpath->query('//h1') as $node) {
            $h1[] = $text($node->textContent);
        }

        $hreflang = [];
        foreach ($xpath->query('//link[@rel="alternate"][@hreflang]') as $node) {
            $hreflang[$node->getAttribute('hreflang')] = $node->getAttribute('href');
        }

        $openGraph = [];
        foreach ($xpath->query('//meta[starts-with(@property, "og:")]') as $node) {
            $openGraph[$node->getAttribute('property')] = $text($node->getAttribute('content'));
        }

        $structuredData = [];
        foreach ($xpath->query('//script[@type="application/ld+json"]') as $node) {
            $data = json_decode($node->textContent, true);
            $this->assertIsArray($data, 'Un bloc de données structurées contient un JSON invalide.');
            $structuredData[] = isset($data['@graph']) ? array_column($data['@graph'], '@type') : $data['@type'];
        }

        return [
            'lang' => $value('//html/@lang'),
            'title' => $value('//title'),
            'description' => $value('//meta[@name="description"]/@content'),
            'canonical' => $value('//link[@rel="canonical"]/@href'),
            'robots' => $value('//meta[@name="robots"]/@content'),
            'hreflang' => $hreflang,
            'h1' => $h1,
            'open_graph' => $openGraph,
            'structured_data' => $structuredData,
        ];
    }
}
