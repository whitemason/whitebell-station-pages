// 위쪽 두 버튼으로 영상 바꾸기(기저귀 / 좌변기). 주소 끝 #toilet 이면 좌변기부터. 외부 연결·기록 없음.
(function () {
  var v = document.getElementById('v'), big = document.getElementById('big'), bar = document.getElementById('bar');
  var tabs = document.querySelectorAll('.seg button'), VER = '?v=1';
  function pick(name, first) {
    for (var i = 0; i < tabs.length; i++) tabs[i].setAttribute('aria-selected', tabs[i].dataset.src === name ? 'true' : 'false');
    if (first && name === 'diaper') return;
    v.pause();
    v.setAttribute('poster', name + '.jpg' + VER);
    v.src = name + '.mp4' + VER;
    v.load();
    big.hidden = false; bar.hidden = true;
  }
  for (var i = 0; i < tabs.length; i++) tabs[i].addEventListener('click', function () {
    if (this.getAttribute('aria-selected') === 'true') return;
    pick(this.dataset.src);
    try { history.replaceState(null, '', '#' + this.dataset.src); } catch (_) {}
  });
  if (location.hash === '#toilet') pick('toilet', true);
})();
