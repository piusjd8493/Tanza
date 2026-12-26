package com.tanza.glass;

import android.app.Activity;
import android.app.WallpaperColors;
import android.app.WallpaperManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.drawable.ColorDrawable;
import android.os.Build;
import android.util.TypedValue;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/* See-through window, like the one of the PC app: the phone's own screen (home screen, wallpaper) shows behind Tanza.
   Android 11 and newer let a running app become see-through, so the real screen behind it shows.
   Older phones cannot do that while the app runs; there the phone's wallpaper shows instead. */
@CapacitorPlugin(name = "TzGlass")
public class TzGlass extends Plugin {
    private boolean on = false;

    @PluginMethod
    public void set(PluginCall call) {
        boolean want = Boolean.TRUE.equals(call.getBoolean("on", false));
        getActivity().runOnUiThread(() -> {
            String shows = "none";
            try {
                if (want != on) { on = want; shows = apply(); }
                else if (on) shows = behind();
            } catch (Throwable e) { call.reject(String.valueOf(e.getMessage())); return; }
            call.resolve(new JSObject().put("shows", shows));
        });
    }

    private String behind() {
        return (getActivity().getWindow().getAttributes().flags & WindowManager.LayoutParams.FLAG_SHOW_WALLPAPER) != 0 ? "wallpaper" : "screen";
    }

    private String apply() {
        Activity a = getActivity();
        Window w = a.getWindow();
        boolean clear = Build.VERSION.SDK_INT >= 30 && a.setTranslucent(on);
        if (on && !clear) w.addFlags(WindowManager.LayoutParams.FLAG_SHOW_WALLPAPER);
        else w.clearFlags(WindowManager.LayoutParams.FLAG_SHOW_WALLPAPER);
        w.setFormat(on ? PixelFormat.TRANSLUCENT : PixelFormat.OPAQUE);
        paint();
        return on ? behind() : "none";
    }

    /* the window and the page view get no colour of their own while see-through is on */
    private void paint() {
        Window w = getActivity().getWindow();
        int back = on ? Color.TRANSPARENT : themeBack();
        w.setBackgroundDrawable(new ColorDrawable(back));
        getBridge().getWebView().setBackgroundColor(on ? Color.TRANSPARENT : Color.WHITE);
        View d = w.getDecorView();
        /* the clock and battery lie on the phone's screen, so they are dark or light to suit its wallpaper */
        boolean night = (getContext().getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        boolean dark = on ? wantsDarkWords() : !night;
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(w, d);
        c.setAppearanceLightStatusBars(dark);
        c.setAppearanceLightNavigationBars(dark);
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
        if (on) paint();
    }
}
