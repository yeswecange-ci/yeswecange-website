<x-app-layout>
    <x-slot name="header">
        <h2 class="font-display text-xl font-bold tracking-[-0.01em] text-ywc-ink">Décor 3D (page d'accueil)</h2>
    </x-slot>

    <div>
        <div class="max-w-3xl mx-auto space-y-6">
            <x-auth-session-status class="rounded-lg bg-ywc-bg-soft px-4 py-2" :status="session('status') ? 'Décor enregistré.' : null" />

            @foreach (\App\Models\DecorImage::EMPLACEMENTS as $cle => [$libelle, $fournie])
                <section class="rounded-2xl border border-ywc-border bg-white p-6">
                    <h3 class="mb-3 font-semibold text-ywc-ink">{{ $libelle }}</h3>
                    <div class="flex flex-wrap items-start gap-6">
                        <img src="{{ isset($images[$cle]) ? asset('storage/'.$images[$cle]) : asset($fournie) }}" alt="" class="h-32 rounded-lg border border-ywc-border object-cover">
                        <div class="min-w-0 flex-1 space-y-3">
                            <form method="POST" action="{{ route('admin.decor-images.update', $cle) }}" enctype="multipart/form-data" class="space-y-3">
                                @csrf
                                @method('PUT')
                                <x-input-label :for="'image_'.$cle" value="Nouvelle image (JPEG, PNG ou WebP, 2 Mo et 4000 px au plus)" />
                                <input id="image_{{ $cle }}" name="image" type="file" accept="{{ \App\Support\ImageAutorisee::ACCEPT }}" required class="block w-full text-sm text-ywc-text-soft">
                                <x-input-error :messages="$errors->getBag($cle)->get('image')" class="mt-2" />
                                <x-primary-button>Enregistrer</x-primary-button>
                            </form>
                            @isset($images[$cle])
                                <form method="POST" action="{{ route('admin.decor-images.destroy', $cle) }}" onsubmit="return confirm('Remettre l\'image d\'origine ?');">
                                    @csrf
                                    @method('DELETE')
                                    <button type="submit" class="text-sm font-semibold text-red-600 hover:underline">Remettre l'image d'origine</button>
                                </form>
                            @endisset
                        </div>
                    </div>
                </section>
            @endforeach
        </div>
    </div>
</x-app-layout>
