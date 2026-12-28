<section id="expertises" class="bloc"><h2>{{ $textes['home.services.eyebrow'] }}</h2>
<ul class="cartes">
@foreach (__('accueil3d.expertises') as $page => [$titre, $texte])
<li><a href="{{ route('expertise.show', $page) }}"><h3>{{ $titre }}</h3><p>{{ $texte }}</p></a></li>
@endforeach
</ul></section>
