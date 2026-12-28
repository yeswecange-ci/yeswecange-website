@php
    // Même route, mêmes champs et mêmes règles que partials/contact-cta (App\Http\Requests\LeadRequest)
    $envoyee = (bool) session('contact_success');
    $messages = __('accueil3d.formulaire.erreurs');
    $premiere = collect(array_keys($messages))->first(fn ($champ) => $errors->has($champ));
@endphp
<section id="contact" class="bloc"><div class="panneau">
<div class="infos">
<h2>{{ __('site.contact.title') }}</h2>
<p>{{ __('site.contact.lead') }}</p>
<p>{{ __('site.contact.hours') }} : {{ __('site.contact.hours_value') }}</p>
<a class="bouton" href="https://wa.me/2250777787780?text={{ rawurlencode(__('accueil3d.formulaire.whatsapp_message')) }}" target="_blank" rel="noopener">@include('accueil3d.icones.whatsapp'){{ __('accueil3d.formulaire.whatsapp') }}</a>
@foreach ($agences as $agence)
<p><strong>{{ $agence['titre'] }}</strong><br>{{ $agence['adresse'] }}<br>@if ($agence['telephone'])<a href="tel:{{ preg_replace('/[^+\d]/', '', $agence['telephone']) }}">{{ $agence['telephone'] }}</a> @endif<a href="https://www.google.com/maps/search/?api=1&amp;query={{ rawurlencode($agence['adresse'].', '.$agence['ville']) }}" target="_blank" rel="noopener">{{ __('accueil3d.agences.plan') }}</a></p>
@endforeach
<p><a href="mailto:contact@yeswecange.com">contact@yeswecange.com</a></p>
<a class="lien-page" href="{{ route('contact') }}">{{ __('accueil3d.liens.contact') }}</a>
</div>
<div class="saisie">
{{-- autofocus : sans JavaScript, le navigateur se place seul sur la confirmation ou sur le champ à corriger --}}
<div role="status" id="merci" tabindex="-1" @if ($envoyee) autofocus @else hidden @endif>
<h3>{{ __('accueil3d.formulaire.envoyee') }}</h3>
<p>{{ __('site.contact.success') }}</p>
<a class="bouton" id="recommencer" href="{{ route('home') }}#contact">{{ __('accueil3d.formulaire.recommencer') }}</a>
</div>
<form id="formulaire" method="POST" action="{{ route('contact.store') }}" @if ($envoyee) hidden @endif @foreach ($messages as $champ => $message) data-erreur-{{ $champ }}="{{ $message }}" @endforeach>
@csrf
<div class="piege" aria-hidden="true"><label>Ne pas remplir <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
<p role="alert" id="erreur" @unless ($errors->any()) hidden @endunless>{{ $premiere ? $messages[$premiere] : __('site.contact.error') }}</p>
<div class="champs">
<label>{{ __('site.contact.form_name') }}<input type="text" name="name" value="{{ old('name') }}" autocomplete="name" maxlength="120" required @error('name') aria-invalid="true" aria-describedby="erreur" @enderror @if ($premiere === 'name') autofocus @endif></label>
<label>{{ __('site.contact.form_email') }}<input type="email" name="email" value="{{ old('email') }}" autocomplete="email" inputmode="email" maxlength="190" required @error('email') aria-invalid="true" aria-describedby="erreur" @enderror @if ($premiere === 'email') autofocus @endif></label>
<label>{{ __('site.contact.form_phone') }} {{ __('accueil3d.formulaire.facultatif') }}<input type="tel" name="phone" value="{{ old('phone') }}" autocomplete="tel" maxlength="40" @error('phone') aria-invalid="true" aria-describedby="erreur" @enderror @if ($premiere === 'phone') autofocus @endif></label>
<label>{{ __('site.contact.form_company') }} {{ __('accueil3d.formulaire.facultatif') }}<input type="text" name="company" value="{{ old('company') }}" autocomplete="organization" maxlength="120" @error('company') aria-invalid="true" aria-describedby="erreur" @enderror @if ($premiere === 'company') autofocus @endif></label>
</div>
<label>{{ __('accueil3d.formulaire.service') }} {{ __('accueil3d.formulaire.facultatif') }}<select name="service" id="service"><option value="">{{ __('accueil3d.formulaire.service_vide') }}</option>
@foreach (__('accueil3d.formulaire.services') as $valeur => $libelle)
<option value="{{ $valeur }}" @selected(old('service') === $valeur)>{{ $libelle }}</option>
@endforeach
</select></label>
<label>{{ __('site.contact.form_message') }}<textarea name="message" rows="4" maxlength="5000" required @error('message') aria-invalid="true" aria-describedby="erreur" @enderror @if ($premiere === 'message') autofocus @endif>{{ old('message') }}</textarea></label>
<label class="accord"><input type="checkbox" name="consent" value="1" required @checked(old('consent')) @error('consent') aria-invalid="true" aria-describedby="erreur" @enderror @if ($premiere === 'consent') autofocus @endif><span>{{ __('site.contact.form_consent') }} <a href="{{ route('legal.privacy') }}" target="_blank" rel="noopener">{{ __('accueil3d.formulaire.politique') }}</a></span></label>
<button type="submit" class="bouton">{{ __('site.contact.submit') }}</button>
</form>
</div>
</div></section>
