/**
 * চান্দেরচর দারুল ইসলাম আলিম মাদ্রাসা
 * মেইন জাভাস্ক্রিপ্ট ফাইল (assets/js/main.js)
 * পারফরম্যান্স অপ্টিমাইজড ও স্মুথ ইন্টারেকশন
 */

document.addEventListener('DOMContentLoaded', () => {
  // ১. মোবাইল নেভিগেশন ও ড্রপডাউন মেনু হ্যান্ডলার
  initNavigation();

  // ২. ট্যাব ও হ্যাশ নেভিগেশন হ্যান্ডলার (একাডেমিক, ভর্তি ও ইভেন্ট পেজ)
  initTabNavigation();

  // ৩. ইনস্ট্যান্ট লিংক প্রি-ফেচিং (দ্রুততম পেজ নেভিগেশন)
  initLinkPrefetching();

  // ৪. স্মুথ স্ক্রল-টু-টপ বাটন
  initScrollToTop();

  // ৫. সার্ভিস ওয়ার্কার রেজিস্টার (অফলাইন ও ক্যাশ স্পিড)
  initServiceWorker();
});

/* ==========================================================================
   ১. নেভিগেশন ও ড্রপডাউন মেনু
   ========================================================================== */
function initNavigation() {
  const menuButton = document.getElementById('menuToggle') || document.querySelector('.menu-button');
  const menu = document.getElementById('mobile-menu') || document.querySelector('.nav-list');

  if (menuButton && menu) {
    // হ্যামবার্গার বাটন টগল হ্যান্ডলার
    menuButton.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = menu.classList.toggle('is-open');
      menuButton.setAttribute('aria-expanded', String(isOpen));
      if (!isOpen) {
        document.querySelectorAll('.has-dropdown').forEach((item) => item.classList.remove('sub-open'));
      }
    });

    // মেনুর বাইরে ক্লিক করলে ফ্লোটিং মেনু স্বয়ংক্রিয়ভাবে বন্ধ হবে
    document.addEventListener('click', (e) => {
      if (menu.classList.contains('is-open')) {
        if (!menu.contains(e.target) && !menuButton.contains(e.target)) {
          menu.classList.remove('is-open');
          menuButton.setAttribute('aria-expanded', 'false');
          document.querySelectorAll('.has-dropdown').forEach((item) => item.classList.remove('sub-open'));
        }
      }
    });

    // সাব-মেনু বা সাধারণ লিংকে ক্লিক করলে মোবাইল মেনু বন্ধ হবে
    menu.querySelectorAll('a:not(.dropdown-toggle)').forEach((link) => {
      link.addEventListener('click', () => {
        menu.classList.remove('is-open');
        menuButton.setAttribute('aria-expanded', 'false');
        document.querySelectorAll('.has-dropdown').forEach((item) => item.classList.remove('sub-open'));
      });
    });
  }

  // মোবাইলে (max-width: 768px) ড্রপডাউন টগল করার স্ক্রিপ্ট
  document.querySelectorAll('.dropdown-toggle').forEach((toggle) => {
    toggle.addEventListener('click', (e) => {
      if (window.innerWidth <= 768) {
        e.preventDefault();
        e.stopPropagation();
        const parentLi = toggle.closest('.has-dropdown');
        if (parentLi) {
          const wasOpen = parentLi.classList.contains('sub-open');
          // অ্যাকর্ডিয়ান স্টাইল: অন্য সব ড্রপডাউন বন্ধ করে বর্তমানটি খোলা
          document.querySelectorAll('.has-dropdown').forEach((item) => item.classList.remove('sub-open'));
          if (!wasOpen) {
            parentLi.classList.add('sub-open');
          }
        }
      }
    });
  });

  // স্ক্রিন রিসাইজ হলে মোবাইল স্টেট রিসেট (Debounced যাতে ল্যাগ না হয়)
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (window.innerWidth > 768) {
        if (menu) menu.classList.remove('is-open');
        if (menuButton) menuButton.setAttribute('aria-expanded', 'false');
        document.querySelectorAll('.has-dropdown').forEach((item) => item.classList.remove('sub-open'));
      }
    }, 120);
  }, { passive: true });
}

/* ==========================================================================
   ২. ট্যাব ও হ্যাশ নেভিগেশন (একাডেমিক, ভর্তি ও ইভেন্ট পেজ)
   ========================================================================== */
const tabTitles = {
  // একাডেমিক পেজ
  'levels': 'শিক্ষা স্তর ও জামায়াতসমূহ',
  'class-teachers': 'শ্রেণী শিক্ষক তালিকা',
  'class-routine': 'ক্লাস রুটিন',
  'exam-routine': 'পরীক্ষার রুটিন',
  'syllabus': 'সিলেবাস ও বইয়ের তালিকা',
  'results': 'পরীক্ষার ফলাফল',
  'notices': 'নোটিশ বোর্ড',
  'holidays': 'ছুটির তালিকা ও শিক্ষাপঞ্জি ২০২৬',

  // ভর্তি পেজ
  'info': 'ভর্তি তথ্য ও নিয়মাবলী',
  'fees': 'ভর্তি ফি ও মাসিক বেতন কাঠামো',
  'apply': 'অনলাইন ভর্তি আবেদন ফর্ম',

  // ইভেন্ট পেজ
  'gallery': 'ইভেন্ট ও কার্যক্রম',
  'competitions': 'প্রতিযোগিতা ও প্রজেক্ট',
  'achievements': 'সাফল্য ও অর্জন'
};

// পেজ অনুসারে ডিফল্ট ট্যাব নির্ধারণ
function getDefaultTab() {
  if (document.getElementById('tab-levels')) return 'levels';
  if (document.getElementById('tab-info')) return 'info';
  if (document.getElementById('tab-gallery')) return 'gallery';
  const firstTab = document.querySelector('.tab-content');
  if (firstTab && firstTab.id) {
    return firstTab.id.replace('tab-', '');
  }
  return null;
}

// ট্যাব পরিবর্তনের ফাংশন
function switchTab(tabId) {
  const tabs = document.querySelectorAll('.tab-content');
  if (tabs.length === 0) return;

  tabs.forEach((tab) => {
    tab.classList.remove('active');
  });

  const targetTab = document.getElementById('tab-' + tabId);
  if (targetTab) {
    targetTab.classList.add('active');
  }

  const pageTitle = document.getElementById('page-dynamic-title');
  if (pageTitle && tabTitles[tabId]) {
    pageTitle.textContent = tabTitles[tabId];
  }

  // URL Hash আপডেট করা
  if (window.location.hash !== '#' + tabId) {
    history.pushState(null, null, '#' + tabId);
  }
}
window.switchTab = switchTab;

function handleHashChange() {
  const tabs = document.querySelectorAll('.tab-content');
  if (tabs.length === 0) return;

  const hash = window.location.hash.replace('#', '');
  if (hash && document.getElementById('tab-' + hash)) {
    switchTab(hash);
  } else {
    const defaultTab = getDefaultTab();
    if (defaultTab) {
      switchTab(defaultTab);
    }
  }
}

function initTabNavigation() {
  const tabs = document.querySelectorAll('.tab-content');
  if (tabs.length > 0) {
    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
  }
}

/* ==========================================================================
   ৩. ফোন নম্বর ক্লিপবোর্ড কপি ও টোস্ট নোটিফিকেশন (শিক্ষক ও কমিটি পেজ)
   ========================================================================== */
function handlePhoneClick(event, element) {
  const phone = element.getAttribute('data-phone');
  if (!phone) return;

  const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

  if (!isMobile) {
    event.preventDefault(); // পিসিতে ডায়াল অ্যাপ ওপেন বন্ধ করবে
    navigator.clipboard.writeText(phone).then(() => {
      showToast('📋 নম্বর কপি হয়েছে: ' + phone);
    }).catch(() => {
      showToast('📞 নম্বর: ' + phone);
    });
  }
  // মোবাইলে ডিফল্ট href="tel:..." কাজ করবে এবং ডায়াল প্যাডে নিয়ে যাবে
}
window.handlePhoneClick = handlePhoneClick;

function showToast(message) {
  const toast = document.getElementById('copyToast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 2800);
}
window.showToast = showToast;

/* ==========================================================================
   ৪. ভর্তি আবেদন ফর্ম সাবমিট হ্যান্ডলার (ভর্তি পেজ)
   ========================================================================== */
function handleAdmissionSubmit(e) {
  e.preventDefault();
  const studentNameInput = document.getElementById('studentNameBn');
  const admClassInput = document.getElementById('admClass');
  const phoneInput = document.getElementById('guardianPhone');

  const studentName = studentNameInput ? studentNameInput.value : '';
  const admClass = admClassInput ? admClassInput.value : '';
  const phone = phoneInput ? phoneInput.value : '';

  alert(
    `আলহামদুলিল্লাহ! "${studentName}"-এর "${admClass}"-এ ভর্তির প্রাথমিক আবেদন সফলভাবে গৃহীত হয়েছে।\n\nআমাদের ভর্তি শাখা হতে শীঘ্রই আপনার প্রদত্ত নম্বরে (${phone}) যোগাযোগ করা হবে। প্রয়োজনীয় কাগজপত্রসহ মাদ্রাসা অফিসে আসার অনুরোধ করা হলো।`
  );
  e.target.reset();
}
window.handleAdmissionSubmit = handleAdmissionSubmit;

/* ==========================================================================
   ৫. যোগাযোগ ফর্ম সাবমিট হ্যান্ডলার (যোগাযোগ পেজ)
   ========================================================================== */
function handleContactSubmit(e) {
  e.preventDefault();
  const nameInput = document.getElementById('senderName');
  const subjectInput = document.getElementById('msgSubject');

  const name = nameInput ? nameInput.value : '';
  const subject = subjectInput ? subjectInput.value : '';

  alert(`জাযাকাল্লাহু খাইরান, ${name}!\nআপনার "${subject}" বিষয়ক বার্তাটি সফলভাবে গৃহীত হয়েছে। মাদ্রাসা অফিস হতে শীঘ্রই আপনার সাথে যোগাযোগ করা হবে।`);
  e.target.reset();
}
window.handleContactSubmit = handleContactSubmit;

/* ==========================================================================
   ৬. স্মার্ট প্রি-ফেচিং (Instant Click Navigation on Hover/Touch)
   ========================================================================== */
function initLinkPrefetching() {
  const prefetchedUrls = new Set();

  function prefetchUrl(url) {
    if (!url || prefetchedUrls.has(url)) return;
    // শুধু একই ডোমেনের .html পেজগুলো প্রিক্যাশ হবে
    if (url.includes('.html') || (!url.includes('#') && !url.includes(':') && url !== 'javascript:void(0)')) {
      prefetchedUrls.add(url);
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.href = url;
      document.head.appendChild(link);
    }
  }

  // মেনু ও কার্ডের ইন্টারনাল লিংকে মাউস হোভার বা টাচ করলে তাৎক্ষণিক ব্যাকগ্রাউন্ডে ফেচ
  document.querySelectorAll('a[href$=".html"]').forEach((anchor) => {
    const href = anchor.getAttribute('href');
    if (href && !href.startsWith('http') && !href.startsWith('#')) {
      anchor.addEventListener('mouseenter', () => prefetchUrl(href), { passive: true });
      anchor.addEventListener('touchstart', () => prefetchUrl(href), { passive: true });
    }
  });
}

/* ==========================================================================
   ৭. ভাসমান সার্কুলার প্রগ্রেস স্ক্রল-টু-টপ বাটন
   ========================================================================== */
function initScrollToTop() {
  let btn = document.getElementById('scrollTopBtn');
  if (!btn) {
    btn = document.createElement('button');
    btn.id = 'scrollTopBtn';
    btn.type = 'button';
    btn.className = 'scroll-top-btn';
    btn.setAttribute('aria-label', 'উপরে যান');
    btn.innerHTML = `
      <svg class="progress-ring" width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
        <circle class="progress-ring__track" cx="22" cy="22" r="19" fill="none" stroke-width="3" />
        <circle class="progress-ring__bar" cx="22" cy="22" r="19" fill="none" stroke-width="3" />
      </svg>
      <svg class="scroll-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 19V5M5 12l7-7 7 7"/>
      </svg>
    `;
    document.body.appendChild(btn);

    btn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  const circle = btn.querySelector('.progress-ring__bar');
  const radius = circle ? circle.r.baseVal.value : 19;
  const circumference = 2 * Math.PI * radius;

  if (circle) {
    circle.style.strokeDasharray = `${circumference} ${circumference}`;
    circle.style.strokeDashoffset = `${circumference}`;
  }

  function updateProgress() {
    const scrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
    const scrollTotal = Math.max(
      document.body.scrollHeight,
      document.documentElement.scrollHeight,
      document.body.offsetHeight,
      document.documentElement.offsetHeight
    ) - window.innerHeight;

    // পেজের একদম ওপরে থাকলে (scrollY < 150px) বাটনটি অদৃশ্য থাকবে
    if (scrollY > 150) {
      btn.classList.add('is-visible');
    } else {
      btn.classList.remove('is-visible');
    }

    // স্ক্রল প্রগ্রেস অনুযায়ী (0% থেকে 100%) SVG প্রগ্রেস রিংটি বৃত্তাকারে পূর্ণ হবে
    if (circle && scrollTotal > 0) {
      const progress = Math.min(Math.max(scrollY / scrollTotal, 0), 1);
      const offset = circumference - (progress * circumference);
      circle.style.strokeDashoffset = offset;
    }
  }

  let scrollThrottle = false;
  window.addEventListener('scroll', () => {
    if (!scrollThrottle) {
      window.requestAnimationFrame(() => {
        updateProgress();
        scrollThrottle = false;
      });
      scrollThrottle = true;
    }
  }, { passive: true });

  window.addEventListener('resize', updateProgress, { passive: true });

  // প্রাথমিক অবস্থা লোড
  updateProgress();
}

/* ==========================================================================
   ৮. সার্ভিস ওয়ার্কার রেজিস্ট্রেশন (অফলাইন ক্যাশিং)
   ========================================================================== */
function initServiceWorker() {
  if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./assets/js/sw.js', { scope: './' }).catch(() => {
        navigator.serviceWorker.register('./assets/js/sw.js').catch(() => {
          // ফাইলে সরাসরি লোকাল ফাইল প্রোটোকল (file://) থাকলে সার্ভিস ওয়ার্কার স্কিপ হবে
        });
      });
    });
  }
}
