@php
    $chatbotChannel = $chatbotChannel ?? null;
@endphp

<div class="grid gap-4 sm:grid-cols-2">
    <div>
        <x-input-label for="label_fr" value="Libellé (FR)" />
        <x-text-input id="label_fr" name="label_fr" class="mt-1 block w-full" :value="old('label_fr', $chatbotChannel?->label_fr)" required />
        <x-input-error :messages="$errors->get('label_fr')" class="mt-2" />
    </div>
    <div>
        <x-input-label for="label_en" value="Libellé (EN)" />
        <x-text-input id="label_en" name="label_en" class="mt-1 block w-full" :value="old('label_en', $chatbotChannel?->label_en)" required />
        <x-input-error :messages="$errors->get('label_en')" class="mt-2" />
    </div>

    <div>
        <x-input-label for="order_column" value="Ordre d'affichage" />
        <x-text-input id="order_column" name="order_column" type="number" class="mt-1 block w-full" :value="old('order_column', $chatbotChannel?->order_column ?? 0)" />
        <x-input-error :messages="$errors->get('order_column')" class="mt-2" />
    </div>

    <div>
        <x-input-label for="description_fr" value="Phrase de l'accueil 3D (FR, optionnelle)" />
        <x-text-input id="description_fr" name="description_fr" class="mt-1 block w-full" :value="old('description_fr', $chatbotChannel?->description_fr)" maxlength="200" />
        <x-input-error :messages="$errors->get('description_fr')" class="mt-2" />
    </div>
    <div>
        <x-input-label for="description_en" value="Phrase de l'accueil 3D (EN, optionnelle)" />
        <x-text-input id="description_en" name="description_en" class="mt-1 block w-full" :value="old('description_en', $chatbotChannel?->description_en)" maxlength="200" />
        <x-input-error :messages="$errors->get('description_en')" class="mt-2" />
    </div>
    <div>
        <x-input-label for="icone" value="Symbole dans la scène 3D" />
        <select id="icone" name="icone" class="mt-1 block w-full rounded-md border-ywc-border text-sm shadow-sm focus:border-ywc-blue focus:ring-ywc-blue">
            <option value="">Selon l'ordre d'affichage</option>
            @foreach (\App\Models\ChatbotChannel::ICONES as $valeur => $libelle)
                <option value="{{ $valeur }}" @selected(old('icone', $chatbotChannel?->icone) === $valeur)>{{ $libelle }}</option>
            @endforeach
        </select>
        <x-input-error :messages="$errors->get('icone')" class="mt-2" />
    </div>
</div>
