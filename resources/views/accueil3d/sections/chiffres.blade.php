<section id="chiffres" class="scene"><div class="colle"><div class="texte">
<h2>{{ $textes['home.trust.title'] }}</h2>
<ul class="etapes grandes">
@foreach ($chiffres as $chiffre)
<li data-nombre="{{ $chiffre['nombre'] }}"><h3>{{ $chiffre['titre'] }}</h3><p>{{ $chiffre['texte'] }}</p></li>
@endforeach
</ul>
<a class="lien-page" href="{{ route('realisations') }}">{{ __('accueil3d.liens.realisations') }}</a>
</div></div></section>
