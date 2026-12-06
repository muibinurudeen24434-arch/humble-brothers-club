/* Live content hydration for Humble Brothers' Club, Ikirun.
   Reads published Leadership, Members, Events, and Gallery records from
   Supabase when configured in supabase-config.js, while preserving the static
   HTML / gallery-data.js content as an instant zero-flash fallback. */
(function () {
  "use strict";

  function getConfig() {
    var cfg = window.HBC_SUPABASE || {};
    var url = (cfg.url || "").trim().replace(/\/+$/, "");
    var key = (cfg.anonKey || "").trim();
    if (!url || !key) return null;
    return { url: url, anonKey: key };
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(url, fallback) {
    var val = String(url || "").trim();
    if (!val) return fallback || "";
    if (/^(https?:\/\/|assets\/|\/assets\/|#)/i.test(val)) return val;
    return fallback || "";
  }

  function safeObjectPos(pos, fallback) {
    var val = String(pos || "").trim();
    if (/^(center|left|right|top|bottom|\d{1,3}%)\s+(\d{1,3}%|center|top|bottom)$/i.test(val)) {
      return val;
    }
    return fallback || "center 20%";
  }

  function cleanTel(phone) {
    var cleaned = String(phone || "").replace(/[^\d+]/g, "");
    return cleaned ? "tel:" + cleaned : "";
  }

  function fetchTable(cfg, table, order) {
    var endpoint = cfg.url + "/rest/v1/" + table + "?select=*&order=" + encodeURIComponent(order);
    var headers = {
      apikey: cfg.anonKey,
      Accept: "application/json"
    };
    if (cfg.anonKey.split(".").length === 3) {
      headers.Authorization = "Bearer " + cfg.anonKey;
    }
    return fetch(endpoint, {
      method: "GET",
      cache: "no-store",
      headers: headers
    }).then(function (res) {
      if (!res.ok) throw new Error(table + " HTTP " + res.status);
      return res.json();
    });
  }

  function buildImgTag(cls, item, sizesAttr, defaultPos) {
    var src = safeUrl(item.photo_url);
    if (!src) return "";
    var srcset = item.photo_srcset ? ' srcset="' + esc(item.photo_srcset) + '" sizes="' + esc(sizesAttr) + '"' : "";
    var pos = defaultPos ? ' style="object-position:' + esc(safeObjectPos(item.object_position, defaultPos)) + '"' : "";
    var alt = esc(item.alt_text || item.name || item.label || "Humble Brothers' Club, Ikirun");
    var classAttr = cls ? ' class="' + cls + '"' : "";
    return '<img' + classAttr + ' src="' + esc(src) + '"' + srcset + ' alt="' + alt + '" loading="lazy"' + pos + ">";
  }

  function renderLeadership(rows) {
    var grid = document.querySelector("#leadership .leader-grid");
    if (!grid || !Array.isArray(rows) || !rows.length) return false;
    var sizes = "(max-width:640px) 92vw, (max-width:1040px) 46vw, 30vw";
    grid.innerHTML = rows.map(function (item, i) {
      var delay = (i % 3) + 1;
      var altItem = {
        photo_url: item.photo_url,
        photo_srcset: item.photo_srcset,
        object_position: item.object_position,
        alt_text: item.name + (item.role ? " \u2014 " + item.role : "")
      };
      var tel = cleanTel(item.phone);
      var phoneHtml = tel
        ? '<a class="member-phone" href="' + esc(tel) + '" style="margin-top:8px;justify-content:center;"><svg width="12" height="12"><use href="#i-phone"/></svg>' + esc(item.phone) + "</a>"
        : "";
      return (
        '<article class="leader-card reveal" data-delay="' + delay + '">' +
          '<div class="leader-photo-wrap">' + buildImgTag("leader-photo", altItem, sizes, "center 25%") + "</div>" +
          '<div class="leader-card-body">' +
            "<h3>" + esc(item.name) + "</h3>" +
            '<p class="leader-role">' + esc(item.role) + "</p>" +
            '<p class="leader-bio">' + esc(item.bio || "") + "</p>" +
            phoneHtml +
          "</div>" +
        "</article>"
      );
    }).join("");
    return true;
  }

  var MEMBER_SIZES = "(max-width:380px) 92vw, (max-width:640px) 45vw, (max-width:1040px) 30vw, 23vw";

  function memberKey(name) {
    return String(name || "").trim().toLowerCase().replace(/\s+/g, " ");
  }

  function memberCardHtml(item, index) {
    var delay = (index % 3) + 1;
    var tel = cleanTel(item.phone);
    var phoneHtml = tel
      ? '<a class="member-phone" href="' + esc(tel) + '"><svg width="12" height="12"><use href="#i-phone"/></svg>' + esc(item.phone) + "</a>"
      : "";
    return (
      '<article class="member-card reveal" data-delay="' + delay + '">' +
        '<div class="member-photo-wrap">' + buildImgTag("member-photo", item, MEMBER_SIZES, "center 20%") + "</div>" +
        '<div class="member-card-body">' +
          '<h4 class="member-name">' + esc(item.name) + "</h4>" +
          '<span class="member-tag">' + esc(item.tag || "Member") + "</span>" +
          '<p class="member-occ">' + esc(item.occupation || "Member") + "</p>" +
          phoneHtml +
        "</div>" +
      "</article>"
    );
  }

  /* Merge published records with the static roll instead of replacing it.
     A partially-populated CMS table (for example, one newly added member)
     must never hide the rest of the brotherhood. Records that match a
     static card update it in place; new records are appended to the grid. */
  function renderMembers(rows) {
    var grid = document.querySelector("#members-roll .members-grid");
    if (!grid || !Array.isArray(rows) || !rows.length) return false;

    var byName = {};
    Array.prototype.forEach.call(grid.querySelectorAll(".member-card"), function (card) {
      var nameEl = card.querySelector(".member-name");
      if (nameEl) byName[memberKey(nameEl.textContent)] = card;
    });

    var appended = 0;
    rows.forEach(function (item) {
      var key = memberKey(item.name);
      var card = key ? byName[key] : null;

      if (card) {
        if (card.nodeType !== 1) return; // duplicate record for an already-appended name
        var tagEl = card.querySelector(".member-tag");
        var occEl = card.querySelector(".member-occ");
        var photoWrap = card.querySelector(".member-photo-wrap");
        if (tagEl && item.tag) tagEl.textContent = item.tag;
        if (occEl && item.occupation) occEl.textContent = item.occupation;
        if (photoWrap && item.photo_url) {
          photoWrap.innerHTML = buildImgTag("member-photo", item, MEMBER_SIZES, "center 20%");
        }
        return;
      }

      grid.insertAdjacentHTML("beforeend", memberCardHtml(item, appended));
      appended += 1;
      if (key) byName[key] = true;
    });

    return true;
  }

  function renderEvents(rows) {
    var grid = document.querySelector("#activities .events-grid");
    if (!grid || !Array.isArray(rows) || !rows.length) return false;
    grid.innerHTML = rows.map(function (item) {
      var href = safeUrl(item.link_href || "#gallery", "#gallery");
      var label = item.link_label || "View the photos";
      var linkHtml = href
        ? '<a href="' + esc(href) + '">' + esc(label) + ' <svg aria-hidden="true"><use href="#i-arrow"/></svg></a>'
        : "";
      return (
        '<article class="event-card">' +
          '<span class="event-tag"><svg aria-hidden="true"><use href="#i-cal"/></svg>' + esc(item.tag) + "</span>" +
          "<h4>" + esc(item.title) + "</h4>" +
          "<p>" + esc(item.description) + "</p>" +
          linkHtml +
        "</article>"
      );
    }).join("");
    return true;
  }

  function renderGallery(rows) {
    var grid = document.getElementById("masonry") || document.querySelector(".masonry");
    if (!grid || !Array.isArray(rows) || !rows.length) return false;
    var sizes = "(max-width:400px) 92vw, (max-width:640px) 45vw, (max-width:1080px) 31vw, 23vw";
    grid.innerHTML = rows.map(function (item) {
      var cat = String(item.cat || "events").toLowerCase();
      var label = item.label || "Club Photo";
      var cap = item.caption || label;
      var imgHtml = buildImgTag("", {
        photo_url: item.photo_url,
        photo_srcset: item.photo_srcset,
        alt_text: item.alt_text || label
      }, sizes, null);
      return (
        '<button type="button" class="g-item reveal" data-cat="' + esc(cat) + '" data-cap="' + esc(cap) + '">' +
          imgHtml +
          '<span class="g-cap"><svg aria-hidden="true"><use href="#i-expand"/></svg>' + esc(label) + "</span>" +
        "</button>"
      );
    }).join("");
    return true;
  }

  function hydrate() {
    var cfg = getConfig();
    if (!cfg) return;

    Promise.allSettled([
      fetchTable(cfg, "club_leadership", "sort_order.asc,created_at.asc"),
      fetchTable(cfg, "club_members", "sort_order.asc,created_at.asc"),
      fetchTable(cfg, "club_events", "sort_order.asc,created_at.asc"),
      fetchTable(cfg, "club_gallery", "sort_order.asc,created_at.desc")
    ]).then(function (results) {
      var leaders = results[0].status === "fulfilled" ? results[0].value : null;
      var members = results[1].status === "fulfilled" ? results[1].value : null;
      var events = results[2].status === "fulfilled" ? results[2].value : null;
      var gallery = results[3].status === "fulfilled" ? results[3].value : null;

      var updated = false;
      if (renderLeadership(leaders)) updated = true;
      if (renderMembers(members)) updated = true;
      if (renderEvents(events)) updated = true;
      var galleryChanged = renderGallery(gallery);
      if (galleryChanged) updated = true;

      var statEl = document.getElementById("stats-member-count");
      if (statEl && (Array.isArray(leaders) && leaders.length || Array.isArray(members) && members.length)) {
        var leaderCount = document.querySelectorAll("#leadership .leader-card").length;
        var memberCount = document.querySelectorAll("#members-roll .member-card").length;
        statEl.textContent = String(leaderCount + memberCount);
      }

      if (updated) {
        document.dispatchEvent(new CustomEvent("hbc:content-updated", { detail: { galleryChanged: galleryChanged } }));
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", hydrate);
  } else {
    hydrate();
  }
})();

