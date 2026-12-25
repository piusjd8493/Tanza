/* Tanza: the map pictures (satellite, streets, …), shared by the shop, buyer and admin apps.
   Every map opens on satellite with names; the view a person picks is remembered on their device.
   Only map services that work without a key are used here (CARTO started asking for one in Dec 2026). */
(function () {
  if (window.TzMap) return;
  var KEY = "tz-map-view", FIRST = "satn", ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/";
  var EA = "Tiles &copy; Esri", OA = "&copy; OpenStreetMap";

  /* Real photos stop at zoom 19 in the big towns and 18 elsewhere. One small request says which, for a whole area
     (32 x 32 pictures), so the map never asks for close-ups that do not exist. */
  var PHOTO = "World_Imagery", CLOSE = 19, AREA = 32, areas = {};
  function hasClose(x, y) {
    var ax = Math.floor(x / AREA) * AREA, ay = Math.floor(y / AREA) * AREA, k = ax + "/" + ay;
    if (!areas[k]) areas[k] = new Promise(function (res) {
      var t = setTimeout(function () { res(null); }, 2500);
      fetch(ESRI + PHOTO + "/MapServer/tilemap/" + CLOSE + "/" + ay + "/" + ax + "/" + AREA + "/" + AREA + "?f=json").then(function (r) { return r.json(); })
        .then(function (d) { clearTimeout(t); res(d && d.data && d.data.length ? d : null); }).catch(function () { clearTimeout(t); res(null); });
    }).then(function (d) { if (!d) delete areas[k]; return d; });
    return areas[k].then(function (d) {
      if (!d) return true; /* not known: just try */
      var l = d.location || {}, i = (y - (l.top == null ? ay : l.top)) * (l.width || AREA) + (x - (l.left == null ? ax : l.left));
      return !!(d.data.length === 1 ? d.data[0] : d.data[i]);
    });
  }

  /* on slow or data-saving internet the lighter pictures are used */
  function slow() { var c = navigator.connection || {}; return !!c.saveData || /2g|3g/.test(c.effectiveType || ""); }

  /* Esri pictures. Where a close-up is missing, show the nearest clearer zoom made bigger, never "Map data not yet available".
     o.hd: on sharp screens ask for the next zoom and draw it at half size, so photos are not blurry.
     o.under: big, light pictures that lie under the sharp ones, so moving and zooming never shows an empty map.
     o.until: the last zoom that shows it. */
  function esri(L, name, native, o) {
    o = o || {};
    if (!L.TileLayer.TzFb) L.TileLayer.TzFb = L.TileLayer.extend({
      initialize: function (u, op) {
        L.TileLayer.prototype.initialize.call(this, u, op);
        /* stop pictures that are no longer needed, so the ones on screen come sooner */
        this.on("tileabort tileunload", function (e) { if (e.tile.tzStop) e.tile.tzStop(); });
      },
      createTile: function (c, done) {
        var self = this, op = this.options, sz = this.getTileSize(), wrap = document.createElement("div"), img = document.createElement("img"), off = false;
        wrap.style.overflow = "hidden"; img.alt = ""; img.decoding = "async"; img.style.position = "absolute"; img.style.maxWidth = "none";
        if ("fetchPriority" in img) img.fetchPriority = op.first;
        /* photos and streets overlap by 1 pixel, so no thin lines show between the pictures on screens like 125% */
        var lap = op.solid ? 1 : 0; wrap.style.boxSizing = "content-box"; wrap.style.padding = "0 " + lap + "px " + lap + "px 0";
        var nz = Math.min(c.z, op.maxNativeZoom) + op.zoomOffset;
        /* Leaflet keeps the old pictures on screen while zooming only if they say they are complete, as an <img> does */
        wrap.complete = false;
        function end() { if (off) return; wrap.complete = true; done(null, wrap); }
        wrap.tzStop = function () { if (off) return; off = true; img.onload = img.onerror = null; if (!wrap.complete) img.src = L.Util.emptyImageUrl; };
        function load(dz) {
          if (off) return;
          var s = 1 << dz, z = nz - dz;
          img.style.width = (sz.x * s + lap) + "px"; img.style.height = (sz.y * s + lap) + "px"; img.style.left = (-(c.x % s) * sz.x) + "px"; img.style.top = (-(c.y % s) * sz.y) + "px";
          img.onload = end;
          img.onerror = function () { if (dz < 6 && z > 1) load(dz + 1); else end(); };
          img.src = L.Util.template(self._url, { x: c.x >> dz, y: c.y >> dz, z: z });
        }
        wrap.appendChild(img);
        if (op.photo && nz === CLOSE) hasClose(c.x, c.y).then(function (y) { load(y ? 0 : 1); }); else load(0);
        return wrap;
      }
    });
    var hd = o.hd && L.Browser.retina && !slow() ? 1 : 0, big = o.under ? 2 : 0, label = /Reference/.test(name);
    return new L.TileLayer.TzFb(ESRI + name + "/MapServer/tile/{z}/{y}/{x}?blankTile=false", { maxZoom: o.until || 22, maxNativeZoom: native - hd, minNativeZoom: big, tileSize: hd ? 128 : 256 << big, zoomOffset: hd - big,
      zIndex: o.under ? 0 : label ? 2 : 1, solid: !label, photo: name === PHOTO, first: o.under ? "high" : label ? "low" : "auto",
      updateWhenZooming: false, updateWhenIdle: o.under ? false : L.Browser.mobile, keepBuffer: 3, attribution: EA });
  }

  /* the views in the order they are listed; words are translated by the app that shows them */
  function views(L) {
    /* street names stop at zoom 17 (the closer pictures come back empty), so 17 is made bigger for 18
       and left out closer than that, where the big blurry letters would cover the photo */
    var photo = function () { return [esri(L, PHOTO, CLOSE, { under: 1 }), esri(L, PHOTO, CLOSE, { hd: 1 })]; };
    return [
      ["satn", "🛰️", "Satellite with names", L.layerGroup(photo().concat([esri(L, "Reference/World_Transportation", 17, { until: 18 }), esri(L, "Reference/World_Boundaries_and_Places", 19)]))],
      ["sat", "🛰️", "Satellite", L.layerGroup(photo())],
      ["street", "🗺️", "Street", esri(L, "World_Street_Map", 19)],
      ["light", "☀️", "Light", L.layerGroup([esri(L, "Canvas/World_Light_Gray_Base", 16), esri(L, "Canvas/World_Light_Gray_Reference", 16)])],
      ["dark", "🌙", "Dark", L.layerGroup([esri(L, "Canvas/World_Dark_Gray_Base", 16), esri(L, "Canvas/World_Dark_Gray_Reference", 16)])],
      ["physical", "🌍", "Physical", esri(L, "World_Topo_Map", 19)],
      ["terrain", "⛰️", "Terrain", L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", { maxZoom: 22, maxNativeZoom: 17, subdomains: "abc", attribution: OA + ", SRTM &copy; OpenTopoMap" })],
      ["humanitarian", "🤝", "Humanitarian", L.tileLayer("https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png", { maxZoom: 22, maxNativeZoom: 19, subdomains: "abc", attribution: OA })]
    ];
  }

  /* the closest zoom that has a real photo at a place */
  function best(L, at) { var p = L.CRS.EPSG3857.latLngToPoint(L.latLng(at), CLOSE); return hasClose(Math.floor(p.x / 256), Math.floor(p.y / 256)).then(function (y) { return y ? CLOSE : CLOSE - 1; }); }

  window.TzMap = {
    best: best,
    /* put the pictures on a map. o.tr: translate a word; o.over: extra layers for the menu; o.menu false: no menu; o.on(id): the view changed.
       Returns { pick(id) } to change the view from a button. */
    add: function (L, map, o) {
      o = o || {};
      var tr = o.tr || function (s) { return s; }, by = {}, list = {}, now = "";
      views(L).forEach(function (v) { by[v[0]] = v[3]; list[v[1] + " " + tr(v[2])] = v[3]; });
      function idOf(layer) { return Object.keys(by).filter(function (k) { return by[k] === layer; })[0]; }
      function set(id) { now = id; if (o.on) o.on(id); }
      function save(id) { try { localStorage.setItem(KEY, id); } catch (e) {} }
      var first = ""; try { first = localStorage.getItem(KEY) || ""; } catch (e) {}
      if (!by[first]) first = FIRST;
      by[first].addTo(map); set(first);
      if (o.menu !== false) L.control.layers(list, o.over || null, { collapsed: true, position: "topright" }).addTo(map);
      /* stop one step past the closest real photo, because closer than that is only a blur */
      function limit() {
        if (map.getZoom() < 15) return;
        best(L, map.getCenter()).then(function (z) { if (map._loaded && map.getZoom() <= z + 1 && map.options.maxZoom !== z + 1) map.setMaxZoom(z + 1); });
      }
      map.setMaxZoom(CLOSE + 1); map.on("moveend", limit); map.whenReady(limit);
      map.on("baselayerchange", function (e) { var id = idOf(e.layer); if (id) { save(id); set(id); } });
      return { pick: function (id) { if (!by[id] || id === now) return; map.removeLayer(by[now]); by[id].addTo(map); save(id); if (now !== id) set(id); } };
    }
  };
})();
