/* ============================================================================
   Humble Brothers' Club, Ikirun — Officer Admin Portal Logic
   ============================================================================ */
(function () {
  "use strict";

  var LS_CFG_KEY = "hbc_supabase_cfg_v1";
  var STORAGE_BUCKET = "club-media";

  var BASELINE_DATA = {
    leadership: [
      {
        name: "Alhaji Lawal R. Opeyemi",
        role: "Chairman",
        bio: "First among equals. Chairs the house, directs executive deliberations and serves as the distinguished leader of the brotherhood.",
        phone: "",
        photo_url: "assets/members/webp/alhaji-lawal-opeyemi-full.webp",
        photo_srcset: "assets/members/webp/alhaji-lawal-opeyemi-480.webp 480w, assets/members/webp/alhaji-lawal-opeyemi-full.webp 607w",
        object_position: "center 45%",
        sort_order: 1
      },
      {
        name: "Adeshina Waheed M.",
        role: "Vice Chairman",
        bio: "Deputises for the Chairman, assists in overseeing executive affairs, and fosters solidarity and harmonious fellowship among brothers.",
        phone: "",
        photo_url: "assets/members/webp/adeshina-waheed-full.webp",
        photo_srcset: "assets/members/webp/adeshina-waheed-480.webp 480w, assets/members/webp/adeshina-waheed-full.webp 720w",
        object_position: "center 22%",
        sort_order: 2
      },
      {
        name: "Ojediran Taofeeq Olalekun",
        role: "General Secretary",
        bio: "Custodian of the club\u2019s correspondence, official records and minutes \u2014 driving the administrative engine of the brotherhood.",
        phone: "",
        photo_url: "assets/members/webp/ojediran-taofeeq-full.webp",
        photo_srcset: "assets/members/webp/ojediran-taofeeq-480.webp 480w, assets/members/webp/ojediran-taofeeq-full.webp 1080w",
        object_position: "center 50%",
        sort_order: 3
      },
      {
        name: "Olawale Sikiru Abiodun",
        role: "Assistant Secretary",
        bio: "Assists in the administration of the secretariat, member communication, documentation and execution of decisions taken by the house.",
        phone: "",
        photo_url: "assets/members/webp/olawale-sikiru-full.webp",
        photo_srcset: "assets/members/webp/olawale-sikiru-480.webp 480w, assets/members/webp/olawale-sikiru-full.webp 607w",
        object_position: "center 51%",
        sort_order: 4
      },
      {
        name: "Ibraheem Jelil",
        role: "Financial Secretary & Treasurer",
        bio: "Keeper of the books and the purse \u2014 records dues and contributions, accounts for every naira spent, and keeps the house solvent and transparent.",
        phone: "",
        photo_url: "assets/members/webp/ibraheem-jelil-full.webp",
        photo_srcset: "assets/members/webp/ibraheem-jelil-480.webp 480w, assets/members/webp/ibraheem-jelil-full.webp 1080w",
        object_position: "center 50%",
        sort_order: 5
      },
      {
        name: "Akinola Saheed Adewale",
        role: "Welfare Director",
        bio: "Watchman over the welfare and joy of every brother \u2014 coordinating fraternal care, family celebrations and member well-being.",
        phone: "0706 749 2656",
        photo_url: "assets/members/webp/akinola-saheed-full.webp",
        photo_srcset: "assets/members/webp/akinola-saheed-480.webp 480w, assets/members/webp/akinola-saheed-full.webp 1080w",
        object_position: "center 50%",
        sort_order: 6
      },
      {
        name: "Adam Lere",
        role: "Police Officer of the House",
        bio: "Provost and disciplinarian \u2014 maintains protocol, decorum, and orderly proceedings during assemblies and official club gatherings.",
        phone: "",
        photo_url: "assets/members/webp/adam-lere-full.webp",
        photo_srcset: "assets/members/webp/adam-lere-480.webp 480w, assets/members/webp/adam-lere-full.webp 810w",
        object_position: "center 70%",
        sort_order: 7
      }
    ],
    members: [
      { name: "Alhaji Musliudeen Taiwo Raheem", tag: "Member", occupation: "Businessman", phone: "", photo_url: "assets/members/webp/alhaji-musliudeen-taiwo-full.webp", photo_srcset: "assets/members/webp/alhaji-musliudeen-taiwo-480.webp 480w, assets/members/webp/alhaji-musliudeen-taiwo-full.webp 486w", object_position: "center 37%", sort_order: 1 },
      { name: "Afolabi Abayomi Muideen", tag: "Member", occupation: "Financial Consultant", phone: "", photo_url: "assets/members/webp/afolabi-abayomi-full.webp", photo_srcset: "assets/members/webp/afolabi-abayomi-480.webp 480w, assets/members/webp/afolabi-abayomi-full.webp 810w", object_position: "center 65%", sort_order: 2 },
      { name: "Akanji Kamarudeen Kolapo", tag: "Member", occupation: "Public Servant", phone: "", photo_url: "assets/members/webp/akanji-kamarudeen-full.webp", photo_srcset: "assets/members/webp/akanji-kamarudeen-480.webp 480w, assets/members/webp/akanji-kamarudeen-full.webp 1216w", object_position: "center 50%", sort_order: 3 },
      { name: "Ayanbisi Lukman O.", tag: "Member", occupation: "Civil Servant", phone: "0806 242 7019", photo_url: "assets/members/webp/ayanbisi-lukman-full.webp", photo_srcset: "assets/members/webp/ayanbisi-lukman-480.webp 480w, assets/members/webp/ayanbisi-lukman-full.webp 809w", object_position: "center 81%", sort_order: 4 },
      { name: "Faniran Kazeem A.", tag: "Member", occupation: "Civil Servant", phone: "", photo_url: "assets/members/webp/faniran-kazeem-full.webp", photo_srcset: "assets/members/webp/faniran-kazeem-480.webp 480w, assets/members/webp/faniran-kazeem-full.webp 810w", object_position: "center 100%", sort_order: 5 },
      { name: "Hammed Kazeem Olaide", tag: "Member", occupation: "Civil Servant", phone: "", photo_url: "assets/members/webp/hammed-kazeem-full.webp", photo_srcset: "assets/members/webp/hammed-kazeem-480.webp 480w, assets/members/webp/hammed-kazeem-full.webp 571w", object_position: "center 53%", sort_order: 6 },
      { name: "Ibraheem W. Ayomide", tag: "Member", occupation: "Trader", phone: "", photo_url: "assets/members/webp/ibraheem-ayomide-full.webp", photo_srcset: "assets/members/webp/ibraheem-ayomide-480.webp 480w, assets/members/webp/ibraheem-ayomide-full.webp 814w", object_position: "center 0%", sort_order: 7 },
      { name: "Olayiwola Abdulwasiu Temitope", tag: "Member", occupation: "Lecturer", phone: "", photo_url: "assets/members/webp/olayiwola-abdulwasiu-full.webp", photo_srcset: "assets/members/webp/olayiwola-abdulwasiu-480.webp 480w, assets/members/webp/olayiwola-abdulwasiu-full.webp 1280w", object_position: "center 0%", sort_order: 8 },
      { name: "Oloyede Fatai Kayode", tag: "Member", occupation: "Businessman", phone: "", photo_url: "assets/members/webp/oloyede-fatai-full.webp", photo_srcset: "assets/members/webp/oloyede-fatai-480.webp 480w, assets/members/webp/oloyede-fatai-full.webp 810w", object_position: "center 11%", sort_order: 9 },
      { name: "Salawu Fatai O.", tag: "Member", occupation: "Farming", phone: "", photo_url: "assets/members/webp/salawu-fatai-full.webp", photo_srcset: "assets/members/webp/salawu-fatai-480.webp 480w, assets/members/webp/salawu-fatai-full.webp 576w", object_position: "center 38%", sort_order: 10 },
      { name: "Saliman Isiaka Olawale", tag: "Member", occupation: "Motorcycle Spare Parts", phone: "", photo_url: "assets/members/webp/saliman-isiaka-full.webp", photo_srcset: "assets/members/webp/saliman-isiaka-480.webp 480w, assets/members/webp/saliman-isiaka-full.webp 960w", object_position: "center 100%", sort_order: 11 },
      { name: "Tijani Akeem Kayode", tag: "Member", occupation: "Businessman", phone: "", photo_url: "assets/members/webp/tijani-akeem-full.webp", photo_srcset: "assets/members/webp/tijani-akeem-480.webp 480w, assets/members/webp/tijani-akeem-full.webp 959w", object_position: "center 0%", sort_order: 12 },
      { name: "Yakubu Saheed Olaniyi", tag: "Member", occupation: "Farming", phone: "0913 584 0034", photo_url: "assets/members/webp/yakubu-saheed-olaniyi-full.webp", photo_srcset: "assets/members/webp/yakubu-saheed-olaniyi-480.webp 480w, assets/members/webp/yakubu-saheed-olaniyi-full.webp 810w", object_position: "center 100%", sort_order: 13 },
      { name: "Yakubu Ridwan", tag: "Member", occupation: "Cocoa Merchant", phone: "", photo_url: "assets/members/webp/yakubu-ridwan-full.webp", photo_srcset: "assets/members/webp/yakubu-ridwan-480.webp 480w, assets/members/webp/yakubu-ridwan-full.webp 780w", object_position: "center 100%", sort_order: 14 },
      { name: "Club Member", tag: "Member", occupation: "Motor Spare Parts", phone: "", photo_url: "assets/members/webp/member-spare-parts-full.webp", photo_srcset: "assets/members/webp/member-spare-parts-480.webp 480w, assets/members/webp/member-spare-parts-full.webp 720w", object_position: "center 21%", sort_order: 15 },
      { name: "Club Member", tag: "Member", occupation: "Civil Servant", phone: "", photo_url: "assets/members/webp/member-civil-servant-full.webp", photo_srcset: "assets/members/webp/member-civil-servant-480.webp 480w, assets/members/webp/member-civil-servant-full.webp 960w", object_position: "center 100%", sort_order: 16 }
    ],
    events: [
      {
        tag: "Nikkah \u00b7 Ikirun",
        title: "Nikkah of Alhaji Abayo\u2019s Sister",
        description: "Tao Event Centre, Agunbe Estate, Osogbo Road, Ikirun. The cleric Alhaji Kamilu addressed the couple, and the singer Jelilat Dupe Tie performed for the gathering.",
        link_label: "View the photos",
        link_href: "#gallery",
        sort_order: 1
      },
      {
        tag: "Nikkah \u00b7 Ilorin",
        title: "Nikkah of Comrade Azeez Muideen\u2019s Brother",
        description: "The chairman prayed for the couple and the cleric showered the blessings of Allah on the union, at a popular events centre in Ilorin.",
        link_label: "View the photos",
        link_href: "#gallery",
        sort_order: 2
      }
    ],
    gallery: [
      {
        cat: "events",
        label: "Nikkah of Alhaji Abayo\u2019s Sister \u00b7 Ikirun",
        caption: "Humble Brothers' Club graced the colourful nikkah ceremony of Alhaji Abayo's younger sister. The event held at the popular Tao Event Centre, Agunbe Estate, Osogbo Road, Ikirun. The respected Islamic cleric, Alhaji Kamilu, advised the couple to live their lives according to the teachings of the Prophet Muhammad (peace and blessings of Allah be upon him), while the well-known Islamic singer Jelilat Dupe Tie used her songs to appreciate the couple.",
        alt_text: "Members of Humble Brothers' Club in aso-ebi at the nikkah ceremony in Ikirun",
        photo_url: "assets/gallery/nikkah-ikirun-full.webp",
        photo_srcset: "assets/gallery/nikkah-ikirun-480.webp 480w, assets/gallery/nikkah-ikirun-full.webp 1280w",
        sort_order: 1
      },
      {
        cat: "events",
        label: "Nikkah of Comrade Azeez Muideen\u2019s Brother \u00b7 Ilorin",
        caption: "It was a memorable day for the couple when Humble Brothers' Club arrived at the nikkah ceremony of Comrade Azeez Muideen's brother at a popular events centre in Ilorin. The chairman prayed for the couple, and the popular Islamic cleric showered the blessings of Allah on the union.",
        alt_text: "Members of Humble Brothers' Club photographed before the couple's banner at the nikkah in Ilorin",
        photo_url: "assets/gallery/nikkah-ilorin-full.webp",
        photo_srcset: "assets/gallery/nikkah-ilorin-480.webp 480w, assets/gallery/nikkah-ilorin-full.webp 1280w",
        sort_order: 2
      },
      {
        cat: "emblem",
        label: "Official Club Emblem",
        caption: "Official Emblem \u2014 Humble Brothers\u2019 Club, Ikirun",
        alt_text: "Official Emblem of Humble Brothers' Club, Ikirun",
        photo_url: "assets/emblems/club-emblem-640.webp",
        photo_srcset: "assets/emblems/club-emblem-480.webp 480w, assets/emblems/club-emblem-640.webp 640w",
        sort_order: 3
      }
    ]
  };

  var SECTIONS = {
    gallery: {
      table: "club_gallery",
      singular: "Gallery Photo",
      addLabel: "+ Add Gallery Photo",
      orderBy: [{ col: "sort_order", asc: true }, { col: "created_at", asc: false }],
      hasPhoto: true,
      hasFocalSlider: false,
      maxWidth: 1280,
      previewClass: "landscape",
      fields: [
        { name: "label", label: "Short Label (shown under the photo)", type: "text", required: true, placeholder: "e.g. Annual Reunion · Ikirun" },
        { name: "cat", label: "Category", type: "select", required: true, options: [{ value: "events", label: "Events & Outings" }, { value: "emblem", label: "Club Emblem" }] },
        { name: "caption", label: "Full Details / Story (shown in full view)", type: "textarea", required: true, placeholder: "Who attended, where it took place, and what happened..." },
        { name: "alt_text", label: "Short Accessibility Description", type: "text", optional: true, placeholder: "Auto-filled from label if left blank" },
        { name: "sort_order", label: "Display Order", type: "number", defaultVal: 1 }
      ],
      searchText: function (r) { return [r.label, r.caption, r.cat].join(" "); },
      cardView: function (r) {
        return {
          title: r.label,
          sub: r.cat === "emblem" ? "Club Emblem" : "Events & Outings",
          desc: r.caption,
          badge: r.cat,
          isEmblem: r.cat === "emblem"
        };
      }
    },
    leadership: {
      table: "club_leadership",
      singular: "Officer",
      addLabel: "+ Add Officer",
      orderBy: [{ col: "sort_order", asc: true }, { col: "created_at", asc: true }],
      hasPhoto: true,
      hasFocalSlider: true,
      defaultPos: 25,
      maxWidth: 900,
      previewClass: "",
      fields: [
        { name: "name", label: "Full Name", type: "text", required: true, placeholder: "e.g. Alhaji Lawal R. Opeyemi" },
        { name: "role", label: "Office / Position", type: "text", required: true, placeholder: "e.g. Chairman, Financial Secretary" },
        { name: "bio", label: "Short Bio / Duty Description", type: "textarea", required: true, placeholder: "Describe what this office does for the brotherhood..." },
        { name: "phone", label: "Phone Number", type: "text", optional: true, placeholder: "e.g. 0706 749 2656" },
        { name: "sort_order", label: "Display Order", type: "number", defaultVal: 1 }
      ],
      searchText: function (r) { return [r.name, r.role, r.bio, r.phone].join(" "); },
      cardView: function (r) {
        return { title: r.name, sub: r.role, desc: r.bio };
      }
    },
    members: {
      table: "club_members",
      singular: "Member",
      addLabel: "+ Add Member",
      orderBy: [{ col: "sort_order", asc: true }, { col: "created_at", asc: true }],
      hasPhoto: true,
      hasFocalSlider: true,
      defaultPos: 20,
      maxWidth: 900,
      previewClass: "",
      fields: [
        { name: "name", label: "Full Name", type: "text", required: true, placeholder: "e.g. Ade Bello" },
        { name: "occupation", label: "Occupation / Trade", type: "text", required: true, placeholder: "e.g. Businessman, Civil Servant" },
        { name: "tag", label: "Badge Tag", type: "text", defaultVal: "Member", placeholder: "Member" },
        { name: "phone", label: "Phone Number", type: "text", optional: true, placeholder: "e.g. 0803 XXX XXXX" },
        { name: "sort_order", label: "Display Order", type: "number", defaultVal: 1 }
      ],
      searchText: function (r) { return [r.name, r.occupation, r.tag, r.phone].join(" "); },
      cardView: function (r) {
        return { title: r.name, sub: r.occupation, desc: r.phone ? "Phone: " + r.phone : "Distinguished Member" };
      }
    },
    events: {
      table: "club_events",
      singular: "Event",
      addLabel: "+ Add Event",
      orderBy: [{ col: "sort_order", asc: true }, { col: "created_at", asc: true }],
      hasPhoto: false,
      fields: [
        { name: "tag", label: "Event Tag & Location", type: "text", required: true, placeholder: "e.g. Nikkah · Ikirun" },
        { name: "title", label: "Event Title", type: "text", required: true, placeholder: "e.g. Annual General Assembly" },
        { name: "description", label: "Event Details", type: "textarea", required: true, placeholder: "Venue, highlights, and key moments..." },
        { name: "link_label", label: "Action Link Text", type: "text", optional: true, defaultVal: "View the photos", placeholder: "View the photos" },
        { name: "link_href", label: "Action Link Target", type: "text", optional: true, defaultVal: "#gallery", placeholder: "#gallery" },
        { name: "sort_order", label: "Display Order", type: "number", defaultVal: 1 }
      ],
      searchText: function (r) { return [r.tag, r.title, r.description].join(" "); },
      cardView: function (r) {
        return { title: r.title, sub: r.tag, desc: r.description };
      }
    }
  };

  var state = {
    client: null,
    config: null,
    activeTab: "gallery",
    items: { gallery: [], leadership: [], members: [], events: [] },
    search: "",
    editingId: null,
    pendingBlob: null,
    pendingPreviewUrl: null
  };

  function el(id) { return document.getElementById(id); }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(msg, isErr) {
    var toast = el("toast");
    toast.textContent = msg;
    toast.classList.toggle("err", !!isErr);
    toast.classList.remove("hidden");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () { toast.classList.add("hidden"); }, 4000);
  }

  function resolveConfig() {
    var cfg = window.HBC_SUPABASE || {};
    var url = (cfg.url || "").trim().replace(/\/+$/, "");
    var anonKey = (cfg.anonKey || "").trim();
    if (!url || !anonKey) {
      try {
        var saved = JSON.parse(localStorage.getItem(LS_CFG_KEY) || "null");
        if (saved && saved.url && saved.anonKey) {
          url = saved.url.trim().replace(/\/+$/, "");
          anonKey = saved.anonKey.trim();
        }
      } catch (_) {}
    }
    return url && anonKey ? { url: url, anonKey: anonKey } : null;
  }

  function setView(viewName) {
    el("setupView").classList.toggle("hidden", viewName !== "setup");
    el("loginView").classList.toggle("hidden", viewName !== "login");
    el("dashboardView").classList.toggle("hidden", viewName !== "dashboard");
    el("signOutBtn").classList.toggle("hidden", viewName !== "dashboard");
    el("officerEmail").classList.toggle("hidden", viewName !== "dashboard");
  }

  function slugify(text) {
    return String(text || "photo")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "photo";
  }

  function parseVerticalPercent(pos, fallback) {
    var match = String(pos || "").match(/(\d{1,3})%/);
    return match ? Math.max(0, Math.min(100, parseInt(match[1], 10))) : fallback;
  }

  function extractStoragePath(publicUrl) {
    if (!publicUrl || !state.config) return null;
    var prefix = state.config.url + "/storage/v1/object/public/" + STORAGE_BUCKET + "/";
    if (publicUrl.indexOf(prefix) !== 0) return null;
    return decodeURIComponent(publicUrl.slice(prefix.length).split("?")[0]);
  }

  async function removeStorageObject(publicUrl) {
    var path = extractStoragePath(publicUrl);
    if (!path) return;
    try {
      await state.client.storage.from(STORAGE_BUCKET).remove([path]);
    } catch (_) {}
  }

  async function optimizeImageFile(file, maxWidth) {
    var bitmap = null;
    if (typeof createImageBitmap === "function") {
      try {
        bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      } catch (_) {
        bitmap = null;
      }
    }
    var srcW, srcH, drawSource;
    if (bitmap) {
      srcW = bitmap.width;
      srcH = bitmap.height;
      drawSource = bitmap;
    } else {
      var img = await new Promise(function (resolve, reject) {
        var reader = new FileReader();
        reader.onload = function () {
          var im = new Image();
          im.onload = function () { resolve(im); };
          im.onerror = reject;
          im.src = reader.result;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      srcW = img.naturalWidth || img.width;
      srcH = img.naturalHeight || img.height;
      drawSource = img;
    }

    var targetW = Math.min(srcW, maxWidth);
    var targetH = Math.max(1, Math.round(srcH * (targetW / srcW)));
    var canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    var ctx = canvas.getContext("2d");
    ctx.drawImage(drawSource, 0, 0, targetW, targetH);
    if (bitmap && typeof bitmap.close === "function") bitmap.close();

    var blob = await new Promise(function (resolve) {
      canvas.toBlob(function (b) { resolve(b); }, "image/webp", 0.84);
    });
    var ext = "webp";
    if (!blob || blob.type !== "image/webp") {
      blob = await new Promise(function (resolve) {
        canvas.toBlob(function (b) { resolve(b); }, "image/jpeg", 0.86);
      });
      ext = "jpg";
    }
    return { blob: blob, ext: ext, width: targetW, height: targetH };
  }

  async function loadAllSections() {
    var keys = Object.keys(SECTIONS);
    await Promise.all(keys.map(async function (key) {
      var sec = SECTIONS[key];
      var query = state.client.from(sec.table).select("*");
      sec.orderBy.forEach(function (o) {
        query = query.order(o.col, { ascending: o.asc });
      });
      var res = await query;
      if (res.error) throw res.error;
      state.items[key] = res.data || [];
      el("count-" + key).textContent = String(state.items[key].length);
    }));

    var total = keys.reduce(function (sum, k) { return sum + state.items[k].length; }, 0);
    el("importBanner").classList.toggle("hidden", total > 0);
    renderActiveTab();
  }

  function renderActiveTab() {
    var sec = SECTIONS[state.activeTab];
    el("addNewBtn").textContent = sec.addLabel;
    el("searchInput").placeholder = "Search " + sec.singular.toLowerCase() + "s...";

    var term = state.search.trim().toLowerCase();
    var list = state.items[state.activeTab].filter(function (item) {
      return !term || sec.searchText(item).toLowerCase().indexOf(term) !== -1;
    });

    var container = el("itemsContainer");
    if (!list.length) {
      container.innerHTML =
        '<div class="empty-state" style="grid-column:1/-1">' +
          "<h3>No " + esc(sec.singular.toLowerCase()) + "s found</h3>" +
          "<p>" + (term ? "Try clearing your search filter." : "Click \"" + esc(sec.addLabel) + "\" above to add the first entry.") + "</p>" +
        "</div>";
      return;
    }

    container.innerHTML = list.map(function (item, idx) {
      var view = sec.cardView(item);
      var mediaHtml = "";
      if (sec.hasPhoto) {
        var posStyle = item.object_position ? ' style="object-position:' + esc(item.object_position) + '"' : "";
        var mediaCls = "item-media" + (view.isEmblem ? " emblem" : "");
        mediaHtml =
          '<div class="' + mediaCls + '">' +
            '<img src="' + esc(item.photo_url) + '" alt="' + esc(view.title) + '" loading="lazy"' + posStyle + ">" +
            '<span class="item-order-pill">#' + esc(item.sort_order != null ? item.sort_order : idx + 1) + "</span>" +
            (view.badge ? '<span class="item-cat-pill">' + esc(view.badge) + "</span>" : "") +
          "</div>";
      }
      return (
        '<article class="item-card" data-id="' + esc(item.id) + '">' +
          mediaHtml +
          '<div class="item-body">' +
            (!sec.hasPhoto ? '<div class="item-sub">#' + esc(item.sort_order != null ? item.sort_order : idx + 1) + " &middot; " + esc(view.sub) + "</div>" : '<div class="item-sub">' + esc(view.sub) + "</div>") +
            '<h3 class="item-title">' + esc(view.title) + "</h3>" +
            '<p class="item-desc">' + esc(view.desc || "") + "</p>" +
          "</div>" +
          '<div class="item-actions">' +
            '<div class="order-btns">' +
              '<button type="button" class="btn btn-outline btn-icon js-move" data-dir="-1" title="Move up" aria-label="Move up">&#8593;</button>' +
              '<button type="button" class="btn btn-outline btn-icon js-move" data-dir="1" title="Move down" aria-label="Move down">&#8595;</button>' +
            "</div>" +
            '<div class="crud-btns">' +
              '<button type="button" class="btn btn-outline btn-sm js-edit">Edit</button>' +
              '<button type="button" class="btn btn-danger btn-sm js-delete">Delete</button>' +
            "</div>" +
          "</div>" +
        "</article>"
      );
    }).join("");
  }

  function openEditorModal(itemId) {
    var sec = SECTIONS[state.activeTab];
    var existing = itemId ? state.items[state.activeTab].find(function (x) { return x.id === itemId; }) : null;
    state.editingId = existing ? existing.id : null;
    state.pendingBlob = null;
    if (state.pendingPreviewUrl) {
      URL.revokeObjectURL(state.pendingPreviewUrl);
      state.pendingPreviewUrl = null;
    }

    el("modalTitle").textContent = (existing ? "Edit " : "Add ") + sec.singular;
    var nextOrder = existing
      ? (existing.sort_order != null ? existing.sort_order : 1)
      : (state.items[state.activeTab].reduce(function (m, it) { return Math.max(m, it.sort_order || 0); }, 0) + 1);

    var html = "";
    if (sec.hasPhoto) {
      var posPct = sec.hasFocalSlider ? parseVerticalPercent(existing && existing.object_position, sec.defaultPos) : 50;
      var previewSrc = existing ? existing.photo_url : "";
      var frameCls = "preview-frame " + (sec.previewClass || "");
      if (existing && existing.cat === "emblem") frameCls += " emblem";
      html +=
        '<div class="field">' +
          "<label>" + (existing ? "Photo (leave empty to keep current photo)" : "Select Photo") + "</label>" +
          '<label class="upload-box" id="uploadDropzone">' +
            '<input type="file" id="photoFileInput" accept="image/*">' +
            "<strong>Tap to choose a photo from phone or computer</strong>" +
            '<div class="upload-meta" id="uploadMeta">' + (existing ? "Current photo loaded below" : "Automatically fixes phone rotation & compresses to WebP") + "</div>" +
          "</label>" +
          '<div class="preview-wrap' + (previewSrc ? "" : " hidden") + '" id="previewWrap">' +
            '<div class="' + frameCls + '" id="previewFrame">' +
              '<img id="previewImg" src="' + esc(previewSrc) + '" alt="Preview" style="object-position:center ' + posPct + '%">' +
            "</div>" +
            '<div class="range-row">' +
              (sec.hasFocalSlider
                ? '<label for="focalSlider">Vertical Face Framing (<span id="focalPct">' + posPct + '</span>%)</label>' +
                  '<input type="range" id="focalSlider" min="0" max="100" value="' + posPct + '">' +
                  '<small style="color:var(--muted)">Slide left to show more head/top, right to shift lower.</small>'
                : '<p style="font-size:.84rem;color:var(--muted)">Live tile preview (4:3 framing as shown on the website gallery).</p>') +
            "</div>" +
          "</div>" +
        "</div>";
    }

    html += sec.fields.map(function (f) {
      var val = existing ? existing[f.name] : (f.name === "sort_order" ? nextOrder : (f.defaultVal != null ? f.defaultVal : ""));
      var optTag = f.optional ? ' <span class="opt">(optional)</span>' : "";
      var reqAttr = f.required ? " required" : "";
      if (f.type === "textarea") {
        return '<div class="field"><label for="f-' + f.name + '">' + esc(f.label) + optTag + '</label><textarea id="f-' + f.name + '" name="' + f.name + '" placeholder="' + esc(f.placeholder || "") + '"' + reqAttr + ">" + esc(val) + "</textarea></div>";
      }
      if (f.type === "select") {
        var opts = f.options.map(function (o) {
          return '<option value="' + esc(o.value) + '"' + (String(val) === o.value ? " selected" : "") + ">" + esc(o.label) + "</option>";
        }).join("");
        return '<div class="field"><label for="f-' + f.name + '">' + esc(f.label) + '</label><select id="f-' + f.name + '" name="' + f.name + '"' + reqAttr + ">" + opts + "</select></div>";
      }
      return '<div class="field"><label for="f-' + f.name + '">' + esc(f.label) + optTag + '</label><input type="' + f.type + '" id="f-' + f.name + '" name="' + f.name + '" value="' + esc(val) + '" placeholder="' + esc(f.placeholder || "") + '"' + reqAttr + "></div>";
    }).join("");

    el("modalFields").innerHTML = html;
    el("editorModal").classList.remove("hidden");

    if (sec.hasPhoto) wirePhotoInputs(sec);
  }

  function wirePhotoInputs(sec) {
    var fileInput = el("photoFileInput");
    var dropzone = el("uploadDropzone");
    var slider = el("focalSlider");
    var catSelect = el("f-cat");

    async function handleFile(file) {
      if (!file || !file.type.startsWith("image/")) {
        showToast("Please pick an image file (JPG, PNG, or WebP).", true);
        return;
      }
      el("uploadMeta").textContent = "Optimizing photo...";
      try {
        var out = await optimizeImageFile(file, sec.maxWidth || 1280);
        state.pendingBlob = out;
        if (state.pendingPreviewUrl) URL.revokeObjectURL(state.pendingPreviewUrl);
        state.pendingPreviewUrl = URL.createObjectURL(out.blob);
        el("previewImg").src = state.pendingPreviewUrl;
        el("previewWrap").classList.remove("hidden");
        el("uploadMeta").textContent = "Ready: " + out.width + "x" + out.height + " " + out.ext.toUpperCase() + " (" + Math.round(out.blob.size / 1024) + " KB)";
      } catch (err) {
        showToast("Could not read this image: " + err.message, true);
        el("uploadMeta").textContent = "Optimization failed — please try another image.";
      }
    }

    fileInput.addEventListener("change", function () {
      if (fileInput.files && fileInput.files[0]) handleFile(fileInput.files[0]);
    });
    dropzone.addEventListener("dragover", function (e) { e.preventDefault(); dropzone.classList.add("drag"); });
    dropzone.addEventListener("dragleave", function () { dropzone.classList.remove("drag"); });
    dropzone.addEventListener("drop", function (e) {
      e.preventDefault();
      dropzone.classList.remove("drag");
      if (e.dataTransfer.files && e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
    });

    if (slider) {
      slider.addEventListener("input", function () {
        el("focalPct").textContent = slider.value;
        el("previewImg").style.objectPosition = "center " + slider.value + "%";
      });
    }
    if (catSelect) {
      catSelect.addEventListener("change", function () {
        el("previewFrame").classList.toggle("emblem", catSelect.value === "emblem");
      });
    }
  }

  function closeModal() {
    el("editorModal").classList.add("hidden");
    state.editingId = null;
    state.pendingBlob = null;
    if (state.pendingPreviewUrl) {
      URL.revokeObjectURL(state.pendingPreviewUrl);
      state.pendingPreviewUrl = null;
    }
  }

  async function saveEditorForm(e) {
    e.preventDefault();
    var sec = SECTIONS[state.activeTab];
    var existing = state.editingId ? state.items[state.activeTab].find(function (x) { return x.id === state.editingId; }) : null;

    if (sec.hasPhoto && !existing && !state.pendingBlob) {
      showToast("Please select a photo before saving.", true);
      return;
    }

    var saveBtn = el("saveItemBtn");
    saveBtn.disabled = true;
    saveBtn.textContent = "Saving...";

    try {
      var payload = {};
      sec.fields.forEach(function (f) {
        var inp = el("f-" + f.name);
        var val = inp ? inp.value.trim() : "";
        payload[f.name] = f.type === "number" ? (parseInt(val, 10) || 0) : val;
      });

      if (state.activeTab === "gallery" && !payload.alt_text) {
        payload.alt_text = payload.label;
      }
      if (sec.hasFocalSlider) {
        var slider = el("focalSlider");
        payload.object_position = "center " + (slider ? slider.value : sec.defaultPos) + "%";
      }

      var oldUrlToClean = null;
      if (sec.hasPhoto) {
        if (state.pendingBlob) {
          var stem = slugify(payload.name || payload.label || sec.singular);
          var path = state.activeTab + "/" + stem + "-" + Date.now() + "." + state.pendingBlob.ext;
          var up = await state.client.storage.from(STORAGE_BUCKET).upload(path, state.pendingBlob.blob, {
            contentType: state.pendingBlob.blob.type,
            upsert: false
          });
          if (up.error) throw up.error;
          var pub = state.client.storage.from(STORAGE_BUCKET).getPublicUrl(path);
          payload.photo_url = pub.data.publicUrl;
          payload.photo_srcset = null;
          if (existing && existing.photo_url) oldUrlToClean = existing.photo_url;
        } else if (existing) {
          payload.photo_url = existing.photo_url;
          payload.photo_srcset = existing.photo_srcset || null;
        }
      }

      var res;
      if (existing) {
        res = await state.client.from(sec.table).update(payload).eq("id", existing.id);
      } else {
        res = await state.client.from(sec.table).insert([payload]);
      }
      if (res.error) throw res.error;
      if (oldUrlToClean) await removeStorageObject(oldUrlToClean);

      closeModal();
      await loadAllSections();
      showToast(sec.singular + " saved & published live!");
    } catch (err) {
      showToast("Save failed: " + (err.message || err), true);
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = "Save & Publish";
    }
  }

  async function moveItem(id, dir) {
    var sec = SECTIONS[state.activeTab];
    var list = state.items[state.activeTab];
    var idx = list.findIndex(function (x) { return x.id === id; });
    var targetIdx = idx + dir;
    if (idx < 0 || targetIdx < 0 || targetIdx >= list.length) return;

    var a = list[idx];
    var b = list[targetIdx];
    var orderA = a.sort_order != null ? a.sort_order : idx + 1;
    var orderB = b.sort_order != null ? b.sort_order : targetIdx + 1;
    if (orderA === orderB) {
      orderA = idx + 1;
      orderB = targetIdx + 1;
    }

    try {
      var r1 = await state.client.from(sec.table).update({ sort_order: orderB }).eq("id", a.id);
      if (r1.error) throw r1.error;
      var r2 = await state.client.from(sec.table).update({ sort_order: orderA }).eq("id", b.id);
      if (r2.error) throw r2.error;
      await loadAllSections();
    } catch (err) {
      showToast("Reorder failed: " + err.message, true);
    }
  }

  async function deleteItem(id) {
    var sec = SECTIONS[state.activeTab];
    var item = state.items[state.activeTab].find(function (x) { return x.id === id; });
    if (!item) return;
    var label = item.name || item.label || item.title || sec.singular;
    if (!window.confirm('Delete "' + label + '" from the live website?')) return;

    try {
      var res = await state.client.from(sec.table).delete().eq("id", id);
      if (res.error) throw res.error;
      if (item.photo_url) await removeStorageObject(item.photo_url);
      await loadAllSections();
      showToast('Deleted "' + label + '".');
    } catch (err) {
      showToast("Delete failed: " + err.message, true);
    }
  }

  async function importBaseline() {
    var btn = el("importBaselineBtn");
    btn.disabled = true;
    btn.textContent = "Importing...";
    try {
      for (var key in BASELINE_DATA) {
        if (!Object.prototype.hasOwnProperty.call(BASELINE_DATA, key)) continue;
        var res = await state.client.from(SECTIONS[key].table).insert(BASELINE_DATA[key]);
        if (res.error) throw res.error;
      }
      await loadAllSections();
      showToast("All existing leaders, members, events, and gallery photos imported!");
    } catch (err) {
      showToast("Import failed: " + err.message, true);
    } finally {
      btn.disabled = false;
      btn.textContent = "Import Current Site Data";
    }
  }

  function initClient(cfg) {
    state.config = cfg;
    state.client = window.supabase.createClient(cfg.url, cfg.anonKey);

    state.client.auth.getSession().then(function (res) {
      var session = res && res.data ? res.data.session : null;
      if (session && session.user) {
        onSignedIn(session.user);
      } else {
        setView("login");
      }
    });

    state.client.auth.onAuthStateChange(function (_event, session) {
      if (session && session.user) {
        onSignedIn(session.user);
      } else {
        setView("login");
      }
    });
  }

  async function onSignedIn(user) {
    el("officerEmail").textContent = user.email || "Officer";
    setView("dashboard");
    try {
      await loadAllSections();
    } catch (err) {
      showToast("Failed to load database tables. Did you run tools/supabase-setup.sql? (" + err.message + ")", true);
    }
  }

  function bindEvents() {
    el("localConfigForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var url = el("cfgUrl").value.trim().replace(/\/+$/, "");
      var anonKey = el("cfgKey").value.trim();
      if (!url || !anonKey) return;
      localStorage.setItem(LS_CFG_KEY, JSON.stringify({ url: url, anonKey: anonKey }));
      initClient({ url: url, anonKey: anonKey });
    });

    el("togglePwBtn").addEventListener("click", function () {
      var inp = el("loginPassword");
      var show = inp.type === "password";
      inp.type = show ? "text" : "password";
      el("togglePwBtn").textContent = show ? "Hide" : "Show";
    });

    el("loginForm").addEventListener("submit", async function (e) {
      e.preventDefault();
      var errBox = el("loginError");
      errBox.classList.add("hidden");
      var btn = el("loginSubmitBtn");
      btn.disabled = true;
      btn.textContent = "Signing in...";
      try {
        var res = await state.client.auth.signInWithPassword({
          email: el("loginEmail").value.trim(),
          password: el("loginPassword").value
        });
        if (res.error) throw res.error;
      } catch (err) {
        errBox.textContent = err.message || "Invalid email or password.";
        errBox.classList.remove("hidden");
      } finally {
        btn.disabled = false;
        btn.textContent = "Sign In to Admin Portal";
      }
    });

    el("signOutBtn").addEventListener("click", function () {
      if (state.client) state.client.auth.signOut();
    });

    document.querySelectorAll(".tab-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll(".tab-btn").forEach(function (b) {
          b.classList.remove("active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-selected", "true");
        state.activeTab = btn.dataset.tab;
        state.search = "";
        el("searchInput").value = "";
        renderActiveTab();
      });
    });

    el("searchInput").addEventListener("input", function (e) {
      state.search = e.target.value;
      renderActiveTab();
    });

    el("addNewBtn").addEventListener("click", function () { openEditorModal(null); });
    el("importBaselineBtn").addEventListener("click", importBaseline);
    el("closeModalBtn").addEventListener("click", closeModal);
    el("cancelModalBtn").addEventListener("click", closeModal);
    el("editorModal").addEventListener("click", function (e) {
      if (e.target === el("editorModal")) closeModal();
    });
    el("editorForm").addEventListener("submit", saveEditorForm);

    el("itemsContainer").addEventListener("click", function (e) {
      var card = e.target.closest(".item-card");
      if (!card) return;
      var id = card.dataset.id;
      if (e.target.closest(".js-edit")) openEditorModal(id);
      else if (e.target.closest(".js-delete")) deleteItem(id);
      else {
        var mv = e.target.closest(".js-move");
        if (mv) moveItem(id, parseInt(mv.dataset.dir, 10));
      }
    });
  }

  function boot() {
    bindEvents();
    var cfg = resolveConfig();
    if (!cfg) {
      setView("setup");
      return;
    }
    initClient(cfg);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

