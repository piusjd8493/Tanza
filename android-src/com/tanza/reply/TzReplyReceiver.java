package com.tanza.reply;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import androidx.core.app.RemoteInput;

/* The person typed a reply in the notification: send it in the background, then update the notification. */
public class TzReplyReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(final Context ctx, final Intent intent) {
        Bundle in = RemoteInput.getResultsFromIntent(intent);
        final CharSequence cs = in != null ? in.getCharSequence(TzReply.KEY) : null;
        final String text = cs == null ? "" : cs.toString().trim();
        if (text.length() == 0) return;
        final PendingResult pr = goAsync();
        new Thread(new Runnable() {
            public void run() {
                boolean ok = false;
                try { ok = TzReply.send(ctx, intent.getStringExtra("tzr"), text); } catch (Throwable e) { ok = false; }
                try { TzReply.after(ctx, intent, text, ok); } catch (Throwable e) {}
                pr.finish();
            }
        }).start();
    }
}
