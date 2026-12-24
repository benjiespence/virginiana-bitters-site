// Split-flap ("arrivals board") slogan. Each run: "Discover", then one random word from each group
// (find it, make it, enjoy it), then it settles on "Explore".
(function () {
  var FIRST = "Discover", LAST = "Explore";
  var GROUPS = [
    ["Uncover", "Uncork", "Unlock", "Unearth", "Enter", "Orbit", "Glimpse", "Behold"],   // 1. find it
    ["Chart", "Map", "Roam", "Forge", "Craft", "Concoct", "Build", "Infuse", "Invent"],  // 2. make it
    ["Taste", "Savor", "Relish", "Toast", "Enjoy", "Share", "Embrace", "Treasure"]      // 3. enjoy it
  ];
  var ALL = [FIRST, LAST].concat(GROUPS[0], GROUPS[1], GROUPS[2]);
  // Each group deals from a shuffled deck, so a word doesn't come back until the rest of its group has shown.
  var decks = GROUPS.map(function () { return []; }), last = [];
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pickWords() {
    var picks = GROUPS.map(function (g, i) {
      if (!decks[i].length) {
        decks[i] = shuffle(g.slice());
        if (decks[i][decks[i].length - 1] === last[i]) decks[i].unshift(decks[i].pop()); // no repeat across a reshuffle
      }
      return (last[i] = decks[i].pop());
    });
    return [FIRST].concat(picks, [LAST]);
  }
  var HOLD_MS = 1300;   // how long each word stays before the next flip
  var STEP_MS = 55;     // time per letter flip
  var LETTERS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  var board = document.querySelector(".flap-board");
  if (!board) return;

  var size = Math.max.apply(null, ALL.map(function (w) { return w.length; }));
  var cells = [];
  for (var i = 0; i < size; i++) {
    var cell = document.createElement("span");
    cell.className = "flap";
    cell.innerHTML = "<span>&nbsp;</span>";
    board.appendChild(cell);
    cells.push(cell);
  }

  // Words are right-aligned so they sit next to "a new world of flavor".
  function pad(word) { return (new Array(size - word.length + 1).join(" ") + word).toUpperCase(); }

  function show(cell, ch) {
    cell.firstChild.textContent = ch === " " ? "\u00a0" : ch;
    cell.classList.remove("flip");
    void cell.offsetWidth; // restart the animation
    cell.classList.add("flip");
  }

  var current = pad("");
  function flipTo(word, done) {
    var target = pad(word);
    var pos = current.split("").map(function (ch) { return LETTERS.indexOf(ch); });
    var remaining = size;
    cells.forEach(function (cell, i) {
      var goal = LETTERS.indexOf(target[i]);
      // Each cell steps forward through the alphabet, like a real board, starting a little after its neighbor.
      setTimeout(function step() {
        if (pos[i] === goal) { if (--remaining === 0) { current = target; done(); } return; }
        pos[i] = (pos[i] + 1) % LETTERS.length;
        show(cell, LETTERS[pos[i]]);
        setTimeout(step, STEP_MS);
      }, i * 40);
    });
  }

  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    pad(LAST).split("").forEach(function (ch, i) { cells[i].firstChild.textContent = ch === " " ? "\u00a0" : ch; });
    return;
  }

  var RESTART_MS = 30000; // rest on "Explore" is half of what a 30-second cycle would leave
  var restTimer = null; // set only while resting on "Explore"
  function run() {
    restTimer = null;
    board.style.cursor = ""; // normal arrow while flipping
    var started = Date.now(), n = 0, WORDS = pickWords();
    (function next() {
      flipTo(WORDS[n], function () {
        if (++n < WORDS.length) setTimeout(next, HOLD_MS);
        else { restTimer = setTimeout(run, Math.max(0, RESTART_MS - (Date.now() - started)) / 2); board.style.cursor = "pointer"; } // rest on "Explore" half as long; hand only while a click can restart
      });
    })();
  }
  run();

  // Clicking the board while it rests on "Explore" cuts the rest short and starts a new run.
  board.addEventListener("click", function () {
    if (!restTimer) return; // ignore clicks mid-run
    clearTimeout(restTimer);
    run();
  });
})();
