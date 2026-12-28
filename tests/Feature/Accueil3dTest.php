<?php

namespace Tests\Feature;

use App\Mail\LeadReceived;
use App\Models\ChatbotChannel;
use App\Models\Lead;
use App\Models\OfficeLocation;
use App\Models\Service;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\Concerns\PreparesSiteContent;
use Tests\TestCase;

class Accueil3dTest extends TestCase
{
    use PreparesSiteContent, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedSiteContent();
        $this->withoutVite();
        config(['site.accueil_3d' => true]);
    }

    public function test_switch_off_keeps_the_current_home(): void
    {
        config(['site.accueil_3d' => false]);

        $this->get('/')->assertOk()->assertViewIs('welcome');
    }

    #[DataProvider('langues')]
    public function test_page_follows_the_contract_of_the_scene(string $langue): void
    {
        $html = $this->visit('/', $langue)->assertOk()->assertViewIs('accueil3d.index')->getContent();

        foreach (['scene', 'chargement', 'passer', 'menu', 'navigation', 'accueil', 'agence', 'services', 'methode', 'chatbot', 'canaux', 'agences', 'chiffres', 'certifications', 'a-propos', 'suite', 'contact', 'fin', 'formulaire', 'service', 'erreur', 'merci', 'recommencer', 'conversation'] as $id) {
            $this->assertSame(1, substr_count($html, 'id="'.$id.'"'), "#{$id} doit exister une seule fois.");
        }

        $this->assertSame(1, substr_count($html, '<h1'));
        $this->assertSame(Service::count(), preg_match_all('/<img class="photo" data-tex="service-\d+"/', $html));
        // Les photos ne doivent jamais retarder l'ouverture de la page : la scène les charge ensuite
        $this->assertDoesNotMatchRegularExpression('/<img(?![^>]*loading="lazy")[^>]*data-tex=/', $html);
        foreach (config('site.logos_clients') as $fichier => $nom) {
            $this->assertFileExists(public_path('images/clients/legers/'.pathinfo($fichier, PATHINFO_FILENAME).'.webp'));
        }
        // Crédit de la voiture 3D, imposé par sa licence : dans les mentions légales, liées en bas de page
        $this->assertStringContainsString('href="'.route('legal.mentions').'"', $html);
        $this->visit('/mentions-legales', $langue)->assertSee('Eric Chadwick')->assertSee('creativecommons.org/licenses/by/4.0', false);
        // Une clé de traduction oubliée s'afficherait telle quelle
        $this->assertDoesNotMatchRegularExpression('/(accueil3d|site)\.[a-z_]+/', $html);
        $this->assertStringContainsString($langue === 'fr' ? 'Quelles zones YesWeCange' : 'Which areas does YesWeCange', $html);
    }

    /**
     * @return array<string, array{string}>
     */
    public static function langues(): array
    {
        return ['français' => ['fr'], 'anglais' => ['en']];
    }

    #[DataProvider('langues')]
    public function test_seo_tags_are_those_of_the_current_home(string $langue): void
    {
        $balises = function (bool $en3d) use ($langue): array {
            config(['site.accueil_3d' => $en3d]);
            preg_match_all('#<title>.*?</title>|<meta (?:name|property)="[^>]+>|<link rel="(?:canonical|alternate)"[^>]+>|<script type="application/ld\+json">.*?</script>#s', $this->visit('/', $langue)->getContent(), $m);

            // La FAQ anglaise est traduite sur la nouvelle page : c'est le seul écart voulu
            return collect($m[0])->reject(fn ($b) => $langue === 'en' && str_contains($b, 'FAQPage'))
                ->map(fn ($b) => preg_replace('/\s+/', ' ', $b))->sort()->values()->all();
        };

        $this->assertSame($balises(false), $balises(true));
    }

    public function test_menu_and_sections_link_to_the_real_pages(): void
    {
        $reponse = $this->get('/');

        foreach (['services', 'certifications', 'blog.index', 'about', 'faq', 'contact', 'quote', 'realisations', 'legal.privacy'] as $route) {
            $reponse->assertSee('href="'.route($route).'"', false);
        }
        foreach (array_keys(config('strategic_pages.expertise')) as $page) {
            $reponse->assertSee('href="'.route('expertise.show', $page).'"', false);
        }
    }

    public function test_incomplete_content_falls_back_to_the_current_home(): void
    {
        ChatbotChannel::first()->delete();
        $this->get('/')->assertOk()->assertViewIs('welcome');
    }

    public function test_without_any_service_falls_back_to_the_current_home(): void
    {
        Service::query()->delete();
        $this->get('/')->assertOk()->assertViewIs('welcome');
    }

    public function test_content_from_the_database_is_escaped(): void
    {
        Service::first()->update(['title_fr' => '<script>alert(1)</script>']);

        $this->visit('/', 'fr')->assertDontSee('<script>alert(1)</script>', false)->assertSee('&lt;script&gt;alert(1)', false);
    }

    public function test_cities_without_address_are_shown_as_presence(): void
    {
        OfficeLocation::create(['order_column' => 3, 'slug' => 'Dakar', 'eyebrow' => 'Dakar', 'title_fr' => 'Agence de Dakar', 'title_en' => 'Dakar office', 'address' => 'N/A', 'phone' => 'N/A', 'cta_label_fr' => 'Voir', 'cta_label_en' => 'See', 'is_dark' => false]);

        $this->visit('/', 'fr')->assertDontSee('N/A')->assertDontSee('Agence de Dakar')
            ->assertSee('href="'.route('local.show', 'dakar').'"', false);
    }

    public function test_more_services_do_not_add_queries(): void
    {
        $compter = function (): int {
            DB::flushQueryLog();
            DB::enableQueryLog();
            $this->get('/')->assertOk();

            return count(DB::getQueryLog());
        };

        $avant = $compter();
        foreach (range(1, 5) as $i) {
            Service::create(['order_column' => 20 + $i, 'title_fr' => "Service {$i}", 'title_en' => "Service {$i}", 'description_fr' => 'Texte', 'description_en' => 'Text', 'tags_fr' => [], 'tags_en' => []]);
        }

        $this->assertSame($avant, $compter());
    }

    public function test_form_saves_the_request_and_shows_the_confirmation(): void
    {
        Mail::fake();

        $this->from('/')->followingRedirects()->post(route('contact.store'), [
            'name' => 'Awa', 'email' => 'awa@example.com', 'phone' => '', 'company' => '', 'service' => 'Chatbots & WhatsApp', 'message' => 'Un assistant pour ma boutique', 'consent' => '1', 'website' => '',
        ])->assertOk()->assertViewIs('accueil3d.index')
            ->assertSee('data-retour="#contact"', false)
            ->assertDontSee("classList.add('intro')", false);

        $this->assertSame(['Chatbots & WhatsApp'], Lead::sole()->services);
        Mail::assertSent(LeadReceived::class, 1);
    }

    public function test_form_shows_errors_and_keeps_the_values(): void
    {
        $this->from('/')->followingRedirects()->post(route('contact.store'), ['name' => 'Awa <b>', 'email' => 'faux', 'message' => 'Mon projet'])
            ->assertOk()
            ->assertSee('value="Awa &lt;b&gt;"', false)
            ->assertSee('Mon projet</textarea>', false)
            ->assertSee('aria-invalid="true"', false)
            ->assertSee(__('accueil3d.formulaire.erreurs.email'));

        $this->assertSame(0, Lead::count());
    }

    public function test_other_pages_do_not_load_the_scene(): void
    {
        foreach (['/services', '/contact', '/blog'] as $url) {
            $this->get($url)->assertOk()->assertDontSee('accueil3d');
        }
    }
}
