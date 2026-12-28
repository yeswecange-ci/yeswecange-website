<?php

namespace App\Models;

use App\Support\Concerns\HasLocalizedContent;
use Illuminate\Database\Eloquent\Model;

class Certification extends Model
{
    use HasLocalizedContent;

    /** Symboles que la scène 3D sait dessiner (liste fermée) : valeur => libellé. */
    public const ICONES = [
        'facebook' => 'Facebook',
        'google' => 'Google',
        'tiktok' => 'TikTok',
        'instagram' => 'Instagram',
        'linkedin' => 'LinkedIn',
        'youtube' => 'YouTube',
    ];

    protected $fillable = [
        'order_column',
        'name_fr',
        'name_en',
        'issuer_fr',
        'issuer_en',
        'description_fr',
        'description_en',
        'icone',
        'logo',
    ];
}
