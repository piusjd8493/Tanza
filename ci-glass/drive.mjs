import { execSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const api = process.argv[2]; mkdirSync("out", { recursive: true });
const sh = (c) => { try { return execSync(c, { maxBuffer: 1e8 }).toString().trim(); } catch (e) { return "ERR " + e.message; } };
const zz = (s) => new Promise((r) => setTimeout(r, s * 1000));
const PK = "com.shoppro.app", log = []; const say = (...a) => { console.log(...a); log.push(a.join(" ")); writeFileSync("out/log.txt", log.join("\n")); };
const shot = (n) => { sh(`adb exec-out screencap -p > out/${api}-${n}.png`); };
async function js(code) {
  let ws; for (let i = 0; i < 30; i++) { try {
    const pid = sh(`adb shell pidof ${PK}`); sh(`adb forward tcp:9333 localabstract:webview_devtools_remote_${pid}`);
    const l = await (await fetch("http://127.0.0.1:9333/json")).json(); ws = new WebSocket(l.find((x) => x.type === "page").webSocketDebuggerUrl); break; } catch (e) { await zz(2); } }
  if (!ws) return "no page";
  return new Promise((ok) => { ws.onopen = () => ws.send(JSON.stringify({ id: 1, method: "Runtime.evaluate", params: { expression: code, awaitPromise: true, returnByValue: true } })); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id === 1) { ws.close(); ok(d.result.exceptionDetails ? "EX " + JSON.stringify(d.result.exceptionDetails.exception) : d.result.result.value); } }; });
}
const start = () => sh(`adb shell monkey -p ${PK} -c android.intent.category.LAUNCHER 1`);
const seed = readFileSync("ci-glass/seed.js", "utf8");
sh("adb shell input keyevent 82; adb shell input keyevent 3"); await zz(8); shot("0-home");
say(sh("adb install -r -g android/app/build/outputs/apk/debug/app-debug.apk")); start(); await zz(15); shot("1-first");
say("seed", await js(seed + ";__seed('light',true);location.reload();'ok'")); await zz(10);
const clean = "document.querySelectorAll('.overlay').forEach(x=>x.remove());document.documentElement.className";
say("class", await js(clean)); await zz(2); shot("2-light-home");
say("answer", JSON.stringify(await js("Capacitor.Plugins.TzGlass.set({on:true}).then(x=>x.shows)")));
await js("location.hash='sell'"); await zz(2); await js(clean); await zz(1); shot("3-light-sell");
await js("location.hash='shop-settings'"); await zz(3); shot("4-settings");
sh("adb shell input keyevent 3"); await zz(3); start(); await zz(4); shot("5-back-from-home");
sh("adb shell cmd uimode night yes"); await zz(4); shot("6-night-switch"); sh("adb shell cmd uimode night no"); await zz(2);
sh("adb shell settings put system accelerometer_rotation 0; adb shell settings put system user_rotation 1"); await zz(5); shot("7-turned"); sh("adb shell settings put system user_rotation 0"); await zz(3);
say("off", await js("Capacitor.Plugins.TzGlass.set({on:false}).then(x=>x.shows)")); await zz(3); shot("8-off-raw");
await js("__s=1;" + seed + ";__seed('dark',true);location.reload();'ok'").catch(() => {}); await zz(10); await js(clean + ";location.hash='sell'"); await zz(3); shot("9-dark-sell");
await js(seed + ";__seed('light',false);location.reload();'ok'"); await zz(10); await js(clean); await zz(1); shot("10-glass-off");
sh(`adb shell am force-stop ${PK}`); await zz(1); await js; start(); await zz(12); say("cold", await js(clean)); shot("11-cold-off");
await js(seed + ";__seed('light',true);'ok'"); await zz(1); sh(`adb shell am force-stop ${PK}`); await zz(1); start(); await zz(12); say("cold on", await js(clean)); shot("12-cold-on");
say("crash", sh("adb logcat -d -b crash | tail -30")); writeFileSync("out/activity.txt", sh("adb shell dumpsys activity activities | grep -iE 'occludes|mVisible|ActivityRecord|translucent' | head -60"));
