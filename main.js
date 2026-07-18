/* ====== 全局功能 ====== */

/* 回到顶部 */
const backToTop = document.getElementById('backToTop');
window.addEventListener('scroll', () => backToTop.classList.toggle('show', window.scrollY > 600));
backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ====== 右侧滚动导航 ====== */
const scrollNavItems = document.querySelectorAll('.scroll-nav-item');
const scrollNav = document.getElementById('scrollNav');
const navSections = Array.from(scrollNavItems).map(item => {
  const id = item.dataset.target;
  return { el: document.getElementById(id), navItem: item };
}).filter(s => s.el);

function updateScrollNav() {
  const scrollPos = window.scrollY + window.innerHeight / 3;
  let activeId = null;
  navSections.forEach(s => {
    if (s.el.offsetTop <= scrollPos) activeId = s.el.id;
  });
  if (activeId) {
    scrollNavItems.forEach(item => {
      item.classList.toggle('active', item.dataset.target === activeId);
    });
  }
}

window.addEventListener('scroll', updateScrollNav);
updateScrollNav();

scrollNavItems.forEach(item => {
  item.addEventListener('click', () => {
    const target = document.getElementById(item.dataset.target);
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  });
});

/* 滚动淡入 */
const fadeObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); fadeObserver.unobserve(entry.target); } });
}, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });
document.querySelectorAll('.fade-up').forEach(el => fadeObserver.observe(el));

/* ====== 第一幕：眨眼转场 ====== */
const eyelidTop = document.getElementById('eyelidTop');
const eyelidBottom = document.getElementById('eyelidBottom');
const blurOverlay = document.getElementById('blurOverlay');

function closeEyelids() {
  // 先闭眼
  blurOverlay.classList.add('active');
  eyelidTop.style.transform = 'translateY(0)';
  eyelidBottom.style.transform = 'translateY(0)';
}

function triggerBlink(callback) {
  // 闭眼
  blurOverlay.classList.add('active');
  setTimeout(() => {
    eyelidTop.style.transform = 'translateY(-100%)';
    eyelidBottom.style.transform = 'translateY(100%)';
    // 遮罩打开后，渐显插图 + 标题
    const illustrationImg = document.querySelector('#collapseScene .scene-illustration img');
    if (illustrationImg) illustrationImg.classList.add('revealed');
    // 标题从左滑入（稍晚一点）
    setTimeout(() => {
      const sceneTitle = document.querySelector('#collapseScene .scene-title');
      if (sceneTitle) sceneTitle.classList.add('revealed');
    }, 300);
    // 模糊消散
    setTimeout(() => {
      blurOverlay.classList.remove('active');
      if (callback) callback();
    }, 500);
  }, 600);
}

// 页面加载后自动播放一次眨眼转场
window.addEventListener('load', () => {
  setTimeout(() => triggerBlink(), 1800);
});

// 拦截 "开始体验" 点击 → 眨眼转场后滚动到第二页
document.querySelector('a[href="#scene-collapse"]').addEventListener('click', function(e) {
  e.preventDefault();
  closeEyelids();
  // 闭眼后滚动
  setTimeout(() => {
    const sceneCol = document.getElementById('scene-collapse');
    if (sceneCol) sceneCol.scrollIntoView({ behavior: 'smooth' });
    // 等待滚动结束 + 眨眼打开
    setTimeout(() => {
      triggerBlink(function() {
        startRevealObserver();
      });
    }, 1000);
  }, 300);
});

/* ====== 文字逐行滚动渐显 ====== */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      // 逐行延迟渐显
      const idx = Array.from(document.querySelectorAll('#collapseScene .reveal-line')).indexOf(entry.target);
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, idx * 200);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3, rootMargin: '0px 0px -30px 0px' });
// 启动逐行渐显观察
function startRevealObserver() {
  document.querySelectorAll('#collapseScene .reveal-line').forEach(el => revealObserver.observe(el));
}
// 页面加载后延迟启动（等待自动 blink 结束）
window.addEventListener('load', () => {
  setTimeout(startRevealObserver, 2800);
});

/* ====== 手机拨号模拟 ====== */
const phoneDisplay = document.getElementById('phoneDisplay');
const phoneLabel = document.getElementById('phoneLabel');
const btnCall = document.getElementById('btnCall');
const btnDelete = document.getElementById('btnDelete');
const callSuccess = document.getElementById('callSuccess');
const phoneFrame = document.getElementById('phoneFrame');
let dialed = '';

/* 拨号按钮事件（含主键盘和底部行） */
const allPhoneKeys = document.querySelectorAll('.phone-key[data-key]');
allPhoneKeys.forEach(key => {
  key.addEventListener('click', () => {
    const k = key.dataset.key;
    if (dialed.length < 3) {
      dialed += k;
      phoneDisplay.textContent = dialed;
      phoneLabel.textContent = dialed === '120' ? '医疗急救' : '紧急电话';
      btnCall.disabled = dialed !== '120';
      phoneDisplay.classList.remove('wrong', 'correct');
      if (dialed !== '120' && dialed.length >= 1) {
        phoneDisplay.classList.add('wrong');
      } else if (dialed === '120') {
        phoneDisplay.classList.add('correct');
      }
    }
  });
});

btnDelete.addEventListener('click', () => {
  dialed = dialed.slice(0, -1);
  phoneDisplay.textContent = dialed || '';
  phoneDisplay.classList.remove('wrong', 'correct');
  phoneLabel.textContent = '紧急电话';
  btnCall.disabled = true;
});

btnCall.addEventListener('click', () => {
  if (dialed !== '120') return;
  // 拨打成功动画
  phoneFrame.style.display = 'none';
  callSuccess.classList.add('show');
  // 自动滚动到成功区域
  callSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

function scrollToPhone() {
  document.getElementById('scene-phone').scrollIntoView({ behavior: 'smooth' });
}

function scrollToWarning() {
  document.getElementById('scene-warning').scrollIntoView({ behavior: 'smooth' });
}

/* ====== 正确急救步骤：滚动逐项点亮 ====== */
const stepItems = document.querySelectorAll('.step-item');
const stepObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      // 点亮当前及之前的所有步骤
      const currentStep = parseInt(entry.target.dataset.step);
      stepItems.forEach(item => {
        if (parseInt(item.dataset.step) <= currentStep) {
          item.classList.add('active');
        }
      });
    }
  });
}, { threshold: 0.5, rootMargin: '0px 0px -20% 0px' });

stepItems.forEach(item => stepObserver.observe(item));

/* ====== 封面视频鼠标悬停遮荫 ====== */
const heroSection = document.getElementById('hero');
const heroShade = document.getElementById('heroShade');

if (heroSection && heroShade) {
  heroSection.addEventListener('mousemove', (e) => {
    const rect = heroSection.getBoundingClientRect();
    heroShade.style.left = (e.clientX - rect.left) + 'px';
    heroShade.style.top = (e.clientY - rect.top) + 'px';
    heroShade.style.opacity = '1';
  });
  heroSection.addEventListener('mouseleave', () => {
    heroShade.style.opacity = '0';
  });
}

/* ====== 3D 磨砂玻璃卡片轮播 ====== */
(function() {
  const stage = document.getElementById('carouselStage');
  if (!stage) return;
  const cards = Array.from(stage.querySelectorAll('.carousel-card'));
  const dots = Array.from(document.querySelectorAll('.carousel-dot'));
  const successPanel = document.getElementById('quizSuccess');
  const total = cards.length;   // 6 张卡片：5 错误 + 1 正确处理

  let current = 0;
  let autoTimer = null;
  let isPaused = false;

  // 记录已看过的错误卡片（索引 0~4）
  const seenWrong = new Set();
  let successShown = false;

  /* 根据偏移量分配 data-offset */
  function updateCarousel() {
    cards.forEach((card, i) => {
      let offset = i - current;
      // 6 张卡环形包裹：偏移超出 [-3, 2] 时回卷
      if (offset > 3) offset -= total;
      if (offset < -3) offset += total;
      card.setAttribute('data-offset', offset);
    });

    // 记录已看过的错误卡片
    const curCard = cards[current];
    if (!curCard.classList.contains('last-card')) {
      seenWrong.add(current);
    }

    // 更新指示器
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === current);
      if (i < 5 && seenWrong.has(i)) dot.classList.add('seen');
    });

    // 全部 5 张错误卡都被看过 → 显示成功面板
    if (seenWrong.size >= 5 && !successShown && successPanel) {
      successShown = true;
      setTimeout(() => successPanel.classList.add('show'), 600);
    }
  }

  function goTo(index) {
    if (index === current) return;
    current = ((index % total) + total) % total;
    updateCarousel();
    resetAutoPlay();
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  function resetAutoPlay() {
    clearInterval(autoTimer);
    if (!isPaused) {
      autoTimer = setInterval(next, 3500);
    }
  }

  /* ---- 事件绑定 ---- */
  document.getElementById('carouselPrev').addEventListener('click', prev);
  document.getElementById('carouselNext').addEventListener('click', next);

  // 指示器点击
  dots.forEach(dot => {
    dot.addEventListener('click', () => goTo(parseInt(dot.dataset.index)));
  });

  // 卡片点击（直接跳到那张卡片）
  cards.forEach((card, i) => {
    card.addEventListener('click', () => goTo(i));
  });

  // 悬停暂停
  stage.addEventListener('mouseenter', () => { isPaused = true; clearInterval(autoTimer); });
  stage.addEventListener('mouseleave', () => { isPaused = false; resetAutoPlay(); });

  // 触摸滑动
  let touchStartX = 0;
  stage.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    isPaused = true; clearInterval(autoTimer);
  }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    isPaused = false;
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 40) { dx > 0 ? prev() : next(); }
    resetAutoPlay();
  });

  // 键盘左右箭头
  document.addEventListener('keydown', (e) => {
    const rect = stage.getBoundingClientRect();
    const inView = rect.top < window.innerHeight && rect.bottom > 0;
    if (!inView) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
    if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
  });

  // 初始化
  updateCarousel();
  autoTimer = setInterval(next, 3500);
})();

/* ====== 书本翻页交互 ====== */
function openBook() {
  const bookSvg = document.getElementById('bookSvg');
  if (!bookSvg || bookSvg.classList.contains('flipping')) return;
  bookSvg.classList.add('flipping');

  // 0.85s 后触发全屏转场（翻页约0.78s完成 + 微小缓冲）
  setTimeout(() => {
    const target = document.getElementById('scene-mistakes');
    // 先创建遮罩覆盖屏幕，避免滚动时闪屏
    const overlay = document.createElement('div');
    overlay.className = 'page-flip-overlay';
    document.body.appendChild(overlay);

    // 在遮罩覆盖下滚动到目标区域，设置初始透明
    target.scrollIntoView({ behavior: 'instant' });
    target.style.opacity = '0';

    // 启动从右往左翻页 + 内容渐显
    requestAnimationFrame(() => {
      overlay.classList.add('active');
      // 翻页开始约 0.15s 后内容逐渐显现
      setTimeout(() => {
        target.style.transition = 'opacity 0.45s ease-out';
        target.style.opacity = '1';
      }, 150);
    });

    // 清理遮罩
    setTimeout(() => {
      overlay.remove();
      bookSvg.classList.remove('flipping');
    }, 700);
  }, 850);
}
