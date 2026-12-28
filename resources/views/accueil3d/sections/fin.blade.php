<section id="fin"><div>
<h2>{{ $textes['about.cta.title'] }}</h2>
<a class="bouton" href="#contact">{{ $textes['about.cta.cta_label'] }}</a>
@include('accueil3d.reseaux')
<p>{{ __('site.footer.tagline') }}</p>
<nav class="legal" aria-label="{{ __('site.footer.nav_title') }}"><a href="{{ route('services') }}">{{ __('site.nav.services') }}</a><a href="{{ route('realisations') }}">{{ __('site.nav.realisations') }}</a><a href="{{ route('blog.index') }}">Blog</a><a href="{{ route('about') }}">{{ __('site.nav.about') }}</a><a href="{{ route('faq') }}">{{ __('site.nav.faq') }}</a><a href="{{ route('contact') }}">{{ __('site.nav.contact') }}</a><a href="{{ route('quote') }}">{{ __('site.nav.quote') }}</a>@foreach (array_keys(config('strategic_pages.local')) as $ville)<a href="{{ route('local.show', $ville) }}">{{ Str::title($ville) }}</a>@endforeach</nav>
<nav class="legal" aria-label="{{ __('site.footer.legal_title') }}"><a href="{{ route('legal.mentions') }}">{{ __('site.footer.legal') }}</a><a href="{{ route('legal.privacy') }}">{{ __('site.footer.privacy') }}</a><a href="{{ route('legal.terms') }}">{{ __('site.footer.terms') }}</a><a href="{{ route('legal.cookies') }}">{{ __('site.footer.cookies') }}</a></nav>
{{-- Mention de la voiture : obligation de la licence CC BY 4.0, ne pas retirer --}}
<p class="petit">© {{ date('Y') }} YesWeCange — {{ __('site.footer.rights') }}. {{ __('accueil3d.voiture') }} <a href="https://creativecommons.org/licenses/by/4.0/deed.{{ app()->getLocale() }}" target="_blank" rel="noopener">CC BY 4.0</a>, {{ __('accueil3d.voiture_modifiee') }}</p>
</div></section>
