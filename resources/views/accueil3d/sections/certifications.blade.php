<section id="certifications" class="scene"><div class="colle"><div class="texte">
<h2>{{ $textes['certifications.header.title'] }}</h2>
<ul class="etapes grandes">
@foreach ($certifications as $certification)
<li data-icone="{{ $certification['icone'] }}"><h3>{{ $certification['titre'] }}</h3><p>{{ $certification['texte'] }}</p></li>
@endforeach
</ul>
<a class="lien-page" href="{{ route('certifications') }}">{{ __('accueil3d.liens.certifications') }}</a>
</div></div></section>
