@if ($valeurs->isNotEmpty())
<section id="valeurs" class="bloc"><h2>{{ $textes['about.values.title'] }}</h2>
<ul class="lignes">
@foreach ($valeurs as $valeur)
<li><h3>{{ $valeur->localized('title') }}</h3><p>{{ $valeur->localized('description') }}</p></li>
@endforeach
</ul></section>
@endif
