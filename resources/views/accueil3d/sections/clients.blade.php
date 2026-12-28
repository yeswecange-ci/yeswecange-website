<section id="clients" class="bloc"><h2>{{ $textes['home.trust.eyebrow'] }}</h2>
<p class="chapeau">{{ $textes['home.trust.intro'] }}</p>
<ul class="logos">
@foreach (config('site.logos_clients') as $fichier => $nom)
<li><img src="{{ asset('images/clients/legers/'.pathinfo($fichier, PATHINFO_FILENAME).'.webp') }}" alt="{{ $nom }}" loading="lazy" decoding="async"></li>
@endforeach
</ul></section>
