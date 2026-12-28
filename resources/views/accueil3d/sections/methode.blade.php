<section id="methode" class="scene"><div class="colle"><div class="texte">
<h2>{{ $textes['services.method.title'] }}</h2>
<ul class="etapes grandes">
@foreach ([1, 2, 3, 4] as $etape)
<li><h3>{{ $textes["services.method.step{$etape}_title"] }}</h3><p>{{ $textes["services.method.step{$etape}_desc"] }}</p></li>
@endforeach
</ul>
</div></div></section>
