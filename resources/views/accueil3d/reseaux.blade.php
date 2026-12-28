@php
    $reseaux = [
        'whatsapp' => ['WhatsApp', 'https://wa.me/2250777787780?text='.rawurlencode(__('accueil3d.formulaire.whatsapp_message'))],
        'facebook' => ['Facebook', 'https://www.facebook.com/Yes-We-Cange-668925849823227/'],
        'instagram' => ['Instagram', 'https://www.instagram.com/yeswecangeagency/'],
        'linkedin' => ['LinkedIn', 'https://fr.linkedin.com/company/yeswecange'],
        'x' => ['X (Twitter)', 'https://twitter.com/yeswecange'],
    ];
@endphp
<div class="reseaux">
@foreach ($reseaux as $icone => [$nom, $adresse])
<a href="{{ $adresse }}" target="_blank" rel="noopener" aria-label="{{ $nom }}">@include('accueil3d.icones.'.$icone)</a>
@endforeach
</div>
