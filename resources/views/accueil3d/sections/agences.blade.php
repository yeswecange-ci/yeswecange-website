<section id="agences" class="scene"><div class="colle"><div class="texte droite">
<h2>{{ $textes['home.offices.title'] }}</h2>
<p>@foreach ($agences as $agence)<strong>{{ $agence['ville'] }}</strong>, {{ $agence['adresse'] }}.@unless ($loop->last)<br>@endunless @endforeach</p>
<p>@if ($presences){{ __('accueil3d.agences.presence') }} @foreach ($presences as $ville => $adresse)@if (! $loop->first && $loop->last) {{ __('accueil3d.agences.et') }} @elseif (! $loop->first), @endif<a href="{{ $adresse }}">{{ $ville }}</a>@endforeach. @endif{{ __('accueil3d.agences.texte') }}</p>
<a class="bouton" href="#contact">{{ __('accueil3d.agences.bouton') }}</a>
</div></div></section>
