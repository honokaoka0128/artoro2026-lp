// =========================================================
// ARTORO LP の動き
// このファイルは基本的にさわらなくてOKです。
// 動き方（速さ・方向）は css/style.css の「アニメーション」で変えられます。
//
// ★ 展示用の設定はここ ★
// ---------------------------------------------------------
const EXHIBITION_MODE = true; // true：右クリック・文字選択・画像のドラッグを防ぐ（展示用）
                              // false：普通のWebサイトとして公開するとき
const IDLE_SECONDS = 60;      // この秒数だれも触らなかったら、先頭に戻ってアニメーションを再生
// =========================================================


// ① ページを開いたとき：ファーストビューを順番に表示
function playOpening() {
  document.body.classList.add('is-loaded');
}
window.addEventListener('load', playOpening);


// ② スクロールしたとき：画面に入ったら表示
//    ・上にスクロールして、要素が画面の「下」へ出ていったら元に戻す
//      → もう一度下にスクロールしたとき、アニメーションが再生される
//    ・下にスクロールして、要素が画面の「上」へ出ていったときは表示したまま
//      → 上に戻るときは、もう出ている状態で見える（逆再生のような違和感がない）
//    （IntersectionObserver ＝「画面に入ったか」を見張ってくれる機能）
const animTargets = document.querySelectorAll('.fade-up, .fade-zoom, .fade-left');

// 画面の下から10%くらい入ったら表示
const showObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('is-visible');
  });
}, { rootMargin: '0px 0px -10% 0px' });

// 画面の「下」へ完全に出たときだけ、表示前の状態に戻す
const hideObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    const leftFromBottom = entry.boundingClientRect.top > 0; // 要素が画面より下にある
    if (!entry.isIntersecting && leftFromBottom) {
      entry.target.classList.remove('is-visible');
    }
  });
});

animTargets.forEach((el) => {
  showObserver.observe(el);
  hideObserver.observe(el);
});


// ③ ABOUT のスマホ画面
//    ・画像の数だけドットを自動で作る
//    ・スワイプに合わせてドットを切り替える
//    ・ドットを押すと、その画面までスクロール
const track = document.querySelector('.carousel__track');
const items = document.querySelectorAll('.carousel__item');
const dotsBox = document.querySelector('.dots');

items.forEach((item, i) => {
  const dot = document.createElement('button');
  dot.className = 'dot' + (i === 0 ? ' is-active' : '');
  dot.setAttribute('aria-label', (i + 1) + '枚目の画面を見る');
  dot.addEventListener('click', () => {
    track.scrollTo({
      left: item.offsetLeft - (track.clientWidth - item.offsetWidth) / 2,
      behavior: 'smooth',
    });
  });
  dotsBox.appendChild(dot);
});
const dots = dotsBox.querySelectorAll('.dot');

track.addEventListener('scroll', () => {
  const center = track.scrollLeft + track.clientWidth / 2;
  let current = 0;
  items.forEach((item, i) => {
    const itemCenter = item.offsetLeft + item.offsetWidth / 2;
    const best = items[current].offsetLeft + items[current].offsetWidth / 2;
    if (Math.abs(itemCenter - center) < Math.abs(best - center)) current = i;
  });
  dots.forEach((dot, i) => dot.classList.toggle('is-active', i === current));
  items.forEach((item, i) => item.classList.toggle('is-current', i === current)); // 今の画面だけ濃く表示
});


// ④ PC表示：右のメニューで「今見ているセクション」を強調する
const navLinks = document.querySelectorAll('.pc-nav__link');
const sections = document.querySelectorAll('#top, #about, #how, #try');

const spy = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      navLinks.forEach((link) => {
        link.classList.toggle('is-current', link.getAttribute('href') === '#' + entry.target.id);
      });
    }
  });
}, {
  rootMargin: '-45% 0px -55% 0px', // 画面のまん中あたりを通過したセクションを「今」とする
});

sections.forEach((section) => spy.observe(section));


// ⑤ QRコードの小窓：ダウンロードボタンやストアのバッジを押すと開く
const qrModal = document.getElementById('qr-modal');

function openQr() {
  qrModal.classList.add('is-open');
  qrModal.setAttribute('aria-hidden', 'false');
}
function closeQr() {
  qrModal.classList.remove('is-open');
  qrModal.setAttribute('aria-hidden', 'true');
}

document.querySelectorAll('.js-open-qr').forEach((btn) => btn.addEventListener('click', openQr));
document.querySelectorAll('.js-close-qr').forEach((btn) => btn.addEventListener('click', closeQr));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeQr();
});


// ⑤-2 ハンバーガーメニュー（スマホ・iPad）
const menuBtn = document.querySelector('.menu-btn');
const spMenu = document.getElementById('sp-menu');

function openMenu() {
  spMenu.classList.add('is-open');
  spMenu.setAttribute('aria-hidden', 'false');
  menuBtn.setAttribute('aria-expanded', 'true');
  menuBtn.setAttribute('aria-label', 'メニューを閉じる');
  document.documentElement.classList.add('is-menu-open');
}
function closeMenu() {
  spMenu.classList.remove('is-open');
  spMenu.setAttribute('aria-hidden', 'true');
  menuBtn.setAttribute('aria-expanded', 'false');
  menuBtn.setAttribute('aria-label', 'メニューを開く');
  document.documentElement.classList.remove('is-menu-open');
}

menuBtn.addEventListener('click', () => {
  spMenu.classList.contains('is-open') ? closeMenu() : openMenu();
});
// メニューの項目を押したら、閉じてからそのセクションへ
spMenu.querySelectorAll('a, .js-open-qr').forEach((el) => el.addEventListener('click', closeMenu));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeMenu();
});


// ⑥ しばらく触られなかったら、先頭に戻ってオープニングをもう一度
//    （前の人が途中まで見たままでも、次の人は最初から見られる）
let idleTimer;

function resetToTop() {
  closeQr();
  closeMenu();

  // いったんアニメーションを止めて、すべて「表示前」の状態に戻す
  document.body.classList.add('is-resetting');
  document.body.classList.remove('is-loaded');
  animTargets.forEach((el) => el.classList.remove('is-visible'));
  track.scrollLeft = 0;
  window.scrollTo({ top: 0, behavior: 'instant' });

  // 少し待ってから、オープニングを再生
  setTimeout(() => {
    document.body.classList.remove('is-resetting');
    playOpening();
  }, 300);

  startIdleTimer(); // そのまま誰も来なければ、また時間がたったら再生（人の目を引く）
}

function startIdleTimer() {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(resetToTop, IDLE_SECONDS * 1000);
}

['pointermove', 'pointerdown', 'wheel', 'touchstart', 'keydown'].forEach((type) => {
  window.addEventListener(type, startIdleTimer, { passive: true });
});
startIdleTimer();


// ⑦ 展示モード：右クリック・文字の選択・画像のドラッグを防ぐ
if (EXHIBITION_MODE) {
  document.body.classList.add('is-exhibition');
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('dragstart', (e) => e.preventDefault());
}
