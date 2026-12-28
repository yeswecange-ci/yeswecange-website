<?php

namespace App\Support;

use App\Models\Article;
use App\Models\Certification;
use App\Models\ChatbotChannel;
use App\Models\CompanyValue;
use App\Models\DecorImage;
use App\Models\OfficeLocation;
use App\Models\PortfolioItem;
use App\Models\Service;
use App\Models\SiteText;
use App\Models\Stat;
use App\Models\Testimonial;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

/**
 * Prépare tout le contenu de l'accueil 3D : les vues n'interrogent jamais la base.
 */
class Accueil3d
{
    /** La scène place six canaux en cercle : ni plus, ni moins. */
    private const CANAUX = 6;

    /**
     * Photo fournie avec la refonte, tant qu'un service n'a pas la sienne dans l'administration.
     * Clé = morceau du titre français ; l'ordre compte (« Datamining & analytics » avant « Data analytics »).
     */
    private const PHOTOS = [
        'strateg' => 'strategie',
        'kits' => 'equipe',
        'datamining' => 'data',
        'analytics' => 'tableau',
        'publicite' => 'campagne',
        'video' => 'video',
        'seo' => 'seo',
        'digitalisation' => 'ia',
        'developpement' => 'code',
        'chatbot' => 'repondre',
        'branding' => 'branding',
        'formation' => 'formation',
    ];

    /** Icône de remplacement quand l'image d'une réalisation est absente du disque. */
    private const ICONES_CATEGORIES = [
        'chatbots' => 'whatsapp',
        'communication' => 'world',
        'social' => 'instagram',
        'branding' => 'marque',
        'publicite' => 'google',
    ];

    /**
     * @return array<string, mixed>|null null si la scène ne peut pas démarrer : il faut alors l'ancien accueil
     */
    public static function donnees(): ?array
    {
        $services = Service::orderBy('order_column')->get();
        $canaux = ChatbotChannel::orderBy('order_column')->get();
        $chiffres = Stat::orderBy('order_column')->get();
        $certifications = Certification::orderBy('order_column')->get();

        if ($services->isEmpty() || $chiffres->isEmpty() || $certifications->isEmpty() || $canaux->count() !== self::CANAUX) {
            return null;
        }

        [$agences, $presences] = self::agences();
        self::chargerTextesModifies();

        return [
            'textes' => self::textes(),
            'services' => $services->map(self::service(...)),
            'canaux' => $canaux->map(fn (ChatbotChannel $canal) => [
                'titre' => $canal->localized('label'),
                'texte' => self::phrase($canal, 'canaux', $canal->label_fr),
                'icone' => $canal->icone,
            ]),
            'chiffres' => $chiffres->map(fn (Stat $stat) => [
                'nombre' => $stat->value,
                'titre' => $stat->value.' '.$stat->localized('label'),
                'texte' => self::phrase($stat, 'chiffres', $stat->label_fr),
            ]),
            'certifications' => $certifications->map(self::certification(...)),
            'agences' => $agences,
            'presences' => $presences,
            'valeurs' => CompanyValue::orderBy('order_column')->get(),
            'realisations' => PortfolioItem::orderBy('order_column')->get()->map(fn (PortfolioItem $item) => [
                'titre' => $item->localized('title'),
                'texte' => $item->localized('description'),
                'genre' => trans()->has('accueil3d.genres.'.$item->category) ? __('accueil3d.genres.'.$item->category) : $item->category,
                'image' => self::image($item->image),
                'icone' => self::ICONES_CATEGORIES[$item->category] ?? 'marque',
            ]),
            'temoignages' => Testimonial::orderBy('order_column')->get(),
            'articles' => Article::published()->orderByDesc('published_at')->limit(3)->get()->map(fn (Article $article) => [
                'url' => route('blog.show', $article),
                'titre' => $article->localized('title'),
                'texte' => $article->localized('excerpt'),
                'date' => $article->published_at?->translatedFormat('d M Y'),
                'image' => self::image($article->cover_image),
            ]),
            'faq' => self::faq(),
            'decor' => self::decor(),
        ];
    }

    /**
     * Textes éditables, sans leurs balises de mise en forme (certains titres contiennent <br> et <span>).
     *
     * @return Collection<string, string>
     */
    private static function textes(): Collection
    {
        return SiteText::whereIn('group', ['home', 'services', 'certifications', 'about', 'realisations'])->get()
            ->mapWithKeys(fn (SiteText $texte) => [
                $texte->key => self::insecables($texte->key, Str::squish(html_entity_decode(strip_tags(str_replace('<br>', ' ', (string) $texte->localized('value'))), ENT_QUOTES))),
            ]);
    }

    /**
     * @return array<string, mixed>
     */
    private static function service(Service $service): array
    {
        $titre = Str::slug($service->title_fr);
        $photo = collect(self::PHOTOS)->first(fn (string $photo, string $mot) => str_contains($titre, $mot));
        $image = self::image($service->image);

        return [
            'id' => 'service-'.$service->id,
            'titre' => $service->localized('title'),
            'titre_court' => $service->getAttribute('titre_court_'.app()->getLocale()),
            'texte' => $service->localized('description'),
            'image' => $image ?? ($photo ? asset("images/accueil3d/{$photo}.webp") : null),
            'alt' => $image || ! $photo ? '' : __('accueil3d.photos.'.$photo),
        ];
    }

    /**
     * @return array<string, string|null>
     */
    private static function certification(Certification $certification): array
    {
        $nom = Str::slug($certification->name_fr);
        $reconnue = collect(Certification::ICONES)->keys()->first(fn (string $icone) => str_contains($nom, $icone));
        $sigle = trim(str_ireplace('certification', '', $certification->name_fr));

        return [
            'titre' => $certification->localized('name'),
            'icone' => $certification->icone ?? $reconnue ?? Str::limit($sigle, 5, ''),
            'texte' => self::phrase($certification, 'certifications', $reconnue ?? $sigle),
        ];
    }

    /**
     * Sépare les agences qui ont une adresse des villes où l'on est seulement présent (« N/A » en base).
     *
     * @return array{Collection<int, array<string, string|null>>, array<string, string>}
     */
    private static function agences(): array
    {
        $agences = OfficeLocation::orderBy('order_column')->get()
            ->filter(fn (OfficeLocation $agence) => self::renseigne($agence->address))
            ->map(fn (OfficeLocation $agence) => [
                'ville' => trim(Str::before($agence->eyebrow, '·')),
                'titre' => $agence->localized('title'),
                'adresse' => str_replace("\n", ', ', str_replace("\r", '', $agence->address)),
                'telephone' => self::renseigne($agence->phone) ? $agence->phone : null,
            ])->values();

        $presences = collect(config('strategic_pages.local'))->keys()
            ->mapWithKeys(fn (string $ville) => [Str::title($ville) => route('local.show', $ville)])
            ->except($agences->pluck('ville'))->all();

        return [$agences, $presences];
    }

    private static function renseigne(?string $valeur): bool
    {
        return ! in_array(Str::upper(trim((string) $valeur)), ['', 'N/A', 'NA', '-'], true);
    }

    /** Adresse d'une image envoyée depuis l'administration, ou null si le public ne peut pas y accéder (fichier ou lien public/storage absent). */
    private static function image(?string $chemin): ?string
    {
        return $chemin && is_file(public_path('storage/'.$chemin)) ? asset('storage/'.$chemin) : null;
    }

    /** Phrase d'accompagnement saisie dans l'administration, sinon celle de lang/ quand le nom y est connu. */
    private static function phrase(Model $ligne, string $liste, string $nom): ?string
    {
        $cle = "accueil3d.{$liste}.".Str::slug($nom);

        return $ligne->getAttribute('description_'.app()->getLocale())
            ?: (trans()->has($cle) ? __($cle) : $ligne->getAttribute('description_fr'));
    }

    /** Empêche « : » ou « ? » de passer seul à la ligne. Les textes repris dans les balises SEO restent tels quels. */
    private static function insecables(string $cle, string $texte): string
    {
        return Str::contains($cle, ['.seo.', '.faq.']) ? $texte : preg_replace('/ ([:;?!»])/u', "\u{00A0}$1", $texte);
    }

    /** Remplace, pour cette requête, les textes de lang/accueil3d.php par ceux modifiés dans l'administration. */
    private static function chargerTextesModifies(): void
    {
        $langue = app()->getLocale();
        trans()->load('*', 'accueil3d', $langue); // sans ce chargement, addLines() ferait ignorer le fichier
        trans()->addLines(SiteText::where('group', 'accueil3d')->get()
            ->mapWithKeys(fn (SiteText $texte) => [$texte->key => self::insecables($texte->key, (string) $texte->localized('value'))])->all(), $langue);
    }

    /**
     * @return array<string, string>
     */
    private static function decor(): array
    {
        $envoyees = DecorImage::pluck('image', 'cle');

        return collect(DecorImage::EMPLACEMENTS)
            ->map(fn (array $emplacement, string $cle) => self::image($envoyees->get($cle)) ?? asset($emplacement[1]))->all();
    }

    /**
     * Questions modifiables dans l'administration ; sans elles, celles de l'accueil actuel et leur traduction de lang/en.
     *
     * @return array<int, array{q: string, a: string}>
     */
    private static function faq(): array
    {
        $traduction = trans()->get('accueil3d.faq', [], null, false); // sans repli, sinon le français afficherait l'anglais

        return is_array($traduction) && $traduction ? $traduction : config('strategic_pages.core.home.faq', []);
    }
}
