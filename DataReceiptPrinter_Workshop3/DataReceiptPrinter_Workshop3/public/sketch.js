// Version identifier (prevents caching confusion)
const BUILD_STAMP = new Date().toISOString();
document.title = "DATA RECEIPT PRINTER | " + BUILD_STAMP;

// Local storage namespace
const LS_KEY = "drp_dataset_final_v1";

// Core Dataset Structure
// Combines raw interaction logs and processed representation
let dataset = {
  build: BUILD_STAMP,
  createdAt: "",
  updatedAt: "",
  stats: {                  // Aggregated behavioural metrics
    clickCount: 0,
    moveDistancePx: 0,
    sessionStartMs: 0,
    sessionSeconds: 0
  },
  events: [],               // Raw interaction log (small data)
  receipt: []               // Processed output (representation layer)
};

// Memory bounds (prevent uncontrolled growth)
const MAX_EVENTS = 2000;
const MAX_LINES = 200;

// Aggregation timing
let lastPrintMs = 0;
const PRINT_INTERVAL_MS = 2000;

// Movement tracking state
let lastMX = null, lastMY = null;

// Paper layout state
let paperX, paperY, paperW, paperH;
let scrollY = 0;

// Optional sound feedback
let beepOn = false;
let audioCtx = null;

// Setup Phase
// Loads persisted data and initializes session
function setup() {
  createCanvas(windowWidth, windowHeight);
  pixelDensity(2);

  layoutPaper();
  loadLocal();

  if (!dataset.createdAt)
    dataset.createdAt = new Date().toISOString();

  dataset.stats.sessionStartMs = Date.now();

  if (!Array.isArray(dataset.receipt))
    dataset.receipt = [];

  if (dataset.receipt.length === 0) {
    dataset.receipt.push("DATA RECEIPT PRINTER");
    dataset.receipt.push("local-first / no identity / no server upload");
    dataset.receipt.push("----------------------------------------");
    dataset.receipt.push("Controls: E export | R reset | B beep");
    dataset.receipt.push(" ");
    saveLocal();
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  layoutPaper();
}

// Main Loop
// Periodically transforms behaviour into structured output
function draw() {
  background(11, 11, 15);

  dataset.stats.sessionSeconds = Math.floor(
    (Date.now() - dataset.stats.sessionStartMs) / 1000
  );

  // Aggregation Stage
  // Raw metrics - behavioural label - value framing - receipt output
  if (millis() - lastPrintMs > PRINT_INTERVAL_MS) {
    lastPrintMs = millis();
    printReceiptBlock();
    saveLocal();
  }

  drawPaper();
}

// Data Collection Layer
// Converts gestures into measurable signals
function mousePressed() {
  dataset.stats.clickCount += 1;
  pushEvent("click", mouseX, mouseY);
  saveLocal();
}

function mouseDragged() {
  trackMove();
  pushEvent("drag", mouseX, mouseY);
}

function mouseMoved() {
  trackMove();
  if (frameCount % 8 === 0)
    pushEvent("move", mouseX, mouseY);
}

function keyPressed() {
  const k = key.toUpperCase();
  if (k === "E") exportDataset();
  if (k === "R") resetDataset();
  if (k === "B") beepOn = !beepOn;
}

// Measures cumulative movement (often invisible metric)
function trackMove() {
  if (lastMX === null) {
    lastMX = mouseX;
    lastMY = mouseY;
    return;
  }
  const dx = mouseX - lastMX;
  const dy = mouseY - lastMY;
  const d = Math.sqrt(dx * dx + dy * dy);
  dataset.stats.moveDistancePx += d;
  lastMX = mouseX;
  lastMY = mouseY;
}

// Logs raw event into dataset
function pushEvent(type, x, y) {
  dataset.events.push({
    type,
    t: Date.now(),
    x: Math.round(x),
    y: Math.round(y)
  });

  if (dataset.events.length > MAX_EVENTS)
    dataset.events.splice(0, dataset.events.length - MAX_EVENTS);

  dataset.updatedAt = new Date().toISOString();
}

// Aggregation + Interpretation Stage
function printReceiptBlock() {
  const s = dataset.stats;

  const label = labelSession(
    s.clickCount,
    s.moveDistancePx,
    s.sessionSeconds
  );

  const value = estimateValue(
    s.clickCount,
    s.moveDistancePx,
    s.sessionSeconds
  );

  const category = parodyCategory(
    s.clickCount,
    s.moveDistancePx,
    s.sessionSeconds
  );

  dataset.receipt.push(`${hhmmss()}  LABEL: ${label}`);
  dataset.receipt.push(
    `Clicks: ${s.clickCount} | Move: ${Math.round(s.moveDistancePx)}px | Time: ${formatTime(s.sessionSeconds)}`
  );
  dataset.receipt.push(`Value-to-platform (est.): £${value.toFixed(4)}`);
  dataset.receipt.push(`Category guess (parody): ${category}`);
  dataset.receipt.push(" ");

  if (dataset.receipt.length > MAX_LINES)
    dataset.receipt.splice(0, dataset.receipt.length - MAX_LINES);
}

// Behavioural tagging (classification stage)
function labelSession(clicks, movePx, secs) {
  if (secs < 8) return "warm-up";
  const cpm = secs > 0 ? clicks / (secs / 60) : clicks;
  const speed = secs > 0 ? movePx / secs : movePx;

  if (cpm > 40) return "hyper-click";
  if (speed > 120) return "restless";
  if (clicks === 0 && secs > 25) return "lurking";
  return "normal";
}

// Monetisation simulation (fictional economic framing)
function estimateValue(clicks, movePx, secs) {
  return Math.max(
    0,
    clicks * 0.00003 +
    movePx * 0.000000002 +
    secs * 0.000002
  );
}

// --- Simulated inferred interest category ---
function parodyCategory(clicks, movePx, secs) {
  const pool = [
    "sneakers",
    "energy drink",
    "therapy app",
    "cheap flights",
    "gym membership",
    "language course",
    "secondhand furniture",
    "luxury watch"
  ];
  const idx =
    (clicks + Math.floor(movePx / 500) + Math.floor(secs / 10)) % pool.length;
  return pool[idx];
}

// Representation Layer
// Renders receipt as scrolling transactional surface
function layoutPaper() {
  paperW = width * 0.82;
  paperH = height * 0.86;
  paperX = (width - paperW) * 0.5;
  paperY = height * 0.07;
}

function drawPaper() {
  push();

  noStroke();
  fill(245);
  rect(paperX, paperY, paperW, paperH, 16);

  fill(232);
  rect(paperX, paperY, paperW, 44, 16);

  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.rect(paperX, paperY, paperW, paperH);
  drawingContext.clip();

  const lineH = 16;
  const pad = 18;
  const contentH = dataset.receipt.length * lineH;
  const visibleH = paperH - pad * 2;
  const targetScroll = Math.max(0, contentH - visibleH);
  scrollY = lerp(scrollY, targetScroll, 0.08);

  fill(18);
  textAlign(LEFT, TOP);
  textSize(14);

  let y = paperY + pad - scrollY;
  for (let i = 0; i < dataset.receipt.length; i++) {
    text(dataset.receipt[i], paperX + pad, y);
    y += lineH;
  }

  drawingContext.restore();
  pop();
}


// Persistence Layer (Local-first storage)
function saveLocal() {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(dataset));
  } catch (e) {}
}

function loadLocal() {
  const raw = localStorage.getItem(LS_KEY);
  if (!raw) return;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && parsed.stats && Array.isArray(parsed.events) && Array.isArray(parsed.receipt))
      dataset = parsed;
  } catch (e) {}
}

// Transparency: allow dataset download
function exportDataset() {
  const snapshot = {
    exportedAt: new Date().toISOString(),
    dataset
  };
  saveJSON(snapshot, `data_receipt_printer_${fileStamp()}.json`);
}

// Utility Helpers
function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function hhmmss() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}:${String(d.getSeconds()).padStart(2,"0")}`;
}

function fileStamp() {
  const d = new Date();
  return `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,"0")}${String(d.getDate()).padStart(2,"0")}_${String(d.getHours()).padStart(2,"0")}${String(d.getMinutes()).padStart(2,"0")}${String(d.getSeconds()).padStart(2,"0")}`;
}