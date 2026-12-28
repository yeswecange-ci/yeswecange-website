<?php

namespace App\Http\Controllers;

use App\Models\Article;
use App\Models\ChatbotChannel;
use App\Models\OfficeLocation;
use App\Models\SiteText;
use App\Models\Stat;
use App\Models\Testimonial;
use App\Models\TrustChip;
use App\Support\Accueil3d;
use Illuminate\View\View;

class HomeController extends Controller
{
    public function index(): View
    {
        // Contenu insuffisant pour la scène = ancien accueil, même si l'interrupteur est allumé
        if (config('site.accueil_3d') && $donnees = Accueil3d::donnees()) {
            return view('accueil3d.index', $donnees);
        }

        return view('welcome', [
            'trustChips' => TrustChip::orderBy('order_column')->get(),
            'stats' => Stat::orderBy('order_column')->get(),
            'chatbotChannels' => ChatbotChannel::orderBy('order_column')->get(),
            'testimonials' => Testimonial::orderBy('order_column')->get(),
            'officeLocations' => OfficeLocation::orderBy('order_column')->get(),
            'texts' => SiteText::where('group', 'home')->get()->keyBy('key'),
            'latestArticles' => Article::published()->orderByDesc('published_at')->limit(3)->get(),
        ]);
    }
}
