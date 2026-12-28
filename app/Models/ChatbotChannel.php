<?php

namespace App\Models;

use App\Support\Concerns\HasLocalizedContent;
use Illuminate\Database\Eloquent\Model;

class ChatbotChannel extends Model
{
    use HasLocalizedContent;

    /** Symboles que la scène 3D sait dessiner (liste fermée) : valeur => libellé. */
    public const ICONES = [
        'whatsapp' => 'WhatsApp',
        'web' => 'Site web',
        'messenger' => 'Messenger',
        'appel' => 'Appel',
        'data' => 'Données',
        'jeu' => 'Jeu',
    ];

    protected $fillable = [
        'order_column',
        'label_fr',
        'label_en',
        'description_fr',
        'description_en',
        'icone',
    ];
}
