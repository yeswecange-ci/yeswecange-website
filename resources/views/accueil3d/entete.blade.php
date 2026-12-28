<header>
<a href="{{ route('home') }}" class="logo" aria-label="{{ __('accueil3d.accueil_logo') }}">@include('accueil3d.icones.marque')@include('accueil3d.icones.nom')</a>
<nav aria-label="{{ __('accueil3d.menu_principal') }}" id="navigation">
<a href="{{ route('home') }}" aria-current="page">{{ __('site.nav.home') }}</a>
<a href="{{ route('services') }}">{{ __('site.nav.services') }}</a>
<a href="{{ route('certifications') }}">{{ __('site.nav.certifications') }}</a>
<a href="{{ route('blog.index') }}">Blog</a>
<a href="{{ route('about') }}">{{ __('site.nav.about') }}</a>
<a href="{{ route('faq') }}">{{ __('site.nav.faq') }}</a>
<a href="{{ route('contact') }}">{{ __('site.nav.contact') }}</a>
<div class="langues" role="group" aria-label="{{ __('site.lang.switch') }}">
@foreach (['fr', 'en'] as $langue)
<a href="{{ route('locale.switch', $langue) }}" lang="{{ $langue }}" hreflang="{{ $langue }}" aria-label="{{ __('site.lang.'.$langue) }}" @if (app()->getLocale() === $langue) aria-current="true" @endif>{{ $langue }}</a>
@endforeach
</div>
<div class="reseaux-menu">@include('accueil3d.reseaux')</div>
</nav>
<a href="{{ route('quote') }}" class="fort">{{ __('site.nav.quote') }}</a>
<button type="button" id="menu" aria-expanded="false" aria-controls="navigation" data-ouvrir="{{ __('site.nav.menu') }}" data-fermer="{{ __('site.nav.close') }}">{{ __('site.nav.menu') }}</button>
</header>
