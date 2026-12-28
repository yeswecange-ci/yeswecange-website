@php $en = app()->getLocale() === 'en'; @endphp
@extends('layouts.site')

@section('title', __('site.legal.mentions_title') . ' — YesWeCange')
@section('meta_description', $en ? 'Legal notice for the YesWeCange website.' : 'Mentions légales du site YesWeCange.')

@section('content')

  @include('partials.page-header', [
    'eyebrow' => __('site.legal.mentions_title'),
    'title' => __('site.legal.mentions_title'),
    'lead' => __('site.legal.updated') . ' : ' . now()->format('d/m/Y'),
  ])

  <section class="mx-auto max-w-3xl px-5 py-16 sm:px-[30px] sm:py-20">
    <div data-breveal class="legal-prose">
      {!! $page->localized('body') !!}
    </div>
    {{-- Obligation de la licence CC BY 4.0 de la voiture de l'accueil 3D : ne pas retirer --}}
    <div class="legal-prose mt-10">
      <h2>{{ __('accueil3d.credits') }}</h2>
      <p>{{ __('accueil3d.voiture') }} <a href="https://creativecommons.org/licenses/by/4.0/deed.{{ app()->getLocale() }}" target="_blank" rel="noopener">CC BY 4.0</a>, {{ __('accueil3d.voiture_modifiee') }}</p>
    </div>
  </section>

@endsection
