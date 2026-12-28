<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Image envoyée depuis l'administration pour remplacer une image fournie du décor 3D.
 */
class DecorImage extends Model
{
    /** Emplacements prévus par la scène : clé => libellé et image fournie. */
    public const EMPLACEMENTS = [
        'campagne' => ['Panneau publicitaire de la ville', 'images/accueil3d/campagne.webp'],
        'client' => ['Portrait du client (scène du chatbot)', 'images/accueil3d/repondre.webp'],
    ];

    protected $fillable = ['cle', 'image'];
}
