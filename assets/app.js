(function () {
  var DATA = window.ASIA_DATA || [];
  var T = {
    zh: {
      siteTitle: "亞洲國家及地區介紹",
      heroSub: "涵蓋東亞、東南亞、南亞與西亞的國家及地區",
      heroNote: "不含中亞及跨洲國家（如俄羅斯、土耳其）",
      search: "搜尋名稱…",
      groups: { east: "東亞", southeast: "東南亞", south: "南亞", west: "西亞" },
      region: "地區", safetyTag: "旅遊警示",
      back: "← 返回列表",
      basics: "基本資料", capital: "首都", capitalRegion: "主要城市／行政中心",
      cities: "觀光城市", population: "人口", area: "面積", languages: "語言",
      currency: "貨幣", timezone: "時區", location: "位置地圖",
      history: "歷史", culture: "文化", food: "美食", sights: "景點",
      customs: "風俗與禁忌", safety: "旅遊安全提醒",
      year: function (y) { return "（" + y + " 年估計）"; },
      notFound: "找不到此國家或地區。",
      footer: "資料僅供一般參考，人口等數據為估計值；出發前請查詢官方最新資訊。國旗圖片：flagcdn.com；地圖：© OpenStreetMap 貢獻者。",
      sep: "、"
    },
    en: {
      siteTitle: "Asian Countries & Regions",
      heroSub: "Countries and regions of East, Southeast, South and West Asia",
      heroNote: "Excludes Central Asia and transcontinental countries (e.g. Russia, Turkey)",
      search: "Search by name…",
      groups: { east: "East Asia", southeast: "Southeast Asia", south: "South Asia", west: "West Asia" },
      region: "Region", safetyTag: "Travel warning",
      back: "← Back to list",
      basics: "Key Facts", capital: "Capital", capitalRegion: "Main city / Administrative center",
      cities: "Tourist cities", population: "Population", area: "Area", languages: "Languages",
      currency: "Currency", timezone: "Time zone", location: "Location Map",
      history: "History", culture: "Culture", food: "Food", sights: "Attractions",
      customs: "Customs & Taboos", safety: "Travel Safety Notice",
      year: function (y) { return " (" + y + " est.)"; },
      notFound: "Country or region not found.",
      footer: "For general reference only; population figures are estimates. Check official sources before travel. Flags: flagcdn.com; maps: © OpenStreetMap contributors.",
      sep: ", "
    }
  };
  var lang = localStorage.getItem("lang") || "zh";
  var app = document.getElementById("app");
  var page = document.body.getAttribute("data-page");

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function flag(id) { return "https://flagcdn.com/w320/" + id + ".png"; }

  function renderHome() {
    var t = T[lang];
    var html = '<section class="hero"><h1>' + esc(t.siteTitle) + "</h1><p>" + esc(t.heroSub) +
      "</p><p><small>" + esc(t.heroNote) + '</small></p><input id="q" class="search" type="search" placeholder="' + esc(t.search) + '"></section>';
    ["east", "southeast", "south", "west"].forEach(function (g) {
      var items = DATA.filter(function (d) { return d.group === g; })
        .sort(function (a, b) { return a.name.en.localeCompare(b.name.en); });
      html += '<section class="group" data-group="' + g + '"><h2>' + esc(t.groups[g]) + " (" + items.length + ')</h2><div class="grid">';
      items.forEach(function (d) {
        html += '<a class="card" href="country.html?id=' + d.id + '" data-key="' + esc((d.name.zh + " " + d.name.en + " " + d.id).toLowerCase()) + '">' +
          '<img loading="lazy" src="' + flag(d.id) + '" alt="' + esc(d.name[lang]) + '">' +
          '<div class="meta"><strong>' + esc(d.name[lang]) +
          (d.type === "region" ? '<span class="tag">' + esc(t.region) + "</span>" : "") +
          (d.safety ? '<span class="tag warn">' + esc(t.safetyTag) + "</span>" : "") +
          "</strong><small>" + esc(d.name[lang === "zh" ? "en" : "zh"]) + "</small></div></a>";
      });
      html += "</div></section>";
    });
    app.innerHTML = html;
    document.getElementById("q").addEventListener("input", function (e) {
      var q = e.target.value.trim().toLowerCase();
      document.querySelectorAll(".card").forEach(function (c) {
        c.style.display = !q || c.getAttribute("data-key").indexOf(q) >= 0 ? "" : "none";
      });
    });
    document.title = t.siteTitle;
  }

  function list(arr) {
    return "<ul>" + (arr || []).map(function (x) { return "<li>" + esc(x[lang]) + "</li>"; }).join("") + "</ul>";
  }

  function renderDetail() {
    var t = T[lang];
    var id = new URLSearchParams(location.search).get("id");
    var d = DATA.filter(function (x) { return x.id === id; })[0];
    if (!d) { app.innerHTML = '<a class="back" href="index.html">' + esc(t.back) + "</a><p>" + esc(t.notFound) + "</p>"; return; }
    var s = d.span || 3;
    var lonSpan = s * 1.6;
    var bbox = [d.lon - lonSpan, d.lat - s, d.lon + lonSpan, d.lat + s].join(",");
    var mapSrc = "https://www.openstreetmap.org/export/embed.html?bbox=" + bbox + "&layer=mapnik&marker=" + d.lat + "," + d.lon;
    var fact = function (k, v) { return "<div><dt>" + esc(k) + "</dt><dd>" + esc(v) + "</dd></div>"; };
    var html = '<a class="back" href="index.html">' + esc(t.back) + "</a>" +
      '<div class="head"><img src="' + flag(d.id) + '" alt="flag"><div><h1>' + esc(d.name[lang]) +
      (d.type === "region" ? '<span class="tag">' + esc(t.region) + "</span>" : "") +
      "</h1><div>" + esc(d.name[lang === "zh" ? "en" : "zh"]) + " · " + esc(t.groups[d.group]) + "</div></div></div>";
    if (d.safety) html += '<div class="alert"><strong>⚠ ' + esc(t.safety) + "</strong><p>" + esc(d.safety[lang]) + "</p></div>";
    html += '<section class="panel"><h2>' + esc(t.basics) + '</h2><dl class="facts">' +
      fact(d.type === "region" ? t.capitalRegion : t.capital, d.capital[lang]) +
      fact(t.cities, d.cities[lang].join(t.sep)) +
      fact(t.population, d.population[lang] + t.year(d.population.year)) +
      fact(t.area, d.area[lang]) +
      fact(t.languages, d.languages[lang]) +
      fact(t.currency, d.currency[lang]) +
      fact(t.timezone, d.timezone) + "</dl></section>";
    html += '<section class="panel"><h2>' + esc(t.location) + '</h2><iframe class="map" loading="lazy" src="' + mapSrc + '" title="map"></iframe></section>';
    html += '<div class="two"><section class="panel"><h2>' + esc(t.history) + "</h2><p>" + esc(d.history[lang]) + '</p></section>' +
      '<section class="panel"><h2>' + esc(t.culture) + "</h2><p>" + esc(d.culture[lang]) + "</p></section></div>";
    html += '<div class="two" style="margin-top:1.2rem"><section class="panel"><h2>' + esc(t.food) + "</h2>" + list(d.food) + '</section>' +
      '<section class="panel"><h2>' + esc(t.sights) + "</h2>" + list(d.sights) + "</section></div>";
    html += '<section class="panel"><h2>' + esc(t.customs) + "</h2>" + list(d.customs) + "</section>";
    app.innerHTML = html;
    document.title = d.name[lang] + " | " + t.siteTitle;
  }

  function render() {
    var t = T[lang];
    document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
    document.getElementById("langToggle").textContent = lang === "zh" ? "English" : "中文";
    document.querySelectorAll("[data-i18n]").forEach(function (el) { el.textContent = t[el.getAttribute("data-i18n")]; });
    page === "detail" ? renderDetail() : renderHome();
  }

  document.getElementById("langToggle").addEventListener("click", function () {
    lang = lang === "zh" ? "en" : "zh";
    localStorage.setItem("lang", lang);
    render();
  });
  render();
})();
