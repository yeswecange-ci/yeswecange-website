<?php

namespace Tests\Feature;

use Tests\TestCase;

class AnalyticsConsentTest extends TestCase
{
    /**
     * Le HTML ne doit charger aucun outil de mesure lui-même : seul le script de consentement le peut.
     */
    public function test_page_does_not_load_analytics_before_consent(): void
    {
        $html = $this->get('/politique-de-cookies')->assertOk()->getContent();

        $this->assertDoesNotMatchRegularExpression('#<(script|iframe|img|link)[^>]+(googletagmanager|google-analytics)#', $html);
        $this->assertStringContainsString("localStorage.getItem('ywc_cookie_consent') === 'accepted'", $html);
        $this->assertStringContainsString('window.ywcLoadAnalytics()', $html);
    }
}
