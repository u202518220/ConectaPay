/**
 * ConectaPay — Lógica de Interacción, Divulgación Progresiva,
 * Prevención de Errores e Interfaces Emergentes de IA.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Estado global de la billetera
  const state = {
    balance: 2450.00,
    balanceHidden: false,
    txCompletedCount: 4,
    txMonthlyGoal: 5,
    splitPeople: 3,
    selectedRecipient: '',
    easyAmount: 0,
    notifReviewed: 1,
    notifTotal: 3,
    recCompleted: 1,
    recTotal: 3
  };

  // Utilidad: Formatear moneda
  const formatMoney = (num) =>
    `$ ${Number(num).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  // Utilidad: Feedback visual inmediato (Toast)
  function showToast(message) {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="ph-fill ph-check-circle" style="color:#10B981;font-size:1.2rem;"></i><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3600);
  }

  // Actualizar saldo global
  function renderBalance() {
    const el = document.getElementById('globalBalance');
    const icon = document.getElementById('eyeIcon');
    if (state.balanceHidden) {
      el.textContent = '$ ••••••';
      icon.className = 'ph ph-eye-slash';
    } else {
      el.textContent = formatMoney(state.balance);
      icon.className = 'ph ph-eye';
    }
  }

  document.getElementById('toggleBalanceBtn').addEventListener('click', () => {
    state.balanceHidden = !state.balanceHidden;
    renderBalance();
  });

  // =========================================================================
  // NAVEGACIÓN ENTRE SEGMENTOS
  // =========================================================================
  const segTabs = document.querySelectorAll('.seg-tab');
  const segPanels = document.querySelectorAll('.segment-panel');

  segTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.target;
      segTabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      segPanels.forEach((p) => p.classList.remove('active'));

      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      document.getElementById(target).classList.add('active');
    });
  });

  // =========================================================================
  // SEGMENTO 1: DIVISOR DE GASTOS, SEGURIDAD Y VOZ IA
  // =========================================================================
  const splitTotalInput = document.getElementById('splitTotal');
  const peopleCountEl = document.getElementById('peopleCount');
  const splitResultEl = document.getElementById('splitResult');

  function updateSplitCalculation() {
    const total = Math.max(0, parseFloat(splitTotalInput.value) || 0);
    const perPerson = total / state.splitPeople;
    splitResultEl.textContent = formatMoney(perPerson);
  }

  splitTotalInput.addEventListener('input', updateSplitCalculation);

  document.getElementById('decPeople').addEventListener('click', () => {
    if (state.splitPeople > 2) {
      state.splitPeople--;
      peopleCountEl.textContent = state.splitPeople;
      updateSplitCalculation();
    }
  });

  document.getElementById('incPeople').addEventListener('click', () => {
    if (state.splitPeople < 20) {
      state.splitPeople++;
      peopleCountEl.textContent = state.splitPeople;
      updateSplitCalculation();
    }
  });

  document.getElementById('sendSplitBtn').addEventListener('click', () => {
    const perPerson = (parseFloat(splitTotalInput.value) || 0) / state.splitPeople;
    if (perPerson <= 0) {
      showToast('Ingresa un monto válido mayor a $0 para dividir.');
      return;
    }
    state.txCompletedCount = Math.min(state.txMonthlyGoal, state.txCompletedCount + 1);
    const pct = Math.round((state.txCompletedCount / state.txMonthlyGoal) * 100);
    document.getElementById('txProgressLabel').textContent = `${state.txCompletedCount} de ${state.txMonthlyGoal} meta mensual`;
    document.getElementById('txProgressBar').style.width = `${pct}%`;

    const list = document.getElementById('seg1TxList');
    const li = document.createElement('li');
    li.className = 'quick-item';
    li.innerHTML = `
      <div class="q-avatar">DV</div>
      <div class="q-info">
        <strong>Cobro dividido (${state.splitPeople} pers.)</strong>
        <small>Solicitado · Ahora mismo</small>
      </div>
      <div class="q-amount positive">+${formatMoney(perPerson)} c/u</div>
    `;
    list.prepend(li);
    showToast(`Solicitud de ${formatMoney(perPerson)} por persona enviada con cifrado SSL.`);
  });

  // Configuración de seguridad + Prevención de errores
  const dailyLimitCheckbox = document.getElementById('dailyLimitCheckbox');
  const fixConfigBtn = document.getElementById('fixConfigBtn');

  function completeSecurityConfig() {
    dailyLimitCheckbox.checked = true;
    document.getElementById('limitToggleRow').classList.add('done');
    document.getElementById('limitSubtext').textContent = 'Activado y protegido';
    document.getElementById('secProgressLabel').textContent = '100% Completada';
    document.getElementById('secProgressBar').style.width = '100%';
    document.getElementById('secProgressBar').classList.replace('blue', 'green');

    const feedback = document.getElementById('secStatusFeedback');
    feedback.className = 'feedback-ok';
    feedback.innerHTML = '<i class="ph-fill ph-check-circle"></i> Configuración completada con éxito';

    const banner = document.getElementById('seg1ConfigAlert');
    banner.classList.replace('warning', 'resolved');
    banner.innerHTML = `
      <div class="alert-icon"><i class="ph-fill ph-check-circle"></i></div>
      <div class="alert-body"><strong>Configuración completada con éxito:</strong> Tu límite diario de $500 está activo.</div>
    `;
    showToast('Seguridad al 100%: Límite diario activado.');
  }

  fixConfigBtn.addEventListener('click', completeSecurityConfig);
  dailyLimitCheckbox.addEventListener('change', (e) => {
    if (e.target.checked) completeSecurityConfig();
  });

  // =========================================================================
  // SEGMENTO 2: GUÍA PASO A PASO, PREVENCIÓN DE ERRORES Y HISTORIAL
  // =========================================================================
  const stepBox1 = document.getElementById('stepBox1');
  const stepBox2 = document.getElementById('stepBox2');
  const stepBox3 = document.getElementById('stepBox3');
  const seg2Alert = document.getElementById('seg2StepAlert');
  const seg2AlertText = document.getElementById('seg2StepAlertText');

  function setGuideStep(step) {
    stepBox1.classList.toggle('hidden', step !== 1);
    stepBox2.classList.toggle('hidden', step !== 2);
    stepBox3.classList.toggle('hidden', step !== 3);

    const g1 = document.getElementById('gStep1');
    const g2 = document.getElementById('gStep2');
    const g3 = document.getElementById('gStep3');
    const l1 = document.getElementById('gLine1');
    const l2 = document.getElementById('gLine2');

    g1.className = step > 1 ? 'guide-step completed' : 'guide-step active';
    l1.className = step > 1 ? 'guide-line filled' : 'guide-line';
    g2.className = step === 2 ? 'guide-step active' : step > 2 ? 'guide-step completed' : 'guide-step';
    l2.className = step > 2 ? 'guide-line filled' : 'guide-line';
    g3.className = step === 3 ? 'guide-step active' : 'guide-step';

    if (step === 1) {
      seg2Alert.className = 'alert-banner info';
      seg2AlertText.innerHTML = '<strong>Paso 1 de 3 pendiente:</strong> Escribe el monto que deseas enviar para continuar de forma segura.';
    } else if (step === 2) {
      seg2Alert.className = 'alert-banner info';
      seg2AlertText.innerHTML = '<strong>Paso 2 de 3 pendiente:</strong> Toca el nombre de la persona que recibirá el dinero.';
    } else if (step === 3) {
      seg2Alert.className = 'alert-banner warning';
      seg2AlertText.innerHTML = '<strong>Último paso (3 de 3):</strong> Verifica el nombre y el monto antes de presionar "Confirmar y Enviar".';
    }
  }

  document.getElementById('toStep2Btn').addEventListener('click', () => {
    const val = parseFloat(document.getElementById('easyAmount').value);
    if (!val || val <= 0) {
      seg2Alert.className = 'alert-banner critical';
      seg2AlertText.innerHTML = '<strong>Falta completar el monto:</strong> Por favor escribe una cantidad mayor a $0 antes de avanzar.';
      return;
    }
    if (val > state.balance) {
      seg2Alert.className = 'alert-banner critical';
      seg2AlertText.innerHTML = '<strong>Saldo insuficiente:</strong> El monto supera tu saldo disponible.';
      return;
    }
    state.easyAmount = val;
    setGuideStep(2);
  });

  // Selección de destinatario
  const recCards = document.querySelectorAll('.rec-card');
  recCards.forEach((card) => {
    card.addEventListener('click', () => {
      recCards.forEach((c) => c.classList.remove('selected'));
      card.classList.add('selected');
      state.selectedRecipient = card.dataset.name;
    });
  });

  document.getElementById('backToStep1Btn').addEventListener('click', () => setGuideStep(1));

  document.getElementById('toStep3Btn').addEventListener('click', () => {
    if (!state.selectedRecipient) {
      seg2Alert.className = 'alert-banner critical';
      seg2AlertText.innerHTML = '<strong>Falta elegir destinatario:</strong> Selecciona una persona de la lista para continuar.';
      return;
    }
    document.getElementById('confirmRecipientName').textContent = state.selectedRecipient;
    document.getElementById('confirmAmountVal').textContent = formatMoney(state.easyAmount);
    setGuideStep(3);
  });

  document.getElementById('backToStep2Btn').addEventListener('click', () => setGuideStep(2));

  document.getElementById('executeEasyTransferBtn').addEventListener('click', () => {
    state.balance -= state.easyAmount;
    renderBalance();

    // Agregar al historial puntual
    const historyList = document.getElementById('easyHistoryList');
    const item = document.createElement('div');
    item.className = 'clean-tx-card';
    item.innerHTML = `
      <div class="clean-tx-top">
        <span class="status-pill-ok"><i class="ph-fill ph-check-circle"></i> Pago Confirmado</span>
        <span class="tx-date">Ahora mismo</span>
      </div>
      <div class="clean-tx-grid">
        <div><small>Enviado por:</small><strong>Carlos Mendoza</strong></div>
        <div><small>Destinatario:</small><strong>${state.selectedRecipient}</strong></div>
        <div><small>Monto transferido:</small><strong class="amount-highlight">${formatMoney(state.easyAmount)}</strong></div>
      </div>
    `;
    historyList.prepend(item);

    // Feedback resuelto y reinicio limpio
    seg2Alert.className = 'alert-banner resolved';
    seg2AlertText.innerHTML = `<strong>¡Transferencia confirmada!</strong> Enviaste ${formatMoney(state.easyAmount)} a ${state.selectedRecipient}.`;
    showToast(`Pago confirmado a ${state.selectedRecipient}`);

    document.getElementById('easyAmount').value = '';
    state.selectedRecipient = '';
    recCards.forEach((c) => c.classList.remove('selected'));
    setTimeout(() => setGuideStep(1), 2800);
  });

  // =========================================================================
  // SEGMENTO 3: BANDEJA DE NOTIFICACIONES, PRIORIDAD Y RECOMENDACIONES
  // =========================================================================
  function updateSeg3Progress() {
    const nPct = Math.round((state.notifReviewed / state.notifTotal) * 100);
    document.getElementById('notifProgressLabel').textContent = `${state.notifReviewed} de ${state.notifTotal} revisadas`;
    document.getElementById('notifProgressBar').style.width = `${nPct}%`;

    const unreadCount = Math.max(0, state.notifTotal - state.notifReviewed);
    const badge = document.getElementById('seg3Badge');
    badge.textContent = unreadCount;
    if (unreadCount === 0) badge.style.display = 'none';

    const rPct = Math.round((state.recCompleted / state.recTotal) * 100);
    document.getElementById('recProgressLabel').textContent = `${state.recCompleted} de ${state.recTotal} completadas`;
    document.getElementById('recProgressBar').style.width = `${rPct}%`;
  }

  // Marcar notificaciones individuales como revisadas
  document.querySelectorAll('.btn-check-notif').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.notif-item');
      if (item.classList.contains('unread')) {
        item.classList.remove('unread');
        item.classList.add('read');
        const badge = item.querySelector('.notif-badge');
        badge.className = 'notif-badge ok';
        badge.textContent = 'Revisada';
        btn.outerHTML = '<span class="done-icon"><i class="ph-fill ph-check-circle"></i></span>';

        state.notifReviewed = Math.min(state.notifTotal, state.notifReviewed + 1);
        updateSeg3Progress();
        showToast('Notificación marcada como revisada.');
      }
    });
  });

  // Botón de alerta crítica superior
  document.getElementById('ackPriorityBtn').addEventListener('click', () => {
    const banner = document.getElementById('priorityAlertBanner');
    banner.classList.replace('critical', 'resolved');
    banner.innerHTML = `
      <div class="alert-icon"><i class="ph-fill ph-check-circle"></i></div>
      <div class="alert-body"><strong>Aviso de prioridad revisado:</strong> Tu cobro programado de mañana ($45.00) está cubierto.</div>
    `;
    const firstUnread = document.querySelector('.notif-item.unread .btn-check-notif');
    if (firstUnread) firstUnread.click();
  });

  // Filtros de bandeja
  document.querySelectorAll('.f-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.f-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      const filter = pill.dataset.filter;
      document.querySelectorAll('.notif-item').forEach((item) => {
        if (filter === 'all' || item.dataset.type === filter) {
          item.style.display = 'flex';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  // Pasar recomendaciones de "Próximos pasos" a "Ya hechos"
  document.querySelectorAll('.complete-rec-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const box = btn.closest('.rec-box');
      const title = box.querySelector('strong').textContent;
      box.remove();

      const doneList = document.getElementById('doneStepsList');
      const doneItem = document.createElement('div');
      doneItem.className = 'rec-done-item';
      doneItem.innerHTML = `<i class="ph-fill ph-check-circle"></i><span>${title}</span>`;
      doneList.prepend(doneItem);

      state.recCompleted = Math.min(state.recTotal, state.recCompleted + 1);
      updateSeg3Progress();
      showToast(`Recomendación aplicada: "${title}"`);
    });
  });

  // =========================================================================
  // INTERFACES EMERGENTES DE IA (MODALES POR SEGMENTO)
  // =========================================================================
  function openModal(id) {
    document.getElementById(id).classList.remove('hidden');
  }
  function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
  }

  document.getElementById('openVoiceModalBtn').addEventListener('click', () => openModal('voiceModal'));
  document.getElementById('openAssistantBtn').addEventListener('click', () => openModal('assistantModal'));
  document.getElementById('openSmartNoticeBtn').addEventListener('click', () => openModal('smartNoticeModal'));

  document.querySelectorAll('.close-modal').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.close));
  });

  // Interacción Voz IA (Segmento 1)
  document.querySelectorAll('.chip-cmd').forEach((chip) => {
    chip.addEventListener('click', () => {
      const transcript = document.getElementById('voiceTranscript');
      if (chip.dataset.cmd === 'divide') {
        splitTotalInput.value = 90;
        state.splitPeople = 3;
        peopleCountEl.textContent = '3';
        updateSplitCalculation();
        transcript.textContent = '✓ Listo: Configuré $90.00 divididos entre 3 personas ($30.00 c/u).';
        showToast('Comando de voz ejecutado: División lista.');
      } else {
        transcript.textContent = '✓ Red verificada: Conexión cifrada TLS 1.3 activa y sin amenazas.';
      }
    });
  });

  // Interacción Asistente IA (Segmento 2)
  document.querySelectorAll('.assist-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const chat = document.getElementById('assistantChatBox');
      const answers = {
        enviar: 'Es muy sencillo: 1) Escribe cuánto dinero enviarás. 2) Toca el nombre de tu familiar. 3) Revisa los datos en pantalla y pulsa el botón verde "Confirmar y Enviar".',
        seguro: 'Tu dinero tiene doble candado: siempre ves el escudo verde arriba y nadie puede mover dinero sin tu confirmación final.',
        comprobante: 'Justo a la derecha, en "Historial Puntual", verás cada pago con tu nombre, quién lo recibió y el monto exacto.'
      };
      const msg = document.createElement('div');
      msg.className = 'chat-msg ai';
      msg.textContent = answers[btn.dataset.q];
      chat.appendChild(msg);
      chat.scrollTop = chat.scrollHeight;
    });
  });

  // Interacción Avisos Inteligentes IA (Segmento 3)
  document.getElementById('applySmartTransferBtn').addEventListener('click', () => {
    state.balance -= 50;
    renderBalance();
    closeModal('smartNoticeModal');
    showToast('¡Excelente! Se apartaron $50.00 en tu reserva segura.');
  });
});