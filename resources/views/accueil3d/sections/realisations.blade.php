@if ($realisations->isNotEmpty())
<section id="realisations" class="bloc large"><h2>{{ $textes['realisations.header.title'] }}</h2>
<ul class="defile" tabindex="0" aria-label="{{ __('accueil3d.defile') }}">
@foreach ($realisations as $realisation)
<li><div class="visuel">@if ($realisation['image'])<img src="{{ $realisation['image'] }}" alt="" loading="lazy" decoding="async">@else @include('accueil3d.icones.'.$realisation['icone'])@endif</div><p class="genre">{{ $realisation['genre'] }}</p><h3>{{ $realisation['titre'] }}</h3><p>{{ $realisation['texte'] }}</p></li>
@endforeach
</ul>
<p class="suite-lien"><a class="lien-page" href="{{ route('realisations') }}">{{ __('accueil3d.liens.realisations') }}</a></p></section>
@endif
