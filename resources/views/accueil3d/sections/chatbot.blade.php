<section id="chatbot" class="scene"><div class="colle"><div class="texte">
<h2>{{ __('accueil3d.chatbot.titre') }}</h2>
<p>{{ __('accueil3d.chatbot.texte') }}</p>
<p class="note">{{ __('accueil3d.chatbot.note') }}</p>
{{-- La scène dessine ces messages sur le téléphone ; sans 3D, ils s'affichent ici --}}
<ul id="conversation">
@foreach (__('accueil3d.chatbot.conversation') as [$cote, $message])
<li data-cote="{{ $cote }}">{{ $message }}</li>
@endforeach
</ul>
<a class="bouton" href="#contact" data-projet="Chatbots &amp; WhatsApp">{{ __('accueil3d.chatbot.bouton') }}</a>
</div></div></section>
