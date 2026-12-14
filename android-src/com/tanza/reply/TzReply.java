package com.tanza.reply;

import android.annotation.SuppressLint;
import android.app.ActivityManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.app.Person;
import androidx.core.app.RemoteInput;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TimeZone;
import org.json.JSONArray;
import org.json.JSONObject;

public class TzReply {
    static final String KEY = "tz_reply", CH = "tanza-sound", KV = "com.tanza.check";
    /* the last lines of each conversation, so the notification shows the chat like a messenger */
    static final Map<String, List<String[]>> HIST = new HashMap<>();

    static boolean foreground(Context c) {
        try {
            ActivityManager.RunningAppProcessInfo i = new ActivityManager.RunningAppProcessInfo();
            ActivityManager.getMyMemoryState(i);
            return i.importance == ActivityManager.RunningAppProcessInfo.IMPORTANCE_FOREGROUND;
        } catch (Throwable e) { return false; }
    }

    static int idOf(String tag) { return 70000 + Math.abs((tag == null ? "tz" : tag).hashCode() % 20000); }

    static void channel(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null && nm.getNotificationChannel(CH) == null) {
            NotificationChannel ch = new NotificationChannel(CH, "Tanza alerts with sound", NotificationManager.IMPORTANCE_HIGH);
            ch.enableVibration(true);
            nm.createNotificationChannel(ch);
        }
    }

    static String lbl(Context c, String k, String d) {
        try { JSONObject r = new JSONObject(c.getSharedPreferences(KV, Context.MODE_PRIVATE).getString("r", "{}")); JSONObject L = r.optJSONObject("L"); return L != null && L.optString(k, "").length() > 0 ? L.optString(k) : d; } catch (Throwable e) { return d; }
    }

    static void show(Context c, Map<String, String> d, String msgId) {
        channel(c);
        String tag = d.containsKey("tag") ? d.get("tag") : "tz";
        String title = d.get("tzt"), body = d.containsKey("tzb") ? d.get("tzb") : "";
        List<String[]> h = HIST.get(tag); if (h == null) { h = new ArrayList<>(); HIST.put(tag, h); }
        h.add(new String[]{ title, body }); while (h.size() > 6) h.remove(0);
        build(c, tag, title, d.get("tzr"), d, msgId, h, null);
    }

    @SuppressLint("MissingPermission")
    static void build(Context c, String tag, String title, String tzr, Map<String, String> d, String msgId, List<String[]> h, String note) {
        int nid = idOf(tag);
        Intent open = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        if (open == null) return;
        open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        open.putExtra("google.message_id", msgId == null ? ("tz" + System.currentTimeMillis()) : msgId);
        if (d != null) for (Map.Entry<String, String> e : d.entrySet()) { String k = e.getKey(); if (!k.equals("tzr") && !k.equals("tzt") && !k.equals("tzb")) open.putExtra(k, e.getValue()); }
        int fl = Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0;
        PendingIntent tap = PendingIntent.getActivity(c, nid, open, PendingIntent.FLAG_UPDATE_CURRENT | fl);

        Person me = new Person.Builder().setName(lbl(c, "You", "You")).build();
        NotificationCompat.MessagingStyle st = new NotificationCompat.MessagingStyle(me);
        long t = System.currentTimeMillis() - h.size() * 1000L;
        for (String[] x : h) { t += 1000; st.addMessage(x[1], t, x[0] == null ? null : new Person.Builder().setName(x[0]).build()); }

        NotificationCompat.Builder b = new NotificationCompat.Builder(c, CH)
            .setSmallIcon(c.getResources().getIdentifier("ic_stat_tanza", "drawable", c.getPackageName()))
            .setColor(0xFFF26B1D)
            .setContentTitle(title)
            .setContentText(h.isEmpty() ? "" : h.get(h.size() - 1)[1])
            .setStyle(st)
            .setAutoCancel(true)
            .setContentIntent(tap)
            .setCategory(NotificationCompat.CATEGORY_MESSAGE)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC);
        if (note != null) b.setSubText(note).setOnlyAlertOnce(true);
        if (tzr != null && tzr.length() > 0) {
            Intent ri = new Intent(c, TzReplyReceiver.class);
            ri.putExtra("tzr", tzr); ri.putExtra("tag", tag); ri.putExtra("tzt", title); ri.putExtra("mid", msgId);
            if (d != null) { HashMap<String, String> copy = new HashMap<>(d); copy.remove("tzr"); ri.putExtra("d", copy); }
            int mf = Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0;
            PendingIntent rp = PendingIntent.getBroadcast(c, nid, ri, PendingIntent.FLAG_UPDATE_CURRENT | mf);
            RemoteInput r = new RemoteInput.Builder(KEY).setLabel(lbl(c, "Type a reply…", "Type a reply…")).build();
            NotificationCompat.Action a = new NotificationCompat.Action.Builder(android.R.drawable.ic_menu_send, lbl(c, "Reply", "Reply"), rp)
                .addRemoteInput(r).setAllowGeneratedReplies(true).setSemanticAction(NotificationCompat.Action.SEMANTIC_ACTION_REPLY).build();
            b.addAction(a);
        }
        try { NotificationManagerCompat.from(c).notify(nid, b.build()); } catch (SecurityException e) {}
    }

    @SuppressWarnings("unchecked")
    static void after(Context c, Intent in, String text, boolean ok) {
        String tag = in.getStringExtra("tag");
        List<String[]> h = HIST.get(tag); if (h == null) { h = new ArrayList<>(); HIST.put(tag, h); }
        if (ok) { h.add(new String[]{ null, text }); while (h.size() > 6) h.remove(0); }
        Map<String, String> d = null; try { d = (Map<String, String>) in.getSerializableExtra("d"); } catch (Throwable e) {}
        build(c, tag, in.getStringExtra("tzt"), in.getStringExtra("tzr"), d, in.getStringExtra("mid"), h, ok ? lbl(c, "Sent", "Sent ✓") : lbl(c, "Not sent", "Not sent. Check the internet and try again."));
    }

    /* ---------- sending ---------- */
    static String http(String url, String method, String auth, String type, String body) throws Exception {
        HttpURLConnection k = (HttpURLConnection) new URL(url).openConnection();
        k.setConnectTimeout(15000); k.setReadTimeout(20000); k.setRequestMethod(method);
        if (auth != null) k.setRequestProperty("Authorization", "Bearer " + auth);
        if (body != null) { k.setDoOutput(true); k.setRequestProperty("Content-Type", type); OutputStream o = k.getOutputStream(); o.write(body.getBytes("UTF-8")); o.close(); }
        int code = k.getResponseCode();
        InputStream is = code < 400 ? k.getInputStream() : k.getErrorStream();
        ByteArrayOutputStream bo = new ByteArrayOutputStream(); if (is != null) { byte[] buf = new byte[4096]; int n; while ((n = is.read(buf)) > 0) bo.write(buf, 0, n); is.close(); }
        if (code >= 300) throw new Exception("http " + code);
        return bo.toString("UTF-8");
    }

    static String idToken(Context c, JSONObject r) throws Exception {
        SharedPreferences sp = c.getSharedPreferences(KV, Context.MODE_PRIVATE);
        String key = r.optString("k");
        List<String> rts = new ArrayList<>(); rts.add(r.optString("rt"));
        try { JSONObject cc = new JSONObject(sp.getString("c", "{}")); if (cc.optString("rt").length() > 0) rts.add(cc.optString("rt")); } catch (Throwable e) {}
        for (String rt : rts) {
            if (rt == null || rt.length() == 0) continue;
            try {
                JSONObject j = new JSONObject(http("https://securetoken.googleapis.com/v1/token?key=" + URLEncoder.encode(key, "UTF-8"), "POST", null, "application/x-www-form-urlencoded", "grant_type=refresh_token&refresh_token=" + URLEncoder.encode(rt, "UTF-8")));
                String nrt = j.optString("refresh_token");
                if (nrt.length() > 0 && !nrt.equals(r.optString("rt"))) { r.put("rt", nrt); sp.edit().putString("r", r.toString()).apply(); }
                return j.getString("id_token");
            } catch (Throwable e) {}
        }
        throw new Exception("no sign-in");
    }

    static Object fill(Object v, Map<String, Object> ph) throws Exception {
        if (v instanceof String) {
            String s = (String) v;
            if (ph.containsKey(s) && !(ph.get(s) instanceof String)) return ph.get(s);
            for (Map.Entry<String, Object> e : ph.entrySet()) if (s.contains(e.getKey())) s = s.replace(e.getKey(), String.valueOf(e.getValue()));
            return s;
        }
        if (v instanceof JSONObject) { JSONObject o = (JSONObject) v, n = new JSONObject(); Iterator<String> it = o.keys(); while (it.hasNext()) { String k = it.next(); n.put(k, fill(o.get(k), ph)); } return n; }
        if (v instanceof JSONArray) { JSONArray a = (JSONArray) v, n = new JSONArray(); for (int i = 0; i < a.length(); i++) n.put(fill(a.get(i), ph)); return n; }
        return v;
    }

    static JSONObject fsv(Object v) throws Exception {
        JSONObject o = new JSONObject();
        if (v == null || v == JSONObject.NULL) o.put("nullValue", JSONObject.NULL);
        else if (v instanceof Boolean) o.put("booleanValue", v);
        else if (v instanceof Integer || v instanceof Long) o.put("integerValue", String.valueOf(v));
        else if (v instanceof Number) o.put("doubleValue", ((Number) v).doubleValue());
        else if (v instanceof JSONArray) { JSONArray a = (JSONArray) v, vs = new JSONArray(); for (int i = 0; i < a.length(); i++) vs.put(fsv(a.get(i))); o.put("arrayValue", new JSONObject().put("values", vs)); }
        else if (v instanceof JSONObject) o.put("mapValue", new JSONObject().put("fields", fields((JSONObject) v)));
        else o.put("stringValue", String.valueOf(v));
        return o;
    }
    static JSONObject fields(JSONObject m) throws Exception { JSONObject f = new JSONObject(); Iterator<String> it = m.keys(); while (it.hasNext()) { String k = it.next(); f.put(k, fsv(m.get(k))); } return f; }

    static String cut(String s, int n) { return s.length() > n ? s.substring(0, n) : s; }

    static boolean send(Context c, String tzr, String text) throws Exception {
        if (tzr == null) return false;
        SharedPreferences sp = c.getSharedPreferences(KV, Context.MODE_PRIVATE);
        JSONObject r = new JSONObject(sp.getString("r", "{}"));
        if (r.optString("k").length() == 0 || r.optString("p").length() == 0) return false;
        JSONObject tp = new JSONObject(tzr);
        JSONObject meAll = r.optJSONObject("me"); if (meAll == null) meAll = new JSONObject();
        JSONObject me = meAll.optJSONObject(tp.optString("mk")); if (me == null) me = meAll.optJSONObject("t"); if (me == null) me = new JSONObject();
        SimpleDateFormat iso = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US); iso.setTimeZone(TimeZone.getTimeZone("UTC"));
        String id = Long.toString(System.currentTimeMillis(), 36) + Long.toString((long) (Math.random() * 2176782335L), 36);
        Map<String, Object> ph = new HashMap<>();
        ph.put("{id}", id); ph.put("{iso}", iso.format(new Date())); ph.put("{now}", System.currentTimeMillis());
        ph.put("{text}", cut(text, 1000)); ph.put("{text120}", cut(text, 120)); ph.put("{text140}", cut(text, 140));
        Iterator<String> mi = me.keys(); while (mi.hasNext()) { String k = mi.next(); ph.put("{me." + k + "}", me.optString(k)); }
        for (String k : new String[]{ "f", "fn", "by", "sn", "ph" }) if (!ph.containsKey("{me." + k + "}")) ph.put("{me." + k + "}", "");
        tp = (JSONObject) fill(tp, ph);
        String tok = idToken(c, r), P = r.optString("p"), DB = "projects/" + P + "/databases/(default)/documents/";
        JSONArray ws = tp.optJSONArray("w"), out = new JSONArray();
        for (int i = 0; ws != null && i < ws.length(); i++) {
            JSONObject w = ws.getJSONObject(i), x = new JSONObject();
            x.put("update", new JSONObject().put("name", DB + w.getString("p")).put("fields", fields(w.optJSONObject("f") == null ? new JSONObject() : w.getJSONObject("f"))));
            if (w.has("m")) x.put("updateMask", new JSONObject().put("fieldPaths", w.getJSONArray("m")));
            JSONArray tr = new JSONArray();
            JSONArray ts = w.optJSONArray("ts"); for (int j = 0; ts != null && j < ts.length(); j++) tr.put(new JSONObject().put("fieldPath", ts.getString(j)).put("setToServerValue", "REQUEST_TIME"));
            JSONObject inc = w.optJSONObject("inc"); if (inc != null) { Iterator<String> it = inc.keys(); while (it.hasNext()) { String k = it.next(); tr.put(new JSONObject().put("fieldPath", k).put("increment", new JSONObject().put("integerValue", String.valueOf(inc.getInt(k))))); } }
            if (tr.length() > 0) x.put("updateTransforms", tr);
            out.put(x);
        }
        http("https://firestore.googleapis.com/v1/projects/" + P + "/databases/(default)/documents:commit", "POST", tok, "application/json", new JSONObject().put("writes", out).toString());
        /* ring the other person, the same way the app does */
        String push = r.optString("push");
        if (push.startsWith("https://") && tp.optString("pe").length() > 0) {
            try { http(push, "POST", tok, "application/json", new JSONObject().put("e", tp.getString("pe")).put("path", tp.getString("pp")).toString()); } catch (Throwable e) {}
        }
        return true;
    }
}
