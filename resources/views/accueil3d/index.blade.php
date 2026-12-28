@php
    // Au retour du formulaire, on va droit au résultat, sans rejouer l'entrée animée
    $retour = session('contact_success') || $errors->any();
@endphp
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" @if ($retour) data-retour="#contact" @endif>
<head>
@include('partials.analytics')
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="google-site-verification" content="H0o1TMh8dbL4Vc0507W_b9wBzT8RIB9dFyHYNkh4jVA" />
<meta name="msvalidate.01" content="7F61C7996EC87EF17F3420CCD78650F9" />
@section('title', 'YesWeCange — ' . $textes['home.seo.title'])
@section('meta_description', $textes['home.seo.meta_description'])
@include('partials.seo')
@include('partials.home-jsonld')
@if ($faq)
<script type="application/ld+json">
{!! json_encode([
    '@@context' => 'https://schema.org',
    '@type' => 'FAQPage',
    'mainEntity' => collect($faq)->map(fn ($item) => [
        '@type' => 'Question',
        'name' => $item['q'],
        'acceptedAnswer' => ['@type' => 'Answer', 'text' => $item['a']],
    ])->all(),
], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG) !!}
</script>
@endif
@vite(['resources/css/accueil3d.css', 'resources/js/accueil3d.js'])
</head>
<body>
@unless ($retour)
{{-- L'entrée se prépare avant le premier affichage : pas de flash de la page, et une sécurité si la 3D ne démarre pas --}}
<script>(function(r){if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!location.hash&&scrollY<50){r.classList.add('intro');setTimeout(function(){if(!r.classList.contains('joue'))r.classList.remove('intro')},9000)}})(document.documentElement)</script>
@endunless
<a href="#accueil" class="evitement">{{ __('accueil3d.contenu') }}</a>
<div id="chargement" aria-hidden="true">@include('accueil3d.icones.marque')</div>
<button type="button" id="passer">{{ __('accueil3d.passer') }}</button>
<canvas id="scene" aria-hidden="true" @foreach (__('accueil3d.scene') as $nom => $mot) data-{{ $nom }}="{{ $mot }}" @endforeach></canvas>
@include('accueil3d.entete')
<main>
@include('accueil3d.sections.accueil')
@include('accueil3d.sections.agence')
@include('accueil3d.sections.services')
@include('accueil3d.sections.methode')
@include('accueil3d.sections.chatbot')
@include('accueil3d.sections.canaux')
@include('accueil3d.sections.agences')
@include('accueil3d.sections.chiffres')
@include('accueil3d.sections.certifications')
@include('accueil3d.sections.a-propos')
<div id="suite">
@include('accueil3d.sections.expertises')
@include('accueil3d.sections.valeurs')
@include('accueil3d.sections.realisations')
@include('accueil3d.sections.clients')
@include('accueil3d.sections.temoignages')
@include('accueil3d.sections.blog')
@include('accueil3d.sections.faq')
@include('accueil3d.sections.contact')
</div>
@include('accueil3d.sections.fin')
</main>
{{-- Images propres au décor 3D : à ne pas relier aux photos de services --}}
<div hidden><img data-tex="decor-campagne" src="{{ asset('images/accueil3d/campagne.webp') }}" alt=""><img data-tex="decor-client" src="{{ asset('images/accueil3d/repondre.webp') }}" alt=""></div>
@include('partials.cookie-banner')
</body>
</html>
