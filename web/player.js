"use strict";
const $ = id => document.getElementById(id);
const tracks = { demo: $("recorded"), ud: $("rendered"), band: $("backed") };
const credits = {
  demo: "Sage Ross on dobro · Strum Machine backing",
  ud: "Ugly Duckling String Band · Solo dobro at 75 bpm",
  band: "Dobro · Upright bass, guitar and mandolin"
};
// Match the mono solo on two speakers to the stereo tracks.
tracks.ud.volume *= .74;
let name = "demo", audio = tracks.demo, speed = 1, frame;

// Sixteenths since the first downbeat. The recording has a count-in and
// stretches the last two bars. Both score renders stay at 75 throughout.
const last = 54 * 12;
const scoreTiming = [[0,.08],[672,134.48],[676,136.28]];
const timing = {
  demo: [[0,3.58],[636,130.78],[last,133.21],[650,133.74],[652,134.34],[654,135.03],
         [656,135.77],[658,136.58],[660,137.73],[672,144.19]],
  ud: scoreTiming, band: scoreTiming
};
function convert(value, track, from) {
  const grid = timing[track], to = 1 - from;
  for (let i = 1; i < grid.length; i++) {
    const a = grid[i-1], b = grid[i];
    if (value <= b[from])
      return a[to] + (b[to]-a[to]) * (value-a[from]) / (b[from]-a[from]);
  }
  return grid[grid.length-1][to];
}
const at = tick => convert(tick,name,0);
const tickAt = seconds => convert(seconds,name,1);
const clock = t => Math.floor(t/60) + ":" + String(Math.floor(t%60)).padStart(2,"0");
const duration = () => audio.duration || timing[name].slice(-1)[0][1];

function drawScore(tick) {
  const played = Math.min(55,Math.floor(Math.max(0,tick)/12));
  const bar = played < 24 ? played : played-24;
  const line = Math.floor(bar/4), sys = systems[line];
  const pass = played < 24 ? "First pass" : played < 48 ? "Repeat" : "Last time";
  const position = name === "demo" && tick < -.02 ? "Count-in" : pass+" · Bar "+(bar+1);
  if ($("position").textContent !== position) {
    $("position").textContent = position;
    $("sheet").textContent = "Page "+(line<4 ? 1 : 2)+" / 2";
  }
  const harmony = bar === 23 && tick - 12*played >= 6 ? "D" : chords[bar];
  if ($("chord").textContent !== harmony) $("chord").textContent = harmony;
  const img = line < 4 ? $("page1") : $("page2");
  $("page1").hidden = line >= 4;
  $("page2").hidden = line < 4;
  img.style.top = (-(sys.top-34)/148*100)+"%";
  const edges = sys.edges.length === 5 ? sys.edges : [68,...sys.edges];
  const j = bar%4;
  const percent = x => ((x-32)/548*100)+"%";
  $("bar").style.left = percent(edges[j]);
  $("bar").style.width = (edges[j+1]-edges[j])/548*100+"%";
  const local = 12*j + Math.min(11.99, Math.max(0,tick-played*12));
  const notes = sys.notes;
  let index = 0;
  while (index+1 < notes.length && notes[index+1][0] <= local) index++;
  const [t,x] = notes[index];
  const [next,end] = notes[index+1] || [48,edges[4]-2];
  const cursor = x + (end-x)*(local-t)/(next-t);
  $("cursor").style.left = percent(cursor);
  const view = $("view"), w = $("line").clientWidth;
  view.scrollLeft = Math.max(0,Math.min(w-view.clientWidth, (cursor-32)/548*w - view.clientWidth*.36));
}

function wave() {
  const d = levels[name].map((h,i) => "M"+(3*i+1)+" "+(50-h/2)+"v"+Math.max(3,h)).join(" ");
  $("wave").innerHTML = '<defs><clipPath id="fill"><rect id="cover" height="100" width="0"/></clipPath></defs>'+
    '<path stroke="#b7cfc9" stroke-width="2" d="'+d+'"/>'+
    '<path stroke="#006b61" stroke-width="2" clip-path="url(#fill)" d="'+d+'"/>';
}
function update() {
  const t = audio.currentTime, fraction = t/duration();
  drawScore(tickAt(t));
  $("time").max = duration();
  $("time").value = t;
  $("time").setAttribute("aria-valuetext",clock(t)+" of "+clock(duration()));
  $("clock").textContent = clock(t)+" / "+clock(duration());
  $("cover").setAttribute("width",900*fraction);
  $("seek").style.setProperty("--progress",fraction*100+"%");
}
function refresh() {
  cancelAnimationFrame(frame);
  const paused = audio.paused;
  $("go").title = paused ? "Play" : "Pause";
  $("go").setAttribute("aria-label",$("go").title);
  $("go").querySelector("path").setAttribute("d",paused ? "M6 3L21 12L6 21Z" : "M5 4h5v16H5zm9 0h5v16h-5z");
  function loop() {
    update();
    if (!audio.paused) frame = requestAnimationFrame(loop);
  }
  loop();
}
function play() {
  $("error").textContent = "";
  const playing = audio;
  playing.play().catch(e => {
    if (audio === playing && e.name !== "AbortError")
      $("error").textContent = "This track couldn’t play. Try another version or check the audio file.";
  });
}
function seek(t) {
  audio.currentTime = Math.min(duration(),Math.max(0,t));
  update();
}
function choose(track) {
  if (name === track) return;
  const playing = !audio.paused, tick = tickAt(audio.currentTime), reset = audio.ended || !audio.currentTime;
  audio.pause();
  name = track;
  audio = tracks[track];
  audio.playbackRate = speed;
  for (const key in tracks) $(key).setAttribute("aria-pressed",String(key === name));
  $("credit").textContent = credits[name];
  $("chord").hidden = name !== "band";
  $("error").textContent = "";
  wave();
  seek(reset ? 0 : at(tick));
  if (playing) play();
  refresh();
}
for (const key in tracks) {
  $(key).onclick = () => choose(key);
  for (const event of ["play","pause","ended","loadedmetadata","seeked","timeupdate"])
    tracks[key].addEventListener(event, () => {
      if (key !== name) return;
      if (["play","pause","ended"].includes(event)) refresh();
      else if (audio.paused) update();
    });
}
$("go").onclick = () => audio.paused ? play() : audio.pause();
$("start").onclick = () => seek(0);
$("rate").onclick = () => {
  speed = speed === 1 ? .75 : speed === .75 ? .5 : 1;
  audio.playbackRate = speed;
  $("rate").textContent = speed+"×";
  $("rate").setAttribute("aria-label","Playback speed, "+speed+" times");
};
$("time").oninput = e => seek(Number(e.target.value));
for (const b of document.querySelectorAll("[data-bar]"))
  b.onclick = () => { seek(at(12*Number(b.dataset.bar))-.06); play(); };
window.addEventListener("resize",update);
wave();
refresh();

// The sign puzzle and the two traces use the same recurrence.
function orbit(a,b) {
  const xs = [a,b];
  while (xs.length < 13) xs.push(Math.floor(1.5*xs[xs.length-1])-xs[xs.length-2]);
  return xs;
}
const orbits = [orbit(0,1),orbit(1,3),orbit(2,3)];
function plot() {
  const x = i => 20+i*26.5, y = a => 80-17*a;
  let svg = '<rect x="322" y="5" width="33" height="147" rx="7" fill="#f3e8d6"/>';
  for (let i = 0; i < 13; i++) svg += '<path d="M'+x(i)+' 8v139" stroke="#dbdfd5" stroke-dasharray="2 4"/>';
  svg += '<path d="M10 80H356" stroke="#8d9b92"/>';
  for (const [values,colour,off] of [[orbits[1],"#006d65",-2],[orbits[2],"#bd4d25",2]]) {
    const points = values.slice(0,12).map((v,i)=>[x(i)+off,y(v)]);
    svg += '<polyline fill="none" stroke="'+colour+'" stroke-width="2" points="'+points.join(" ")+'"/>';
    for(const [a,b] of points) svg += '<circle cx="'+a+'" cy="'+b+'" r="4" fill="'+colour+'" stroke="#faf8f1"/>';
  }
  for(let i=0;i<13;i++) svg += '<text x="'+x(i)+'" y="166" text-anchor="middle" fill="#315455" font-family="monospace" font-size="15">'+(i===12?"?":orbits[0][i]<0?"−":"+")+'</text>';
  $("traces").innerHTML = svg;
}
function showRows(reveal) {
  const cells = (xs,tag) => "<tr>"+xs.map((v,i) => "<"+tag+">"+(i===12 && !reveal && tag==="td" ? "?" : v)+"</"+tag+">").join("")+"</tr>";
  $("rows").innerHTML = '<table aria-label="Possible values by tick">'+cells(orbits[0].map((_,i)=>i),"th")+orbits.map(row=>cells(row,"td")).join("")+"</table>";
  $("rows").hidden = false;
  $("peek").hidden = true;
  $("again").hidden = false;
}
$("peek").onclick = () => showRows(false);
const guesses = document.querySelectorAll("[data-guess]");
for (const b of guesses) b.onclick = () => {
  for (const el of guesses) el.setAttribute("aria-pressed",String(el===b));
  const intro = {"+":"A plus works for the third row. What about the first two?", "-":"A minus works twice. Watch what happens when the third row hits zero.", "?":"Exactly. Both signs are possible."};
  $("answer").textContent = intro[b.dataset.guess]+" A plus identifies (2, 3). A minus leaves two starts. Look at ticks 8 and 9. Each of those first two rows has returned to its own starting pair. Their signs agree forever. Either answer now settles every future sign.";
  showRows(true);
};
$("again").onclick = () => {
  $("rows").hidden = $("again").hidden = true;
  $("answer").textContent = "";
  $("peek").hidden = false;
  for (const b of guesses) b.removeAttribute("aria-pressed");
  guesses[0].focus();
};
plot();
for(const a of document.querySelectorAll(".proofs")) a.onclick = () => { $("proof").open = true; };
if (location.hash === "#proof") $("proof").open = true;
function useRender() {
  $("demo").disabled = true;
  $("demo").title = "The recording could not load. Try the solo or band version.";
  $("demo").textContent = "Demo unavailable";
  if (name === "demo") {
    choose("ud");
    seek(0);
  }
}
tracks.demo.addEventListener("error", useRender);
if (tracks.demo.error) useRender();
