(function () {
  var PASSWORD = '88888888';
  var SHEET_URL = ''; // Paste your Google Apps Script web app URL here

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

  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function at(ms, fn) {
    timers.push(setTimeout(fn, calm ? 0 : ms));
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
    typeText(invitationIntro, 'You are warmly invited to', 180, function () {
      at(1100, function () {
        typeText(invitationNames, "Suzy & Nelson's Wedding", 210);
      });
    });
  }

  // Instantly fill in the full invitation text (used when the typewriter
  // animation was interrupted by clearing the timers).
  function showFullInvitationCopy() {
    if (invitationIntro) invitationIntro.textContent = 'You are warmly invited to';
    if (invitationNames) invitationNames.textContent = "Suzy & Nelson's Wedding";
  }

  // fromRect (optional): the on-screen box of the sealed-page envelope the
  // guest just clicked. The stage envelope starts exactly there, so it is the
  // SAME envelope in the SAME place, then glides to the centre.
  function play(fromRect) {
    timers.forEach(clearTimeout);
    timers = [];

    // Snap everything to its starting state with no transitions.
    env.className = 'env reset';
    env.style.removeProperty('--fx');
    env.style.removeProperty('--fy');
    env.style.removeProperty('--fs');
    void env.offsetWidth; // Force reflow

    if (fromRect && fromRect.width) {
      env.className = 'env reset in'; // natural (centred) position
      void env.offsetWidth;
      var r = env.getBoundingClientRect();
      env.style.setProperty('--fs', fromRect.width / r.width);
      env.style.setProperty('--fx', (fromRect.left + fromRect.width / 2 - (r.left + r.width / 2)) + 'px');
      env.style.setProperty('--fy', (fromRect.top + fromRect.height / 2 - (r.top + r.height / 2)) + 'px');
      env.className = 'env reset flip'; // sit on top of the clicked envelope
      void env.offsetWidth;
      env.className = 'env flip';
    } else {
      env.className = 'env';
    }
    void env.offsetWidth;
    env.classList.remove('flip');
    env.classList.add('in'); // glide to the centre (or scale in on replay)

    // Flap opens while the envelope settles; the seal cracks as it lifts.
    at(750, function () {
      env.classList.add('open');
    });

    at(1000, function () {
      env.classList.add('seal-breaking');
    });

    // The card peeks out, then slides up and forward in one smooth motion.
    at(1500, function () {
      env.classList.add('rise');
    });

    // The card opens up...
    at(3000, function () {
      env.classList.add('unfold');
    });

    // ...and only then does the envelope behind it fade away.
    at(3800, function () {
      env.classList.add('done');
    });

    at(5100, function () {
      if (!$('rf').hidden) {
        $('fn').focus();
      }
    });

    if (replayBtn) replayBtn.hidden = false;
    if (backPhotosBtn) backPhotosBtn.hidden = false;
    if (lockBtn) lockBtn.hidden = false;
  }

  // STEP 1 -> STEP 2: Password Gate Submission
  $('gf').addEventListener('submit', function (e) {
    e.preventDefault();
    var val = $('pw').value.trim();

    if (val === PASSWORD) {
      $('err').textContent = '';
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
      void gate.offsetWidth; // Force reflow
      gate.classList.add('shake');
      setTimeout(function () {
        gate.classList.remove('shake');
      }, 500);
    }
  });

  // STEP 2 -> STEP 3: User clicks sealed envelope to view Photos Page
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
    // Measure the clicked envelope before anything on the page changes.
    var fromRect = (!sealed.hidden && miniEnvelope) ? miniEnvelope.getBoundingClientRect() : null;

    timers.forEach(clearTimeout);
    timers = [];
    showFullInvitationCopy();
    story.hidden = true;
    stage.hidden = false;
    play(fromRect);

    if (fromRect) {
      // Fade the rest of the sealed page away; the envelope itself stays.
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

  // Close X button on 3D envelope stage returns to Photos Page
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

  // STEP 3 -> STEP 4: User clicks shaking RSVP envelope to open Save The Date envelope
  var shakingRsvpBtn = $('shaking-rsvp-btn');
  if (shakingRsvpBtn) {
    shakingRsvpBtn.addEventListener('click', function () {
      openRsvpEnvelope();
    });
  }

  // Flap bow click in 3D envelope also plays if closed
  var bow = document.querySelector('.ribbon-bow');
  if (bow) {
    bow.addEventListener('click', function () {
      if (!env.classList.contains('open')) {
        play();
      }
    });
  }

  // Google Sheets Submission
  function send(payload) {
    if (!SHEET_URL) return Promise.resolve();
    return fetch(SHEET_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
  }

  $('rf').addEventListener('submit', function (e) {
    e.preventDefault();
  });

  // Confetti burst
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

  // RSVP Form Handler
  function rsvp(attending) {
    var fn = $('fn').value.trim();
    var ln = $('ln').value.trim();

    // Keep the guest-facing salutation polished even if a name was entered
    // in lowercase.
    fn = fn ? fn.charAt(0).toUpperCase() + fn.slice(1).toLowerCase() : '';
    $('fn').value = fn;

    if (!fn || !ln) {
      $('msg').textContent = 'Please enter both first and last name.';
      (fn ? $('ln') : $('fn')).focus();
      return;
    }

    $('msg').textContent = '';
    var buttons = [$('yes'), $('no')];
    buttons.forEach(function (btn) { btn.disabled = true; });
    $(attending).textContent = 'Sending…';

    send({ first: fn, last: ln, attending: attending })
      .then(function () {
        $('rf').hidden = true;
        var thanks = $('thanks');
        thanks.hidden = false;

        if (attending === 'yes') {
          $('thanks-head').textContent = 'Thank You, ' + fn;
          $('thanks-text').textContent = 'We are so excited to celebrate our wedding with you.';
          triggerConfetti();
        } else {
          $('thanks-head').textContent = 'We will miss you at our celebration!';
          $('thanks-text').textContent = 'Thanks for letting us know.';
        }
      })
      .catch(function () {
        $('msg').textContent = 'Sorry, that didn’t send. Please try again.';
        buttons.forEach(function (btn) { btn.disabled = false; });
        $('yes').textContent = 'Joyfully accept';
        $('no').textContent = 'Regretfully decline';
      });
  }

  $('yes').addEventListener('click', function () { rsvp('yes'); });
  $('no').addEventListener('click', function () { rsvp('no'); });

  // Replay
  function resetAndPlay() {
    $('rf').reset();
    $('rf').hidden = false;
    $('thanks').hidden = true;
    $('msg').textContent = '';
    $('yes').disabled = false;
    $('no').disabled = false;
    $('yes').textContent = 'Joyfully accept';
    $('no').textContent = 'Regretfully decline';
    play();
  }

  if (replayBtn) replayBtn.addEventListener('click', resetAndPlay);

  // Back to Photos Page
  if (backPhotosBtn) backPhotosBtn.addEventListener('click', showStory);

  // Lock / Back to Gate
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
    replayBtn.hidden = true;
    backPhotosBtn.hidden = true;
    lockBtn.hidden = true;
    closeLightbox();
    $('pw').focus();
  });

  // Stage replay button (top-left, next to the X)
  $('stage-replay-btn').addEventListener('click', function () {
    resetAndPlay();
  });

  // Photo lightbox: click a photo to enlarge, X / Esc / backdrop to close
  var lightbox = $('lightbox');
  var lbBody = $('lightbox-body');
  var lbClose = $('lightbox-close');
  var lbLastFocus = null;

  function openLightbox(card) {
    lbLastFocus = document.activeElement;
    lightbox.classList.remove('gallery-open');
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
    lightbox.classList.remove('gallery-open');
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

  // Cookie's portrait uses the supplied photo; open the uncropped image so
  // guests can read the speech bubble as well as see Cookie clearly.
  var cookiePortrait = document.querySelector('.cookie-portrait');
  function openCookieLightbox() {
    lbLastFocus = document.activeElement;
    lightbox.classList.remove('gallery-open');
    lbBody.innerHTML = '<img class="cookie-lightbox-image" src="images/cookie_with_caption.jpeg" alt="Cookie saying: My pawrents are getting married! I hope you can attend!">';
    lightbox.hidden = false;
    lbClose.focus();
  }
  if (cookiePortrait) {
    cookiePortrait.addEventListener('click', openCookieLightbox);
    cookiePortrait.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openCookieLightbox();
      }
    });
  }

  var couplePortrait = document.querySelector('.couple-portrait');
  function openCoupleLightbox() {
    lbLastFocus = document.activeElement;
    lightbox.classList.add('gallery-open');
    lbBody.innerHTML = '<div class="couple-lightbox-gallery"><img src="images/suzy_w_ring.JPG" alt="Suzy showing her engagement ring"><img src="images/stare_on_stairs.JPG" alt="Suzy and Nelson together on the stairs"><img src="images/heart_photo.JPG" alt="Suzy and Nelson beneath a heart-shaped arch"></div>';
    var gallery = lbBody.querySelector('.couple-lightbox-gallery');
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
    couplePortrait.addEventListener('click', openCoupleLightbox);
    couplePortrait.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openCoupleLightbox();
      }
    });
  }

  lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox || e.target === lbBody || e.target.classList.contains('lightbox-inner')) closeLightbox();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeLightbox();
  });

  // Countdown to Sept 11, 2027, 4:00 PM Vancouver time (PDT, UTC-7)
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

})();
