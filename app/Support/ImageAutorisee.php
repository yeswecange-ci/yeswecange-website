<?php

namespace App\Support;

/**
 * Règles des images affichées dans la scène 3D. Pas de SVG : il peut contenir du script.
 * La limite de dimensions protège les téléphones, qui décodent l'image entière en mémoire.
 */
class ImageAutorisee
{
    public const ACCEPT = 'image/jpeg,image/png,image/webp';

    /**
     * @return array<int, string>
     */
    public static function regles(): array
    {
        return ['image', 'mimes:jpg,jpeg,png,webp', 'max:2048', 'dimensions:max_width=4000,max_height=4000'];
    }
}
