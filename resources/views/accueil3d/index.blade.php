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
<link rel="preload" href="{{ Vite::asset('resources/fonts/cabin.woff2') }}" as="font" type="font/woff2" crossorigin>
@include('partials.prechargement')
@vite(['resources/css/accueil3d.css', 'resources/js/accueil3d.js'])
</head>
<body>
{{-- Avant le premier affichage : entrée animée, simple voile, ou page à plat tout de suite (réseau très lent, économie de données).
     Si la scène n'est pas arrivée à temps, la page s'affiche sans elle : on n'attend jamais devant un écran noir. --}}
<script>(function(r,n){var c=n.connection||{},s={};try{s=sessionStorage}catch(e){}
if(matchMedia('(prefers-reduced-motion: reduce)').matches||c.saveData||/2g/.test(c.effectiveType)||n.deviceMemory<1)return r.classList.add('leger');
var film={{ $retour ? 'false' : 'true' }}&&!location.hash&&scrollY<50&&!s['ywc-reprise']&&!s['ywc-vu'];r.classList.add(film?'intro':'voile');
var l=document.createElement('link');l.rel='modulepreload';l.href='{{ Vite::asset('resources/js/accueil3d/scene.js') }}';document.head.appendChild(l);
setTimeout(function(){if(!window.ywcMonte)r.classList.remove('intro','voile')},film?3500:2000)})(document.documentElement,navigator)</script>
<a href="#accueil" class="evitement">{{ __('accueil3d.contenu') }}</a>
<div id="chargement" aria-hidden="true">@include('accueil3d.icones.marque')</div>
<button type="button" id="passer">{{ __('accueil3d.passer') }}</button>
<button type="button" id="voir3d" class="bouton" hidden>{{ __('accueil3d.voir_3d') }}</button>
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
<div hidden>@foreach ($decor as $cle => $image)<img data-tex="decor-{{ $cle }}" src="{{ $image }}" alt="" loading="lazy">@endforeach</div>
@include('partials.cookie-banner')
</body>
</html>
