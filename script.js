(function () {
  'use strict';

  var cfg = window.EFATA || {};
  var insta = (cfg.instagram || 'almeidadetail').replace('@', '');
  var zap = String(cfg.whatsapp || '').replace(/\D/g, '');
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)');
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var ms = function (nome, padrao) {
    return parseFloat(getComputedStyle(document.documentElement).getPropertyValue(nome)) || padrao;
  };

  /* ---------- texto da capa (transitions.dev: texts reveal) ---------- */
  requestAnimationFrame(function () { $('.t-stagger').classList.add('is-shown'); });

  /* ---------- contato ---------- */
  $('#link-instagram').href = 'https://www.instagram.com/' + insta + '/';
  if (cfg.endereco) $('#local').textContent = cfg.endereco;
  if (cfg.horario) { $('#horario').textContent = cfg.horario; $('#horario').hidden = false; }
  var wl = $('#link-whatsapp');
  if (zap) {
    wl.href = 'https://wa.me/' + zap;
    var n = zap.replace(/^55/, '');
    $('#numero').textContent = '(' + n.slice(0, 2) + ') ' + n.slice(2, -4) + '-' + n.slice(-4);
  } else {
    wl.hidden = true;
    $('#numero').parentNode.textContent = 'Chame no direct para combinar o horário e pedir a localização.';
  }

  /* ---------- preços: a tabela do HTML é a única fonte ---------- */
  var servicos = $$('.tabela li').map(function (li) {
    var valor = $('.valor', li).textContent.trim();
    return {
      id: li.dataset.servico,
      nome: $('h3', li).textContent.trim(),
      valor: valor,
      numero: parseFloat(valor.replace(/[^\d,]/g, '').replace(',', '.'))
    };
  });
  var menor = servicos.reduce(function (a, b) { return b.numero < a.numero ? b : a; });
  $('[data-menor-preco]').textContent = menor.valor;

  /* ---------- agendamento ---------- */
  var form = $('#form');
  var lista = $('#servicos');
  var total = $('#total');
  var mensagem = $('#mensagem');
  var enviar = $('#enviar');
  var campoData = $('#data');
  var erroData = $('#erro-data');
  var veiculo = 'carro';
  var escolhido = servicos[0].id;

  servicos.forEach(function (s) {
    var label = document.createElement('label');
    label.innerHTML = '<input type="radio" name="servico"><span><b></b><i></i></span>';
    $('input', label).value = s.id;
    $('b', label).textContent = s.nome;
    $('i', label).textContent = s.valor;
    lista.appendChild(label);
  });
  $('input[name="servico"]').checked = true;

  function isoLocal(d) {
    var z = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
  }
  campoData.min = isoLocal(new Date());

  function quando() {
    var dia = form.elements.dia.value;
    if (dia === 'hoje') return 'hoje';
    if (dia === 'amanha') return 'amanhã';
    if (!campoData.value || campoData.value < isoLocal(new Date())) return null;
    var p = campoData.value.split('-');
    return 'no dia ' + p[2] + '/' + p[1];
  }

  function trocarTexto(el, novo) { // transitions.dev: text states swap
    if (el.dataset.alvo === novo) return;
    el.dataset.alvo = novo;
    if (calmo.matches) { el.textContent = novo; return; }
    el.classList.add('is-exit');
    setTimeout(function () {
      el.textContent = el.dataset.alvo;
      el.classList.remove('is-exit');
      el.classList.add('is-enter-start');
      void el.offsetHeight;
      el.classList.remove('is-enter-start');
    }, ms('--text-swap-dur', 150));
  }

  function texto() {
    var s = servicos.filter(function (x) { return x.id === escolhido; })[0];
    var item = veiculo === 'moto' ? 'uma lavagem de moto' : s.nome.toLowerCase() + ' (carro, ' + s.valor + ')';
    var nave = form.elements.nave.value.trim();
    var nome = form.elements.nome.value.trim();
    var dia = quando();
    var t = 'Oi, Efatá! Quero agendar ' + item +
      (dia ? ' ' + dia : '') + ', ' + form.elements.turno.value + '.';
    if (nave) t += ' Minha nave: ' + nave + '.';
    if (nome) t += ' Meu nome é ' + nome + '.';
    if (veiculo === 'moto') t += ' Qual é o valor?';
    return t;
  }

  function atualizar() {
    var s = servicos.filter(function (x) { return x.id === escolhido; })[0];
    var t = texto();
    mensagem.textContent = t;
    trocarTexto(total, veiculo === 'moto' ? 'Preço a consultar' : s.valor);
    if (zap) {
      enviar.href = 'https://wa.me/' + zap + '?text=' + encodeURIComponent(t);
      enviar.textContent = 'Enviar pelo WhatsApp';
      $('#ajuda').textContent = 'O WhatsApp abre com a mensagem pronta. É só enviar.';
    } else {
      enviar.href = 'https://ig.me/m/' + insta;
      enviar.textContent = 'Copiar e abrir o Direct';
      $('#ajuda').textContent = 'A mensagem é copiada. No Instagram, é só colar e enviar.';
    }
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); });
  form.addEventListener('input', function (e) {
    if (e.target.name === 'servico') escolhido = e.target.value;
    var outro = form.elements.dia.value === 'outro';
    $('#outro-dia').hidden = !outro;
    if (!outro || quando()) erroData.hidden = true;
    atualizar();
  });
  form.addEventListener('change', atualizar);

  /* tipo de veículo (transitions.dev: tabs sliding) */
  var barraAbas = $('.t-tabs');
  var pilula = $('.t-tabs-pill', barraAbas);
  var abas = $$('.t-tab', barraAbas);
  function moverPilula(animar) {
    var aba = abas.filter(function (a) { return a.getAttribute('aria-selected') === 'true'; })[0];
    if (!animar) pilula.style.transition = 'none';
    pilula.style.transform = 'translateX(' + aba.offsetLeft + 'px)';
    pilula.style.width = aba.offsetWidth + 'px';
    if (!animar) { void pilula.offsetWidth; pilula.style.transition = ''; }
  }
  function escolherAba(aba) {
    abas.forEach(function (a) {
      a.setAttribute('aria-selected', String(a === aba));
      a.tabIndex = a === aba ? 0 : -1;
    });
    veiculo = aba.dataset.veiculo;
    $('#campo-servico').hidden = veiculo === 'moto';
    moverPilula(true);
    atualizar();
  }
  abas.forEach(function (aba, i) {
    aba.tabIndex = i === 0 ? 0 : -1;
    aba.addEventListener('click', function () { escolherAba(aba); });
    aba.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      var outra = abas[(i + 1) % abas.length];
      outra.focus();
      escolherAba(outra);
    });
  });
  moverPilula(false);
  window.addEventListener('resize', function () { moverPilula(false); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { moverPilula(false); });

  /* botão "Agendar" de cada preço já escolhe o serviço */
  $$('.tabela li a').forEach(function (a) {
    a.addEventListener('click', function () {
      escolhido = a.closest('li').dataset.servico;
      $('input[name="servico"][value="' + escolhido + '"]').checked = true;
      escolherAba(abas[0]);
    });
  });

  /* aviso (transitions.dev: toast + success check) */
  var relogio;
  function avisar(msg, ok) {
    var aviso = $('#aviso');
    var check = $('.t-success-check', aviso);
    $('#aviso-texto').textContent = msg;
    check.hidden = !ok;
    check.dataset.state = 'out';
    void aviso.offsetWidth;
    check.dataset.state = 'in';
    aviso.classList.add('is-open');
    clearTimeout(relogio);
    relogio = setTimeout(function () { aviso.classList.remove('is-open'); }, 5000);
  }

  function copiarAntigo(t) {
    var area = document.createElement('textarea');
    area.value = t;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, t.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    area.remove();
    return ok;
  }

  function copiar(t) {
    var falhou = function () { avisar('Não deu para copiar. Selecione o texto da mensagem e copie.', false); };
    var copiou = function () { avisar('Mensagem copiada. Cole no Direct e envie.', true); };
    if (copiarAntigo(t)) return copiou();
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(copiou, falhou);
    else falhou();
  }

  enviar.addEventListener('click', function (e) {
    if (!quando()) {
      e.preventDefault();
      erroData.hidden = false;
      campoData.focus();
      return;
    }
    atualizar();
    if (!zap) copiar(texto()); // o link abre o Direct em outra aba
  });

  atualizar();

  /* ---------- fotos ---------- */
  var trilho = $('#fotos');
  var itens = $$('li', trilho);
  var pontos = $('#pontos');
  itens.forEach(function (li, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Ver foto ' + (i + 1) + ' de ' + itens.length);
    b.addEventListener('click', function () {
      trilho.scrollTo({ left: li.offsetLeft - itens[0].offsetLeft, behavior: calmo.matches ? 'auto' : 'smooth' });
    });
    pontos.appendChild(b);
  });
  function marcarPonto() {
    var fim = trilho.scrollLeft >= trilho.scrollWidth - trilho.clientWidth - 4;
    var passo = itens[1].offsetLeft - itens[0].offsetLeft;
    var atual = fim ? itens.length - 1 : Math.round(trilho.scrollLeft / passo);
    $$('button', pontos).forEach(function (b, i) {
      b.setAttribute('aria-current', String(i === atual));
    });
  }
  trilho.addEventListener('scroll', marcarPonto, { passive: true });
  window.addEventListener('resize', marcarPonto);
  marcarPonto();

  /* foto ampliada (transitions.dev: modal) */
  var visor = $('#visor');
  var caixa = $('#visor-caixa');
  var fotoGrande = $('#visor-foto');
  var botoes = $$('button', trilho);
  var indice = 0;
  var fechando;
  function mostrar(i) {
    indice = (i + botoes.length) % botoes.length;
    fotoGrande.src = botoes[indice].dataset.foto;
    fotoGrande.alt = $('img', botoes[indice]).alt;
  }
  function fechar() {
    caixa.classList.remove('is-open');
    caixa.classList.add('is-closing');
    clearTimeout(fechando);
    fechando = setTimeout(function () {
      caixa.classList.remove('is-closing');
      visor.close();
      document.documentElement.classList.remove('travado');
    }, calmo.matches ? 0 : ms('--modal-close-dur', 150));
  }
  if (typeof visor.showModal === 'function') {
    botoes.forEach(function (b, i) {
      b.addEventListener('click', function () {
        mostrar(i);
        visor.showModal();
        document.documentElement.classList.add('travado');
        void caixa.offsetWidth;
        caixa.classList.add('is-open');
      });
    });
  }
  visor.addEventListener('cancel', function (e) { e.preventDefault(); fechar(); });
  visor.addEventListener('click', function (e) {
    var passo = e.target.closest('[data-passo]');
    if (passo) mostrar(indice + Number(passo.dataset.passo));
    else if (e.target === visor || e.target === caixa || e.target.closest('[data-fechar]')) fechar();
  });
  visor.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') mostrar(indice + 1);
    if (e.key === 'ArrowLeft') mostrar(indice - 1);
  });

  /* antes e depois: arrastar, tocar ou usar as setas do teclado */
  $$('.comparar').forEach(function (caixa) {
    var faixa = $('input', caixa);
    var inicio = null;
    var arrastando = false;
    function cortar(v) {
      faixa.value = v;
      caixa.style.setProperty('--corte', faixa.value + '%');
    }
    function peloDedo(e) {
      var r = caixa.getBoundingClientRect();
      cortar(Math.round((e.clientX - r.left) / r.width * 100));
    }
    faixa.addEventListener('input', function () { cortar(faixa.value); });
    caixa.addEventListener('pointerdown', function (e) {
      inicio = { x: e.clientX, y: e.clientY };
      arrastando = false;
    });
    caixa.addEventListener('pointermove', function (e) {
      if (!inicio) return;
      var dx = Math.abs(e.clientX - inicio.x);
      if (!arrastando && dx > 6 && dx > Math.abs(e.clientY - inicio.y)) {
        arrastando = true;
        caixa.setPointerCapture(e.pointerId);
      }
      if (arrastando) peloDedo(e);
    });
    caixa.addEventListener('pointerup', function (e) {
      if (inicio && !arrastando) peloDedo(e); // um toque leva a linha até o dedo
      inicio = null;
    });
    caixa.addEventListener('pointercancel', function () { inicio = null; });
  });

  /* vídeos: tocam sem som quando aparecem na tela; o botão pausa */
  $$('.video').forEach(function (bloco) {
    var video = $('video', bloco);
    var botao = $('button', bloco);
    var parado = calmo.matches;
    var naTela = false;
    function rotulo() { botao.textContent = video.paused ? 'Tocar vídeo' : 'Pausar vídeo'; }
    function tocar() {
      var p = video.play();
      if (p) p.catch(rotulo);
    }
    video.removeAttribute('controls');
    video.muted = true;
    botao.hidden = false;
    video.addEventListener('play', rotulo);
    video.addEventListener('pause', rotulo);
    botao.addEventListener('click', function () {
      parado = !video.paused;
      if (parado) video.pause(); else tocar();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entradas) {
        naTela = entradas[entradas.length - 1].isIntersecting;
        if (naTela && !parado) tocar(); else if (!naTela) video.pause();
      }, { threshold: 0.5 }).observe(video);
    }
  });

  /* barra "Agendar" do celular some quando o formulário ou o contato aparecem */
  if ('IntersectionObserver' in window) {
    var visiveis = new Set();
    var olho = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (en.isIntersecting) visiveis.add(en.target); else visiveis.delete(en.target);
      });
      $('#barra').classList.toggle('escondida', visiveis.size > 0);
    }, { rootMargin: '0px 0px -120px 0px' });
    ['#agendar', '#contato', '.rodape'].forEach(function (s) { olho.observe($(s)); });
  }
})();
