{{-- Partagé par l'accueil 3D et les pages intérieures (layouts/site) --}}
<header class="entete">
<a href="{{ route('home') }}" class="logo" aria-label="{{ __('accueil3d.accueil_logo') }}">@include('accueil3d.icones.marque')@include('accueil3d.icones.nom')</a>
<nav aria-label="{{ __('accueil3d.menu_principal') }}" id="navigation">
<a href="{{ route('home') }}" @if (request()->routeIs('home')) aria-current="page" @endif>{{ __('site.nav.home') }}</a>
<a href="{{ route('services') }}" @if (request()->routeIs('services')) aria-current="page" @endif>{{ __('site.nav.services') }}</a>
<a href="{{ route('certifications') }}" @if (request()->routeIs('certifications')) aria-current="page" @endif>{{ __('site.nav.certifications') }}</a>
<a href="{{ route('blog.index') }}" @if (request()->routeIs('blog.*')) aria-current="page" @endif>Blog</a>
<a href="{{ route('about') }}" @if (request()->routeIs('about')) aria-current="page" @endif>{{ __('site.nav.about') }}</a>
<a href="{{ route('faq') }}" @if (request()->routeIs('faq')) aria-current="page" @endif>{{ __('site.nav.faq') }}</a>
<a href="{{ route('contact') }}" @if (request()->routeIs('contact')) aria-current="page" @endif>{{ __('site.nav.contact') }}</a>
<div class="langues" role="group" aria-label="{{ __('site.lang.switch') }}">
@foreach (['fr', 'en'] as $langue)
<a href="{{ route('locale.switch', $langue) }}" lang="{{ $langue }}" hreflang="{{ $langue }}" aria-label="{{ __('site.lang.'.$langue) }}" @if (app()->getLocale() === $langue) aria-current="true" @endif>{{ $langue }}</a>
@endforeach
</div>
<div class="reseaux-menu">@include('accueil3d.reseaux')</div>
</nav>
<a href="{{ route('quote') }}" class="fort">{{ __('site.nav.quote') }}</a>
<button type="button" id="menu" aria-expanded="false" aria-controls="navigation" data-ouvrir="{{ __('site.nav.menu') }}" data-fermer="{{ __('site.nav.close') }}" aria-label="{{ __('site.nav.menu') }}"><span class="traits"></span></button>
</header>
