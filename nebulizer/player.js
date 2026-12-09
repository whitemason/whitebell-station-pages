// 네뷸라이저 영상 플레이어: 유튜브처럼 아래 막대(재생·시간·탐색·오른쪽 아래 크게 보기). 외부 연결·기록 없음.
(function () {
  var P = document.getElementById('player'), v = document.getElementById('v');
  var big = document.getElementById('big'), bar = document.getElementById('bar');
  var play = document.getElementById('play'), iPlay = document.getElementById('i-play'), iPause = document.getElementById('i-pause');
  var time = document.getElementById('time'), seek = document.getElementById('seek'), fs = document.getElementById('fs');
  var timer = null, dragging = false;

  function fmt(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function update() {
    var d = v.duration || 0, p = d ? v.currentTime / d : 0;
    if (!dragging) seek.value = Math.round(p * 1000);
    seek.style.setProperty('--p', (seek.value / 10) + '%');
    time.textContent = fmt(v.currentTime) + ' / ' + fmt(d);
  }
  function showBar() {
    P.classList.remove('hide');
    clearTimeout(timer);
    if (!v.paused) timer = setTimeout(function () { P.classList.add('hide'); }, 2500);
  }
  function toggle() { if (v.paused || v.ended) v.play(); else v.pause(); }

  big.addEventListener('click', function () { bar.hidden = false; v.play(); });
  play.addEventListener('click', function (e) { e.stopPropagation(); toggle(); showBar(); });
  v.addEventListener('click', function () {
    if (bar.hidden) return;
    if (P.classList.contains('hide')) showBar(); else toggle();
  });
  v.addEventListener('play', function () { big.hidden = true; iPlay.hidden = true; iPause.hidden = false; play.setAttribute('aria-label', '일시정지'); showBar(); });
  v.addEventListener('pause', function () { iPlay.hidden = false; iPause.hidden = true; play.setAttribute('aria-label', '재생'); showBar(); });
  v.addEventListener('ended', function () { big.hidden = false; P.classList.remove('hide'); });
  v.addEventListener('timeupdate', update);
  v.addEventListener('loadedmetadata', update);

  seek.addEventListener('input', function () {
    dragging = true;
    if (v.duration) v.currentTime = seek.value / 1000 * v.duration;
    update(); showBar();
  });
  seek.addEventListener('change', function () { dragging = false; });

  fs.addEventListener('click', function (e) {
    e.stopPropagation();
    var doc = document;
    if (doc.fullscreenElement || doc.webkitFullscreenElement) {
      (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc);
      return;
    }
    var req = P.requestFullscreen || P.webkitRequestFullscreen;
    if (req) {
      Promise.resolve(req.call(P)).then(function () {
        try { screen.orientation.lock('landscape').catch(function () {}); } catch (_) {}
      }).catch(function () { if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); });
    } else if (v.webkitEnterFullscreen) {
      v.webkitEnterFullscreen();          // 아이폰: 화면 전체 재생(아이폰 기본 플레이어)
    }
  });
  P.addEventListener('mousemove', function () { if (!bar.hidden) showBar(); });
})();
