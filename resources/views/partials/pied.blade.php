{{-- Pied de page de la refonte : mêmes liens que l'ancien (layouts/site), sans la voiture 3D donc sans sa mention de licence --}}
<footer class="pied">
<div class="pied-haut">
<div><a href="{{ route('home') }}" class="logo" aria-label="{{ __('accueil3d.accueil_logo') }}">@include('accueil3d.icones.marque')@include('accueil3d.icones.nom')</a>
<p>{{ __('site.footer.tagline') }}</p>
@include('accueil3d.reseaux')</div>
<nav aria-labelledby="pied-navigation"><h2 id="pied-navigation">{{ __('site.footer.nav_title') }}</h2>
<ul>
@foreach (['services', 'realisations', 'about', 'faq', 'contact', 'quote'] as $page)
<li><a href="{{ route($page) }}">{{ __('site.nav.'.$page) }}</a></li>
@endforeach
<li><a href="{{ route('blog.index') }}">Blog</a></li>
</ul></nav>
<nav aria-labelledby="pied-legal"><h2 id="pied-legal">{{ __('site.footer.legal_title') }}</h2>
<ul>
<li><a href="{{ route('legal.mentions') }}">{{ __('site.footer.legal') }}</a></li>
<li><a href="{{ route('legal.privacy') }}">{{ __('site.footer.privacy') }}</a></li>
<li><a href="{{ route('legal.terms') }}">{{ __('site.footer.terms') }}</a></li>
<li><a href="{{ route('legal.cookies') }}">{{ __('site.footer.cookies') }}</a></li>
</ul></nav>
</div>
<p class="pied-bas">© {{ date('Y') }} YesWeCange — {{ __('site.footer.rights') }}</p>
</footer>
