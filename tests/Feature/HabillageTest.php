<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\Concerns\PreparesSiteContent;
use Tests\TestCase;

class HabillageTest extends TestCase
{
    use PreparesSiteContent, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedSiteContent();
        $this->withoutVite();
    }

    /**
     * L'habillage ne change que l'apparence : contenu de <main> et balises de <head> identiques.
     */
    #[DataProvider('innerPages')]
    public function test_page_keeps_its_content_and_seo_tags(string $url): void
    {
        foreach (['fr', 'en'] as $langue) {
            config(['site.accueil_3d' => false]);
            $avant = $this->visit($url, $langue)->assertOk()->getContent();
            config(['site.accueil_3d' => true]);
            $apres = $this->visit($url, $langue)->assertOk()->assertSee('class="habillage ', false)->getContent();

            foreach (['main', 'head'] as $bloc) {
                $this->assertSame($this->extraire($avant, $bloc), $this->extraire($apres, $bloc), "<{$bloc}> de {$url} ({$langue})");
            }
            $this->assertSame([], array_values(array_diff($this->liens($avant), $this->liens($apres))), "Liens perdus sur {$url} ({$langue})");
            $this->assertStringNotContainsString('id="scene"', $apres);
            $this->assertDoesNotMatchRegularExpression('/>\s*(accueil3d|site)\.[a-z_.]+/', $apres);
        }
    }

    /**
     * @return array<string, array{string}>
     */
    public static function innerPages(): array
    {
        return array_diff_key(self::publicPages(), ['/' => true]);
    }

    private function extraire(string $html, string $bloc): string
    {
        preg_match("#<{$bloc}\b.*?</{$bloc}>#s", $html, $m);

        // Le jeton CSRF change à chaque session
        return preg_replace(['/(name="_token" value=")[^"]+/', '/\s+/'], ['$1', ' '], $m[0]);
    }

    /**
     * @return array<int, string>
     */
    private function liens(string $html): array
    {
        preg_match_all('/<a\s[^>]*href="([^"]+)"/', $html, $m);

        return array_unique($m[1]);
    }
}
