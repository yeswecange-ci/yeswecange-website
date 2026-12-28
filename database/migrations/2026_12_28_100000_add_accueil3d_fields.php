<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

/**
 * Champs de l'accueil 3D. Rien d'existant n'est modifié : nouvelles colonnes vides et nouvelle table.
 */
return new class extends Migration
{
    /** Tables qui reçoivent une phrase d'accompagnement => [liste de lang/accueil3d.php, colonne du nom]. */
    private const DESCRIPTIONS = [
        'chatbot_channels' => ['canaux', 'label_fr'],
        'stats' => ['chiffres', 'label_fr'],
        'certifications' => ['certifications', 'name_fr'],
    ];

    public function up(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->string('titre_court_fr', 40)->nullable();
            $table->string('titre_court_en', 40)->nullable();
        });

        foreach (array_keys(self::DESCRIPTIONS) as $nom) {
            Schema::table($nom, function (Blueprint $table) use ($nom) {
                $table->string('description_fr', 200)->nullable();
                $table->string('description_en', 200)->nullable();
                if ($nom !== 'stats') {
                    $table->string('icone', 20)->nullable();
                }
            });
        }

        Schema::create('decor_images', function (Blueprint $table) {
            $table->id();
            $table->string('cle', 40)->unique();
            $table->string('image');
            $table->timestamps();
        });

        $this->recopierLesPhrases();
    }

    public function down(): void
    {
        Schema::dropIfExists('decor_images');

        foreach (array_keys(self::DESCRIPTIONS) as $nom) {
            Schema::table($nom, fn (Blueprint $table) => $table->dropColumn(
                $nom === 'stats' ? ['description_fr', 'description_en'] : ['description_fr', 'description_en', 'icone']
            ));
        }

        Schema::table('services', fn (Blueprint $table) => $table->dropColumn(['titre_court_fr', 'titre_court_en']));
    }

    /** L'administration montre ainsi la phrase affichée sur le site, au lieu d'un champ vide. */
    private function recopierLesPhrases(): void
    {
        $textes = ['fr' => require lang_path('fr/accueil3d.php'), 'en' => require lang_path('en/accueil3d.php')];

        foreach (self::DESCRIPTIONS as $table => [$liste, $colonne]) {
            foreach (DB::table($table)->get(['id', $colonne]) as $ligne) {
                $nom = collect($textes['fr'][$liste])->keys()->first(fn (string $cle) => str_contains(Str::slug($ligne->{$colonne}), $cle));

                if ($nom && isset($textes['en'][$liste][$nom])) {
                    DB::table($table)->where('id', $ligne->id)->update([
                        'description_fr' => $textes['fr'][$liste][$nom],
                        'description_en' => $textes['en'][$liste][$nom],
                    ]);
                }
            }
        }
    }
};
