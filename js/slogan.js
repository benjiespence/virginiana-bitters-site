// Split-flap ("arrivals board") slogan: cycles the first word, then settles on "Explore".
(function () {
  var WORDS = ["Discover", "Uncover", "Chart", "Taste", "Explore"];
  var HOLD_MS = 1300;   // how long each word stays before the next flip
  var STEP_MS = 55;     // time per letter flip
  var LETTERS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  var board = document.querySelector(".flap-board");
  if (!board) return;

  var size = Math.max.apply(null, WORDS.map(function (w) { return w.length; }));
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
    pad("Explore").split("").forEach(function (ch, i) { cells[i].firstChild.textContent = ch === " " ? "\u00a0" : ch; });
    return;
  }

  var RESTART_MS = 30000; // rest on "Explore" is half of what a 30-second cycle would leave
  function run() {
    var started = Date.now(), n = 0;
    (function next() {
      flipTo(WORDS[n], function () {
        if (++n < WORDS.length) setTimeout(next, HOLD_MS);
        else setTimeout(run, Math.max(0, RESTART_MS - (Date.now() - started)) / 2); // rest on "Explore" half as long
      });
    })();
  }
  run();
})();
