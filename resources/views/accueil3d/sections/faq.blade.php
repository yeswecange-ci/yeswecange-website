@if ($faq)
<section id="faq" class="bloc"><h2>{{ __('accueil3d.faq_titre') }}</h2>
<div class="questions">
@foreach ($faq as $question)
<details><summary>{{ $question['q'] }}</summary><p>{{ $question['a'] }}</p></details>
@endforeach
</div>
<p class="suite-lien"><a class="lien-page" href="{{ route('faq') }}">{{ __('accueil3d.liens.faq') }}</a></p></section>
@endif
