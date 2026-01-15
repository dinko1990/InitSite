/***********************
 * Demo config (alerts demo only)
 ***********************/
const DEMO_CONFIG = {
  parameters: ["humidity", "temperature", "pressure", "co2"],
  thresholds: {
    humidity:    { orange: [20, 80],     red: [10, 90],     unit: "%",   label: "Humidity" },
    temperature: { orange: [5,  35],     red: [-2, 45],     unit: "°C",  label: "Temperature" },
    pressure:    { orange: [980, 1050],  red: [950, 1080],  unit: "hPa", label: "Pressure" },
    co2:         { orange: [400, 1200],  red: [400, 2000],  unit: "ppm", label: "CO₂" },
  },
  disconnectedAfterMinutes: 7,
  siloAllDisconnectedMinutes: 60,
};

/***********************
 * State
 ***********************/
let state = {
  selectedSiteId: null,
  currentView: "sites", // "sites" | "notifications" | "addWizard"
  cameraStream: null,
  wizard: makeWizardState(),
  sites: seedSites(),
};

/***********************
 * Seed
 ***********************/
function seedSites(){
  const now = Date.now();
  return [
    {
      id: uid("site"),
      name: "Field Negev",
      info: "Desert edge site",
      owner: "Boaz",
      description: "Init mapping flow demo.",
      coord: { lat: 30.6093, lng: 34.8016 },
      silos: [
        makeSilo("SILO-1", { lat: 30.60955, lng: 34.80120 }, 2, now),
        makeSilo("SILO-2", { lat: 30.60910, lng: 34.80210 }, 3, now),
      ]
    },
  ];
}

function makeSilo(siloId, coord, sensorCount, now){
  const sensors = Array.from({length: sensorCount}).map((_, i) => {
    const slot = i + 1;
    const sensorCoord = jitterCoord(coord, randInt(2, 12));
    return {
      id: uid("sensor"),
      slot,
      sensorId: `${siloId}-S${slot}`, // ✅ convention
      location: `Bay ${slot}`,
      coord: sensorCoord,
      accuracyM: randInt(2, 12),
      lastSeen: now - randInt(0, 95) * 60 * 1000,
      readings: randomReadings(),
    };
  });

  return { id: uid("silo"), siloId, coord, sensors };
}

function randomReadings(){
  return {
    humidity:    round1(randFloat(8,  92)),
    temperature: round1(randFloat(-3,  47)),
    pressure:    round1(randFloat(945, 1085)),
    co2:         Math.round(randFloat(380, 2400)),
  };
}

/***********************
 * Wizard state
 ***********************/
function makeWizardState(){
  return {
    step: 1,
    field: {
      name: "",
      owner: "",
      description: "",
      info: "Created by init wizard",
      coord: randomWorldCoord(),
    },
    silosCount: 2,
    silos: [],
    scan: {
      activeSiloId: null,
      lastScan: "",
    }
  };
}

/***********************
 * DOM
 ***********************/
const elSidebar = document.getElementById("sidebar");
const sidebarToggle = document.getElementById("sidebar-toggle");

const navSites = document.getElementById("navSites");
const navNotifications = document.getElementById("navNotifications");
const navAddSite = document.getElementById("navAddSite");
const navLogout = document.getElementById("navLogout");
const notifCount = document.getElementById("notifCount");

const elSiteList = document.getElementById("siteList");

const elPageTitle = document.getElementById("pageTitle");
const elPageSubtitle = document.getElementById("pageSubtitle");
const elContent = document.getElementById("content");

const btnExportJson = document.getElementById("btnExportJson");

// JSON modal
const jsonBackdrop = document.getElementById("jsonBackdrop");
const btnCloseJson = document.getElementById("btnCloseJson");
const btnCloseJson2 = document.getElementById("btnCloseJson2");
const btnCopyJson = document.getElementById("btnCopyJson");
const jsonOutput = document.getElementById("jsonOutput");
const jsonCopyResult = document.getElementById("jsonCopyResult");

// Mobile menu
const mobileMenu = document.getElementById("mobile-left-menu");
const mobileToggle = document.getElementById("mobile-left-toggle");
const mobileClose = document.getElementById("mobile-left-close");
const mobileOverlay = document.getElementById("mobile-left-overlay");

const navSitesMobile = document.getElementById("nav-sites-mobile");
const navNotifsMobile = document.getElementById("nav-notifs-mobile");
const navAddMobile = document.getElementById("nav-add-mobile");
const navLogoutMobile = document.getElementById("nav-logout-mobile");
const notifCountMobile = document.getElementById("notifCountMobile");

/***********************
 * Init
 ***********************/
init();

function init(){
  state.selectedSiteId = state.sites[0]?.id ?? null;

  bindSidebarPattern();    // ✅ same as your old project
  bindMobileMenuPattern(); // ✅ same as your old project
  bindGeneralActions();

  renderSidebar();
  renderMain();
}

/***********************
 * Your old-project SIDEBAR PATTERN (desktop)
 ***********************/
function bindSidebarPattern(){
  const navItems = document.querySelectorAll(".nav-item");

  navItems.forEach(btn => {
    btn.addEventListener("click", () => {
      navItems.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      const view = btn.dataset.view;
      if (view === "sites"){
        state.currentView = "sites";
        renderMain();
      } else if (view === "notifications"){
        state.currentView = "notifications";
        renderMain();
      } else if (view === "add"){
        state.currentView = "addWizard";
        state.wizard = makeWizardState();
        state.wizard.field.name = `Field ${state.sites.length + 1}`;
        state.wizard.field.owner = "Owner";
        rebuildWizardSilos();
        renderMain();
      } else if (view === "logout"){
        alert("Logout is not wired yet – plug this into your auth flow.");
      }
    });
  });

  sidebarToggle.addEventListener("click", () => {
    elSidebar.classList.toggle("collapsed");
    sidebarToggle.textContent = elSidebar.classList.contains("collapsed") ? "»" : "«";
  });
}

/***********************
 * Your old-project MOBILE LEFT MENU PATTERN
 ***********************/
function bindMobileMenuPattern(){
  function openMobileMenu(){
    mobileMenu.classList.add("open");
    mobileOverlay.classList.add("open");
    mobileMenu.setAttribute("aria-hidden", "false");
  }
  function closeMobileMenu(){
    mobileMenu.classList.remove("open");
    mobileOverlay.classList.remove("open");
    mobileMenu.setAttribute("aria-hidden", "true");
  }

  mobileToggle.addEventListener("click", openMobileMenu);
  mobileClose.addEventListener("click", closeMobileMenu);
  mobileOverlay.addEventListener("click", closeMobileMenu);

  navSitesMobile.addEventListener("click", () => {
    closeMobileMenu();
    state.currentView = "sites";
    setActiveDesktopNav("sites");
    renderMain();
  });

  navNotifsMobile.addEventListener("click", () => {
    closeMobileMenu();
    state.currentView = "notifications";
    setActiveDesktopNav("notifications");
    renderMain();
  });

  navAddMobile.addEventListener("click", () => {
    closeMobileMenu();
    state.currentView = "addWizard";
    setActiveDesktopNav("add");
    state.wizard = makeWizardState();
    state.wizard.field.name = `Field ${state.sites.length + 1}`;
    state.wizard.field.owner = "Owner";
    rebuildWizardSilos();
    renderMain();
  });

  navLogoutMobile.addEventListener("click", () => {
    closeMobileMenu();
    alert("Logout is not wired yet – plug this into your auth flow.");
  });
}

function setActiveDesktopNav(view){
  // keep desktop nav highlight consistent even if using mobile menu
  const map = {
    sites: navSites,
    notifications: navNotifications,
    add: navAddSite
  };
  [navSites, navNotifications, navAddSite].forEach(b => b.classList.remove("active"));
  if (map[view]) map[view].classList.add("active");
}

/***********************
 * Other binds
 ***********************/
function bindGeneralActions(){
  btnExportJson.addEventListener("click", openJsonModal);

  btnCloseJson.addEventListener("click", closeJsonModal);
  btnCloseJson2.addEventListener("click", closeJsonModal);
  jsonBackdrop.addEventListener("click", (e) => { if (e.target === jsonBackdrop) closeJsonModal(); });

  btnCopyJson.addEventListener("click", async () => {
    try{
      await navigator.clipboard.writeText(jsonOutput.value);
      jsonCopyResult.textContent = "Copied!";
    }catch{
      jsonCopyResult.textContent = "Copy failed. Select + copy manually.";
    }
  });
}

/***********************
 * Sidebar render (site list + notification counts)
 ***********************/
function renderSidebar(){
  elSiteList.innerHTML = "";

  state.sites.forEach(site => {
    const btn = document.createElement("button");
    btn.className = "siteItem" + (site.id === state.selectedSiteId ? " active" : "");
    btn.addEventListener("click", () => {
      state.selectedSiteId = site.id;
      state.currentView = "sites";
      setActiveDesktopNav("sites");
      renderSidebar();
      renderMain();
    });

    btn.innerHTML = `
      <div class="siteRow">
        <div class="siteName">${escapeHtml(site.name)}</div>
        <div class="pill">${site.silos.length} silos</div>
      </div>
      <div class="siteMeta">${escapeHtml(site.info || "")}</div>
    `;
    elSiteList.appendChild(btn);
  });

  const alerts = buildAlerts();
  setNotifBadge(alerts.length);
}

function setNotifBadge(n){
  if (n > 0){
    notifCount.classList.remove("hidden");
    notifCount.textContent = String(n);

    notifCountMobile.classList.remove("hidden");
    notifCountMobile.textContent = String(n);
  } else {
    notifCount.classList.add("hidden");
    notifCountMobile.classList.add("hidden");
  }
}

/***********************
 * Main render (3 views)
 ***********************/
function renderMain(){
  if (state.currentView === "addWizard"){
    elPageTitle.textContent = "Add Field";
    elPageSubtitle.textContent = "Step-by-step init (offline-friendly).";
    elContent.innerHTML = "";
    elContent.appendChild(renderWizard());
    return;
  }

  if (state.currentView === "notifications"){
    elPageTitle.textContent = "Notifications";
    elPageSubtitle.textContent = "Alerts (demo generation).";
    elContent.innerHTML = "";
    elContent.appendChild(renderNotificationsCard());
    return;
  }

  // sites view
  const site = state.sites.find(s => s.id === state.selectedSiteId);
  if (!site){
    elPageTitle.textContent = "Sites";
    elPageSubtitle.textContent = "No site selected.";
    elContent.innerHTML = `<div class="card">No fields yet. Click “Add Field”.</div>`;
    return;
  }

  elPageTitle.textContent = site.name;
  elPageSubtitle.textContent = `Init mapping • Lat ${site.coord.lat.toFixed(6)}, Lng ${site.coord.lng.toFixed(6)} • ${site.silos.length} silos`;

  elContent.innerHTML = "";
  elContent.appendChild(renderSiteDetailsCard(site));
  elContent.appendChild(renderSilosCard(site));
}

/***********************
 * Cards: Field details
 ***********************/
function renderSiteDetailsCard(site){
  const card = document.createElement("div");
  card.className = "card";

  card.innerHTML = `
    <div class="cardHeader">
      <div class="cardTitle">Field Details</div>
      <div class="cardActions">
        <button class="btn secondary" data-action="jitterSite">Move a few meters</button>
        <a class="linkBtn" target="_blank" rel="noopener" href="${googleMapsLink(site.coord.lat, site.coord.lng)}">📍 Open</a>
      </div>
    </div>

    <div class="kv">
      <div class="k">Name</div>
      <div class="v">${editableValue(site.name, `site:${site.id}:name`)}</div>
    </div>
    <div class="kv">
      <div class="k">Info</div>
      <div class="v">${editableValue(site.info, `site:${site.id}:info`)}</div>
    </div>
    <div class="kv">
      <div class="k">Location</div>
      <div class="v">
        <div class="valueText">
          <small>Lat</small>&nbsp;${site.coord.lat.toFixed(6)}&nbsp;&nbsp;•&nbsp;&nbsp;
          <small>Lng</small>&nbsp;${site.coord.lng.toFixed(6)}
        </div>
      </div>
    </div>
    <div class="kv">
      <div class="k">Owner</div>
      <div class="v">${editableValue(site.owner, `site:${site.id}:owner`)}</div>
    </div>
    <div class="kv">
      <div class="k">Description</div>
      <div class="v">${editableValue(site.description, `site:${site.id}:description`)}</div>
    </div>
  `;

  card.querySelector('[data-action="jitterSite"]').addEventListener("click", () => {
    site.coord = jitterCoord(site.coord, 5);
    site.silos.forEach(silo => {
      silo.coord = jitterCoord(silo.coord, 5);
      silo.sensors.forEach(s => s.coord = jitterCoord(s.coord, 5));
    });
    renderSidebar();
    renderMain();
  });

  bindGenericEditors(card, site);
  return card;
}

/***********************
 * Cards: Silos accordion + sensors
 ***********************/
function renderSilosCard(site){
  const card = document.createElement("div");
  card.className = "card";

  card.innerHTML = `
    <div class="cardHeader">
      <div class="cardTitle">Silos (tap to open)</div>
      <div class="cardActions">
        <button class="btn secondary" data-action="addSilo">Add Silo</button>
      </div>
    </div>
    <div id="siloAccordions"></div>
  `;

  const wrap = card.querySelector("#siloAccordions");

  site.silos.forEach((silo, idx) => {
    const acc = document.createElement("div");
    acc.className = "accordion";

    const headerId = `accHeader_${silo.id}`;
    const bodyId = `accBody_${silo.id}`;

    acc.innerHTML = `
      <button class="accHeader" id="${headerId}" aria-controls="${bodyId}" aria-expanded="false">
        <div class="accLeft">
          <span class="accChevron">▸</span>
          <span>🏭 ${escapeHtml(silo.siloId)}</span>
        </div>
        <div class="accMeta">
          <span class="badge">${silo.sensors.length} sensors</span>
          <span class="badge">#${idx+1}</span>
        </div>
      </button>

      <div class="accBody hidden" id="${bodyId}">
        <div class="kv">
          <div class="k">Silo ID</div>
          <div class="v">${editableValue(silo.siloId, `silo:${silo.id}:siloId`)}</div>
        </div>

        <div class="kv">
          <div class="k">Silo Location</div>
          <div class="v">
            <div class="valueText">
              <small>Lat</small>&nbsp;${silo.coord.lat.toFixed(6)}&nbsp;&nbsp;•&nbsp;&nbsp;
              <small>Lng</small>&nbsp;${silo.coord.lng.toFixed(6)}
            </div>
            <button class="editBtn" data-action="jitterSilo" data-silo-id="${silo.id}">↺</button>
            <a class="linkBtn" target="_blank" rel="noopener" href="${googleMapsLink(silo.coord.lat, silo.coord.lng)}">🧭 Navigate</a>
          </div>
        </div>

        <div class="card" style="box-shadow:none; background: rgba(255,255,255,.02);">
          <div class="cardHeader" style="margin-bottom:8px;">
            <div class="cardTitle" style="font-size:14px;">Sensors inside this silo</div>
            <div class="cardActions">
              <button class="btn secondary" data-action="addSensor" data-silo-id="${silo.id}">Add Sensor</button>
            </div>
          </div>

          <div class="sensorGrid">
            ${silo.sensors.map(s => renderSensorInitCardHtml(s, silo)).join("")}
          </div>
        </div>
      </div>
    `;

    const header = acc.querySelector(`#${headerId}`);
    const body = acc.querySelector(`#${bodyId}`);
    header.addEventListener("click", () => {
      const expanded = header.getAttribute("aria-expanded") === "true";
      header.setAttribute("aria-expanded", String(!expanded));
      body.classList.toggle("hidden", expanded);
      header.querySelector(".accChevron").textContent = expanded ? "▸" : "▾";
    });

    wrap.appendChild(acc);
  });

  // actions
  card.querySelector('[data-action="addSilo"]').addEventListener("click", () => {
    const newSiloId = `SILO-${site.silos.length + 1}`;
    const now = Date.now();
    site.silos.push(makeSilo(newSiloId, jitterCoord(site.coord, 30), randInt(1, 3), now));
    renderSidebar();
    renderMain();
  });

  card.querySelectorAll('[data-action="jitterSilo"]').forEach(btn => {
    btn.addEventListener("click", () => {
      const siloId = btn.getAttribute("data-silo-id");
      const silo = site.silos.find(x => x.id === siloId);
      if (!silo) return;
      silo.coord = jitterCoord(silo.coord, 6);
      renderSidebar();
      renderMain();
    });
  });

  card.querySelectorAll('[data-action="addSensor"]').forEach(btn => {
    btn.addEventListener("click", () => {
      const siloId = btn.getAttribute("data-silo-id");
      const silo = site.silos.find(x => x.id === siloId);
      if (!silo) return;

      const now = Date.now();
      const slot = nextSensorSlot(silo);

      silo.sensors.push({
        id: uid("sensor"),
        slot,
        sensorId: `${silo.siloId}-S${slot}`, // ✅ derived
        location: `Bay ${slot}`,
        coord: jitterCoord(silo.coord, randInt(2, 12)),
        accuracyM: randInt(2, 12),
        lastSeen: now - randInt(0, 95) * 60 * 1000,
        readings: randomReadings(),
      });

      renderSidebar();
      renderMain();
    });
  });

  // set sensor loc action
  card.querySelectorAll('[data-action="setSensorLoc"]').forEach(btn => {
    btn.addEventListener("click", () => {
      const sensorId = btn.getAttribute("data-sensor-id");
      const { sensor, silo } = findSensor(site, sensorId);
      if (!sensor) return;
      sensor.coord = jitterCoord(silo.coord, randInt(1, 6));
      sensor.accuracyM = randInt(1, 6);
      renderSidebar();
      renderMain();
    });
  });

  bindGenericEditors(card, site);

  return card;
}

function renderSensorInitCardHtml(sensor, silo){
  const st = sensorStatus(sensor);
  const dotClass = ({ good:"dotGood", warn:"dotWarn", bad:"dotBad", off:"dotOff" })[st.mode];

  return `
    <div class="sensorCard">
      <div class="sensorTop">
        <div class="sensorName">📟 ${escapeHtml(sensor.sensorId)}</div>
        <div class="statusDot ${dotClass}" title="${escapeHtml(st.label)}"></div>
      </div>

      <div class="kv" style="margin-top:10px;">
        <div class="k">Label / Place</div>
        <div class="v">${editableValue(sensor.location, `sensor:${sensor.id}:location`)}</div>
      </div>

      <div class="kv">
        <div class="k">Location</div>
        <div class="v">
          <div class="valueText">
            <small>Lat</small>&nbsp;${sensor.coord.lat.toFixed(6)}&nbsp;&nbsp;•&nbsp;&nbsp;
            <small>Lng</small>&nbsp;${sensor.coord.lng.toFixed(6)}
            &nbsp;&nbsp;•&nbsp;&nbsp;
            <small>Acc</small>&nbsp;±${sensor.accuracyM}m
          </div>
          <button class="editBtn" data-action="setSensorLoc" data-sensor-id="${sensor.id}">Set</button>
        </div>
      </div>
    </div>
  `;
}

/***********************
 * Wizard: 3 steps + square camera
 ***********************/
function renderWizard(){
  const w = state.wizard;

  const card = document.createElement("div");
  card.className = "card";

  card.innerHTML = `
    <div class="cardHeader">
      <div>
        <div class="cardTitle">Add Field Wizard</div>
        <div class="wizardSteps">
          <span class="stepPill ${w.step===1?'active':''}">1) Field</span>
          <span class="stepPill ${w.step===2?'active':''}">2) Silos</span>
          <span class="stepPill ${w.step===3?'active':''}">3) Scan Sensors</span>
        </div>
      </div>
      <div class="cardActions">
        <button class="btn secondary" data-action="cancelWizard">Cancel</button>
      </div>
    </div>

    <div id="wizardBody"></div>

    <div class="card" style="box-shadow:none; background: rgba(255,255,255,.02); margin-top: 12px;">
      <div class="cardHeader" style="margin-bottom:0;">
        <div class="tinyMuted">Offline-first: Export JSON anytime.</div>
        <div class="cardActions">
          <button class="btn secondary" data-action="back" ${w.step===1?'disabled':''}>Back</button>
          <button class="btn" data-action="next">${w.step===3 ? "Finish" : "Next"}</button>
        </div>
      </div>
    </div>
  `;

  const body = card.querySelector("#wizardBody");
  if (w.step === 1) body.appendChild(renderWizardStep1());
  if (w.step === 2) body.appendChild(renderWizardStep2());
  if (w.step === 3) body.appendChild(renderWizardStep3());

  card.querySelector('[data-action="cancelWizard"]').addEventListener("click", () => {
    stopCamera();
    state.currentView = "sites";
    setActiveDesktopNav("sites");
    renderMain();
  });

  card.querySelector('[data-action="back"]').addEventListener("click", () => {
    stopCamera();
    if (w.step > 1) w.step -= 1;
    renderMain();
  });

  card.querySelector('[data-action="next"]').addEventListener("click", () => {
    if (w.step < 3){
      if (w.step === 1){
        w.field.name = (w.field.name || "").trim() || `Field ${state.sites.length + 1}`;
        w.field.owner = (w.field.owner || "").trim() || "Owner";
      }
      w.step += 1;
      stopCamera();
      renderMain();
      return;
    }

    // finish
    const newSite = wizardToSite();
    state.sites.unshift(newSite);
    state.selectedSiteId = newSite.id;
    state.currentView = "sites";
    setActiveDesktopNav("sites");
    stopCamera();
    renderSidebar();
    renderMain();
  });

  return card;
}

function renderWizardStep1(){
  const w = state.wizard;
  const wrap = document.createElement("div");

  wrap.innerHTML = `
    <div class="kv">
      <div class="k">Field Name</div>
      <div class="v">${editableValue(w.field.name || `Field ${state.sites.length + 1}`, `wiz:field:name`)}</div>
    </div>

    <div class="kv">
      <div class="k">Owner</div>
      <div class="v">${editableValue(w.field.owner || "Owner", `wiz:field:owner`)}</div>
    </div>

    <div class="kv">
      <div class="k">Description</div>
      <div class="v">${editableValue(w.field.description || "Created from wizard.", `wiz:field:description`)}</div>
    </div>

    <div class="kv">
      <div class="k">Location</div>
      <div class="v">
        <div class="valueText">
          <small>Lat</small>&nbsp;${w.field.coord.lat.toFixed(6)}&nbsp;&nbsp;•&nbsp;&nbsp;
          <small>Lng</small>&nbsp;${w.field.coord.lng.toFixed(6)}
        </div>
        <button class="editBtn" data-action="mockScan">Mock Scan</button>
      </div>
    </div>

    <div class="card" style="box-shadow:none; background: rgba(255,255,255,.02); margin-top: 12px;">
      <div class="cardHeader" style="margin-bottom:8px;">
        <div class="cardTitle" style="font-size:14px;">Camera (square)</div>
        <div class="tinyMuted">HTTPS/localhost required for camera.</div>
      </div>

      <div class="cameraSquare">
        <video id="wizCam" autoplay playsinline muted></video>
      </div>

      <div class="cardActions" style="margin-top:10px;">
        <button class="btn secondary" data-action="startCam">Start Camera</button>
        <button class="btn secondary" data-action="stopCam">Stop</button>
      </div>

      <div id="wizCamMsg" class="tinyMuted" style="margin-top:8px;"></div>
    </div>
  `;

  bindWizardEditors(wrap);

  wrap.querySelector('[data-action="mockScan"]').addEventListener("click", () => {
    const base = randomWorldCoord();
    w.field.coord = jitterCoord(base, randInt(2, 12));
    renderMain();
  });

  const msg = wrap.querySelector("#wizCamMsg");
  const video = wrap.querySelector("#wizCam");

  wrap.querySelector('[data-action="startCam"]').addEventListener("click", async () => {
    msg.textContent = "";
    try{
      await startCamera(video);
      msg.textContent = "Camera started.";
    }catch{
      msg.textContent = "Camera not available. Mock scan still works.";
    }
  });

  wrap.querySelector('[data-action="stopCam"]').addEventListener("click", () => {
    stopCamera();
    video.srcObject = null;
    msg.textContent = "Camera stopped.";
  });

  return wrap;
}

function renderWizardStep2(){
  const w = state.wizard;
  const wrap = document.createElement("div");

  wrap.innerHTML = `
    <div class="kv">
      <div class="k"># of Silos</div>
      <div class="v">
        <div class="valueText">${w.silosCount}</div>
        <button class="editBtn" data-action="minus">-</button>
        <button class="editBtn" data-action="plus">+</button>
        <button class="editBtn" data-action="apply">Apply</button>
      </div>
    </div>

    <div class="tinyMuted">Change silo ID → sensors (step 3) follow the prefix.</div>

    <div id="wizSilos"></div>
  `;

  wrap.querySelector('[data-action="minus"]').addEventListener("click", () => {
    w.silosCount = clamp(w.silosCount - 1, 1, 20);
    renderMain();
  });
  wrap.querySelector('[data-action="plus"]').addEventListener("click", () => {
    w.silosCount = clamp(w.silosCount + 1, 1, 20);
    renderMain();
  });
  wrap.querySelector('[data-action="apply"]').addEventListener("click", () => {
    rebuildWizardSilos();
    renderMain();
  });

  const silosWrap = wrap.querySelector("#wizSilos");
  w.silos.forEach((silo, idx) => {
    const c = document.createElement("div");
    c.className = "card";
    c.style.boxShadow = "none";
    c.style.background = "rgba(255,255,255,.02)";

    c.innerHTML = `
      <div class="cardHeader">
        <div class="cardTitle" style="font-size:14px;">Silo ${idx+1}</div>
        <div class="cardActions">
          <button class="btn secondary" data-action="jitterWizSilo" data-silo-id="${silo.id}">Move</button>
          <a class="linkBtn" target="_blank" rel="noopener" href="${googleMapsLink(silo.coord.lat, silo.coord.lng)}">🧭 Navigate</a>
        </div>
      </div>

      <div class="kv">
        <div class="k">Silo ID</div>
        <div class="v">${editableValue(silo.siloId, `wizsilo:${silo.id}:siloId`)}</div>
      </div>

      <div class="kv">
        <div class="k">Location</div>
        <div class="v">
          <div class="valueText">
            <small>Lat</small>&nbsp;${silo.coord.lat.toFixed(6)}&nbsp;&nbsp;•&nbsp;&nbsp;
            <small>Lng</small>&nbsp;${silo.coord.lng.toFixed(6)}
          </div>
        </div>
      </div>
    `;

    silosWrap.appendChild(c);
  });

  bindWizardEditors(wrap);

  wrap.querySelectorAll('[data-action="jitterWizSilo"]').forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-silo-id");
      const silo = w.silos.find(s => s.id === id);
      if (!silo) return;
      silo.coord = jitterCoord(silo.coord, 6);
      renderMain();
    });
  });

  return wrap;
}

function renderWizardStep3(){
  const w = state.wizard;
  const wrap = document.createElement("div");

  const activeId = w.scan.activeSiloId || w.silos[0]?.id || null;
  w.scan.activeSiloId = activeId;

  wrap.innerHTML = `
    <div class="kv">
      <div class="k">Select Silo</div>
      <div class="v">
        <select id="siloSelect" class="inputInline">
          ${w.silos.map(s => `<option value="${s.id}" ${s.id===activeId ? "selected":""}>${escapeHtml(s.siloId)}</option>`).join("")}
        </select>
      </div>
    </div>

    <div class="card" style="box-shadow:none; background: rgba(255,255,255,.02);">
      <div class="cardHeader" style="margin-bottom:8px;">
        <div>
          <div class="cardTitle" style="font-size:14px;">Scan sensors (supermarket style)</div>
          <div class="tinyMuted">Each scan adds next slot: SILO-X-S1, SILO-X-S2…</div>
        </div>
        <div class="cardActions">
          <button class="btn secondary" data-action="startScanCam">Start Camera</button>
          <button class="btn secondary" data-action="stopScanCam">Stop</button>
        </div>
      </div>

      <div class="cameraSquare">
        <video id="scanCam" autoplay playsinline muted></video>
      </div>

      <div class="cardActions" style="margin-top:10px;">
        <button class="btn" data-action="scan">Mock Scan</button>
        <button class="btn secondary" data-action="clearSilo">Clear this silo sensors</button>
      </div>

      <div id="scanMsg" class="tinyMuted" style="margin-top:8px;"></div>
    </div>

    <div class="card" style="box-shadow:none; background: rgba(255,255,255,.02); margin-top: 12px;">
      <div class="cardHeader">
        <div class="cardTitle" style="font-size:14px;">Scanned Sensors</div>
        <div class="cardActions">
          <span class="badge" id="scanCount"></span>
        </div>
      </div>
      <div id="scanList" class="sensorGrid"></div>
    </div>
  `;

  const siloSelect = wrap.querySelector("#siloSelect");
  siloSelect.addEventListener("change", () => {
    w.scan.activeSiloId = siloSelect.value;
    renderMain();
  });

  const scanMsg = wrap.querySelector("#scanMsg");
  const scanVideo = wrap.querySelector("#scanCam");

  wrap.querySelector('[data-action="startScanCam"]').addEventListener("click", async () => {
    scanMsg.textContent = "";
    try{
      await startCamera(scanVideo);
      scanMsg.textContent = "Camera started.";
    }catch{
      scanMsg.textContent = "Camera not available. Mock scan still works.";
    }
  });

  wrap.querySelector('[data-action="stopScanCam"]').addEventListener("click", () => {
    stopCamera();
    scanVideo.srcObject = null;
    scanMsg.textContent = "Camera stopped.";
  });

  wrap.querySelector('[data-action="scan"]').addEventListener("click", () => {
    const silo = w.silos.find(s => s.id === w.scan.activeSiloId);
    if (!silo) return;

    const slot = nextSensorSlot(silo);
    const sensorId = `${silo.siloId}-S${slot}`; // ✅ derived

    silo.sensors = silo.sensors || [];
    silo.sensors.push({
      id: uid("wizsensor"),
      slot,
      sensorId,
      location: `Bay ${slot}`,
      coord: jitterCoord(silo.coord, randInt(2, 12)),
      accuracyM: randInt(2, 10),
    });

    w.scan.lastScan = sensorId;
    renderMain();
  });

  wrap.querySelector('[data-action="clearSilo"]').addEventListener("click", () => {
    const silo = w.silos.find(s => s.id === w.scan.activeSiloId);
    if (!silo) return;
    silo.sensors = [];
    renderMain();
  });

  // list
  const silo = w.silos.find(s => s.id === w.scan.activeSiloId);
  const sensors = silo?.sensors || [];

  wrap.querySelector("#scanCount").textContent = `${sensors.length} sensors`;
  wrap.querySelector("#scanList").innerHTML = sensors.map(s => `
    <div class="sensorCard">
      <div class="sensorTop">
        <div class="sensorName">📟 ${escapeHtml(s.sensorId)}</div>
        <span class="badge">slot S${s.slot}</span>
      </div>
      <div class="kv" style="margin-top:10px;">
        <div class="k">Label</div>
        <div class="v">${editableValue(s.location, `wizsensor:${s.id}:location`)}</div>
      </div>
      <div class="kv">
        <div class="k">Location</div>
        <div class="v">
          <div class="valueText">
            <small>Lat</small>&nbsp;${s.coord.lat.toFixed(6)}&nbsp;&nbsp;•&nbsp;&nbsp;
            <small>Lng</small>&nbsp;${s.coord.lng.toFixed(6)}
            &nbsp;&nbsp;•&nbsp;&nbsp;
            <small>Acc</small>&nbsp;±${s.accuracyM}m
          </div>
        </div>
      </div>
    </div>
  `).join("");

  bindWizardEditors(wrap);

  if (w.scan.lastScan){
    wrap.querySelector("#scanMsg").textContent = `Last scan: ${w.scan.lastScan}`;
  }

  return wrap;
}

function rebuildWizardSilos(){
  const w = state.wizard;
  const base = w.field.coord;

  const next = [];
  for (let i=1; i<=w.silosCount; i++){
    const old = w.silos[i-1];
    if (old){
      next.push(old);
      continue;
    }
    next.push({
      id: uid("wizsilo"),
      siloId: `SILO-${i}`,
      coord: jitterCoord(base, randInt(10, 60)),
      sensors: [],
    });
  }
  w.silos = next;
  w.scan.activeSiloId = w.silos[0]?.id ?? null;
}

function wizardToSite(){
  const w = state.wizard;
  const now = Date.now();

  return {
    id: uid("site"),
    name: w.field.name,
    info: w.field.info,
    owner: w.field.owner,
    description: w.field.description,
    coord: w.field.coord,
    silos: w.silos.map(s => ({
      id: uid("silo"),
      siloId: s.siloId,
      coord: s.coord,
      sensors: (s.sensors || []).map(ws => ({
        id: uid("sensor"),
        slot: ws.slot,
        sensorId: `${s.siloId}-S${ws.slot}`, // ✅ always derived
        location: ws.location,
        coord: ws.coord,
        accuracyM: ws.accuracyM,
        lastSeen: now - randInt(0, 95) * 60 * 1000,
        readings: randomReadings(),
      }))
    }))
  };
}

/***********************
 * Notifications
 ***********************/
function renderNotificationsCard(){
  const card = document.createElement("div");
  card.className = "card";

  const alerts = buildAlerts();
  setNotifBadge(alerts.length);

  card.innerHTML = `
    <div class="cardHeader">
      <div class="cardTitle">Alerts</div>
      <div class="cardActions">
        <button class="btn secondary" data-action="regen">Regenerate Demo</button>
      </div>
    </div>
    <div class="alertList">
      ${alerts.length ? alerts.map(renderAlertHtml).join("") : `<div class="tinyMuted">No alerts.</div>`}
    </div>
  `;

  card.querySelector('[data-action="regen"]').addEventListener("click", () => {
    const now = Date.now();
    state.sites.forEach(site => site.silos.forEach(silo => silo.sensors.forEach(s => {
      s.readings = randomReadings();
      s.lastSeen = now - randInt(0, 95) * 60 * 1000;
    })));
    renderSidebar();
    renderMain();
  });

  return card;
}

function renderAlertHtml(a){
  const sevClass = a.severity === "red" ? "sevRed" : a.severity === "orange" ? "sevOrange" : "sevGray";
  const icon = a.severity === "red" ? "⛔" : a.severity === "orange" ? "⚠️" : "📡";
  return `
    <div class="alert ${sevClass}">
      <div class="alertLeft">
        <div class="alertIcon">${icon}</div>
        <div>
          <div class="alertTitle">${escapeHtml(a.title)}</div>
          <div class="alertMeta">${escapeHtml(a.meta)}</div>
          <div class="alertMsg">${escapeHtml(a.message)}</div>
        </div>
      </div>
      <div>
        <a class="linkBtn" target="_blank" rel="noopener" href="${escapeHtml(a.navLink)}">🧭 Navigate</a>
      </div>
    </div>
  `;
}

function buildAlerts(){
  const alerts = [];
  const now = Date.now();

  for (const site of state.sites){
    for (const silo of site.silos){
      const allOff = silo.sensors.length > 0 && silo.sensors.every(s => minutesAgo(s.lastSeen, now) >= DEMO_CONFIG.siloAllDisconnectedMinutes);
      if (allOff){
        alerts.push({
          severity: "red",
          title: `${site.name} • ${silo.siloId} • All sensors disconnected`,
          meta: `${formatTime(now)} • Silo`,
          message: `Gray for 60m+ → treat as RED.`,
          navLink: googleMapsLink(silo.coord.lat, silo.coord.lng),
        });
      }

      for (const sensor of silo.sensors){
        const st = sensorStatus(sensor);

        if (st.mode === "bad"){
          const worst = worstParameter(sensor);
          alerts.push({
            severity: "red",
            title: `${site.name} • ${silo.siloId} • ${sensor.sensorId}`,
            meta: `${formatTime(sensor.lastSeen)} • Sensor`,
            message: `Red: ${worst.label} out of range (${worst.value}${worst.unit}).`,
            navLink: googleMapsLink(sensor.coord.lat, sensor.coord.lng),
          });
        } else if (st.mode === "warn"){
          const worst = worstParameter(sensor);
          alerts.push({
            severity: "orange",
            title: `${site.name} • ${silo.siloId} • ${sensor.sensorId}`,
            meta: `${formatTime(sensor.lastSeen)} • Sensor`,
            message: `Orange: ${worst.label} risk (${worst.value}${worst.unit}).`,
            navLink: googleMapsLink(sensor.coord.lat, sensor.coord.lng),
          });
        } else if (st.mode === "off"){
          const mins = Math.floor(minutesAgo(sensor.lastSeen, now));
          const sev = mins >= DEMO_CONFIG.siloAllDisconnectedMinutes ? "red" : "gray";
          alerts.push({
            severity: sev,
            title: `${site.name} • ${silo.siloId} • ${sensor.sensorId}`,
            meta: `${formatTime(sensor.lastSeen)} • Sensor`,
            message: `Disconnected: ${mins} min.`,
            navLink: googleMapsLink(sensor.coord.lat, sensor.coord.lng),
          });
        }
      }
    }
  }

  return alerts;
}

/***********************
 * JSON Export
 ***********************/
function openJsonModal(){
  const payload = buildExportPayload();
  jsonOutput.value = JSON.stringify(payload, null, 2);
  jsonCopyResult.textContent = "";
  jsonBackdrop.classList.remove("hidden");
  jsonBackdrop.setAttribute("aria-hidden", "false");
}
function closeJsonModal(){
  jsonBackdrop.classList.add("hidden");
  jsonBackdrop.setAttribute("aria-hidden", "true");
}

function buildExportPayload(){
  return {
    exportedAt: new Date().toISOString(),
    fields: state.sites.map(site => ({
      id: site.id,
      name: site.name,
      info: site.info,
      owner: site.owner,
      description: site.description,
      coord: site.coord,
      silos: site.silos.map(silo => ({
        id: silo.id,
        siloId: silo.siloId,
        coord: silo.coord,
        sensors: silo.sensors.map(s => ({
          id: s.id,
          sensorId: s.sensorId,
          slot: s.slot,
          location: s.location,
          coord: s.coord,
          accuracyM: s.accuracyM,
        }))
      }))
    }))
  };
}

/***********************
 * Inline editing (Sites view)
 ***********************/
function editableValue(value, fieldKey){
  const safe = (value === undefined || value === null || String(value).trim() === "")
    ? `<small>Empty</small>`
    : escapeHtml(String(value));
  return `
    <div class="valueText" data-value-for="${escapeHtml(fieldKey)}">${safe}</div>
    <button class="editBtn" data-edit="${escapeHtml(fieldKey)}" title="Edit">✎</button>
  `;
}

function bindGenericEditors(rootEl, site){
  rootEl.querySelectorAll("[data-edit]").forEach(btn => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-edit");
      const valueBox = rootEl.querySelector(`[data-value-for="${cssEscape(key)}"]`);
      if (!valueBox) return;

      const target = resolveKey(site, key);
      if (!target) return;

      const current = target.obj[target.field] ?? "";
      const input = document.createElement("input");
      input.className = "inputInline";
      input.type = "text";
      input.value = String(current);

      valueBox.replaceWith(input);
      input.focus();
      input.select();

      const commit = () => {
        const before = target.obj[target.field];
        target.obj[target.field] = input.value;

        // ✅ if siloId changed -> update sensor prefixes
        if (target.type === "silo" && target.field === "siloId"){
          const silo = target.obj;
          if (String(before) !== String(silo.siloId)){
            applySiloPrefixToSensors(silo);
          }
        }

        renderSidebar();
        renderMain();
      };

      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") commit();
        if (e.key === "Escape") renderMain();
      });
      input.addEventListener("blur", commit);
    });
  });
}

function resolveKey(site, key){
  const parts = key.split(":");
  if (parts.length !== 3) return null;
  const [type, id, field] = parts;

  if (type === "site" && site.id === id) return { type: "site", obj: site, field };
  if (type === "silo"){
    const silo = site.silos.find(s => s.id === id);
    if (!silo) return null;
    return { type: "silo", obj: silo, field };
  }
  if (type === "sensor"){
    const { sensor } = findSensor(site, id);
    if (!sensor) return null;
    return { type: "sensor", obj: sensor, field };
  }
  return null;
}

function findSensor(site, sensorInternalId){
  for (const silo of site.silos){
    const sensor = silo.sensors.find(s => s.id === sensorInternalId);
    if (sensor) return { sensor, silo };
  }
  return { sensor: null, silo: null };
}

function applySiloPrefixToSensors(silo){
  silo.sensors.forEach(s => {
    s.sensorId = `${silo.siloId}-S${s.slot}`;
  });
}

function nextSensorSlot(silo){
  const used = new Set(silo.sensors.map(s => s.slot));
  let slot = 1;
  while (used.has(slot)) slot++;
  return slot;
}

/***********************
 * Inline editing (Wizard)
 ***********************/
function bindWizardEditors(rootEl){
  rootEl.querySelectorAll("[data-edit]").forEach(btn => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-edit");
      const valueBox = rootEl.querySelector(`[data-value-for="${cssEscape(key)}"]`);
      if (!valueBox) return;

      const { obj, field, kind } = resolveWizardKey(key);
      if (!obj) return;

      const current = obj[field] ?? "";
      const input = document.createElement("input");
      input.className = "inputInline";
      input.type = "text";
      input.value = String(current);

      valueBox.replaceWith(input);
      input.focus();
      input.select();

      const commit = () => {
        const before = obj[field];
        obj[field] = input.value;

        // ✅ if wizard siloId changed -> update wizard sensor prefixes
        if (kind === "wizsilo" && field === "siloId"){
          if (String(before) !== String(obj.siloId)){
            (obj.sensors || []).forEach(s => s.sensorId = `${obj.siloId}-S${s.slot}`);
          }
        }

        renderMain();
      };

      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") commit();
        if (e.key === "Escape") renderMain();
      });
      input.addEventListener("blur", commit);
    });
  });
}

function resolveWizardKey(key){
  const parts = key.split(":");

  // wiz:field:name
  if (parts[0] === "wiz" && parts[1] === "field"){
    return { kind: "wizfield", obj: state.wizard.field, field: parts[2] };
  }

  // wizsilo:<id>:siloId
  if (parts[0] === "wizsilo"){
    const silo = state.wizard.silos.find(s => s.id === parts[1]);
    return { kind: "wizsilo", obj: silo, field: parts[2] };
  }

  // wizsensor:<id>:location
  if (parts[0] === "wizsensor"){
    for (const silo of state.wizard.silos){
      const sensor = (silo.sensors || []).find(s => s.id === parts[1]);
      if (sensor) return { kind: "wizsensor", obj: sensor, field: parts[2] };
    }
  }

  return { kind: "", obj: null, field: "" };
}

/***********************
 * Status logic (dots + alerts)
 ***********************/
function sensorStatus(sensor){
  const mins = minutesAgo(sensor.lastSeen, Date.now());
  if (mins >= DEMO_CONFIG.disconnectedAfterMinutes){
    return { mode: "off", label: `Gray: disconnected (${Math.floor(mins)}m)` };
  }

  let hasWarn = false;
  let hasBad = false;

  for (const param of DEMO_CONFIG.parameters){
    const conf = DEMO_CONFIG.thresholds[param];
    if (!conf) continue;
    const v = sensor.readings[param];
    if (v === undefined || v === null) continue;

    const inOrange = (v < conf.orange[0] || v > conf.orange[1]);
    const inRed = (v < conf.red[0] || v > conf.red[1]);

    if (inRed) hasBad = true;
    else if (inOrange) hasWarn = true;
  }

  if (hasBad) return { mode: "bad", label: "Red: parameter wrong" };
  if (hasWarn) return { mode: "warn", label: "Orange: risk" };
  return { mode: "good", label: "Green: all OK" };
}

function worstParameter(sensor){
  const prioritized = ["co2", ...DEMO_CONFIG.parameters.filter(p => p !== "co2")];
  for (const param of prioritized){
    const conf = DEMO_CONFIG.thresholds[param];
    if (!conf) continue;
    const v = sensor.readings[param];
    if (v === undefined || v === null) continue;

    const inRed = (v < conf.red[0] || v > conf.red[1]);
    const inOrange = (v < conf.orange[0] || v > conf.orange[1]);

    if (inRed || inOrange){
      return { label: conf.label ?? param, value: v, unit: conf.unit ?? "" };
    }
  }
  const p = DEMO_CONFIG.parameters[0];
  const conf = DEMO_CONFIG.thresholds[p] || { label: p, unit: "" };
  return { label: conf.label, value: sensor.readings[p] ?? "—", unit: conf.unit };
}

/***********************
 * Camera
 ***********************/
async function startCamera(videoEl){
  stopCamera();
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: "environment" },
    audio: false
  });
  state.cameraStream = stream;
  videoEl.srcObject = stream;
}
function stopCamera(){
  if (!state.cameraStream) return;
  state.cameraStream.getTracks().forEach(t => t.stop());
  state.cameraStream = null;
}

/***********************
 * Utils
 ***********************/
function googleMapsLink(lat, lng){
  return `https://www.google.com/maps?q=${encodeURIComponent(lat + "," + lng)}`;
}
function minutesAgo(ts, now){ return (now - ts) / 60000; }
function formatTime(ts){ return new Date(ts).toLocaleString(); }

function uid(prefix){
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}
function randFloat(min, max){ return Math.random() * (max - min) + min; }
function randInt(min, max){ return Math.floor(randFloat(min, max + 1)); }
function round1(n){ return Math.round(n * 10) / 10; }
function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }

function escapeHtml(str){
  return String(str)
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}
function cssEscape(str){ return String(str).replaceAll('"','\\"'); }

function jitterCoord(coord, meters){
  const lat = coord.lat;
  const lng = coord.lng;
  const dLat = (randFloat(-1, 1) * meters) / 111111;
  const dLng = (randFloat(-1, 1) * meters) / (111111 * Math.cos(lat * Math.PI / 180));
  return { lat: lat + dLat, lng: lng + dLng };
}
function randomWorldCoord(){
  const lat = randFloat(29.5, 33.3);
  const lng = randFloat(34.2, 35.9);
  return { lat, lng };
}
