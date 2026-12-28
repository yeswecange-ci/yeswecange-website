<?php

namespace Tests\Feature\Reference;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class AdminProtectionTest extends TestCase
{
    use RefreshDatabase;

    public function test_every_admin_route_requires_a_login(): void
    {
        $routes = $this->adminRoutes();
        $this->assertGreaterThan(50, count($routes));

        foreach ($routes as [$method, $uri]) {
            $this->call($method, preg_replace('/\{[^}]+\}/', '1', $uri))->assertRedirect('/login');
        }
    }

    public function test_every_admin_route_refuses_a_simple_user(): void
    {
        $this->actingAs(User::factory()->create());

        // Les adresses avec paramètre renverraient 404 avant le contrôle des droits.
        foreach ($this->adminRoutes() as [$method, $uri]) {
            if (! str_contains($uri, '{')) {
                $this->call($method, $uri)->assertForbidden();
            }
        }
    }

    /**
     * @return list<array{string, string}>
     */
    private function adminRoutes(): array
    {
        $routes = [];

        foreach (Route::getRoutes() as $route) {
            if ($route->uri() === 'admin' || str_starts_with($route->uri(), 'admin/')) {
                $routes[] = [$route->methods()[0], $route->uri()];
            }
        }

        return $routes;
    }
}
