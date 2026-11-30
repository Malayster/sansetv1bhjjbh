/* Kasihku motion utilities: scroll reveals, awards strip loop. No dependencies. */
(function () {
	'use strict';

	var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var targets = document.querySelectorAll('.kk-reveal, .kk-timeline, .v5-reveal, .v5-wipe, .v5-stagger');

	// Reveal once when an element scrolls into view. Without IntersectionObserver, show everything.
	if (reduce || !('IntersectionObserver' in window)) {
		targets.forEach(function (el) { el.classList.add('is-in'); });
	} else {
		var io = new IntersectionObserver(function (entries) {
			entries.forEach(function (entry) {
				if (entry.isIntersecting) {
					entry.target.classList.add('is-in');
					io.unobserve(entry.target);
				}
			});
		}, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
		targets.forEach(function (el) { io.observe(el); });
	}

	// Centenary line ("69 tahun Menuju ke arah 100 tahun"): the server writes it for the current year in Malaysia;
	// if a cached page outlives New Year, this corrects it in the browser. From 2057 it shows the centenary line.
	var klYear = 0;
	try { klYear = Number(new Intl.DateTimeFormat('en-GB', { year: 'numeric', timeZone: 'Asia/Kuala_Lumpur' }).format(new Date())); } catch (e) { klYear = 0; }
	var cent = window.kkCentenary = function (year) {
		var n = year - 1957;
		return n < 100 ? { n: n, count: n + ' tahun', rest: 'menuju ke arah 100 tahun' } : { n: n, count: '100 tahun', rest: 'dan seterusnya' };
	};
	if (klYear) {
		document.querySelectorAll('[data-kk-centenary]').forEach(function (el) {
			if (String(klYear) === el.dataset.kkCentenary) { return; }
			var c = cent(klYear), b = el.querySelector('b'), rest = el.querySelector('.v5-since__rest');
			if (b) { b.textContent = c.count; }
			if (rest) { rest.textContent = c.rest; }
		});
		document.querySelectorAll('[data-kk-centenary-text]').forEach(function (el) {
			if (String(klYear) !== el.dataset.kkCentenaryText) { var c = cent(klYear); el.textContent = c.count + ' ' + c.rest; }
		});
	}

	// Numbers count up once when they scroll into view. The final figure is already in the HTML,
	// so without JS (or with reduced motion) visitors simply see it.
	var counters = document.querySelectorAll('.kk-count[data-to]');
	if (counters.length && !reduce && 'IntersectionObserver' in window) {
		var fmt = function (n) { return Math.round(n).toLocaleString('en-MY'); };
		var co = new IntersectionObserver(function (entries) {
			entries.forEach(function (entry) {
				if (!entry.isIntersecting) { return; }
				var el = entry.target, to = parseInt(el.dataset.to, 10) || 0, start = null, dur = 1400;
				co.unobserve(el);
				if (to < 10) { return; }
				var step = function (t) {
					if (start === null) { start = t; }
					var p = Math.min(1, (t - start) / dur);
					el.textContent = fmt(to * (1 - Math.pow(1 - p, 3))) + (el.dataset.suffix || '');
					if (p < 1) { requestAnimationFrame(step); }
				};
				requestAnimationFrame(step);
			});
		}, { threshold: 0.4 });
		counters.forEach(function (el) { co.observe(el); });
	}

	// Sliding timeline: arrow buttons move one card at a time; they disable at either end. Swipe and keyboard scroll work natively.
	document.querySelectorAll('[data-v5-tl]').forEach(function (tl) {
		var track = tl.querySelector('.v5-tl__track');
		var btns = tl.querySelectorAll('.v5-tl__btn');
		if (!track || !btns.length) { return; }
		var update = function () {
			var max = track.scrollWidth - track.clientWidth - 2;
			btns[0].disabled = track.scrollLeft <= 2;
			btns[1].disabled = track.scrollLeft >= max;
		};
		btns.forEach(function (b) {
			b.addEventListener('click', function () {
				var item = track.querySelector('.v5-tl__item');
				var step = item ? item.getBoundingClientRect().width + 13 : track.clientWidth * 0.8;
				track.scrollBy({ left: step * parseInt(b.dataset.dir, 10), behavior: reduce ? 'auto' : 'smooth' });
			});
		});
		track.addEventListener('scroll', function () { window.requestAnimationFrame(update); }, { passive: true });
		update();
	});

	// Crossfading photo slideshow (Careers hero). Each next photo loads one step ahead.
	// Pauses on hover, on keyboard focus, when off screen, and stays put with reduced motion.
	document.querySelectorAll('[data-v5-fade]').forEach(function (box) {
		var imgs = box.querySelectorAll('img');
		var cap = box.querySelector('[data-v5-fade-cap]');
		var btn = box.querySelector('[data-v5-fade-btn]');
		if (imgs.length < 2) { if (btn) { btn.hidden = true; } return; }
		var i = 0, timer = null, held = false, userPaused = reduce, visible = true;
		var load = function (img) { if (img && img.dataset.src) { img.src = img.dataset.src; img.removeAttribute('data-src'); } };
		var show = function (n) {
			var next = imgs[n];
			load(next);
			var swap = function () {
				imgs[i].classList.remove('is-on');
				next.classList.add('is-on');
				i = n;
				if (cap) { cap.textContent = next.dataset.cap || ''; }
				load(imgs[(n + 1) % imgs.length]);
			};
			if (next.complete && next.naturalWidth) { swap(); } else { next.addEventListener('load', swap, { once: true }); }
		};
		var run = function () {
			clearInterval(timer);
			timer = null;
			if (!userPaused && !held && visible) { timer = setInterval(function () { show((i + 1) % imgs.length); }, 3000); }
		};
		var setBtn = function () {
			if (!btn) { return; }
			btn.classList.toggle('is-paused', userPaused);
			btn.setAttribute('aria-label', userPaused ? btn.dataset.play : btn.dataset.pause);
		};
		if (btn) {
			btn.addEventListener('click', function () { userPaused = !userPaused; setBtn(); if (!userPaused) { show((i + 1) % imgs.length); } run(); });
		}
		box.addEventListener('focusin', function () { held = true; run(); });
		box.addEventListener('focusout', function () { held = false; run(); });
		if ('IntersectionObserver' in window) {
			new IntersectionObserver(function (e) { visible = e[0].isIntersecting; run(); }).observe(box);
		}
		if (!reduce) { load(imgs[1]); }
		setBtn();
		run();
	});

	// YouTube video tiles load the player only when tapped (no YouTube cookies or weight before that).
	document.querySelectorAll('[data-v5-yt]').forEach(function (b) {
		b.addEventListener('click', function () {
			var f = document.createElement('iframe');
			f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(b.dataset.v5Yt) + '?autoplay=1&rel=0';
			f.title = b.getAttribute('aria-label') || 'Video';
			f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
			f.allowFullscreen = true;
			b.replaceWith(f);
		});
	});

	// TikTok cards are plain links that open the video on TikTok in a new tab. (In-page TikTok players
	// show a black box in browsers that block third-party cookies, so we don't embed them.)

	// Header shrinks a little once the page scrolls, to give content more room.
	var header = document.querySelector('.kk-header');
	if (header) {
		var ticking = false;
		var setHeader = function () { header.classList.toggle('is-scrolled', window.scrollY > 40); ticking = false; };
		window.addEventListener('scroll', function () { if (!ticking) { ticking = true; window.requestAnimationFrame(setHeader); } }, { passive: true });
		setHeader();
	}

	// Shop filters start closed on phones so products show first.
	if (window.matchMedia('(max-width: 1023px)').matches) {
		document.querySelectorAll('.v5-shopnav[open]').forEach(function (d) { d.removeAttribute('open'); });
	}

	// Product page on phones: sticky Add to Cart appears once the main button scrolls away.
	var sticky = document.querySelector('[data-v5-stickycart]');
	var mainBtn = document.querySelector('.summary .single_add_to_cart_button');
	if (sticky && mainBtn && 'IntersectionObserver' in window) {
		new IntersectionObserver(function (entries) {
			sticky.hidden = entries[0].isIntersecting || entries[0].boundingClientRect.top > 0;
		}).observe(mainBtn);
		sticky.querySelector('[data-v5-stickycart-btn]').addEventListener('click', function () {
			var form = mainBtn.closest('form');
			var needsChoice = form && form.classList.contains('variations_form') && mainBtn.classList.contains('disabled');
			if (needsChoice) {
				form.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
			} else {
				mainBtn.click();
			}
		});
	}

	// Awards strip: on wide screens, duplicate the items so the CSS loop is seamless.
	// On phones it stays a normal strip the visitor swipes.
	if (!reduce && window.matchMedia('(min-width: 900px)').matches) {
		document.querySelectorAll('.kk-marquee').forEach(function (strip) {
			var track = strip.querySelector('.kk-marquee__track');
			if (!track || track.dataset.looped) { return; }
			Array.prototype.slice.call(track.children).forEach(function (item) {
				var copy = item.cloneNode(true);
				copy.setAttribute('aria-hidden', 'true');
				track.appendChild(copy);
			});
			track.dataset.looped = '1';
			strip.classList.add('is-looping');
		});
	}
})();
