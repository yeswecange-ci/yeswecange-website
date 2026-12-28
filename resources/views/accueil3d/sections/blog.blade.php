@if ($articles->isNotEmpty())
<section id="blog" class="bloc"><h2>{{ __('accueil3d.blog') }}</h2>
<div class="articles">
@foreach ($articles as $article)
<a class="article" href="{{ $article['url'] }}">@if ($article['image'])<img src="{{ $article['image'] }}" alt="" loading="lazy" decoding="async">@endif<span>@if ($article['date'])<small>{{ $article['date'] }}</small>@endif<strong>{{ $article['titre'] }}</strong><span>{{ $article['texte'] }}</span><b>{{ __('accueil3d.liens.lire') }}</b></span></a>
@endforeach
</div>
<p class="suite-lien"><a class="lien-page" href="{{ route('blog.index') }}">{{ __('accueil3d.liens.blog') }}</a></p></section>
@endif
