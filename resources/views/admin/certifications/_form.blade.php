@php $certification = $certification ?? null; @endphp

<div class="grid gap-4 sm:grid-cols-2">
    <div>
        <x-input-label for="name_fr" value="Nom (FR)" />
        <x-text-input id="name_fr" name="name_fr" class="mt-1 block w-full" :value="old('name_fr', $certification?->name_fr)" required />
        <x-input-error :messages="$errors->get('name_fr')" class="mt-2" />
    </div>
    <div>
        <x-input-label for="name_en" value="Nom (EN)" />
        <x-text-input id="name_en" name="name_en" class="mt-1 block w-full" :value="old('name_en', $certification?->name_en)" required />
        <x-input-error :messages="$errors->get('name_en')" class="mt-2" />
    </div>

    <div>
        <x-input-label for="issuer_fr" value="Organisme émetteur (FR)" />
        <x-text-input id="issuer_fr" name="issuer_fr" class="mt-1 block w-full" :value="old('issuer_fr', $certification?->issuer_fr)" required />
        <x-input-error :messages="$errors->get('issuer_fr')" class="mt-2" />
    </div>
    <div>
        <x-input-label for="issuer_en" value="Organisme émetteur (EN)" />
        <x-text-input id="issuer_en" name="issuer_en" class="mt-1 block w-full" :value="old('issuer_en', $certification?->issuer_en)" required />
        <x-input-error :messages="$errors->get('issuer_en')" class="mt-2" />
    </div>

    <div>
        <x-input-label for="order_column" value="Ordre d'affichage" />
        <x-text-input id="order_column" name="order_column" type="number" class="mt-1 block w-full" :value="old('order_column', $certification?->order_column ?? 0)" />
        <x-input-error :messages="$errors->get('order_column')" class="mt-2" />
    </div>
    <div>
        <x-input-label for="logo" :value="'Logo' . ($certification ? ' (laisser vide pour garder l\'actuel)' : '')" />
        <input id="logo" name="logo" type="file" accept="image/*" {{ $certification ? '' : 'required' }} class="mt-1 block w-full text-sm text-ywc-text-soft">
        @if ($certification?->logo)
            <img src="{{ asset('storage/' . $certification->logo) }}" alt="" class="mt-2 h-12 rounded border border-ywc-border object-contain bg-white p-1">
        @endif
        <x-input-error :messages="$errors->get('logo')" class="mt-2" />
    </div>

    <div>
        <x-input-label for="description_fr" value="Phrase de l'accueil 3D (FR, optionnelle)" />
        <x-text-input id="description_fr" name="description_fr" class="mt-1 block w-full" :value="old('description_fr', $certification?->description_fr)" maxlength="200" />
        <x-input-error :messages="$errors->get('description_fr')" class="mt-2" />
    </div>
    <div>
        <x-input-label for="description_en" value="Phrase de l'accueil 3D (EN, optionnelle)" />
        <x-text-input id="description_en" name="description_en" class="mt-1 block w-full" :value="old('description_en', $certification?->description_en)" maxlength="200" />
        <x-input-error :messages="$errors->get('description_en')" class="mt-2" />
    </div>
    <div>
        <x-input-label for="icone" value="Symbole dans la scène 3D" />
        <select id="icone" name="icone" class="mt-1 block w-full rounded-md border-ywc-border text-sm shadow-sm focus:border-ywc-blue focus:ring-ywc-blue">
            <option value="">Automatique, selon le nom</option>
            @foreach (\App\Models\Certification::ICONES as $valeur => $libelle)
                <option value="{{ $valeur }}" @selected(old('icone', $certification?->icone) === $valeur)>{{ $libelle }}</option>
            @endforeach
        </select>
        <x-input-error :messages="$errors->get('icone')" class="mt-2" />
    </div>
</div>
