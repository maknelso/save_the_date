(function () {
  var PASSWORD = '88888888';
  var SHEET_URL = 'https://script.google.com/macros/s/AKfycbyyy6byRJm3VfejmNPc5bF_azsSQH3pEawjbQ82xaxbkOFBbLaDOs-J3X8D6dw6dKbeCg/exec';

  var $ = function (id) {
    return document.getElementById(id);
  };

  var gate = $('gate');
  var sealed = $('sealed');
  var story = $('story');
  var stage = $('stage');
  var pageBody = document.body;
  var env = $('env');
  var replayBtn = $('replay');
  var backPhotosBtn = $('back-photos-btn');
  var lockBtn = $('lock-btn');
  var closeStageBtn = $('close-stage-btn');
  var invitationIntro = $('invitation-intro');
  var invitationNames = $('invitation-names');
  var miniEnvelope = document.querySelector('.env-mini');
  var timers = [];

  var inviteCode = (new URLSearchParams(window.location.search).get('code') || '').trim();
  var householdData = null;
  var householdPromise = null;

  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function at(ms, fn) {
    timers.push(setTimeout(fn, calm ? 0 : ms));
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, function (m) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m];
    });
  }

  function formatNameCase(str) {
    var s = String(str || '').trim();
    if (!s) return '';
    return s.split(/\s+/).map(function (part) {
      return part.charAt(0).toUpperCase() + part.slice(1);
    }).join(' ');
  }

  function loadHousehold() {
    var loadingEl = $('guest-loading');
    var submitBtn = $('submit-rsvp');

    if (!inviteCode) {
      $('msg').textContent = 'Please open this page using your personal invitation link.';
      if (submitBtn) submitBtn.disabled = true;
      return Promise.resolve(null);
    }

    if (!SHEET_URL) {
      $('msg').textContent = 'RSVP endpoint is not configured yet.';
      if (submitBtn) submitBtn.disabled = true;
      return Promise.resolve(null);
    }

    if (householdPromise) return householdPromise;

    if (loadingEl) loadingEl.hidden = false;
    if (submitBtn) submitBtn.disabled = true;

    householdPromise = fetch(SHEET_URL + '?code=' + encodeURIComponent(inviteCode))
      .then(function (res) {
        if (!res.ok) throw new Error('Network error');
        return res.json();
      })
      .then(function (data) {
        if (loadingEl) loadingEl.hidden = true;
        if (!data || data.error || !Array.isArray(data.guests) || data.guests.length === 0) {
          $('msg').textContent = 'We could not find that invitation code. Please check your link.';
          return null;
        }
        householdData = data;
        $('msg').textContent = '';
        renderGuestRows(data.guests);
        var inquiryEl = $('inquiry-msg');
        if (inquiryEl) inquiryEl.value = String(data.inquiry_msg || '').slice(0, 30);
        if (submitBtn) submitBtn.disabled = false;
        return data;
      })
      .catch(function () {
        if (loadingEl) loadingEl.hidden = true;
        householdPromise = null;
        $('msg').textContent = 'Could not load guest list. Please refresh and try again.';
        return null;
      });

    return householdPromise;
  }

  function renderGuestRows(guests) {
    var container = $('guest-rows');
    if (!container) return;
    container.innerHTML = '';

    guests.forEach(function (g, idx) {
      var displayFirst = g.custom_fname || g.first_name;
      var displayLast = g.custom_lname || g.last_name;
      var row = document.createElement('div');
      row.className = 'guest-row';
      row.innerHTML =
        '<input type="text" class="g-first" placeholder="First name" aria-label="Guest ' + (idx + 1) + ' first name" value="' + escapeHtml(displayFirst) + '">' +
        '<input type="text" class="g-last" placeholder="Last name" aria-label="Guest ' + (idx + 1) + ' last name" value="' + escapeHtml(displayLast) + '">' +
        '<div class="toggle-pill" role="radiogroup" aria-label="Response for ' + escapeHtml(displayFirst || ('Guest ' + (idx + 1))) + '">' +
          '<input type="radio" id="yes-' + idx + '" name="attending-' + idx + '" value="yes">' +
          '<label for="yes-' + idx + '" title="Joyfully accept">Joyfully Accept</label>' +
          '<input type="radio" id="no-' + idx + '" name="attending-' + idx + '" value="no">' +
          '<label for="no-' + idx + '" title="Regretfully decline">Regretfully Decline</label>' +
        '</div>';
      container.appendChild(row);
    });
  }

  loadHousehold();

  // Keep #pw as a non-credential text input so password managers/Chrome do not pop up autofill
  var pwInput = $('pw');
  if (pwInput) {
    pwInput.setAttribute('type', 'text');
    pwInput.setAttribute('name', 'invite-passcode');
    pwInput.setAttribute('autocomplete', 'off');
    pwInput.setAttribute('data-form-type', 'other');
  }

  function typeText(element, text, delay, done) {
    if (!element) return;
    element.textContent = '';
    var index = 0;
    function addCharacter() {
      element.textContent += text.charAt(index++);
      if (index < text.length) {
        at(delay, addCharacter);
      } else if (done) {
        done();
      }
    }
    addCharacter();
  }

  function revealInvitationCopy() {
    typeText(invitationIntro, 'Save the Date', 180, function () {
      at(700, function () {
        typeText(invitationNames, "Suzy & Nelson's Wedding", 210);
      });
    });
  }

  function showFullInvitationCopy() {
    if (invitationIntro) invitationIntro.textContent = 'Save the Date';
    if (invitationNames) invitationNames.textContent = "Suzy & Nelson's Wedding";
  }

  function play(fromRect) {
    timers.forEach(clearTimeout);
    timers = [];

    env.className = 'env reset';
    env.style.removeProperty('--fx');
    env.style.removeProperty('--fy');
    env.style.removeProperty('--fs');
    void env.offsetWidth;

    if (fromRect && fromRect.width) {
      env.className = 'env reset in';
      void env.offsetWidth;
      var r = env.getBoundingClientRect();
      env.style.setProperty('--fs', fromRect.width / r.width);
      env.style.setProperty('--fx', (fromRect.left + fromRect.width / 2 - (r.left + r.width / 2)) + 'px');
      env.style.setProperty('--fy', (fromRect.top + fromRect.height / 2 - (r.top + r.height / 2)) + 'px');
      env.className = 'env reset flip';
      void env.offsetWidth;
      env.className = 'env flip';
    } else {
      env.className = 'env';
    }
    void env.offsetWidth;
    env.classList.remove('flip');
    env.classList.add('in');

    at(750, function () {
      env.classList.add('open');
    });

    at(1000, function () {
      env.classList.add('seal-breaking');
    });

    at(1500, function () {
      env.classList.add('rise');
    });

    at(3000, function () {
      env.classList.add('unfold');
    });

    at(3800, function () {
      env.classList.add('done');
    });

    at(5100, function () {
      if (!$('rf').hidden) {
        var firstToggle = document.querySelector('#guest-rows input[type="radio"]');
        if (firstToggle) firstToggle.focus();
      }
    });

    if (replayBtn) replayBtn.hidden = false;
    if (backPhotosBtn) backPhotosBtn.hidden = false;
    if (lockBtn) lockBtn.hidden = false;
  }

  $('gf').addEventListener('submit', function (e) {
    e.preventDefault();
    var val = $('pw').value.trim();

    if (val === PASSWORD) {
      $('err').textContent = '';
      if (!householdData) loadHousehold();
      gate.classList.add('leave');
      setTimeout(function () {
        gate.hidden = true;
        pageBody.classList.add('has-wallpaper');
        sealed.hidden = false;
        revealInvitationCopy();
      }, calm ? 0 : 700);
    } else {
      $('err').textContent = 'That password isn’t right. Please try again.';
      gate.classList.remove('shake');
      void gate.offsetWidth;
      gate.classList.add('shake');
      setTimeout(function () {
        gate.classList.remove('shake');
      }, 500);
    }
  });

  function showStory(animateArrival) {
    timers.forEach(clearTimeout);
    timers = [];
    env.className = 'env';
    if (miniEnvelope) miniEnvelope.classList.remove('is-opening', 'card-rising');

    sealed.classList.remove('sealed-leaving');
    sealed.hidden = true;
    stage.hidden = true;
    story.classList.remove('is-arriving');
    story.hidden = false;
    if (animateArrival) {
      void story.offsetWidth;
      story.classList.add('is-arriving');
    }
    if (replayBtn) replayBtn.hidden = true;
    if (backPhotosBtn) backPhotosBtn.hidden = true;
    if (lockBtn) lockBtn.hidden = false;
  }

  function openRsvpEnvelope() {
    var fromRect = (!sealed.hidden && miniEnvelope) ? miniEnvelope.getBoundingClientRect() : null;

    timers.forEach(clearTimeout);
    timers = [];
    showFullInvitationCopy();
    story.hidden = true;
    stage.hidden = false;
    play(fromRect);

    if (fromRect) {
      sealed.classList.add('sealed-leaving');
      at(700, function () {
        sealed.hidden = true;
        sealed.classList.remove('sealed-leaving');
      });
    } else {
      sealed.hidden = true;
    }
  }

  var openSealedBtn = $('open-sealed-btn');
  if (openSealedBtn) openSealedBtn.addEventListener('click', openRsvpEnvelope);

  var envelopePreview = $('envelope-preview');
  if (envelopePreview) envelopePreview.addEventListener('click', openRsvpEnvelope);

  if (closeStageBtn) {
    closeStageBtn.addEventListener('click', function () {
      timers.forEach(clearTimeout);
      timers = [];
      showFullInvitationCopy();
      env.className = 'env';
      stage.hidden = true;
      story.hidden = true;
      sealed.classList.remove('sealed-leaving');
      sealed.hidden = false;
    });
  }

  var shakingRsvpBtn = $('shaking-rsvp-btn');
  if (shakingRsvpBtn) {
    shakingRsvpBtn.addEventListener('click', function () {
      openRsvpEnvelope();
    });
  }

  var bow = document.querySelector('.ribbon-bow');
  if (bow) {
    bow.addEventListener('click', function () {
      if (!env.classList.contains('open')) {
        play();
      }
    });
  }

  function send(payload) {
    if (!SHEET_URL) return Promise.resolve();
    return fetch(SHEET_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
  }

  function triggerConfetti() {
    var colors = ['#A81B54', '#D24D85', '#A679AD', '#D47053', '#F5B8CB'];
    var container = document.querySelector('.envelope-container') || stage;
    for (var i = 0; i < 28; i++) {
      var dot = document.createElement('div');
      dot.style.position = 'absolute';
      dot.style.width = (Math.random() * 8 + 4) + 'px';
      dot.style.height = dot.style.width;
      dot.style.borderRadius = '50%';
      dot.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      dot.style.left = (Math.random() * 80 + 10) + '%';
      dot.style.top = (Math.random() * 30 + 10) + '%';
      dot.style.pointerEvents = 'none';
      dot.style.zIndex = '30';
      dot.style.transition = 'transform 2s ease-out, opacity 2s ease-out';
      container.appendChild(dot);

      (function (d) {
        requestAnimationFrame(function () {
          var x = (Math.random() * 120 - 60);
          var y = (Math.random() * 180 + 60);
          d.style.transform = 'translate(' + x + 'px, ' + y + 'px) rotate(' + (Math.random() * 360) + 'deg)';
          d.style.opacity = '0';
        });
        setTimeout(function () {
          if (d.parentNode) d.parentNode.removeChild(d);
        }, 2200);
      })(dot);
    }
  }

  $('rf').addEventListener('submit', function (e) {
    e.preventDefault();
    var rows = document.querySelectorAll('.guest-row');
    if (!rows.length) {
      $('msg').textContent = 'No guest entries loaded. Please refresh your invitation link.';
      return;
    }

    var responses = [];
    for (var i = 0; i < rows.length; i++) {
      var firstInput = rows[i].querySelector('.g-first');
      var lastInput = rows[i].querySelector('.g-last');
      var fn = formatNameCase(firstInput.value);
      var ln = formatNameCase(lastInput.value);
      firstInput.value = fn;
      lastInput.value = ln;

      var checked = rows[i].querySelector('input[type="radio"]:checked');

      if (!fn || !ln) {
        $('msg').textContent = 'Please enter both first and last name for guest #' + (i + 1) + '.';
        (fn ? lastInput : firstInput).focus();
        return;
      }

      if (!checked) {
        $('msg').textContent = 'Please select Accept or Decline for ' + fn + '.';
        rows[i].querySelector('input[value="yes"]').focus();
        return;
      }

      responses.push({
        first_name: fn,
        last_name: ln,
        attending: checked.value
      });
    }

    var inquiryInput = $('inquiry-msg');
    var inquiryMsg = inquiryInput ? inquiryInput.value.trim().slice(0, 30) : '';

    $('msg').textContent = '';
    var submitBtn = $('submit-rsvp');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';

    send({
      code: inviteCode,
      label: householdData ? householdData.label : '',
      inquiry_msg: inquiryMsg,
      responses: responses
    })
      .then(function () {
        $('rf').hidden = true;
        var thanks = $('thanks');
        thanks.hidden = false;

        var acceptedGuests = responses.filter(function (r) { return r.attending === 'yes'; });
        if (acceptedGuests.length > 0) {
          var namesList = acceptedGuests.map(function (r) { return r.first_name; });
          var greetingName = namesList.length === 1
            ? namesList[0]
            : namesList.slice(0, -1).join(', ') + ' & ' + namesList[namesList.length - 1];
          $('thanks-head').textContent = 'Thank You, ' + greetingName;
          $('thanks-text').textContent = 'We are so excited to celebrate our wedding with you.';
          triggerConfetti();
        } else {
          $('thanks-head').textContent = 'We will miss you at our celebration!';
          $('thanks-text').textContent = 'Thanks for letting us know.';
        }
      })
      .catch(function () {
        $('msg').textContent = 'Sorry, that didn’t send. Please try again.';
        submitBtn.disabled = false;
        submitBtn.textContent = 'SUBMIT';
      });
  });

  function resetAndPlay() {
    $('rf').hidden = false;
    $('thanks').hidden = true;
    $('msg').textContent = '';
    var submitBtn = $('submit-rsvp');
    if (submitBtn) {
      submitBtn.disabled = !householdData;
      submitBtn.textContent = 'SUBMIT';
    }
    if (householdData && householdData.guests) {
      renderGuestRows(householdData.guests);
    }
    var inquiryEl = $('inquiry-msg');
    if (inquiryEl) {
      inquiryEl.value = householdData ? String(householdData.inquiry_msg || '').slice(0, 30) : '';
    }
    play();
  }

  if (replayBtn) replayBtn.addEventListener('click', resetAndPlay);
  if (backPhotosBtn) backPhotosBtn.addEventListener('click', showStory);

  if (lockBtn) lockBtn.addEventListener('click', function () {
    timers.forEach(clearTimeout);
    timers = [];
    env.className = 'env';
    stage.hidden = true;
    story.hidden = true;
    sealed.classList.remove('sealed-leaving');
    sealed.hidden = true;
    pageBody.classList.remove('has-wallpaper');
    gate.hidden = false;
    gate.classList.remove('leave');
    $('pw').value = '';
    $('err').textContent = '';
    if (replayBtn) replayBtn.hidden = true;
    if (backPhotosBtn) backPhotosBtn.hidden = true;
    if (lockBtn) lockBtn.hidden = true;
    closeLightbox();
    $('pw').focus();
  });

  $('stage-replay-btn').addEventListener('click', function () {
    resetAndPlay();
  });

  var lightbox = $('lightbox');
  var lbBody = $('lightbox-body');
  var lbClose = $('lightbox-close');
  var lbLastFocus = null;

  function openLightbox(card) {
    lbLastFocus = document.activeElement;
    lightbox.classList.remove('gallery-open', 'cookie-gallery-open');
    var clone = card.cloneNode(true);
    clone.removeAttribute('role');
    clone.removeAttribute('tabindex');
    clone.removeAttribute('aria-label');
    lbBody.innerHTML = '';
    lbBody.appendChild(clone);
    lightbox.hidden = false;
    lbClose.focus();
  }

  function closeLightbox() {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    lightbox.classList.remove('gallery-open', 'cookie-gallery-open');
    lbBody.innerHTML = '';
    if (lbLastFocus && lbLastFocus.focus) lbLastFocus.focus();
  }

  document.querySelectorAll('.photo-card').forEach(function (card) {
    var cap = card.querySelector('.photo-caption');
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', 'Enlarge photo' + (cap ? ': ' + cap.textContent : ''));
    card.addEventListener('click', function () { openLightbox(card); });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(card);
      }
    });
  });

  var cookiePortrait = document.querySelector('.cookie-portrait');
  function openCookieLightbox(startIndex) {
    lbLastFocus = document.activeElement;
    lightbox.classList.remove('gallery-open');
    lightbox.classList.add('cookie-gallery-open');
    lbBody.innerHTML =
      '<div class="cookie-lightbox-gallery">' +
        '<img src="images/cookie_fantuan.jpg" alt="Cookie saying: A special message from your local FanTuan delivery cat">' +
        '<img src="images/cookie_tux.jpg" alt="Cookie saying: My humans are getting MARRIED!!! I hope you can attend ~">' +
      '</div>';
    var gallery = lbBody.querySelector('.cookie-lightbox-gallery');
    if (typeof startIndex === 'number') gallery.className = 'cookie-lightbox-gallery focus-' + startIndex;
    gallery.querySelectorAll('img').forEach(function (image, index) {
      image.addEventListener('mouseenter', function () {
        gallery.className = 'cookie-lightbox-gallery focus-' + index;
      });
    });
    gallery.addEventListener('mouseleave', function () {
      gallery.className = 'cookie-lightbox-gallery';
    });
    lightbox.hidden = false;
    lbClose.focus();
  }
  if (cookiePortrait) {
    cookiePortrait.addEventListener('click', function (e) {
      var imgs = Array.prototype.slice.call(cookiePortrait.querySelectorAll('img'));
      var hit = e.target.closest ? e.target.closest('img') : null;
      var idx = hit ? imgs.indexOf(hit) : -1;
      openCookieLightbox(idx >= 0 ? idx : undefined);
    });
    cookiePortrait.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openCookieLightbox();
      }
    });
  }

  var couplePortrait = document.querySelector('.couple-portrait');
  function openCoupleLightbox(startIndex) {
    lbLastFocus = document.activeElement;
    lightbox.classList.remove('cookie-gallery-open');
    lightbox.classList.add('gallery-open');
    lbBody.innerHTML = '<div class="couple-lightbox-gallery"><img src="images/pic1.JPG" alt="Suzy and Nelson walking hand in hand in front of the mountains"><img src="images/pic2.JPG" alt="Suzy and Nelson holding hands on a swing"><img src="images/pic3.JPG" alt="Suzy and Nelson sitting together at a table"></div>';
    var gallery = lbBody.querySelector('.couple-lightbox-gallery');
    if (typeof startIndex === 'number') gallery.className = 'couple-lightbox-gallery focus-' + startIndex;
    gallery.querySelectorAll('img').forEach(function (image, index) {
      image.addEventListener('mouseenter', function () {
        gallery.className = 'couple-lightbox-gallery focus-' + index;
      });
    });
    gallery.addEventListener('mouseleave', function () {
      gallery.className = 'couple-lightbox-gallery';
    });
    lightbox.hidden = false;
    lbClose.focus();
  }
  if (couplePortrait) {
    couplePortrait.addEventListener('click', function (e) {
      var imgs = Array.prototype.slice.call(couplePortrait.querySelectorAll('img'));
      var hit = e.target.closest ? e.target.closest('img') : null;
      var idx = hit ? imgs.indexOf(hit) : -1;
      openCoupleLightbox(idx >= 0 ? idx : undefined);
    });
    couplePortrait.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openCoupleLightbox();
      }
    });
  }

  document.querySelectorAll('.couple-photo-stack img').forEach(function (img, idx) {
    img.addEventListener('click', function (e) {
      e.stopPropagation();
      openCoupleLightbox(idx);
    });
  });

  document.querySelectorAll('.cookie-photo-stack img').forEach(function (img, idx) {
    img.addEventListener('click', function (e) {
      e.stopPropagation();
      openCookieLightbox(idx);
    });
  });

  var coupleStack = document.querySelector('.couple-photo-stack');
  if (coupleStack) {
    coupleStack.querySelectorAll('img').forEach(function (image, index) {
      image.addEventListener('mouseenter', function () {
        coupleStack.className = 'couple-photo-stack focus-' + index;
      });
    });
    coupleStack.addEventListener('mouseleave', function () {
      coupleStack.className = 'couple-photo-stack';
    });
  }

  var cookieStack = document.querySelector('.cookie-photo-stack');
  if (cookieStack) {
    cookieStack.querySelectorAll('img').forEach(function (image, index) {
      image.addEventListener('mouseenter', function () {
        cookieStack.className = 'cookie-photo-stack focus-' + index;
      });
    });
    cookieStack.addEventListener('mouseleave', function () {
      cookieStack.className = 'cookie-photo-stack';
    });
  }

  lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox || e.target === lbBody || e.target.classList.contains('lightbox-inner')) closeLightbox();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeLightbox();
  });

  var WEDDING = new Date('2027-09-11T16:00:00-07:00');
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function tickCountdown() {
    var ms = WEDDING.getTime() - Date.now();
    var mins = ms > 0 ? Math.floor(ms / 60000) : 0;
    $('cd-d').textContent = pad(Math.floor(mins / 1440));
    $('cd-h').textContent = pad(Math.floor((mins % 1440) / 60));
    $('cd-m').textContent = pad(mins % 60);
  }
  tickCountdown();
  setInterval(tickCountdown, 1000);

  var bgAudio = new Audio('audio/i-guess-im-in-love.mp3');
  bgAudio.preload = 'none';
  bgAudio.loop = true;
  bgAudio.volume = 0.4;

  var soundBtn = $('sound-toggle');

  function syncSoundButtonPosition() {
    if (!soundBtn) return;
    var isStageVisible = stage && !stage.hidden;
    var isSealedVisible = sealed && !sealed.hidden;
    var sealedCard = sealed ? sealed.querySelector('.sealed-card') : null;

    pageBody.classList.toggle('sound-on-stage', Boolean(isStageVisible));
    pageBody.classList.toggle('sound-on-sealed', Boolean(!isStageVisible && isSealedVisible));
    pageBody.classList.toggle('sound-on-gate', Boolean(!isStageVisible && !isSealedVisible));

    if (isStageVisible && stage && soundBtn.parentElement !== stage) {
      stage.appendChild(soundBtn);
    } else if (!isStageVisible && isSealedVisible && sealedCard && soundBtn.parentElement !== sealedCard) {
      sealedCard.appendChild(soundBtn);
    } else if (!isStageVisible && !isSealedVisible && gate && soundBtn.parentElement !== gate) {
      gate.appendChild(soundBtn);
    }
  }

  syncSoundButtonPosition();
  if (stage) {
    new MutationObserver(syncSoundButtonPosition).observe(stage, {
      attributes: true,
      attributeFilter: ['hidden']
    });
  }
  if (sealed) {
    new MutationObserver(syncSoundButtonPosition).observe(sealed, {
      attributes: true,
      attributeFilter: ['hidden']
    });
  }
  if (gate) {
    new MutationObserver(syncSoundButtonPosition).observe(gate, {
      attributes: true,
      attributeFilter: ['hidden']
    });
  }

  bgAudio.addEventListener('error', function () {
    console.warn('Audio failed to load. Check path:', bgAudio.currentSrc || bgAudio.src);
    if (soundBtn) soundBtn.title = 'Audio file not found (check path/filename)';
  });

  if (soundBtn) {
    soundBtn.addEventListener('click', function () {
      if (bgAudio.paused) {
        bgAudio.play().then(function () {
          soundBtn.textContent = '🔊';
          soundBtn.setAttribute('aria-pressed', 'true');
          soundBtn.setAttribute('aria-label', 'Mute background music');
        }).catch(function (err) {
          console.warn('Playback blocked or failed:', err);
          soundBtn.textContent = '⚠️';
        });
      } else {
        bgAudio.pause();
        soundBtn.textContent = '🔇';
        soundBtn.setAttribute('aria-pressed', 'false');
        soundBtn.setAttribute('aria-label', 'Play background music');
      }
    });
  }
})();
