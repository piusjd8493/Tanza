package com.tanza.reply;

import androidx.annotation.NonNull;
import com.google.firebase.messaging.RemoteMessage;
import java.util.Map;

/* Tanza chat alerts with a Reply box. Chat messages come as data-only pushes, so the phone builds the
   notification itself and can add a place to type a reply. Everything else works as before. */
public class TzMsgService extends com.capacitorjs.plugins.pushnotifications.MessagingService {
    @Override
    public void onMessageReceived(@NonNull RemoteMessage m) {
        super.onMessageReceived(m);
        try {
            Map<String, String> d = m.getData();
            if (m.getNotification() == null && d != null && d.containsKey("tzt") && !TzReply.foreground(this)) {
                TzReply.show(this, d, m.getMessageId());
            }
        } catch (Throwable e) { /* never stop other alerts */ }
    }
}
