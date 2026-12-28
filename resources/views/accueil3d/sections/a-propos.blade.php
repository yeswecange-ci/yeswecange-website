{{-- La scène attend exactement trois étapes ici --}}
<section id="a-propos" class="scene"><div class="colle"><div class="texte">
<h2>{{ $textes['about.header.title'] }}</h2>
<ul class="etapes grandes">
<li><h3>{{ $textes['about.manifesto.title'] }}</h3><p>{{ $textes['about.header.lead'] }}</p></li>
<li><h3>{{ __('accueil3d.ailleurs') }}</h3><p>{{ $textes['about.loyalty.painpoint1'] }} {{ $textes['about.loyalty.painpoint2'] }} {{ $textes['about.loyalty.painpoint3'] }}</p></li>
<li><h3>YesWeCange</h3><p>{{ $textes['about.loyalty.win1'] }} {{ $textes['about.loyalty.win2'] }} {{ $textes['about.loyalty.win3'] }}</p></li>
</ul>
<a class="lien-page" href="{{ route('about') }}">{{ __('accueil3d.liens.apropos') }}</a>
</div></div></section>
