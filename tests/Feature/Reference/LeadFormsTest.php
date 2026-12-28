<?php

namespace Tests\Feature\Reference;

use App\Mail\LeadReceived;
use App\Models\Lead;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use PHPUnit\Framework\Attributes\DataProvider;
use RuntimeException;
use Tests\Concerns\PreparesSiteContent;
use Tests\TestCase;

/**
 * Comportement des formulaires contact, devis et rapide (accueil) avant la refonte.
 */
class LeadFormsTest extends TestCase
{
    use PreparesSiteContent, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
        Carbon::setTestNow('2026-08-03 08:00:00'); // un lundi
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function payload(array $overrides = []): array
    {
        return array_merge([
            'name' => 'Awa Koné',
            'email' => 'awa@example.com',
            'message' => 'Bonjour, je souhaite un accompagnement.',
            'consent' => '1',
            'website' => '',
        ], $overrides);
    }

    #[DataProvider('locales')]
    public function test_quick_form_saves_the_lead_and_sends_the_email(string $locale): void
    {
        config(['mail.contact_to' => 'equipe@example.com']);

        $this->from('/')
            ->post('/contact', $this->payload(['phone' => '+225 07 00 00 00 00', 'service' => 'Branding']), ['Accept-Language' => $locale])
            ->assertRedirect('/')
            ->assertSessionHasNoErrors()
            ->assertSessionHas('contact_success');

        $lead = Lead::sole();
        $this->assertSame(Lead::TYPE_CONTACT, $lead->type);
        $this->assertSame(['Branding'], $lead->services);
        $this->assertSame('+225 07 00 00 00 00', $lead->phone);
        $this->assertSame($locale, $lead->locale);

        Mail::assertSent(LeadReceived::class, 1);
        Mail::assertSent(LeadReceived::class, fn (LeadReceived $mail) => $mail->hasTo('equipe@example.com')
            && $mail->hasReplyTo('awa@example.com')
            && str_contains($mail->render(), 'je souhaite un accompagnement'));
    }

    #[DataProvider('locales')]
    public function test_quote_saves_the_appointment_and_sends_the_email(string $locale): void
    {
        $this->from('/devis')
            ->post('/contact', $this->payload([
                'type' => Lead::TYPE_QUOTE,
                'services' => ['Branding', 'Formation'],
                'budget' => '< 5 000 €',
                'appointment_at' => '2026-08-05 10:00:00',
            ]), ['Accept-Language' => $locale])
            ->assertRedirect('/devis')
            ->assertSessionHasNoErrors()
            ->assertSessionHas('lead_success');

        $lead = Lead::sole();
        $this->assertSame(Lead::TYPE_QUOTE, $lead->type);
        $this->assertSame(['Branding', 'Formation'], $lead->services);
        $this->assertSame('2026-08-05 10:00', $lead->appointment_at->format('Y-m-d H:i'));
        Mail::assertSent(LeadReceived::class, 1);
    }

    /**
     * @return array<string, array{string}>
     */
    public static function locales(): array
    {
        return ['français' => ['fr'], 'anglais' => ['en']];
    }

    /**
     * @param  array<string, mixed>  $overrides
     */
    #[DataProvider('invalidPayloads')]
    public function test_invalid_submission_is_refused(array $overrides, string $field): void
    {
        $this->from('/contact')->post('/contact', $this->payload($overrides))
            ->assertRedirect('/contact')
            ->assertSessionHasErrors($field);

        $this->assertNotEmpty(session()->getOldInput(), 'La saisie doit être conservée.');

        $this->assertDatabaseCount('leads', 0);
        Mail::assertNothingSent();
    }

    /**
     * @return array<string, array{array<string, mixed>, string}>
     */
    public static function invalidPayloads(): array
    {
        return [
            'nom absent' => [['name' => ''], 'name'],
            'nom trop long' => [['name' => str_repeat('a', 121)], 'name'],
            'email absent' => [['email' => ''], 'email'],
            'email invalide' => [['email' => 'pas-un-email'], 'email'],
            'téléphone trop long' => [['phone' => str_repeat('1', 41)], 'phone'],
            'message absent' => [['message' => ''], 'message'],
            'message trop long' => [['message' => str_repeat('a', 5001)], 'message'],
            'consentement absent' => [['consent' => null], 'consent'],
            'champ piège rempli' => [['website' => 'https://spam.example'], 'website'],
            'type inconnu' => [['type' => 'autre'], 'type'],
            'devis sans rendez-vous' => [['type' => 'quote'], 'appointment_at'],
            'devis un dimanche' => [['type' => 'quote', 'appointment_at' => '2026-08-09 10:00:00'], 'appointment_at'],
        ];
    }

    public function test_errors_and_previous_values_are_shown_again(): void
    {
        $this->seedSiteContent();

        foreach (['/', '/contact', '/devis'] as $url) {
            $this->followingRedirects()->from($url)
                ->post('/contact', $this->payload(['name' => 'Nom à retrouver', 'email' => 'invalide']))
                ->assertOk()
                ->assertSee('value="Nom à retrouver"', false)
                ->assertSee(__('validation.email', ['attribute' => 'email']));
        }
    }

    public function test_forms_expose_the_expected_fields(): void
    {
        $this->seedSiteContent();

        $fields = [
            '/' => ['_token', 'name', 'email', 'phone', 'service', 'message', 'website', 'consent'],
            '/contact' => ['_token', 'type', 'name', 'email', 'phone', 'company', 'subject', 'message', 'website', 'consent'],
            '/devis' => ['_token', 'type', 'name', 'email', 'phone', 'company', 'services[]', 'budget', 'appointment_at', 'message', 'website', 'consent'],
        ];

        foreach ($fields as $url => $names) {
            $response = $this->get($url)->assertSee('action="'.route('contact.store').'"', false);

            foreach ($names as $name) {
                $response->assertSee('name="'.$name.'"', false);
            }
        }
    }

    public function test_seventh_submission_within_a_minute_is_blocked(): void
    {
        for ($i = 0; $i < 6; $i++) {
            $this->post('/contact', $this->payload())->assertRedirect();
        }

        $this->post('/contact', $this->payload())->assertTooManyRequests();
        $this->assertDatabaseCount('leads', 6);
    }

    public function test_csrf_token_is_required(): void
    {
        // Laravel désactive ce contrôle pendant les tests : on change d'environnement pour le réactiver.
        $this->app['env'] = 'local';

        $this->withSession(['_token' => 'jeton'])->post('/contact', $this->payload())->assertStatus(419);
        $this->assertDatabaseCount('leads', 0);

        $this->withSession(['_token' => 'jeton'])->post('/contact', $this->payload(['_token' => 'jeton']))->assertRedirect();
        $this->assertDatabaseCount('leads', 1);
    }

    public function test_lead_is_kept_when_the_email_fails(): void
    {
        Mail::shouldReceive('to')->once()->andThrow(new RuntimeException('Serveur email indisponible'));

        $this->post('/contact', $this->payload())->assertRedirect()->assertSessionHas('contact_success');
        $this->assertDatabaseCount('leads', 1);
    }

    public function test_slots_endpoint_lists_free_slots(): void
    {
        $this->getJson('/devis/creneaux?date=2026-08-05')->assertOk()->assertJsonCount(9, 'slots')->assertJsonPath('slots.0.label', '09:00');

        // Comportement actuel : une date invalide redirige, même pour un appel JSON (voir bootstrap/app.php).
        $this->getJson('/devis/creneaux?date=invalide')->assertRedirect();
    }
}
