/* Prostalix visitor tracker
   Included on every page. Paste your Google Apps Script web-app URL below (this is the ONLY place). */
(function () {
  "use strict";
  var APPSCRIPT_URL = "https://script.google.com/macros/s/AKfycbyssbI9QpdnVm0d5IRKd2DmCCVQAfIcOhDfRStga5nexqAhhTDE-7a4AhZMfDIvcwH7/exec";
  if (!APPSCRIPT_URL || APPSCRIPT_URL.indexOf("script.google.com") < 0) return; // inactive until a real URL is set

  var w = window, d = document, LS, SS;
  try { LS = w.localStorage; SS = w.sessionStorage; } catch (e) { LS = SS = { getItem: function () { return null; }, setItem: function () {} }; }

  var vid = LS.getItem("visitorId");
  if (!vid) { vid = "v-" + Date.now() + "-" + Math.floor(Math.random() * 100000); LS.setItem("visitorId", vid); }
  var q = new URLSearchParams(w.location.search);
  if (q.get("srsltid")) LS.setItem("srsltid", q.get("srsltid"));
  if (!SS.getItem("firstPage")) SS.setItem("firstPage", w.location.href);
  var entry = new Date().toISOString();
  function g(k) { return q.get(k) || ""; }

  function device() {
    var u = navigator.userAgent;
    if (/Tablet|iPad/i.test(u)) return "Tablet";
    if (/Mobi|Android/i.test(u)) return "Mobile";
    return "Laptop/Desktop";
  }
  function browserOS() {
    var u = navigator.userAgent, b = "Unknown", o = "Unknown";
    if (/Edg\//.test(u)) b = "Edge"; else if (/Chrome\//.test(u)) b = "Chrome";
    else if (/Firefox\//.test(u)) b = "Firefox"; else if (/Safari\//.test(u)) b = "Safari";
    if (/Android/i.test(u)) o = "Android"; else if (/iPhone|iPad|iPod/i.test(u)) o = "iOS";
    else if (/Win/.test(u)) o = "Windows"; else if (/Mac/.test(u)) o = "MacOS"; else if (/Linux/.test(u)) o = "Linux";
    return { browser: b, os: o };
  }
  function sourceMedium() {
    if (g("utm_source") && g("utm_medium")) return g("utm_source") + " / " + g("utm_medium");
    var r = d.referrer;
    if (!r) return "Direct / None";
    if (r.indexOf("google") > -1) return "Google / Search";
    if (r.indexOf("facebook") > -1) return "Facebook / Social";
    if (r.indexOf("instagram") > -1) return "Instagram / Social";
    if (r.indexOf("tiktok") > -1) return "TikTok / Social";
    if (r.indexOf("twitter") > -1 || r.indexOf("t.co") > -1) return "Twitter / Social";
    return r;
  }
  function searchType() {
    if (g("gclid") || g("fbclid") || g("ttclid")) return "Paid";
    if (d.referrer.indexOf("google") > -1) return "Organic";
    return "Direct/Other";
  }

  var geo = { ip: "", country: "", city: "" }, geoP = null;
  function getGeo() {
    if (!geoP) geoP = fetch("https://ipapi.co/json/").then(function (r) { return r.json(); }).then(function (x) {
      if (!x || !x.ip) throw 0;
      geo = { ip: x.ip, country: x.country_name || "", city: x.city || "" };
      return geo;
    }).catch(function () { return geo; });
    return Promise.race([geoP, new Promise(function (r) { setTimeout(function () { r(geo); }, 3000); })]);
  }

  function send(eventType) {
    var o = browserOS();
    var p = new URLSearchParams({
      eventType: eventType, visitorId: vid, firstPage: SS.getItem("firstPage") || "", entryTime: entry,
      exitTime: eventType === "exit" ? new Date().toISOString() : "",
      page: w.location.origin + w.location.pathname, keyword: g("q"), referrer: d.referrer || "",
      srsltid: LS.getItem("srsltid") || "", sourceMedium: sourceMedium(),
      country: geo.country, city: geo.city, device: device(), searchType: searchType(), ip: geo.ip,
      browser: o.browser, os: o.os,
      campaign: g("utm_campaign") || g("campaignid"), adgroup: g("adgroupid"), feeditemid: g("feeditemid"),
      extensionid: g("extensionid"), targetid: g("targetid"), loc_interest_ms: g("loc_interest_ms"),
      loc_physical_ms: g("loc_physical_ms"), matchtype: g("matchtype"), network: g("network"),
      device_ads: g("device"), devicemodel: g("devicemodel"), gclid: g("gclid"), ifmobile: g("ifmobile"),
      ifnotmobile: g("ifnotmobile"), ifsearch: g("ifsearch"), ifcontent: g("ifcontent"), creative: g("creative"),
      keyword_ads: g("keyword"), placement: g("placement"), target: g("target"), param1: g("param1"),
      param2: g("param2"), randomignore: g("random") || g("ignore"),
      utm_source: g("utm_source"), utm_medium: g("utm_medium"), utm_campaign: g("utm_campaign"),
      utm_term: g("utm_term"), utm_content: g("utm_content"), utm_id: g("utm_id")
    });
    fetch(APPSCRIPT_URL + "?" + p.toString(), { mode: "no-cors", keepalive: true }).catch(function () {});
  }

  function start() { getGeo().then(function () { send("view"); }); }
  if ("requestIdleCallback" in w) requestIdleCallback(start, { timeout: 2500 }); else setTimeout(start, 1200);

  var done = false;
  function onExit() { if (done) return; done = true; send("exit"); }
  w.addEventListener("pagehide", onExit);
  w.addEventListener("beforeunload", onExit);
})();
