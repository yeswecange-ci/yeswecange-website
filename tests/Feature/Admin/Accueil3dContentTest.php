<?php

namespace Tests\Feature\Admin;

use App\Models\Certification;
use App\Models\ChatbotChannel;
use App\Models\DecorImage;
use App\Models\Service;
use App\Models\SiteText;
use App\Models\Stat;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\Concerns\PreparesSiteContent;
use Tests\TestCase;

class Accueil3dContentTest extends TestCase
{
    use PreparesSiteContent, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedSiteContent();
        $this->withoutVite();
        config(['site.accueil_3d' => true]);
        $this->actingAs(User::factory()->admin()->create());
    }

    public function test_texts_edited_in_the_admin_are_shown_on_the_home(): void
    {
        $textes = SiteText::where('group', 'accueil3d')->orderBy('order_column')->get();
        $this->assertCount(35, $textes);
        $this->get(route('admin.site-texts.edit', 'accueil3d'))->assertOk()->assertSee('Message 1 (client)');

        $envoi = $textes->mapWithKeys(fn (SiteText $t) => [$t->id => ['value_fr' => "FR{$t->id}<b>", 'value_en' => "EN{$t->id}<b>"]])->all();
        $this->put(route('admin.site-texts.update', 'accueil3d'), ['texts' => $envoi])->assertSessionHasNoErrors();

        foreach (['fr' => 'FR', 'en' => 'EN'] as $langue => $prefixe) {
            $page = $this->withSession(['locale' => $langue])->get('/')->assertOk();
            foreach ($textes as $texte) {
                $page->assertSee("{$prefixe}{$texte->id}<b>"); // échappé
            }
        }
    }

    public function test_too_long_texts_are_refused(): void
    {
        $message = SiteText::firstWhere('key', 'accueil3d.chatbot.conversation.0.1');

        $this->put(route('admin.site-texts.update', 'accueil3d'), ['texts' => [$message->id => ['value_fr' => str_repeat('a', 91), 'value_en' => 'ok']]])
            ->assertSessionHasErrors("texts.{$message->id}.value_fr");
    }

    public function test_the_other_text_groups_still_save(): void
    {
        $texte = SiteText::firstWhere('group', 'home');

        $this->put(route('admin.site-texts.update', 'home'), ['texts' => [$texte->id => ['value_fr' => 'Nouveau', 'value_en' => 'New']]])->assertSessionHasNoErrors();
        $this->assertSame('Nouveau', $texte->fresh()->value_fr);
    }

    public function test_short_title_sentences_and_icons_are_shown_on_the_home(): void
    {
        $service = Service::first();
        $this->put(route('admin.services.update', $service), [...$service->only(['title_fr', 'title_en', 'description_fr', 'description_en']), 'titre_court_fr' => 'Titre bref'])->assertSessionHasNoErrors();

        $canal = ChatbotChannel::first();
        $this->put(route('admin.chatbot-channels.update', $canal), ['label_fr' => 'Nouveau canal', 'label_en' => 'New', 'description_fr' => 'Phrase du canal', 'icone' => 'jeu'])->assertSessionHasNoErrors();

        $chiffre = Stat::first();
        $this->put(route('admin.stats.update', $chiffre), ['value' => '+7', 'label_fr' => 'Pays', 'label_en' => 'Countries', 'description_fr' => 'Phrase du chiffre'])->assertSessionHasNoErrors();

        $certification = Certification::first();
        $this->put(route('admin.certifications.update', $certification), [...$certification->only(['name_fr', 'name_en', 'issuer_fr', 'issuer_en']), 'description_fr' => 'Phrase du badge', 'icone' => 'linkedin'])->assertSessionHasNoErrors();

        $this->visit('/', 'fr')->assertOk()
            ->assertSee('data-titre="Titre bref"', false)
            ->assertSee('data-icone="jeu"', false)->assertSee('Phrase du canal')
            ->assertSee('data-nombre="+7"', false)->assertSee('Phrase du chiffre')
            ->assertSee('data-icone="linkedin"', false)->assertSee('Phrase du badge');

        // Le titre court français ne déborde pas sur la page anglaise
        $this->visit('/', 'en')->assertOk()->assertDontSee('Titre bref');
    }

    public function test_unknown_icons_are_refused(): void
    {
        $this->post(route('admin.chatbot-channels.store'), ['label_fr' => 'a', 'label_en' => 'a', 'icone' => '<svg>'])->assertSessionHasErrors('icone');
        $this->post(route('admin.certifications.store'), ['icone' => 'inconnue'])->assertSessionHasErrors('icone');
    }

    public function test_decor_image_is_replaced_then_restored(): void
    {
        $this->get(route('admin.decor-images.index'))->assertOk();

        foreach (['un.jpg', 'deux.png'] as $nom) {
            $this->put(route('admin.decor-images.update', 'client'), ['image' => UploadedFile::fake()->image($nom, 800, 600)])->assertSessionHasNoErrors();
        }
        $image = DecorImage::sole()->image;
        $this->assertSame([$image], Storage::disk('public')->files('decor'), 'L’ancien fichier doit être effacé.');

        // Fichier absent de public/storage pendant les tests : la page garde l'image fournie
        $this->get('/')->assertOk()->assertSee('images/accueil3d/repondre.webp', false);

        $this->delete(route('admin.decor-images.destroy', 'client'))->assertRedirect();
        $this->assertSame(0, DecorImage::count());
        $this->assertSame([], Storage::disk('public')->files('decor'));
        $this->put('/admin/decor-images/inconnu')->assertNotFound();
    }

    #[DataProvider('mauvaisesImages')]
    public function test_unsafe_or_heavy_images_are_refused(string $nom, string $contenu, int $largeur, int $ko): void
    {
        $image = $contenu ? UploadedFile::fake()->createWithContent($nom, $contenu) : UploadedFile::fake()->image($nom, $largeur, 10)->size($ko);

        $this->put(route('admin.decor-images.update', 'client'), ['image' => $image])->assertSessionHasErrorsIn('client', 'image');
        $this->post(route('admin.services.store'), ['image' => $image])->assertSessionHasErrors('image');
        $this->assertSame(0, DecorImage::count());
    }

    /**
     * @return array<string, array{string, string, int, int}>
     */
    public static function mauvaisesImages(): array
    {
        $svg = '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>';

        return [
            'SVG' => ['a.svg', $svg, 0, 0],
            'SVG renommé en PNG' => ['a.png', $svg, 0, 0],
            'GIF' => ['a.gif', '', 10, 1],
            'trop lourde' => ['a.jpg', '', 10, 2049],
            'trop large' => ['a.jpg', '', 4001, 10],
        ];
    }

    public function test_only_admins_can_change_the_decor(): void
    {
        $this->actingAs(User::factory()->create());

        $this->get(route('admin.decor-images.index'))->assertForbidden();
        $this->put(route('admin.decor-images.update', 'client'))->assertForbidden();
        $this->delete(route('admin.decor-images.destroy', 'client'))->assertForbidden();
        $this->put(route('admin.site-texts.update', 'accueil3d'))->assertForbidden();
    }

    public function test_migrations_go_back_and_forth_without_losing_the_existing_content(): void
    {
        $fichiers = ['2026_12_28_100000_add_accueil3d_fields', '2026_12_28_100001_add_accueil3d_site_texts'];
        $migrations = array_map(fn (string $f) => require database_path("migrations/{$f}.php"), $fichiers);
        $photo = fn () => collect(['services' => 'title_fr', 'stats' => 'label_fr', 'chatbot_channels' => 'label_fr', 'certifications' => 'name_fr'])
            ->map(fn (string $colonne, string $table) => DB::table($table)->orderBy('id')->pluck($colonne, 'id')->all())
            ->put('textes', DB::table('site_texts')->where('group', '!=', 'accueil3d')->orderBy('id')->pluck('value_fr', 'key')->all())->all();
        $avant = $photo();

        $migrations[1]->down();
        $migrations[0]->down();
        $this->assertFalse(Schema::hasTable('decor_images'));
        $this->assertFalse(Schema::hasColumn('services', 'titre_court_fr'));
        $this->assertSame(0, SiteText::where('group', 'accueil3d')->count());
        $this->assertSame($avant, $photo());

        $migrations[0]->up();
        $migrations[1]->up();
        $this->assertSame($avant, $photo());
        // Les phrases affichées aujourd'hui sont recopiées dans l'administration
        $this->assertSame(0, ChatbotChannel::whereNull('description_fr')->orWhereNull('description_en')->count());
    }
}
