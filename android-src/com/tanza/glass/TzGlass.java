package com.tanza.glass;

import android.app.WallpaperColors;
import android.app.WallpaperManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.drawable.ColorDrawable;
import android.os.Build;
import android.util.TypedValue;
import android.view.Window;
import androidx.annotation.RequiresApi;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/* See-through window, like the one of the PC app: the phone's own screen (home screen, wallpaper) shows behind Tanza.
   Only Android 11 and newer let a running app become see-through, so MainActivity registers this there only
   (scripts/android-extras.sh); on older phones the page finds no TzGlass and works as before. */
@RequiresApi(30)
@CapacitorPlugin(name = "TzGlass")
public class TzGlass extends Plugin {
    private boolean on = false;

    @PluginMethod
    public void set(PluginCall call) {
        boolean want = Boolean.TRUE.equals(call.getBoolean("on", false));
        getActivity().runOnUiThread(() -> {
            try {
                if (want != on && (getActivity().setTranslucent(want) || !want)) { on = want; paint(); }
            } catch (Throwable e) { call.reject(String.valueOf(e.getMessage())); return; }
            call.resolve(new JSObject().put("on", on).put("wall", on ? wall() : ""));
        });
    }

    /* the window and the page view get no colour of their own while see-through is on */
    private void paint() {
        Window w = getActivity().getWindow();
        w.setFormat(on ? PixelFormat.TRANSLUCENT : PixelFormat.OPAQUE);
        w.setBackgroundDrawable(new ColorDrawable(on ? Color.TRANSPARENT : themeBack()));
        getBridge().getWebView().setBackgroundColor(on ? Color.TRANSPARENT : Color.WHITE);
        /* a new window background drops the room Capacitor keeps for the status and navigation bars: ask for it again */
        ViewCompat.requestApplyInsets(w.getDecorView());
        bars();
    }

    /* the clock and battery lie on the phone's screen, so they are dark or light to suit its wallpaper */
    private void bars() {
        Window w = getActivity().getWindow();
        boolean night = (getContext().getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        boolean dark = on ? wantsDarkWords() : !night;
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(w, w.getDecorView());
        c.setAppearanceLightStatusBars(dark);
        c.setAppearanceLightNavigationBars(dark);
    }

    /* is the wallpaper dark or light? "" when the phone does not say; the page makes its panels as clear as that allows */
    private String wall() {
        try {
            WallpaperColors k = WallpaperManager.getInstance(getContext()).getWallpaperColors(WallpaperManager.FLAG_SYSTEM);
            return k == null ? "" : k.getPrimaryColor().luminance() < 0.2f ? "dark" : "light";
        } catch (Throwable e) { return ""; }
    }

    private boolean wantsDarkWords() {
        if (Build.VERSION.SDK_INT < 31) return false;
        try {
            WallpaperColors k = WallpaperManager.getInstance(getContext()).getWallpaperColors(WallpaperManager.FLAG_SYSTEM);
            return k != null && (k.getColorHints() & WallpaperColors.HINT_SUPPORTS_DARK_TEXT) != 0;
        } catch (Throwable e) { return false; }
    }

    private int themeBack() {
        TypedValue v = new TypedValue();
        boolean ok = getActivity().getTheme().resolveAttribute(android.R.attr.windowBackground, v, true);
        return ok && v.type >= TypedValue.TYPE_FIRST_COLOR_INT && v.type <= TypedValue.TYPE_LAST_COLOR_INT ? v.data : Color.WHITE;
    }

    /* Capacitor paints the window again after the phone is turned or changes between light and dark */
    @Override
    protected void handleOnConfigurationChanged(Configuration c) {
        super.handleOnConfigurationChanged(c);
        if (on) getActivity().getWindow().getDecorView().post(() -> { if (on) paint(); });
    }

    /* the wallpaper may have changed while Tanza was away */
    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        if (on) bars();
    }
}
