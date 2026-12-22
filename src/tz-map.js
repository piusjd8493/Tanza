/* Tanza: the map pictures (satellite, streets, …), shared by the shop, buyer and admin apps.
   Every map opens on satellite with names; the view a person picks is remembered on their device.
   Only map services that work without a key are used here (CARTO started asking for one in Dec 2026). */
(function () {
  if (window.TzMap) return;
  var KEY = "tz-map-view", FIRST = "satn", ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/";
  var EA = "Tiles &copy; Esri", OA = "&copy; OpenStreetMap";

  /* Esri pictures. Where a close-up is missing, show the nearest clearer zoom made bigger, never "Map data not yet available".
     o.hd: on sharp screens ask for the next zoom and draw it at half size, so photos are not blurry. */
  function esri(L, name, native, o) {
    if (!L.TileLayer.TzFb) L.TileLayer.TzFb = L.TileLayer.extend({ createTile: function (c, done) {
      var self = this, sz = this.getTileSize(), wrap = document.createElement("div"), img = document.createElement("img");
      wrap.style.overflow = "hidden"; img.alt = ""; img.style.position = "absolute"; img.style.maxWidth = "none";
      /* photos and streets overlap by 1 pixel, so no thin lines show between the pictures on screens like 125% */
      var lap = self.options.solid ? 1 : 0; wrap.style.boxSizing = "content-box"; wrap.style.padding = "0 " + lap + "px " + lap + "px 0";
      var nz = Math.min(c.z, self.options.maxNativeZoom) + self.options.zoomOffset;
      function load(dz) {
        var s = 1 << dz, z = nz - dz;
        img.style.width = (sz.x * s + lap) + "px"; img.style.height = (sz.y * s + lap) + "px"; img.style.left = (-(c.x % s) * sz.x) + "px"; img.style.top = (-(c.y % s) * sz.y) + "px";
        img.onload = function () { done(null, wrap); };
        img.onerror = function () { if (dz < 6 && z > 1) load(dz + 1); else done(null, wrap); };
        img.src = L.Util.template(self._url, { x: c.x >> dz, y: c.y >> dz, z: z });
      }
      wrap.appendChild(img); load(0); return wrap;
    } });
    var hd = o && o.hd && L.Browser.retina ? 1 : 0;
    return new L.TileLayer.TzFb(ESRI + name + "/MapServer/tile/{z}/{y}/{x}?blankTile=false", { maxZoom: 22, maxNativeZoom: native - hd, tileSize: hd ? 128 : 256, zoomOffset: hd, solid: !/Reference/.test(name), attribution: EA });
  }

  /* the views in the order they are listed; words are translated by the app that shows them */
  function views(L) {
    /* street names stop at zoom 17 (the closer pictures come back empty), so 17 is made bigger from there */
    var photo = function () { return esri(L, "World_Imagery", 20, { hd: 1 }); };
    return [
      ["satn", "🛰️", "Satellite with names", L.layerGroup([photo(), esri(L, "Reference/World_Transportation", 17), esri(L, "Reference/World_Boundaries_and_Places", 19)])],
      ["sat", "🛰️", "Satellite", photo()],
      ["street", "🗺️", "Street", esri(L, "World_Street_Map", 19)],
      ["light", "☀️", "Light", L.layerGroup([esri(L, "Canvas/World_Light_Gray_Base", 16), esri(L, "Canvas/World_Light_Gray_Reference", 16)])],
      ["dark", "🌙", "Dark", L.layerGroup([esri(L, "Canvas/World_Dark_Gray_Base", 16), esri(L, "Canvas/World_Dark_Gray_Reference", 16)])],
      ["physical", "🌍", "Physical", esri(L, "World_Topo_Map", 19)],
      ["terrain", "⛰️", "Terrain", L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", { maxZoom: 22, maxNativeZoom: 17, subdomains: "abc", attribution: OA + ", SRTM &copy; OpenTopoMap" })],
      ["humanitarian", "🤝", "Humanitarian", L.tileLayer("https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png", { maxZoom: 22, maxNativeZoom: 19, subdomains: "abc", attribution: OA })]
    ];
  }

  window.TzMap = {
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
      map.on("baselayerchange", function (e) { var id = idOf(e.layer); if (id) { save(id); set(id); } });
      return { pick: function (id) { if (!by[id] || id === now) return; map.removeLayer(by[now]); by[id].addTo(map); save(id); if (now !== id) set(id); } };
    }
  };
})();
