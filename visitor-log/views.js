// ============================================================================
// HTML rendering layer (login, dashboard, status pages)
// ============================================================================

export const DASHBOARD_LIMIT = 200;


export function loginPage(error = "") {
  const errorHtml =
    error
      ? `<div class="error">${escapeHtml(error)}</div>`
      : "";

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Visitor Dashboard</title>
<style>
*{box-sizing:border-box}
body{
  margin:0;
  min-height:100vh;
  display:flex;
  align-items:center;
  justify-content:center;
  background:#f7f7f8;
  color:#18181b;
  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif
}
.card{
  width:min(400px,calc(100% - 40px));
  background:white;
  border:1px solid #e4e4e7;
  border-radius:16px;
  padding:30px;
  box-shadow:0 8px 30px rgba(0,0,0,.05)
}
.logo{
  width:38px;
  height:38px;
  border-radius:10px;
  background:#18181b;
  color:white;
  display:flex;
  align-items:center;
  justify-content:center;
  margin-bottom:22px;
  font-weight:700
}
h1{
  margin:0 0 7px;
  font-size:22px;
  letter-spacing:-.03em
}
.sub{
  margin:0 0 24px;
  color:#71717a;
  font-size:14px
}
label{
  display:block;
  margin-bottom:7px;
  font-size:13px;
  font-weight:600
}
input{
  width:100%;
  border:1px solid #d4d4d8;
  border-radius:9px;
  padding:11px 12px;
  font-size:14px;
  outline:none
}
input:focus{
  border-color:#71717a;
  box-shadow:0 0 0 3px #f4f4f5
}
button{
  width:100%;
  margin-top:12px;
  border:0;
  border-radius:9px;
  padding:11px 14px;
  background:#18181b;
  color:white;
  font-weight:600;
  cursor:pointer
}
.error{
  margin-bottom:15px;
  padding:10px 12px;
  border-radius:8px;
  background:#fef2f2;
  color:#b91c1c;
  font-size:13px
}
</style>
</head>
<body>
<div class="card">
  <div class="logo">V</div>
  <h1>Visitor Dashboard</h1>
  <p class="sub">Sign in to view private visitor logs.</p>

  ${errorHtml}

  <form method="POST" action="/dashboard/login">
    <label for="token">Admin token</label>
    <input
      id="token"
      name="token"
      type="password"
      autocomplete="current-password"
      required
      autofocus
    >
    <button type="submit">Sign in</button>
  </form>
</div>
</body>
</html>`;

  return htmlPage(
    html,
    error ? 401 : 200
  );
}


export function dashboardPage(logs) {
  const safeLogs =
    safeJsonForScript(logs);

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Visitor Analytics</title>

<style>
*{box-sizing:border-box}

body{
  margin:0;
  background:#f7f7f8;
  color:#18181b;
  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif
}

header{
  background:white;
  border-bottom:1px solid #e4e4e7;
}

.header-inner{
  max-width:1250px;
  margin:auto;
  padding:18px 24px;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:20px
}

.brand{
  display:flex;
  align-items:center;
  gap:11px
}

.logo{
  width:34px;
  height:34px;
  border-radius:9px;
  background:#18181b;
  color:white;
  display:flex;
  align-items:center;
  justify-content:center;
  font-weight:700
}

.brand h1{
  margin:0;
  font-size:17px;
  letter-spacing:-.02em
}

.actions{
  display:flex;
  align-items:center;
  gap:8px
}

button,.button{
  border:1px solid #d4d4d8;
  background:white;
  color:#27272a;
  border-radius:8px;
  padding:8px 11px;
  font-size:13px;
  cursor:pointer;
  text-decoration:none
}

.logout{
  display:inline;
  margin:0
}

main{
  max-width:1250px;
  margin:auto;
  padding:28px 24px 50px
}

.title{
  margin-bottom:22px
}

.title h2{
  margin:0 0 5px;
  font-size:25px;
  letter-spacing:-.04em
}

.title p{
  margin:0;
  color:#71717a;
  font-size:13px
}

.stats{
  display:grid;
  grid-template-columns:repeat(4,1fr);
  gap:12px;
  margin-bottom:20px
}

.stat{
  background:white;
  border:1px solid #e4e4e7;
  border-radius:12px;
  padding:17px
}

.stat-label{
  font-size:12px;
  color:#71717a;
  margin-bottom:8px
}

.stat-value{
  font-size:22px;
  font-weight:650;
  letter-spacing:-.03em
}

.panel{
  background:white;
  border:1px solid #e4e4e7;
  border-radius:12px;
  overflow:hidden
}

.toolbar{
  padding:14px;
  border-bottom:1px solid #e4e4e7;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px
}

.search{
  width:min(420px,100%);
  border:1px solid #d4d4d8;
  border-radius:8px;
  padding:9px 11px;
  outline:none
}

.search:focus{
  border-color:#71717a
}

.count{
  color:#71717a;
  font-size:12px;
  white-space:nowrap
}

.table-wrap{
  overflow:auto
}

table{
  width:100%;
  border-collapse:collapse;
  min-width:900px
}

th{
  text-align:left;
  padding:11px 14px;
  font-size:11px;
  color:#71717a;
  font-weight:600;
  border-bottom:1px solid #e4e4e7;
  background:#fafafa
}

td{
  padding:12px 14px;
  border-bottom:1px solid #f0f0f1;
  font-size:13px;
  vertical-align:middle
}

tbody tr{
  cursor:pointer
}

tbody tr:hover{
  background:#fafafa
}

.muted{
  color:#71717a
}

.ip{
  font-family:ui-monospace,SFMono-Regular,Menlo,monospace;
  font-size:12px
}

.visits{
  font-variant-numeric:tabular-nums;
  color:#71717a
}

.visits.repeat{
  color:#166534;
  font-weight:700
}

.repeat-row{
  background:#f0fdf4
}

.repeat-row:hover{
  background:#dcfce7
}

.empty{
  padding:50px;
  text-align:center;
  color:#71717a
}

.modal-backdrop{
  position:fixed;
  inset:0;
  background:rgba(0,0,0,.35);
  display:none;
  align-items:center;
  justify-content:center;
  padding:20px;
  z-index:100
}

.modal-backdrop.open{
  display:flex
}

.modal{
  width:min(750px,100%);
  max-height:85vh;
  overflow:auto;
  background:white;
  border-radius:15px;
  box-shadow:0 20px 60px rgba(0,0,0,.25)
}

.modal-header{
  padding:18px 20px;
  border-bottom:1px solid #e4e4e7;
  display:flex;
  justify-content:space-between;
  align-items:center
}

.modal-header h3{
  margin:0;
  font-size:16px
}

.close{
  border:0;
  background:transparent;
  font-size:20px;
  color:#71717a
}

.details{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:1px;
  background:#e4e4e7
}

.detail{
  background:white;
  padding:15px 18px
}

.detail-label{
  color:#71717a;
  font-size:11px;
  margin-bottom:5px
}

.detail-value{
  font-size:13px;
  word-break:break-word
}

.raw{
  margin:0;
  padding:18px;
  background:#18181b;
  color:#e4e4e7;
  font-size:11px;
  overflow:auto;
  white-space:pre-wrap
}

@media(max-width:800px){
  .stats{
    grid-template-columns:1fr 1fr
  }

  .details{
    grid-template-columns:1fr
  }

  .header-inner,
  main{
    padding-left:16px;
    padding-right:16px
  }
}
</style>
</head>

<body>

<header>
  <div class="header-inner">
    <div class="brand">
      <div class="logo">V</div>
      <h1>Visitor Analytics</h1>
    </div>

    <div class="actions">
      <button onclick="location.reload()">Refresh</button>

      <form
        class="logout"
        method="POST"
        action="/dashboard/logout"
      >
        <button type="submit">Sign out</button>
      </form>
    </div>
  </div>
</header>

<main>
  <div class="title">
    <h2>Overview</h2>
    <p>
      Showing the latest ${DASHBOARD_LIMIT} visitor records.
    </p>
  </div>

  <section class="stats">
    <div class="stat">
      <div class="stat-label">Loaded visits</div>
      <div class="stat-value" id="visits">0</div>
    </div>

    <div class="stat">
      <div class="stat-label">Unique visitors</div>
      <div class="stat-value" id="uniqueIps">0</div>
    </div>

    <div class="stat">
      <div class="stat-label">Countries</div>
      <div class="stat-value" id="countries">0</div>
    </div>

    <div class="stat">
      <div class="stat-label">Latest visit</div>
      <div
        class="stat-value"
        id="latest"
        style="font-size:15px"
      >—</div>
    </div>
  </section>

  <section class="panel">
    <div class="toolbar">
      <input
        id="search"
        class="search"
        placeholder="Search IP, city, ISP, page, browser..."
      >

      <div
        class="count"
        id="resultCount"
      ></div>
    </div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Time</th>
            <th>IP</th>
            <th>Location</th>
            <th>Org / ISP</th>
            <th>Visits</th>
            <th>Device</th>
            <th>Page</th>
          </tr>
        </thead>

        <tbody id="rows"></tbody>
      </table>

      <div
        id="empty"
        class="empty"
        style="display:none"
      >
        No matching visits.
      </div>
    </div>
  </section>
</main>


<div
  id="modal"
  class="modal-backdrop"
>
  <div class="modal">
    <div class="modal-header">
      <h3>Visitor details</h3>
      <button
        class="close"
        onclick="closeModal()"
      >×</button>
    </div>

    <div
      id="details"
      class="details"
    ></div>

    <pre
      id="raw"
      class="raw"
    ></pre>
  </div>
</div>


<script>
const logs = ${safeLogs};

const rows =
  document.getElementById("rows");

const search =
  document.getElementById("search");

const empty =
  document.getElementById("empty");

const resultCount =
  document.getElementById("resultCount");


function value(v) {
  return v === null ||
         v === undefined ||
         v === ""
    ? "—"
    : String(v);
}


function locationText(log) {
  return [
    log.city,
    log.regionCode || log.region,
    log.country
  ]
  .filter(Boolean)
  .join(", ") || "—";
}


function deviceText(log) {
  const c =
    log.client || {};

  const ua =
    c.uaData || {};

  const platform =
    ua.platform ||
    c.platform ||
    log.secChUaPlatform;

  if (platform) {
    return String(platform)
      .replaceAll('"', "");
  }

  return "—";
}


function pageText(log) {
  return (
    log.client?.pagePath ||
    log.referer ||
    "—"
  );
}


function formatTime(timestamp) {
  if (!timestamp) {
    return "—";
  }

  const d =
    new Date(timestamp);

  return d.toLocaleString();
}


// Group repeat visits by a stable-ish visitor key.
// IPv6 rotates the low 64 bits, so collapse to the
// /64 prefix; IPv4 is used as-is.
function visitorKey(log) {
  const ip = log.ip || "";
  if (!ip) return "";
  if (ip.includes(":")) {
    return ip
      .split(":")
      .slice(0, 4)
      .join(":") + "::/64";
  }
  return ip;
}

const visitCounts = {};
for (const log of logs) {
  const k = visitorKey(log);
  if (k) {
    visitCounts[k] =
      (visitCounts[k] || 0) + 1;
  }
}

function visitCountFor(log) {
  const k = visitorKey(log);
  return k
    ? (visitCounts[k] || 1)
    : 1;
}


function render(data) {
  rows.innerHTML = "";

  empty.style.display =
    data.length ? "none" : "block";

  resultCount.textContent =
    data.length + " visits";

  for (const log of data) {
    const tr =
      document.createElement("tr");

    const count =
      visitCountFor(log);

    const values = [
      formatTime(log.timestamp),
      value(log.ip),
      locationText(log),
      value(log.asOrganization),
      String(count),
      deviceText(log),
      pageText(log)
    ];

    values.forEach(
      (text, index) => {
        const td =
          document.createElement("td");

        td.textContent =
          text;

        if (index === 1) {
          td.className = "ip";
        }

        if (index === 4) {
          td.className = "visits";
          if (count >= 2) {
            td.classList.add("repeat");
          }
        }

        tr.appendChild(td);
      }
    );

    if (count >= 2) {
      tr.classList.add("repeat-row");
    }

    tr.addEventListener(
      "click",
      () => showDetails(log)
    );

    rows.appendChild(tr);
  }
}


function addDetail(
  container,
  label,
  val
) {
  const div =
    document.createElement("div");

  div.className = "detail";

  const l =
    document.createElement("div");

  l.className =
    "detail-label";

  l.textContent =
    label;

  const v =
    document.createElement("div");

  v.className =
    "detail-value";

  v.textContent =
    value(val);

  div.appendChild(l);
  div.appendChild(v);

  container.appendChild(div);
}


function showDetails(log) {
  const details =
    document.getElementById("details");

  details.innerHTML = "";

  addDetail(
    details,
    "IP address",
    log.ip
  );

  addDetail(
    details,
    "Time",
    formatTime(log.timestamp)
  );

  addDetail(
    details,
    "Location",
    locationText(log)
  );

  addDetail(
    details,
    "ISP / Organization",
    log.asOrganization
  );

  addDetail(
    details,
    "ASN",
    log.asn
  );

  addDetail(
    details,
    "Visits (this visitor)",
    visitCountFor(log)
  );

  addDetail(
    details,
    "Page",
    pageText(log)
  );

  addDetail(
    details,
    "Platform",
    deviceText(log)
  );

  addDetail(
    details,
    "Continent",
    log.continent
  );

  addDetail(
    details,
    "Postal code",
    log.postalCode
  );

  addDetail(
    details,
    "Cloudflare colo",
    log.colo
  );

  addDetail(
    details,
    "HTTP",
    log.httpProtocol
  );

  addDetail(
    details,
    "TLS",
    log.tlsVersion
  );

  addDetail(
    details,
    "User-Agent",
    log.userAgent
  );

  document.getElementById(
    "raw"
  ).textContent =
    JSON.stringify(
      log,
      null,
      2
    );

  document.getElementById(
    "modal"
  ).classList.add("open");
}


function closeModal() {
  document.getElementById(
    "modal"
  ).classList.remove("open");
}


document.getElementById(
  "modal"
).addEventListener(
  "click",
  (event) => {
    if (
      event.target.id === "modal"
    ) {
      closeModal();
    }
  }
);


search.addEventListener(
  "input",
  () => {
    const q =
      search.value
        .trim()
        .toLowerCase();

    if (!q) {
      render(logs);
      return;
    }

    const filtered =
      logs.filter((log) =>
        JSON.stringify(log)
          .toLowerCase()
          .includes(q)
      );

    render(filtered);
  }
);


// Stats
document.getElementById(
  "visits"
).textContent =
  logs.length;

document.getElementById(
  "uniqueIps"
).textContent =
  new Set(
    logs
      .map(visitorKey)
      .filter(Boolean)
  ).size;

document.getElementById(
  "countries"
).textContent =
  new Set(
    logs
      .map((x) => x.country)
      .filter(Boolean)
  ).size;

document.getElementById(
  "latest"
).textContent =
  logs.length
    ? formatTime(
        logs[0].timestamp
      )
    : "—";


render(logs);
</script>

</body>
</html>`;

  return htmlPage(
    html,
    200
  );
}


// ============================================================================
// Response + HTML helpers
// ============================================================================


function htmlPage(
  html,
  status = 200,
  extraHeaders = {}
) {
  return new Response(html, {
    status,
    headers: {
      "Content-Type":
        "text/html; charset=utf-8",

      "Cache-Control":
        "no-store",

      "X-Frame-Options":
        "DENY",

      "X-Content-Type-Options":
        "nosniff",

      // NOTE: must NOT be "no-referrer".
      // With "no-referrer" the browser sends
      // "Origin: null" on POST navigations
      // (Fetch spec), which breaks the
      // same-origin check on form submits.
      "Referrer-Policy":
        "same-origin",

      "Content-Security-Policy":
        "default-src 'none'; " +
        "style-src 'unsafe-inline'; " +
        "script-src 'unsafe-inline'; " +
        "form-action 'self'; " +
        "frame-ancestors 'none'; " +
        "base-uri 'none'",

      ...extraHeaders,
    },
  });
}


export function htmlResponse(
  title,
  message,
  status = 200,
  extraHeaders = {}
) {
  const healthy =
    status === 200;

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)}</title>

<style>
*{box-sizing:border-box}

body{
  margin:0;
  min-height:100vh;
  display:flex;
  align-items:center;
  justify-content:center;
  background:#fafafa;
  color:#18181b;
  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif
}

.container{
  padding:40px 24px;
  text-align:center
}

h1{
  margin:0 0 10px;
  font-size:24px;
  font-weight:600;
  letter-spacing:-.025em
}

p{
  margin:0;
  color:#71717a;
  font-size:14px
}

.dot{
  display:inline-block;
  width:8px;
  height:8px;
  margin-right:8px;
  border-radius:50%;
  background:#22c55e
}

.code{
  margin-top:18px;
  color:#a1a1aa;
  font-size:12px
}
</style>
</head>

<body>
<main class="container">
  <h1>${escapeHtml(title)}</h1>

  <p>
    ${
      healthy
        ? '<span class="dot"></span>'
        : ""
    }
    ${escapeHtml(message)}
  </p>

  ${
    !healthy
      ? `<div class="code">HTTP ${status}</div>`
      : ""
  }
</main>
</body>
</html>`;

  return htmlPage(
    html,
    status,
    extraHeaders
  );
}


function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}


function safeJsonForScript(value) {
  return JSON.stringify(value)
    .replaceAll("<", "\\u003c")
    .replaceAll(">", "\\u003e")
    .replaceAll("&", "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}