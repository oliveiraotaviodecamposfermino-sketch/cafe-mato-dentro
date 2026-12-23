(() => {
  'use strict';

  const WA_NUMBER = '5519000000000';
  const STORAGE_KEY = 'cafe_mato_dentro_pedido_v1';
  const DAY_MS_INTERVAL = 60000;

  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------
   * 1. Menu mobile acessível
   * ------------------------------------------------ */
  const nav = document.querySelector('nav');
  const menuBtn = nav ? nav.querySelector('.menu') : null;

  const setMenuOpen = isOpen => {
    if (!nav || !menuBtn) return;
    nav.classList.toggle('aberto', isOpen);
    menuBtn.setAttribute('aria-expanded', String(isOpen));
    menuBtn.textContent = isOpen ? 'Fechar' : 'Menu';
  };

  if (nav && menuBtn) {
    root.classList.add('menu-js');
    menuBtn.addEventListener('click', () => setMenuOpen(!nav.classList.contains('aberto')));
    document.addEventListener('click', e => {
      if (!nav.contains(e.target) || e.target.closest('.links a')) setMenuOpen(false);
    });
  }

  /* ------------------------------------------------
   * 2. Barra de progresso de leitura + Parallax sutil
   * ------------------------------------------------ */
  const progressBar = document.getElementById('scrollProgress');
  const parallaxImgs = Array.from(document.querySelectorAll('[data-parallax]'));
  let isScrollTicking = false;

  const updateScrollEffects = () => {
    const scrollTop = window.scrollY || root.scrollTop;
    const maxScroll = root.scrollHeight - window.innerHeight;
    if (progressBar && maxScroll > 0) {
      const progress = Math.min(1, Math.max(0, scrollTop / maxScroll));
      progressBar.style.transform = `scaleX(${progress})`;
    }

    if (!reducedMotion && parallaxImgs.length) {
      const viewportHeight = window.innerHeight;
      parallaxImgs.forEach(img => {
        const rect = img.parentElement.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > viewportHeight) return;
        const speed = parseFloat(img.dataset.parallax) || 0.1;
        const offset = ((rect.top + rect.height / 2) - viewportHeight / 2) * speed;
        img.style.transform = `scale(1.08) translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
    }
    isScrollTicking = false;
  };

  window.addEventListener('scroll', () => {
    if (!isScrollTicking) {
      window.requestAnimationFrame(updateScrollEffects);
      isScrollTicking = true;
    }
  }, { passive: true });
  updateScrollEffects();

  /* ------------------------------------------------
   * 3. Scroll Spy + Reveal + Contadores + Botão WhatsApp
   * ------------------------------------------------ */
  if ('IntersectionObserver' in window) {
    root.classList.add('js');

    // Revelação suave de seções e cards
    const revealObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visivel');
        revealObs.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('[data-reveal]').forEach(el => revealObs.observe(el));

    // Scroll spy nas seções do menu
    const navLinks = new Map();
    document.querySelectorAll('[data-nav-link]').forEach(a => navLinks.set(a.dataset.navLink, a));
    const spyObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => link.classList.remove('ativo'));
        const active = navLinks.get(entry.target.id);
        if (active) active.classList.add('ativo');
      });
    }, { rootMargin: '-35% 0px -55% 0px' });

    ['servicos', 'sobre', 'diferenciais', 'horarios', 'rodape'].forEach(id => {
      const section = document.getElementById(id);
      if (section) spyObs.observe(section);
    });

    // Contadores progressivos (ex.: 11 mil+, 2 mil+)
    const countEls = document.querySelectorAll('[data-count-to]');
    if (!reducedMotion && countEls.length) {
      const countObs = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseInt(el.dataset.countTo, 10);
          const suffix = el.dataset.countSuffix || '';
          const duration = 900;
          const start = performance.now();

          const step = now => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = `${Math.round(eased * target)}${suffix}`;
            if (p < 1) window.requestAnimationFrame(step);
          };
          window.requestAnimationFrame(step);
          countObs.unobserve(el);
        });
      }, { threshold: 0.5 });
      countEls.forEach(el => countObs.observe(el));
    }

    // Esconder botão flutuante do WhatsApp perto dos CTAs principais e rodapé
    const floatingZap = document.querySelector('.zap');
    if (floatingZap) {
      const visibleTargets = new Set();
      const hideZapObs = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) visibleTargets.add(entry.target);
          else visibleTargets.delete(entry.target);
        });
        floatingZap.classList.toggle('oculto', visibleTargets.size > 0);
      });
      document
        .querySelectorAll('.acao, .pillars-cta, .sec-final .btn-pill, footer')
        .forEach(el => hideZapObs.observe(el));
    }
  }

  /* ------------------------------------------------
   * 4. Guia Interativo "Como você prepara seu café?"
   * ------------------------------------------------ */
  const BREW_DATA = {
    coador: {
      product: 'moido',
      badge: 'Ideal para o preparo rápido',
      grind: 'Coador (pano/papel)',
      title: 'Indicado: Café Moído (No. 02)',
      text: 'Use 1 colher de sopa cheia para cada 100 ml de água quente (sem ferver) e despeje devagar para realçar o aroma da serra.'
    },
    prensa: {
      product: 'moido',
      badge: 'Ideal para o preparo rápido',
      grind: 'Prensa Francesa',
      title: 'Indicado: Café Moído para Prensa (No. 02)',
      text: 'Deixe em infusão por cerca de 4 minutos antes de baixar o êmbolo: entrega corpo aveludado e acidez equilibrada.'
    },
    cafeteira: {
      product: 'moido',
      badge: 'Ideal para o preparo rápido',
      grind: 'Cafeteira',
      title: 'Indicado: Café Moído para Cafeteira (No. 02)',
      text: 'Praticidade no dia a dia mantendo o cheiro marcante dos cafezais acima de 800 metros em Caconde.'
    },
    moedor: {
      product: 'graos',
      badge: 'Aroma na hora',
      grind: null,
      title: 'Indicado: Café em Grãos (No. 01)',
      text: 'Moa somente o que vai passar na hora para preservar os óleos aromáticos e ajustar a granulometria ao seu método.'
    },
    evento: {
      product: 'atacado',
      badge: 'Ideal para volume',
      grind: null,
      title: 'Indicado: Festa ou Loja (No. 03)',
      text: 'Combine o volume ideal para presentes, eventos, mercados ou cafeterias diretamente com a nossa família.'
    }
  };

  let activeBrewKey = 'coador';
  const brewPills = document.querySelectorAll('.brew-pill');
  const brewTipBox = document.getElementById('brewTip');
  const brewTipTitle = document.getElementById('brewTipTitle');
  const brewTipText = document.getElementById('brewTipText');
  const brewTipAction = document.getElementById('brewTipAction');
  const productCards = document.querySelectorAll('[data-product-card]');

  const selectBrew = key => {
    const info = BREW_DATA[key];
    if (!info) return;
    activeBrewKey = key;

    brewPills.forEach(btn => {
      const isSelected = btn.dataset.brew === key;
      btn.classList.toggle('ativo', isSelected);
      btn.setAttribute('aria-selected', String(isSelected));
    });

    productCards.forEach(card => {
      const isMatch = card.dataset.productCard === info.product;
      card.classList.toggle('is-recommended', isMatch);
      if (isMatch && info.badge) {
        const badgeEl = card.querySelector('.card-rec-badge');
        if (badgeEl) badgeEl.textContent = info.badge;
      }
    });

    if (brewTipBox && brewTipTitle && brewTipText) {
      brewTipBox.classList.add('updating');
      window.setTimeout(() => {
        brewTipTitle.textContent = info.title;
        brewTipText.textContent = info.text;
        brewTipBox.classList.remove('updating');
      }, 120);
    }
  };

  brewPills.forEach(btn => btn.addEventListener('click', () => selectBrew(btn.dataset.brew)));
  if (brewTipAction) {
    brewTipAction.addEventListener('click', () => {
      const info = BREW_DATA[activeBrewKey];
      addToOrder(info.product, info.grind ? { preparo: info.grind } : {});
      openDrawer();
    });
  }

  /* ------------------------------------------------
   * 5. Indicador Dinâmico de Atendimento (Brasília)
   * ------------------------------------------------ */
  const DAY_MAP = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  const updateLiveStatus = () => {
    const statusBox = document.getElementById('liveStatus');
    if (!statusBox) return;
    const statusText = statusBox.querySelector('.status-text');
    if (!statusText) return;

    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Sao_Paulo',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
      }).formatToParts(new Date());

      const map = Object.fromEntries(parts.map(p => [p.type, p.value]));
      const day = DAY_MAP[map.weekday];
      const totalMins = parseInt(map.hour, 10) * 60 + parseInt(map.minute, 10);

      let isOpen = false;
      let nextMsg = '';
      let activeGroup = 'weekday';

      if (day >= 1 && day <= 5) {
        activeGroup = 'weekday';
        if (totalMins >= 8 * 60 && totalMins < 18 * 60) {
          isOpen = true;
        } else if (totalMins < 8 * 60) {
          nextMsg = 'Voltamos hoje às 8h';
        } else {
          nextMsg = day === 5 ? 'Voltamos amanhã (sábado) às 8h' : 'Voltamos amanhã às 8h';
        }
      } else if (day === 6) {
        activeGroup = 'saturday';
        if (totalMins >= 8 * 60 && totalMins < 12 * 60) {
          isOpen = true;
        } else if (totalMins < 8 * 60) {
          nextMsg = 'Voltamos hoje às 8h';
        } else {
          nextMsg = 'Voltamos na segunda às 8h';
        }
      } else {
        activeGroup = 'sunday';
        nextMsg = 'Voltamos na segunda às 8h';
      }

      statusBox.classList.toggle('aberto', isOpen);
      statusBox.classList.toggle('fechado', !isOpen);
      statusText.textContent = isOpen
        ? 'Atendendo agora · Resposta direta pelo WhatsApp'
        : `Fora do horário · ${nextMsg}`;

      document.querySelectorAll('[data-day-group]').forEach(card => {
        card.classList.toggle('hoje', card.dataset.dayGroup === activeGroup);
      });
    } catch {
      statusText.textContent = 'Atendimento no horário de Brasília';
    }
  };
  updateLiveStatus();
  window.setInterval(updateLiveStatus, DAY_MS_INTERVAL);

  /* ------------------------------------------------
   * 6. Montador Interativo de Pedido (Gaveta Lateral)
   * ------------------------------------------------ */
  const CATALOG = {
    graos: {
      id: 'graos',
      name: 'Café em Grãos',
      options: [
        { key: 'tamanho', label: 'Pacote', choices: ['250g', '500g', '1kg'] }
      ],
      defaults: { tamanho: '500g' }
    },
    moido: {
      id: 'moido',
      name: 'Café Moído',
      options: [
        { key: 'preparo', label: 'Preparo', choices: ['Coador (pano/papel)', 'Prensa Francesa', 'Cafeteira'] },
        { key: 'tamanho', label: 'Pacote', choices: ['250g', '500g', '1kg'] }
      ],
      defaults: { preparo: 'Coador (pano/papel)', tamanho: '500g' }
    },
    atacado: {
      id: 'atacado',
      name: 'Para Festa ou Loja',
      options: [
        { key: 'uso', label: 'Finalidade', choices: ['Presente', 'Evento / Festa', 'Mercado / Cafeteria'] }
      ],
      defaults: { uso: 'Evento / Festa' }
    }
  };

  let orderItems = [];
  let itemUid = 1;
  let lastFocusedEl = null;
  let toastTimer = null;
  let toastHideTimer = null;

  const drawer = document.getElementById('pedidoDrawer');
  const backdrop = document.getElementById('drawerBackdrop');
  const drawerClose = document.getElementById('drawerClose');
  const drawerEmpty = document.getElementById('drawerEmpty');
  const drawerContent = document.getElementById('drawerContent');
  const orderListEl = document.getElementById('orderItems');
  const orderNotesEl = document.getElementById('orderNotes');
  const orderPreviewEl = document.getElementById('orderPreview');
  const waBtn = document.getElementById('drawerWhatsappBtn');
  const copyBtn = document.getElementById('copyOrderBtn');
  const clearBtn = document.getElementById('clearOrderBtn');
  const bagCounters = document.querySelectorAll('[data-bag-count]');
  const toastEl = document.getElementById('toast');

  const saveOrderState = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        items: orderItems,
        notes: orderNotesEl ? orderNotesEl.value : '',
        nextUid: itemUid
      }));
    } catch {}
  };

  const loadOrderState = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (Array.isArray(data.items)) {
        orderItems = data.items.filter(it => it && CATALOG[it.productId] && it.qty > 0);
      }
      itemUid = (typeof data.nextUid === 'number' && data.nextUid > 0)
        ? data.nextUid
        : orderItems.reduce((max, item) => Math.max(max, item.uid || 0), 0) + 1;
      if (orderNotesEl && typeof data.notes === 'string') {
        orderNotesEl.value = data.notes;
      }
    } catch {}
  };

  const showToast = msg => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    window.requestAnimationFrame(() => toastEl.classList.add('visivel'));
    window.clearTimeout(toastTimer);
    window.clearTimeout(toastHideTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('visivel');
      toastHideTimer = window.setTimeout(() => { toastEl.hidden = true; }, 260);
    }, 2400);
  };

  const buildWhatsappMessage = () => {
    if (!orderItems.length) {
      return 'Olá! Quero fazer um pedido de Café Mato Dentro.';
    }
    const lines = ['Olá! Gostaria de fazer um pedido de Café Mato Dentro:', ''];
    orderItems.forEach(item => {
      const prod = CATALOG[item.productId];
      const details = prod.options.map(opt => item.meta[opt.key]).filter(Boolean).join(' · ');
      lines.push(`• ${item.qty}x ${prod.name}${details ? ` (${details})` : ''}`);
    });
    const note = orderNotesEl ? orderNotesEl.value.trim() : '';
    if (note) {
      lines.push('', `Observação: ${note}`);
    }
    lines.push('', 'Podemos combinar a entrega?');
    return lines.join('\n');
  };

  const updateOrderSummary = () => {
    const msg = buildWhatsappMessage();
    if (orderPreviewEl) orderPreviewEl.textContent = msg;
    if (waBtn) waBtn.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
    saveOrderState();
  };

  const renderOrder = () => {
    const totalQty = orderItems.reduce((sum, item) => sum + item.qty, 0);
    bagCounters.forEach(el => {
      el.textContent = String(totalQty);
      el.classList.toggle('pulse', totalQty > 0);
      window.setTimeout(() => el.classList.remove('pulse'), 350);
    });

    const hasItems = orderItems.length > 0;
    if (drawerEmpty) drawerEmpty.hidden = hasItems;
    if (drawerContent) drawerContent.hidden = !hasItems;

    if (orderListEl) {
      const fragment = document.createDocumentFragment();
      orderItems.forEach(item => {
        const prod = CATALOG[item.productId];
        const li = document.createElement('li');
        li.className = 'order-item';

        const selectsHtml = prod.options.map(opt => {
          const opts = opt.choices.map(c =>
            `<option value="${c}" ${item.meta[opt.key] === c ? 'selected' : ''}>${c}</option>`
          ).join('');
          return `<select class="order-select" aria-label="${opt.label} de ${prod.name}" data-uid="${item.uid}" data-opt-key="${opt.key}">${opts}</select>`;
        }).join('');

        li.innerHTML = `
          <div class="order-item-top">
            <span class="order-item-title">${prod.name}</span>
            <button type="button" class="order-item-remove" data-remove="${item.uid}">Remover</button>
          </div>
          <div class="order-item-controls">
            <div class="order-selects">${selectsHtml}</div>
            <div class="qty-box" aria-label="Quantidade de ${prod.name}">
              <button type="button" class="qty-btn" data-qty="-1" data-uid="${item.uid}" aria-label="Diminuir quantidade">−</button>
              <span class="qty-val">${item.qty}</span>
              <button type="button" class="qty-btn" data-qty="1" data-uid="${item.uid}" aria-label="Aumentar quantidade">+</button>
            </div>
          </div>
        `;
        fragment.appendChild(li);
      });
      orderListEl.innerHTML = '';
      orderListEl.appendChild(fragment);
    }

    updateOrderSummary();
  };

  const addToOrder = (productId, overrides = {}) => {
    const prod = CATALOG[productId];
    if (!prod) return;
    const meta = { ...prod.defaults, ...overrides };

    const existing = orderItems.find(it =>
      it.productId === productId &&
      prod.options.every(opt => it.meta[opt.key] === meta[opt.key])
    );

    if (existing) {
      existing.qty += 1;
    } else {
      orderItems.push({ uid: itemUid++, productId, qty: 1, meta });
    }
    renderOrder();
    showToast(`${prod.name} adicionado ao pedido`);
  };

  const openDrawer = () => {
    if (!drawer || !backdrop) return;
    lastFocusedEl = document.activeElement;
    setMenuOpen(false);
    backdrop.hidden = false;
    drawer.hidden = false;
    document.body.classList.add('drawer-open');
    window.requestAnimationFrame(() => {
      backdrop.classList.add('aberto');
      drawer.classList.add('aberto');
      if (drawerClose) drawerClose.focus();
    });
  };

  const closeDrawer = () => {
    if (!drawer || !backdrop) return;
    backdrop.classList.remove('aberto');
    drawer.classList.remove('aberto');
    document.body.classList.remove('drawer-open');
    window.setTimeout(() => {
      backdrop.hidden = true;
      drawer.hidden = true;
      if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
        lastFocusedEl.focus();
      }
    }, 280);
  };

  document.querySelectorAll('[data-open-drawer]').forEach(btn => btn.addEventListener('click', openDrawer));
  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
  if (backdrop) backdrop.addEventListener('click', closeDrawer);

  document.querySelectorAll('[data-add-product]').forEach(btn => {
    btn.addEventListener('click', () => {
      const prodId = btn.dataset.addProduct;
      const overrides = {};
      if (prodId === 'moido' && BREW_DATA[activeBrewKey]?.grind) {
        overrides.preparo = BREW_DATA[activeBrewKey].grind;
      }
      addToOrder(prodId, overrides);
      if (drawer && !drawer.classList.contains('aberto')) {
        openDrawer();
      }
    });
  });

  if (orderListEl) {
    orderListEl.addEventListener('click', e => {
      const removeBtn = e.target.closest('[data-remove]');
      if (removeBtn) {
        const uid = Number(removeBtn.dataset.remove);
        orderItems = orderItems.filter(i => i.uid !== uid);
        renderOrder();
        return;
      }
      const qtyBtn = e.target.closest('[data-qty]');
      if (qtyBtn) {
        const uid = Number(qtyBtn.dataset.uid);
        const delta = Number(qtyBtn.dataset.qty);
        const item = orderItems.find(i => i.uid === uid);
        if (!item) return;
        item.qty += delta;
        if (item.qty <= 0) {
          orderItems = orderItems.filter(i => i.uid !== uid);
        }
        renderOrder();
      }
    });

    orderListEl.addEventListener('change', e => {
      const sel = e.target.closest('.order-select');
      if (!sel) return;
      const uid = Number(sel.dataset.uid);
      const key = sel.dataset.optKey;
      const item = orderItems.find(i => i.uid === uid);
      if (item) {
        item.meta[key] = sel.value;
        renderOrder();
      }
    });
  }

  if (orderNotesEl) {
    orderNotesEl.addEventListener('input', updateOrderSummary);
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const msg = buildWhatsappMessage();
      try {
        await navigator.clipboard.writeText(msg);
        showToast('Resumo do pedido copiado!');
      } catch {
        showToast('Selecione e copie o texto da prévia');
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      orderItems = [];
      if (orderNotesEl) orderNotesEl.value = '';
      renderOrder();
      showToast('Pedido limpo');
    });
  }

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (drawer && drawer.classList.contains('aberto')) {
      closeDrawer();
    } else if (nav && nav.classList.contains('aberto')) {
      setMenuOpen(false);
      if (menuBtn) menuBtn.focus();
    }
  });

  loadOrderState();
  renderOrder();
})();
