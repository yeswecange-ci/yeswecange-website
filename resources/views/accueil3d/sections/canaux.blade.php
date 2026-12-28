{{-- La scène attend exactement six canaux : voir App\Support\Accueil3d --}}
<section id="canaux" class="scene"><div class="colle"><div class="texte droite">
<h2>{{ $textes['home.chatbots.title'] }}</h2>
<ul class="etapes">
@foreach ($canaux as $canal)
<li @if ($canal['icone']) data-icone="{{ $canal['icone'] }}" @endif><h3>{{ $canal['titre'] }}</h3><p>{{ $canal['texte'] }}</p></li>
@endforeach
</ul>
</div></div></section>
