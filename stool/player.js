// 대변 검사 영상 플레이어(네뷸라이저와 같은 플레이어): 유튜브처럼 아래 막대(재생·시간·탐색·오른쪽 아래 크게 보기). 외부 연결·기록 없음.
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

  // 크게 보기: 웹 전체화면이 되면 그걸 쓰고, 아이폰처럼 안 되면 화면을 덮는 가짜 전체화면을 써요(같은 막대가 보이게).
  var rot = document.getElementById('rot'), doc = document;
  function realFull() { return doc.fullscreenElement || doc.webkitFullscreenElement; }
  function unlock() { try { screen.orientation.unlock(); } catch (_) {} }
  function setFull(on) {
    P.classList.toggle('full', on);
    if (!on) { P.classList.remove('fake', 'rot'); unlock(); landscape = false; }
    fs.setAttribute('aria-label', on ? '작게 보기' : '크게 보기');
    showBar();
  }
  function exitFull() {
    if (realFull()) (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc);
    setFull(false);
  }
  fs.addEventListener('click', function (e) {
    e.stopPropagation();
    if (P.classList.contains('full')) { exitFull(); return; }
    var req = P.requestFullscreen || P.webkitRequestFullscreen;
    function fake() { P.classList.add('fake'); setFull(true); }
    // 아이폰: 웹 전체화면이 없어서 사파리 위아래 막대가 남아요 → 아이폰 기본 영상 플레이어로 전체화면(막대 없음)
    if (!req && v.webkitEnterFullscreen) {
      try { bar.hidden = false; v.webkitEnterFullscreen(); return; } catch (_) {}
    }
    if (req) {
      try { Promise.resolve(req.call(P)).then(function () { setFull(true); }).catch(fake); } catch (_) { fake(); }
    } else fake();
  });
  function onFsChange() { if (!realFull() && !P.classList.contains('fake')) setFull(false); }
  doc.addEventListener('fullscreenchange', onFsChange);
  doc.addEventListener('webkitfullscreenchange', onFsChange);

  // 가로로 돌리기: 기기 방향을 바꿀 수 있으면 그걸 쓰고, 안 되면(아이폰 등) 플레이어를 90도 돌려요. 다시 누르면 세로로.
  var landscape = false;
  rot.addEventListener('click', function (e) {
    e.stopPropagation();
    landscape = !landscape;
    function cssRotate() { P.classList.toggle('rot', landscape); showBar(); }
    if (realFull() && screen.orientation && screen.orientation.lock) {
      if (!landscape) { unlock(); P.classList.remove('rot'); showBar(); return; }
      screen.orientation.lock('landscape').then(function () { P.classList.remove('rot'); showBar(); }).catch(cssRotate);
    } else cssRotate();
  });
  P.addEventListener('mousemove', function () { if (!bar.hidden) showBar(); });
})();
