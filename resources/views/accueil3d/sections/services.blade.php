{{-- Un <li> = un écran géant dans l'avenue. La 3D charge elle-même ces photos ; ici, elles servent à la version à plat. --}}
<section id="services" class="scene"><div class="colle">
<h2>{{ $textes['home.services.title'] }}</h2>
<ul class="etapes services">
@foreach ($services as $service)
<li @if ($service['titre_court']) data-titre="{{ $service['titre_court'] }}" @endif>@if ($service['image'])<img class="photo" data-tex="{{ $service['id'] }}" src="{{ $service['image'] }}" alt="{{ $service['alt'] }}" loading="lazy" decoding="async">@endif<h3>{{ $service['titre'] }}</h3><p>{{ $service['texte'] }}</p></li>
@endforeach
</ul>
<a class="lien-page" href="{{ route('services') }}">{{ $textes['home.services.cta_label'] }}</a>
</div></section>
