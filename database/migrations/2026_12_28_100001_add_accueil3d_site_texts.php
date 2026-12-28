<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;

/**
 * Rend modifiables, dans « Textes — Accueil 3D », les textes qui étaient écrits dans le code.
 * La clé est celle du fichier lang : sans ligne en base, le texte du fichier reste affiché.
 */
return new class extends Migration
{
    public function up(): void
    {
        $textes = ['fr' => require lang_path('fr/accueil3d.php'), 'en' => require lang_path('en/accueil3d.php')];
        $textes['fr']['faq'] = $textes['fr']['faq'] ?: config('strategic_pages.core.home.faq', []);
        $ordre = 0;

        foreach ($this->libelles($textes['fr']) as $cle => $libelle) {
            $fr = Arr::get($textes['fr'], $cle);
            $en = Arr::get($textes['en'], $cle);

            if (is_string($fr) && is_string($en)) {
                DB::table('site_texts')->insertOrIgnore([
                    'group' => 'accueil3d',
                    'key' => 'accueil3d.'.$cle,
                    'label' => $libelle,
                    'order_column' => ++$ordre,
                    'value_fr' => $fr,
                    'value_en' => $en,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }
    }

    public function down(): void
    {
        DB::table('site_texts')->where('group', 'accueil3d')->delete();
    }

    /**
     * @param  array<string, mixed>  $fr
     * @return array<string, string>
     */
    private function libelles(array $fr): array
    {
        $libelles = [
            'accroche' => 'Phrase sous le grand titre',
            'agence.titre' => 'Titre',
            'agence.texte' => 'Texte',
            'chatbot.titre' => 'Titre',
            'chatbot.texte' => 'Texte',
            'chatbot.note' => 'Note sous le texte',
            'chatbot.bouton' => 'Bouton',
        ];

        foreach ($fr['chatbot']['conversation'] as $i => [$cote]) {
            $libelles["chatbot.conversation.{$i}.1"] = 'Message '.($i + 1).($cote ? ' (assistant)' : ' (client)');
        }

        $libelles += ['agences.texte' => 'Phrase finale', 'agences.bouton' => 'Bouton'];

        foreach (array_keys($fr['expertises']) as $i => $page) {
            $libelles["expertises.{$page}.0"] = 'Carte '.($i + 1).' : titre';
            $libelles["expertises.{$page}.1"] = 'Carte '.($i + 1).' : texte';
        }

        $libelles += ['blog' => 'Titre', 'faq_titre' => 'Titre'];

        foreach (array_keys($fr['faq']) as $i) {
            $libelles["faq.{$i}.q"] = 'Question '.($i + 1);
            $libelles["faq.{$i}.a"] = 'Réponse '.($i + 1);
        }

        return $libelles;
    }
};
