<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\DecorImage;
use App\Support\ImageAutorisee;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\View\View;

class DecorImageController extends Controller
{
    public function index(): View
    {
        return view('admin.decor-images.index', ['images' => DecorImage::pluck('image', 'cle')]);
    }

    public function update(Request $request, string $cle): RedirectResponse
    {
        abort_unless(isset(DecorImage::EMPLACEMENTS[$cle]), 404);

        $request->validateWithBag($cle, ['image' => ['required', ...ImageAutorisee::regles()]]);

        $ancienne = DecorImage::firstWhere('cle', $cle)?->image;
        DecorImage::updateOrCreate(['cle' => $cle], ['image' => Storage::disk('public')->putFile('decor', $request->file('image'))]);

        if ($ancienne) {
            Storage::disk('public')->delete($ancienne);
        }

        return redirect()->route('admin.decor-images.index')->with('status', 'decor-image-updated');
    }

    /** Remet l'image fournie avec le site. */
    public function destroy(string $cle): RedirectResponse
    {
        if ($image = DecorImage::firstWhere('cle', $cle)) {
            Storage::disk('public')->delete($image->image);
            $image->delete();
        }

        return redirect()->route('admin.decor-images.index')->with('status', 'decor-image-deleted');
    }
}
