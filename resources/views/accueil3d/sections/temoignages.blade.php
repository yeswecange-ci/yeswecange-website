@if ($temoignages->isNotEmpty())
<section id="temoignages" class="bloc"><h2>{{ $textes['home.testimonials.title'] }}</h2>
<ul class="avis">
@foreach ($temoignages as $temoignage)
<li><p class="etoiles" role="img" aria-label="{{ __('accueil3d.etoiles') }}">★★★★★</p><p>{{ $temoignage->localized('quote') }}</p><p><strong>{{ $temoignage->author_name }}</strong><br>{{ $temoignage->localized('role') }}</p></li>
@endforeach
</ul></section>
@endif
