let entries = JSON.parse(localStorage.getItem("campaignEntries") || "[]");
let brandImages = JSON.parse(localStorage.getItem("brandImages") || "{}");
function saveBrandImages() {
  localStorage.setItem("brandImages", JSON.stringify(brandImages));
  if (typeof cloudSave === "function") cloudSave();
}
let editingIndex = -1;
let selectedBrand = "All campaigns";
function visibleEntries() {
  return entries
    .map(function (e, i) { return { e: e, i: i }; })
    .filter(function (x) {
      return selectedBrand === "All campaigns" ||
        (x.e.brand || "Campaign") === selectedBrand;
    });
}

function parseCount(v) {
  if (typeof v === "number") return Math.max(0, v);
  const s = String(v || "").trim().toLowerCase().replace(/,/g, "");
  const m = s.match(/^([0-9]*\.?[0-9]+)\s*(k|m|b|thousand|million|billion|lakh|lac|crore)?$/);
  if (!m) return Math.max(0, Number(s) || 0);
  const mult = { k: 1e3, thousand: 1e3, m: 1e6, million: 1e6, b: 1e9, billion: 1e9,
    lakh: 1e5, lac: 1e5, crore: 1e7 }[m[2]] || 1;
  return Math.round(parseFloat(m[1]) * mult);
}
function num(id) { return parseCount(document.getElementById(id).value); }
function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function fmt(n) { return Math.round(n).toLocaleString("en-IN"); }
function save() { localStorage.setItem("campaignEntries", JSON.stringify(entries)); }

function calculate(e) {
  e.reach = e.views;
  e.impression = e.views + 500;
  e.engagement = e.likes + e.shares + e.comments;
  e.engagementRate = e.reach > 0 ? (e.engagement / e.reach) * 100 : 0;
  return e;
}

document.getElementById("addBtn").addEventListener("click", function () {
  const views = num("views");
  if (views <= 0) {
    alert("Please enter total views first.");
    return;
  }

  const entry = calculate({
    brand: document.getElementById("brand").value.trim(),
    influencer: document.getElementById("influencer").value.trim() || "Influencer",
    platform: document.getElementById("platform").value,
    link: document.getElementById("link").value.trim(),
    photo: document.getElementById("photo").value.trim(),
    views: views,
    likes: num("likes"),
    shares: num("shares"),
    comments: num("comments"),
    updatedAt: new Date().toLocaleString("en-GB")
  });

  if (editingIndex >= 0) {
    entries[editingIndex] = entry;
    editingIndex = -1;
    document.getElementById("addBtn").textContent = "Add to report";
    document.getElementById("cancelEditBtn").classList.add("hidden");
  } else {
    entries.push(entry);
  }

  ["influencer", "link", "photo", "views", "likes", "shares", "comments"].forEach(function (id) {
    document.getElementById(id).value = "";
  });
  save();
  render();
});

document.getElementById("cancelEditBtn").addEventListener("click", function () {
  editingIndex = -1;
  document.getElementById("addBtn").textContent = "Add to report";
  this.classList.add("hidden");
});

function startEdit(i) {
  const e = entries[i];
  editingIndex = i;
  document.getElementById("brand").value = e.brand;
  document.getElementById("influencer").value = e.influencer;
  document.getElementById("platform").value = e.platform;
  document.getElementById("link").value = e.link;
  document.getElementById("photo").value = e.photo || "";
  document.getElementById("views").value = e.views;
  document.getElementById("likes").value = e.likes;
  document.getElementById("shares").value = e.shares;
  document.getElementById("comments").value = e.comments;
  document.getElementById("addBtn").textContent = "Update entry";
  document.getElementById("cancelEditBtn").classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}


function groupEntries() {
  const groups = [];
  const seen = {};
  visibleEntries().forEach(function (x) {
    const e = x.e;
    const key = e.influencer.trim().toLowerCase();
    if (!seen[key]) { seen[key] = { name: e.influencer, items: [] }; groups.push(seen[key]); }
    seen[key].items.push(x);
  });
  return groups;
}
function sumItems(items) {
  return items.reduce(function (acc, x) {
    acc.reach += x.e.reach; acc.impression += x.e.impression;
    acc.engagement += x.e.engagement;
    return acc;
  }, { reach: 0, impression: 0, engagement: 0 });
}

function render() {
  const rows = document.getElementById("rows");
  document.getElementById("reportCard").classList.toggle("hidden", entries.length === 0);

  const brands = [...new Set(entries.map(function (e) { return e.brand || "Campaign"; }))];
  if (selectedBrand !== "All campaigns" && !brands.includes(selectedBrand)) {
    selectedBrand = "All campaigns";
  }
  // Campaign cards home list
  const campaignsCard = document.getElementById("campaignsCard");
  campaignsCard.classList.toggle("hidden", brands.length === 0);
  document.getElementById("campaignList").innerHTML = brands.map(function (b) {
    const items = entries.filter(function (e) { return (e.brand || "Campaign") === b; });
    const influencers = [...new Set(items.map(function (e) { return e.influencer; }))];
    const platforms = [...new Set(items.map(function (e) { return e.platform; }))];
    const reach = items.reduce(function (a, e) { return a + e.reach; }, 0);
    let hash = 0;
    for (let i = 0; i < b.length; i++) hash = (hash * 31 + b.charCodeAt(i)) % 360;
    return '<button class="campaignCard' + (b === selectedBrand ? " active" : "") +
      '" data-brand="' + esc(b) + '">' +
      '<span class="campaignThumb" data-pic="' + esc(b) + '" title="Picture bodlate click koro" style="background:linear-gradient(140deg,hsl(' + hash + ',55%,42%),hsl(' + ((hash + 60) % 360) + ',60%,30%))">' +
      (brandImages[b]
        ? '<img src="' + brandImages[b] + '" alt="">'
        : '<img src="hero.webp" alt="" style="filter:hue-rotate(' + hash + 'deg) saturate(1.2)">' +
          '<span class="campaignInitial">' + esc(b.trim()[0].toUpperCase()) + "</span>") + "</span>" +
      '<span class="campaignInfo"><h3>' + esc(b) + "</h3>" +
      "<p>" + influencers.length + (influencers.length === 1 ? " influencer" : " influencers") +
      " · " + items.length + (items.length === 1 ? " post" : " posts") +
      " · " + platforms.join(", ") + "</p>" +
      '<p>Total reach: <span class="reach">' + fmt(reach) + "</span></p></span></button>";
  }).join("");
  document.querySelectorAll(".campaignCard").forEach(function (card) {
    card.addEventListener("click", function () {
      selectedBrand = card.dataset.brand;
      render();
      document.getElementById("reportCard").scrollIntoView({ behavior: "smooth" });
    });
  });

  const tabs = document.getElementById("campaignTabs");
  tabs.innerHTML = ["All campaigns"].concat(brands).map(function (b) {
    return '<button class="campaignTab' + (b === selectedBrand ? " active" : "") +
      '" data-brand="' + esc(b) + '">' + esc(b) + "</button>";
  }).join("");
  tabs.querySelectorAll(".campaignTab").forEach(function (btn) {
    btn.addEventListener("click", function () {
      selectedBrand = btn.dataset.brand;
      render();
    });
  });

  const vis = visibleEntries();
  const groups = groupEntries();
  document.getElementById("heroBrand").textContent =
    selectedBrand === "All campaigns" ? "All campaigns" : selectedBrand;
  document.getElementById("heroMeta").textContent = vis.length
    ? groups.length + (groups.length === 1 ? " influencer" : " influencers") +
      " · " + vis.length + (vis.length === 1 ? " post" : " posts") +
      " · " + [...new Set(vis.map(function (x) { return x.e.platform; }))].join(", ")
    : "Add influencer posts below — reach, impression and engagement, counted the way agencies report to brands.";

  rows.innerHTML = groups.map(function (g) {
    const photo = (g.items.find(function (x) { return x.e.photo; }) || {}).e;
    const initials = g.name.trim().split(/\s+/).map(function (w) { return w[0]; }).slice(0, 2).join("").toUpperCase();
    const avatar = photo && photo.photo
      ? '<img class="avatar" src="' + esc(photo.photo) + '" alt="">'
      : '<span class="avatar avatarFallback">' + esc(initials) + "</span>";
    let html = '<tr class="groupHead"><td colspan="8"><span class="groupName">' + avatar + esc(g.name) + "</span></td></tr>";
    html += g.items.map(function (x) {
      const e = x.e;
      const linkCell = e.link
        ? '<a href="' + esc(e.link) + '" target="_blank" rel="noopener">Open post</a>'
        : "-";
      return "<tr>" +
        '<td><span class="updated">Updated: ' + esc(e.updatedAt || "-") + "</span></td>" +
        '<td><span class="badge ' + esc(e.platform) + '">' + esc(e.platform) + "</span></td>" +
        "<td>" + linkCell + "</td>" +
        "<td>" + fmt(e.reach) + "</td>" +
        "<td>" + fmt(e.impression) + "</td>" +
        "<td>" + fmt(e.engagement) + "</td>" +
        "<td>" + e.engagementRate.toFixed(2) + "%</td>" +
        '<td><button class="edit" data-i="' + x.i + '">Update</button>' +
        '<button class="del" data-i="' + x.i + '">x</button></td>' +
        "</tr>";
    }).join("");
    if (g.items.length > 1) {
      const s = sumItems(g.items);
      const rate = s.reach > 0 ? (s.engagement / s.reach) * 100 : 0;
      html += '<tr class="subtotal"><td>' + esc(g.name) + " total</td><td></td><td></td>" +
        "<td>" + fmt(s.reach) + "</td>" +
        "<td>" + fmt(s.impression) + "</td>" +
        "<td>" + fmt(s.engagement) + "</td>" +
        "<td>" + rate.toFixed(2) + "%</td><td></td></tr>";
    }
    return html;
  }).join("");

  const t = visibleEntries().reduce(function (acc, x) {
    acc.reach += x.e.reach;
    acc.impression += x.e.impression;
    acc.engagement += x.e.engagement;
    return acc;
  }, { reach: 0, impression: 0, engagement: 0 });
  const totalRate = t.reach > 0 ? (t.engagement / t.reach) * 100 : 0;
  document.getElementById("totals").innerHTML =
    "<tr><td>Total</td><td></td><td></td>" +
    "<td>" + fmt(t.reach) + "</td>" +
    "<td>" + fmt(t.impression) + "</td>" +
    "<td>" + fmt(t.engagement) + "</td>" +
    "<td>" + totalRate.toFixed(2) + "%</td><td></td></tr>";

  document.querySelectorAll(".del").forEach(function (btn) {
    btn.addEventListener("click", function () {
      entries.splice(Number(btn.dataset.i), 1);
      save();
      render();
    });
  });
  document.querySelectorAll(".edit").forEach(function (btn) {
    btn.addEventListener("click", function () {
      startEdit(Number(btn.dataset.i));
    });
  });
}

document.getElementById("copyBtn").addEventListener("click", function () {
  if (entries.length === 0) return;
  const brand = selectedBrand;
  let text = "Campaign Report: " + brand + "\n\n";
  groupEntries().forEach(function (g) {
    text += g.name + "\n";
    g.items.forEach(function (x) {
      const e = x.e;
      text += "- " + e.platform + ": Reach " + fmt(e.reach) +
        ", Impression " + fmt(e.impression) +
        ", Engagement " + fmt(e.engagement) +
        " (Like " + fmt(e.likes) + " + Share " + fmt(e.shares) +
        " + Comment " + fmt(e.comments) + ")" +
        ", Engagement rate " + e.engagementRate.toFixed(2) + "%";
      if (e.link) text += "\n  Post: " + e.link;
      text += "\n";
    });
    if (g.items.length > 1) {
      const s = sumItems(g.items);
      const rate = s.reach > 0 ? (s.engagement / s.reach) * 100 : 0;
      text += g.name + " total: Reach " + fmt(s.reach) +
        ", Impression " + fmt(s.impression) +
        ", Engagement " + fmt(s.engagement) +
        ", Engagement rate " + rate.toFixed(2) + "%\n";
    }
    text += "\n";
  });

  const t = visibleEntries().reduce(function (acc, x) {
    acc.reach += x.e.reach; acc.impression += x.e.impression;
    acc.engagement += x.e.engagement;
    return acc;
  }, { reach: 0, impression: 0, engagement: 0 });
  text += "Total Reach: " + fmt(t.reach) + "\n";
  text += "Total Impression: " + fmt(t.impression) + "\n";
  text += "Total Engagement: " + fmt(t.engagement);

  navigator.clipboard.writeText(text).then(function () {
    document.getElementById("copyMsg").textContent =
      "Report copied. Paste it anywhere to send.";
  }).catch(function () {
    document.getElementById("copyMsg").textContent =
      "Copy did not work in this browser. Use Download Excel or CSV instead.";
  });
});

render();

function sheetRows() {
  const header = ["Brand", "Influencer", "Platform", "Post Link", "Total Views",
    "Likes", "Shares", "Comments", "Reach", "Impression", "Engagement",
    "Engagement Rate %", "Last Updated"];
  const rows = [];
  groupEntries().forEach(function (g) {
    g.items.forEach(function (x) {
      const e = x.e;
      rows.push([e.brand, e.influencer, e.platform, e.link, e.views, e.likes,
        e.shares, e.comments, e.reach, e.impression, e.engagement,
        e.engagementRate.toFixed(2), e.updatedAt || ""]);
    });
    if (g.items.length > 1) {
      const s = sumItems(g.items);
      const rate = s.reach > 0 ? (s.engagement / s.reach) * 100 : 0;
      rows.push(["", g.name + " total", "", "", "", "", "", "",
        s.reach, s.impression, s.engagement, rate.toFixed(2), ""]);
    }
  });
  const t = visibleEntries().reduce(function (acc, x) {
    acc.reach += x.e.reach; acc.impression += x.e.impression;
    acc.engagement += x.e.engagement;
    return acc;
  }, { reach: 0, impression: 0, engagement: 0 });
  const totalRate = t.reach > 0 ? (t.engagement / t.reach) * 100 : 0;
  rows.push(["", "Total", "", "", "", "", "", "", t.reach, t.impression,
    t.engagement, totalRate.toFixed(2), ""]);
  return [header].concat(rows);
}

document.getElementById("csvBtn").addEventListener("click", function () {
  if (entries.length === 0) return;
  const csv = sheetRows().map(function (row) {
    return row.map(function (cell) {
      return '"' + String(cell).replace(/"/g, '""') + '"';
    }).join(",");
  }).join("\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "campaign-report.csv";
  a.click();
  URL.revokeObjectURL(a.href);
});

document.getElementById("sheetBtn").addEventListener("click", function () {
  if (entries.length === 0) return;
  const tsv = sheetRows().map(function (row) { return row.join("\t"); }).join("\n");
  navigator.clipboard.writeText(tsv).then(function () {
    document.getElementById("copyMsg").textContent =
      "Copied for Google Sheet. Paste it into a sheet and columns will fill automatically.";
  }).catch(function () {
    document.getElementById("copyMsg").textContent =
      "Copy did not work in this browser. Use Download Excel or CSV instead.";
  });
});

document.getElementById("excelBtn").addEventListener("click", function () {
  if (entries.length === 0) return;
  if (typeof XLSX === "undefined") {
    alert("Excel library could not load. Please check internet and try again, or use Download CSV.");
    return;
  }
  const brand = selectedBrand;
  const data = [["Campaign Report: " + brand], []].concat(sheetRows());
  const ws = XLSX.utils.aoa_to_sheet(data);

  const titleStyle = { font: { bold: true, sz: 14, color: { rgb: "1D3B2A" } } };
  const headerStyle = {
    font: { bold: true, color: { rgb: "FFFFFF" } },
    fill: { fgColor: { rgb: "1D3B2A" } },
    alignment: { horizontal: "center" }
  };
  const totalStyle = {
    font: { bold: true, color: { rgb: "1D3B2A" } },
    fill: { fgColor: { rgb: "FEF3C7" } }
  };
  const bandStyle = { fill: { fgColor: { rgb: "F1F5F9" } } };

  ws["A1"].s = titleStyle;
  const headerRow = 3;
  const lastRow = data.length;
  for (let r = headerRow; r <= lastRow; r++) {
    for (let c = 0; c < 13; c++) {
      const addr = XLSX.utils.encode_cell({ r: r - 1, c: c });
      if (!ws[addr]) ws[addr] = { t: "s", v: "" };
      if (r === headerRow) ws[addr].s = headerStyle;
      else if (r === lastRow) ws[addr].s = totalStyle;
      else if (r % 2 === 1) ws[addr].s = bandStyle;
    }
  }
  ws["!cols"] = [
    { wch: 26 }, { wch: 20 }, { wch: 12 }, { wch: 34 }, { wch: 13 },
    { wch: 11 }, { wch: 10 }, { wch: 11 }, { wch: 13 }, { wch: 14 },
    { wch: 14 }, { wch: 16 }, { wch: 19 }
  ];
  ws["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 12 } }];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Campaign Report");
  XLSX.writeFile(wb, "campaign-report.xlsx");
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js");
}

function countUp(id, target, format) {
  const el = document.getElementById(id);
  const start = performance.now();
  const duration = 700;
  function tick(now) {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = format(target * eased);
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// ---------- Creator average views ----------
let creators = JSON.parse(localStorage.getItem("creatorProfiles") || "[]");
function saveCreators() {
  localStorage.setItem("creatorProfiles", JSON.stringify(creators));
  if (typeof cloudSave === "function") cloudSave();
}

function parseViews(id) {
  return document.getElementById(id).value
    .split(/[,]+/)
    .map(function (v) { return parseCount(v); })
    .filter(function (v) { return v > 0; });
}
function average(list) {
  if (list.length === 0) return 0;
  return list.reduce(function (a, b) { return a + b; }, 0) / list.length;
}

document.getElementById("creatorBtn").addEventListener("click", function () {
  const platforms = [
    { name: "Facebook", followers: num("fbFollowers"), views: parseViews("fbViews") },
    { name: "Instagram", followers: num("igFollowers"), views: parseViews("igViews") },
    { name: "TikTok", followers: num("ttFollowers"), views: parseViews("ttViews") },
    { name: "YouTube", followers: num("ytFollowers"), views: parseViews("ytViews") }
  ].filter(function (p) { return p.followers > 0 || p.views.length > 0; });

  if (platforms.length === 0) {
    alert("Please enter followers or recent views for at least one platform.");
    return;
  }

  platforms.forEach(function (p) { p.avgViews = average(p.views); });
  const withViews = platforms.filter(function (p) { return p.views.length > 0; });
  const totalAvg = withViews.reduce(function (a, p) { return a + p.avgViews; }, 0);
  const totalFollowers = platforms.reduce(function (a, p) { return a + p.followers; }, 0);

  creators.push({
    name: document.getElementById("creatorName").value.trim() || "Creator",
    platforms: platforms,
    totalAvg: totalAvg,
    totalFollowers: totalFollowers,
    updatedAt: new Date().toLocaleString("en-GB")
  });
  saveCreators();
  renderCreators();
});

function renderCreators() {
  const box = document.getElementById("creatorResult");
  box.innerHTML = creators.map(function (c, i) {
    // Total = sum of platform average views (her choice, 2026-12-17);
    // recompute so creators saved under the old average-of-averages update too.
    c.totalAvg = c.platforms.reduce(function (a, p) {
      return a + (p.views && p.views.length > 0 ? (p.avgViews || 0) : 0);
    }, 0);
    const rows = c.platforms.map(function (p) {
      return "<tr><td>" + p.name + "</td>" +
        "<td>" + fmt(p.followers) + "</td>" +
        "<td>" + p.views.length + "</td>" +
        "<td>" + fmt(p.avgViews) + "</td></tr>";
    }).join("");
    return '<div class="creatorBox"><h3>' + esc(c.name) +
      ' <span class="updated">Updated: ' + esc(c.updatedAt || "-") + "</span></h3>" +
      '<div class="tableWrap"><table><thead><tr><th>Platform</th><th>Followers</th>' +
      "<th>Posts counted</th><th>Average views</th></tr></thead><tbody>" +
      rows + "</tbody></table></div>" +
      '<p class="totalAvg">Total average views (all platforms): <span>' + fmt(c.totalAvg) +
      "</span> &nbsp;|&nbsp; Total followers: <span>" + fmt(c.totalFollowers) + "</span></p>" +
      '<button class="edit" data-cu="' + i + '">Update</button>' +
      '<button class="del" data-ci="' + i + '">Delete</button></div>';
  }).join("");

  box.querySelectorAll("[data-cu]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const c = creators[Number(btn.dataset.cu)];
      document.getElementById("creatorName").value = c.name;
      const map = { Facebook: ["fbFollowers", "fbViews"], Instagram: ["igFollowers", "igViews"],
        TikTok: ["ttFollowers", "ttViews"], YouTube: ["ytFollowers", "ytViews"] };
      Object.values(map).forEach(function (ids) {
        document.getElementById(ids[0]).value = "";
        document.getElementById(ids[1]).value = "";
      });
      c.platforms.forEach(function (p) {
        const ids = map[p.name];
        if (!ids) return;
        document.getElementById(ids[0]).value = p.followers || "";
        document.getElementById(ids[1]).value = p.views.join(", ");
      });
      creators.splice(Number(btn.dataset.cu), 1);
      saveCreators();
      renderCreators();
      document.getElementById("creatorCard").scrollIntoView({ behavior: "smooth" });
    });
  });
  box.querySelectorAll("[data-ci]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      creators.splice(Number(btn.dataset.ci), 1);
      saveCreators();
      renderCreators();
    });
  });
}
renderCreators();

document.querySelectorAll(".topNav button").forEach(function (btn) {
  btn.addEventListener("click", function () {
    if (btn.dataset.go === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const el = document.getElementById(btn.dataset.go);
    if (el && !el.classList.contains("hidden")) {
      el.scrollIntoView({ behavior: "smooth" });
    } else if (btn.dataset.go === "campaignsCard" || btn.dataset.go === "reportCard") {
      alert("Age ekta influencer post add koro, tarpor ekhane campaign/report asbe.");
      document.getElementById("addCard").scrollIntoView({ behavior: "smooth" });
    }
  });
});

// ---------- Login (optional) + guest mode ----------
let currentUser = null;
let cloudReady = false;

function cloudSave() {
  if (!cloudReady || !currentUser) return;
  firebase.firestore().collection("users").doc(currentUser.uid).set({
    entries: entries,
    creators: creators,
    brandImages: brandImages,
    email: currentUser.email || "",
    name: currentUser.displayName || "",
    photo: currentUser.photoURL || "",
    lastLogin: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }, { merge: true }).catch(function () {});
}

(function initAuth() {
  const btn = document.getElementById("authBtn");
  if (!window.FIREBASE_CONFIG || typeof firebase === "undefined") {
    btn.textContent = "Guest mode";
    btn.title = "Login setup baki ache — ekhon guest mode e cholche";
    btn.addEventListener("click", function () {
      alert("Login setup ekhono baki ache. Ekhon guest mode e calculation korte parba, data ei device ei thakbe.");
    });
    return;
  }
  firebase.initializeApp(window.FIREBASE_CONFIG);
  cloudReady = true;
  firebase.auth().onAuthStateChanged(function (user) {
    currentUser = user;
    btn.textContent = user ? (user.displayName || user.email) : "Login";
    document.getElementById("logoutBtn").classList.toggle("hidden", !user);
    const isAdmin = user && user.email === "mimpakhi05@gmail.com";
    document.getElementById("adminBtn").classList.toggle("hidden", !isAdmin);
    document.getElementById("adminCard").classList.toggle("hidden", !isAdmin);
    if (isAdmin) loadAdmin();
    if (user) {
      firebase.firestore().collection("users").doc(user.uid).get().then(function (doc) {
        if (doc.exists) {
          const data = doc.data();
          if (Array.isArray(data.entries)) entries = data.entries;
          if (Array.isArray(data.creators)) creators = data.creators;
          save();
          localStorage.setItem("creatorProfiles", JSON.stringify(creators));
          if (data.brandImages) { brandImages = data.brandImages; localStorage.setItem("brandImages", JSON.stringify(brandImages)); }
          render();
          renderCreators();
        } else {
          cloudSave();
        }
      }).catch(function () {});
    }
  });
  document.getElementById("logoutBtn").addEventListener("click", function () {
    firebase.auth().signOut();
    alert("Logout hoye geche. Ekhon guest mode e acho.");
  });
  btn.addEventListener("click", function () {
    if (currentUser) {
      alert("Tumi login kore acho: " + (currentUser.email || ""));
    } else {
      const provider = new firebase.auth.GoogleAuthProvider();
      firebase.auth().signInWithPopup(provider).catch(function (err) {
        alert("Login holo na: " + err.message);
      });
    }
  });
})();

// Save to cloud whenever local data changes
const _save = save;
save = function () { _save(); cloudSave(); };


// Campaign picture upload (per brand, compressed, saved on device + cloud)
document.getElementById("brandImage").addEventListener("change", function (ev) {
  const file = ev.target.files[0];
  const brand = document.getElementById("brand").value.trim();
  if (!file) return;
  if (!brand) { alert("Age brand name likho, tarpor picture dao."); ev.target.value = ""; return; }
  const img = new Image();
  img.onload = function () {
    const scale = Math.min(1, 900 / img.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    brandImages[brand] = canvas.toDataURL("image/jpeg", 0.82);
    saveBrandImages();
    render();
    alert(brand + " campaign-er picture boshe geche.");
    ev.target.value = "";
  };
  img.src = URL.createObjectURL(file);
});


// Click a campaign card picture to set/change it
const picPicker = document.createElement("input");
picPicker.type = "file";
picPicker.accept = "image/*";
picPicker.style.display = "none";
document.body.appendChild(picPicker);
let picBrand = "";
document.addEventListener("click", function (ev) {
  const thumb = ev.target.closest(".campaignThumb");
  if (!thumb) return;
  ev.preventDefault();
  ev.stopPropagation();
  picBrand = thumb.dataset.pic;
  picPicker.click();
}, true);
picPicker.addEventListener("change", function () {
  const file = picPicker.files[0];
  if (!file || !picBrand) return;
  const img = new Image();
  img.onload = function () {
    const scale = Math.min(1, 900 / img.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    brandImages[picBrand] = canvas.toDataURL("image/jpeg", 0.82);
    saveBrandImages();
    render();
    picPicker.value = "";
  };
  img.src = URL.createObjectURL(file);
});


// Admin panel (only the owner email sees it; Firestore rules enforce read access)
function loadAdmin() {
  const box = document.getElementById("adminList");
  firebase.firestore().collection("users").get().then(function (snap) {
    if (snap.empty) { box.innerHTML = '<p class="hint">Ekhono keu login kore nai.</p>'; return; }
    let rows = "";
    snap.forEach(function (doc) {
      const d = doc.data();
      const brands = [...new Set((d.entries || []).map(function (e) { return e.brand; }))];
      rows += '<div class="adminRow">' +
        (d.photo ? '<img class="avatar" src="' + esc(d.photo) + '" alt="">' : '<span class="avatarBadge">' + esc((d.name || d.email || "?")[0].toUpperCase()) + "</span>") +
        '<span class="adminInfo"><strong>' + esc(d.name || "No name") + "</strong><small>" + esc(d.email || "") + "</small></span>" +
        '<span class="adminMeta">' + brands.length + " campaign · " + (d.entries || []).length + " post<br><small>Last login: " +
        (d.lastLogin ? new Date(d.lastLogin).toLocaleString() : "—") + "</small></span></div>";
    });
    box.innerHTML = rows;
  }).catch(function (err) {
    box.innerHTML = '<p class="hint">Admin data load holo na: ' + esc(err.message) + "</p>";
  });
}
