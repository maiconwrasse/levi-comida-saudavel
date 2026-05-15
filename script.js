// ================================================================
// script.js – Lévi · Complexo 34
// Lógica: sacola agrupada por plano, pop-up sugestão, boas-vindas
// ================================================================

var WHATSAPP = '5555996631402';

// ── Planos ───────────────────────────────────
var PLANOS = [
  { id:'avulso',    nome:'Avulso',          unidades:1,  preco:22.90, icon:'🍱', badge:'', badgeCor:'' },
  { id:'semanal',   nome:'Plano Semanal',   unidades:7,  preco:21.90, icon:'📅', badge:'Mais pedido', badgeCor:'' },
  { id:'quinzenal', nome:'Plano Quinzenal', unidades:15, preco:20.90, icon:'🗓️', badge:'', badgeCor:'' },
  { id:'mensal',    nome:'Plano Mensal',    unidades:30, preco:19.90, icon:'💎', badge:'Melhor preço', badgeCor:'b-laranja' }
];

// ── Cardápio ─────────────────────────────────
var MARMITAS = [
  { id:1,  num:'1',  proteina:'Frango Grelhado',            carbo:'Arroz',            legumes:'Legumes Diversos' },
  { id:2,  num:'2',  proteina:'Frango Grelhado',            carbo:'Arroz + Feijão',   legumes:'Legumes Diversos' },
  { id:3,  num:'3',  proteina:'Carne Moída',                carbo:'Arroz + Lentilha', legumes:'Legumes Diversos' },
  { id:4,  num:'4',  proteina:'Escalópes Grelhado',         carbo:'Arroz',            legumes:'Legumes Diversos' },
  { id:5,  num:'5',  proteina:'Frango ao Molho',            carbo:'Macarrão',         legumes:'Legumes Diversos' },
  { id:6,  num:'6',  proteina:'Carne Moída',                carbo:'Polenta',          legumes:'Legumes Diversos' },
  { id:7,  num:'7',  proteina:'Frango Desfiado',            carbo:'Purê de Cabotiá',  legumes:'Legumes Diversos' },
  { id:8,  num:'8',  proteina:'Strogonoff Light de Frango', carbo:'Arroz',            legumes:'Legumes Diversos' },
  { id:9,  num:'9',  proteina:'Almôndega de Carne',         carbo:'Macarrão',         legumes:'Legumes Diversos' },
  { id:10, num:'10', proteina:'Frango Desfiado',            carbo:'Purê de Mandioca', legumes:'Legumes Diversos' },
  { id:11, num:'11', proteina:'Frango Acebolado',           carbo:'Purê de Batatas',  legumes:'Legumes Diversos' },
  { id:12, num:'12', proteina:'Frango Xadrez',              carbo:'Macarrão',         legumes:'Legumes Diversos' }
];

var IMG = 'WhatsApp_Image_2026-05-09_at_14_53_54.jpeg';

// ── Estado ───────────────────────────────────
// sacola = array de { marmita, qtd }
// A lógica de preços é calculada dinamicamente pelos grupos
var sacola       = [];
var planoAtivo   = PLANOS[0]; // avulso
var popupPlanoSugerido = null;
var popupJaMostrado = { semanal:false, quinzenal:false, mensal:false };

// ── DOM ──────────────────────────────────────
var header       = document.getElementById('header');
var scrollBarEl  = document.getElementById('scrollBar');
var nav          = document.getElementById('nav');
var hamburger    = document.getElementById('hamburger');
var backTop      = document.getElementById('backTop');
var sacolaBtn    = document.getElementById('sacolaBtn');
var heroSacolaBtn= document.getElementById('heroSacolaBtn');
var sacolaEl     = document.getElementById('sacola');
var sacolaX      = document.getElementById('sacolaX');
var overlay      = document.getElementById('overlay');
var sacolaLista  = document.getElementById('sacolaLista');
var sacolaVazia  = document.getElementById('sacolaVazia');
var sacolaRodape = document.getElementById('sacolaRodape');
var sacolaCount  = document.getElementById('sacolaCount');
var subtotalEl   = document.getElementById('subtotal');
var totalEl      = document.getElementById('total');
var btnFinalizar = document.getElementById('btnFinalizar');
var formErro     = document.getElementById('formErro');
var productsGrid = document.getElementById('productsGrid');
var planoTabs    = document.getElementById('planoTabs');
var planoResumo  = document.getElementById('planoResumo');
var planosCards  = document.getElementById('planosCards');
var popupBg      = document.getElementById('popupBg');
var popupTitulo  = document.getElementById('popupTitulo');
var popupMsg     = document.getElementById('popupMsg');
var popupSim     = document.getElementById('popupSim');
var popupNao     = document.getElementById('popupNao');
var bvBg         = document.getElementById('bvBg');
var bvClose      = document.getElementById('bvClose');
var bvCta        = document.getElementById('bvCta');

// ================================================================
// INIT
// ================================================================
document.addEventListener('DOMContentLoaded', function () {
  mostrarBoasVindas();
  renderPlanosCards();
  renderPlanoTabs();
  renderCards();
  iniciarEventos();
  iniciarScroll();
});

// ================================================================
// POP-UP BOAS-VINDAS
// ================================================================
function mostrarBoasVindas() {
  bvBg.classList.add('show');
  document.body.style.overflow = 'hidden';
}
function fecharBoasVindas() {
  bvBg.classList.add('hide');
  document.body.style.overflow = '';
  setTimeout(function () { bvBg.style.display = 'none'; }, 400);
}
bvClose.addEventListener('click', fecharBoasVindas);
bvCta.addEventListener('click', function () {
  fecharBoasVindas();
  setTimeout(function () {
    var cardapio = document.getElementById('cardapio');
    if (cardapio) window.scrollTo({ top: cardapio.offsetTop - 80, behavior: 'smooth' });
  }, 300);
});

// ================================================================
// CARDS DE PLANO (seção #planos)
// ================================================================
function renderPlanosCards() {
  planosCards.innerHTML = '';
  PLANOS.forEach(function (p) {
    var totalFmt = p.id === 'avulso' ? '' : 'R$ ' + (p.preco * p.unidades).toFixed(2).replace('.', ',');
    var div = document.createElement('div');
    div.className = 'plano-card reveal' + (p.id === planoAtivo.id ? ' ativo' : '');
    div.innerHTML =
      (p.badge ? '<div class="plano-card-badge ' + p.badgeCor + '">' + p.badge + '</div>' : '') +
      '<div class="plano-card-check">✓</div>' +
      '<div class="plano-card-icon">' + p.icon + '</div>' +
      '<div class="plano-card-nome">' + p.nome + '</div>' +
      '<div class="plano-card-un">' + (p.id === 'avulso' ? 'Por unidade' : p.unidades + ' marmitas') + '</div>' +
      '<div class="plano-card-preco">R$ ' + p.preco.toFixed(2).replace('.', ',') + '<small>/unidade</small></div>' +
      (totalFmt ? '<div class="plano-card-total">' + p.unidades + ' un = <strong>' + totalFmt + '</strong></div>' : '<div class="plano-card-total">Sem compromisso</div>');
    div.addEventListener('click', function () { selecionarPlano(p); });
    planosCards.appendChild(div);
    setTimeout(function () { div.classList.add('visible'); }, 60);
  });
}

// ================================================================
// ABAS DE PLANO (seção #cardapio)
// ================================================================
function renderPlanoTabs() {
  planoTabs.innerHTML = '';
  PLANOS.forEach(function (p) {
    var btn = document.createElement('button');
    btn.className = 'plano-tab' + (p.id === planoAtivo.id ? ' ativo' : '');
    btn.innerHTML = '<span>' + p.nome + '</span><span class="tab-preco">R$ ' + p.preco.toFixed(2).replace('.', ',') + '/un</span>';
    btn.addEventListener('click', function () { selecionarPlano(p); });
    planoTabs.appendChild(btn);
  });
  var p = planoAtivo;
  if (p.id === 'avulso') {
    planoResumo.innerHTML = '<strong>Avulso:</strong> R$ ' + p.preco.toFixed(2).replace('.', ',') + '/un · sem compromisso de quantidade.';
  } else {
    var tot = (p.preco * p.unidades).toFixed(2).replace('.', ',');
    planoResumo.innerHTML = '<strong>' + p.nome + ':</strong> ' + p.unidades + ' un × R$ ' + p.preco.toFixed(2).replace('.', ',') + ' = <strong>R$ ' + tot + ' total</strong>';
  }
}

function selecionarPlano(p) {
  planoAtivo = p;
  renderPlanosCards();
  renderPlanoTabs();
  renderCards();
  renderSacola();
}

// ================================================================
// CARDS DE MARMITA (estilo delivery compacto)
// ================================================================
function renderCards() {
  productsGrid.innerHTML = '';
  MARMITAS.forEach(function (m, idx) {
    var preco = planoAtivo.preco.toFixed(2).replace('.', ',');
    var card = document.createElement('div');
    card.className = 'card reveal';
    card.innerHTML =
      '<div class="card-img">' +
        '<img src="' + IMG + '" alt="Marmita ' + m.num + '" loading="lazy"/>' +
        '<span class="card-num">Nº ' + m.num + '</span>' +
      '</div>' +
      '<div class="card-body">' +
        '<h3>Marmita ' + m.num + ' – ' + m.proteina + '</h3>' +
        '<div class="card-macro">' +
          '<span class="macro-tag prot">' + m.proteina + '</span>' +
          '<span class="macro-tag carb">' + m.carbo + '</span>' +
          '<span class="macro-tag leg">' + m.legumes + '</span>' +
        '</div>' +
        '<div class="card-foot">' +
          '<div class="card-preco">R$ ' + preco + '<small>' + planoAtivo.nome + '</small></div>' +
          '<button class="btn-add" data-id="' + m.id + '">+ Adicionar</button>' +
        '</div>' +
      '</div>';
    productsGrid.appendChild(card);
    setTimeout(function () { card.classList.add('visible'); }, idx * 40);
  });
}

// ================================================================
// SACOLA: ADICIONAR
// ================================================================
function adicionarItem(marmita) {
  var existente = sacola.find(function (i) { return i.marmita.id === marmita.id; });
  if (existente) {
    existente.qtd++;
  } else {
    sacola.push({ marmita: marmita, qtd: 1 });
  }
  renderSacola();
  verificarSugestao();

  // Pulsar botão sacola
  sacolaBtn.style.transform = 'scale(1.18)';
  setTimeout(function () { sacolaBtn.style.transform = ''; }, 220);
}

function alterarQtd(mId, delta) {
  var item = sacola.find(function (i) { return i.marmita.id === mId; });
  if (!item) return;
  item.qtd += delta;
  if (item.qtd <= 0) sacola = sacola.filter(function (i) { return i.marmita.id !== mId; });
  renderSacola();
  if (delta > 0) verificarSugestao();
}

function removerItem(mId) {
  sacola = sacola.filter(function (i) { return i.marmita.id !== mId; });
  renderSacola();
}

// ================================================================
// LÓGICA DE GRUPOS
// Total de unidades → distribui pelos planos em cascata
// Ex: 10 marmitas = 1 grupo semanal (7 un × R$21,90) + 3 avulsas
//     17 marmitas = 1 quinzenal (15 × R$20,90) + 2 avulsas
//     32 marmitas = 1 mensal (30 × R$19,90) + 2 avulsas
//
// Cada item da sacola mantém a quantidade total;
// calculamos a distribuição de valores na renderização.
// ================================================================
function calcularGrupos() {
  // Lista plana de todas as unidades na sacola (marmita, índice de posição)
  var unidades = []; // { marmita }
  sacola.forEach(function (item) {
    for (var q = 0; q < item.qtd; q++) {
      unidades.push({ marmita: item.marmita });
    }
  });

  var total = unidades.length;
  var grupos = []; // { plano, itens:[ {marmita, qtd} ] }

  var restante = unidades.slice();

  // Distribui pelos planos maiores primeiro (mensal → quinzenal → semanal → avulso)
  var planosDesc = PLANOS.slice().reverse(); // mensal, quinzenal, semanal, avulso
  planosDesc.forEach(function (p) {
    if (p.id === 'avulso') return; // avulso é o resto
    while (restante.length >= p.unidades) {
      var fatia = restante.splice(0, p.unidades);
      // agrupa por marmita dentro da fatia
      var mapa = {};
      fatia.forEach(function (u) {
        var k = u.marmita.id;
        if (!mapa[k]) mapa[k] = { marmita: u.marmita, qtd: 0 };
        mapa[k].qtd++;
      });
      grupos.push({ plano: p, itens: Object.values(mapa) });
    }
  });

  // Resto = avulso
  if (restante.length > 0) {
    var mapa = {};
    restante.forEach(function (u) {
      var k = u.marmita.id;
      if (!mapa[k]) mapa[k] = { marmita: u.marmita, qtd: 0 };
      mapa[k].qtd++;
    });
    grupos.push({ plano: PLANOS[0], itens: Object.values(mapa) }); // avulso
  }

  return grupos;
}

// ================================================================
// SACOLA: RENDERIZAR
// ================================================================
function renderSacola() {
  var totalItens = sacola.reduce(function (a, i) { return a + i.qtd; }, 0);
  sacolaCount.textContent = totalItens;

  if (sacola.length === 0) {
    sacolaVazia.style.display  = 'flex';
    sacolaRodape.style.display = 'none';
    sacolaLista.innerHTML      = '';
    return;
  }

  sacolaVazia.style.display  = 'none';
  sacolaRodape.style.display = 'block';
  sacolaLista.innerHTML      = '';

  var grupos = calcularGrupos();
  var totalValor = 0;

  grupos.forEach(function (g) {
    var isAvulso    = g.plano.id === 'avulso';
    var isMensal    = g.plano.id === 'mensal';
    var classeGrupo = isAvulso ? 'grupo-avulso' : (isMensal ? 'grupo-laranja' : 'grupo-verde');
    var classeClasse= isAvulso ? '' : (isMensal ? 'grupo-laranja' : 'grupo-verde');

    var totalGrupo = g.itens.reduce(function (a, i) { return a + i.qtd; }, 0);
    var totalPreco = (g.plano.preco * totalGrupo).toFixed(2).replace('.', ',');
    var badgeTexto = isAvulso
      ? 'Avulso · R$ ' + g.plano.preco.toFixed(2).replace('.', ',') + '/un'
      : g.plano.nome + ' · ' + g.plano.unidades + ' un · R$ ' + g.plano.preco.toFixed(2).replace('.', ',') + '/un';

    var grupDiv = document.createElement('div');
    grupDiv.className = 'grupo-plano ' + classeClasse;

    var headerHtml =
      '<div class="grupo-header">' +
        '<span>' + g.plano.icon + ' ' + badgeTexto + '</span>' +
        '<span>R$ ' + totalPreco + '</span>' +
      '</div>';

    grupDiv.innerHTML = headerHtml;

    g.itens.forEach(function (item) {
      var precoUn  = g.plano.preco;
      var precoItem= (precoUn * item.qtd).toFixed(2).replace('.', ',');
      totalValor  += precoUn * item.qtd;

      var row = document.createElement('div');
      row.className = 'sacola-item';
      row.innerHTML =
        '<img class="item-img" src="' + IMG + '" alt="Marmita ' + item.marmita.num + '"/>' +
        '<div class="item-info">' +
          '<div class="item-nome">Marmita ' + item.marmita.num + ' – ' + item.marmita.proteina + '</div>' +
          '<div class="item-preco">R$ ' + precoItem + '</div>' +
        '</div>' +
        '<div class="item-ctrl">' +
          '<button class="ctrl-btn ctrl-menos" data-id="' + item.marmita.id + '">−</button>' +
          '<span class="ctrl-qtd">' + item.qtd + '</span>' +
          '<button class="ctrl-btn ctrl-mais" data-id="' + item.marmita.id + '">+</button>' +
          '<button class="ctrl-del" data-id="' + item.marmita.id + '">🗑️</button>' +
        '</div>';
      grupDiv.appendChild(row);
    });

    sacolaLista.appendChild(grupDiv);
  });

  // Bind botões
  sacolaLista.querySelectorAll('.ctrl-menos').forEach(function (b) {
    b.addEventListener('click', function () { alterarQtd(parseInt(this.dataset.id), -1); });
  });
  sacolaLista.querySelectorAll('.ctrl-mais').forEach(function (b) {
    b.addEventListener('click', function () { alterarQtd(parseInt(this.dataset.id), +1); });
  });
  sacolaLista.querySelectorAll('.ctrl-del').forEach(function (b) {
    b.addEventListener('click', function () { removerItem(parseInt(this.dataset.id)); });
  });

  // Totais
  var fmt = function (v) { return 'R$ ' + v.toFixed(2).replace('.', ','); };
  subtotalEl.textContent = fmt(totalValor);
  totalEl.textContent    = fmt(totalValor);
}

// ================================================================
// VERIFICAR SUGESTÃO DE PLANO
// ================================================================
function verificarSugestao() {
  var total = sacola.reduce(function (a, i) { return a + i.qtd; }, 0);

  var sugestao = null;
  if (total >= 30 && !popupJaMostrado.mensal) {
    sugestao = PLANOS.find(function (p) { return p.id === 'mensal'; });
  } else if (total >= 15 && !popupJaMostrado.quinzenal) {
    sugestao = PLANOS.find(function (p) { return p.id === 'quinzenal'; });
  } else if (total >= 7 && !popupJaMostrado.semanal) {
    sugestao = PLANOS.find(function (p) { return p.id === 'semanal'; });
  }

  if (sugestao) {
    popupJaMostrado[sugestao.id] = true;
    abrirPopupSugestao(sugestao, total);
  }
}

function abrirPopupSugestao(p, qtd) {
  popupPlanoSugerido = p;
  var precoAvulso   = PLANOS[0].preco;
  var economia      = ((precoAvulso - p.preco) * qtd).toFixed(2).replace('.', ',');
  var totalSugerido = (p.preco * p.unidades).toFixed(2).replace('.', ',');

  popupTitulo.textContent = '💡 Você pode economizar!';
  popupMsg.innerHTML =
    'Você atingiu <strong>' + qtd + ' marmitas</strong>! ' +
    'Com o <strong>' + p.nome + '</strong> você paga apenas ' +
    '<strong>R$ ' + p.preco.toFixed(2).replace('.', ',') + '/un</strong> ' +
    '(' + p.unidades + ' un por R$ <strong>' + totalSugerido + '</strong>) ' +
    'e economiza <strong>R$ ' + economia + '</strong> nestas unidades.<br/><br/>Quer migrar para o ' + p.nome + '?';

  popupBg.classList.add('show');
}

function fecharPopup() {
  popupBg.classList.remove('show');
  popupPlanoSugerido = null;
}

// ================================================================
// FINALIZAR PEDIDO → WHATSAPP
// ================================================================
function finalizarPedido() {
  var nome   = document.getElementById('fNome').value.trim();
  var end    = document.getElementById('fEnd').value.trim();
  var bairro = document.getElementById('fBairro').value.trim();
  var pagEl  = document.querySelector('input[name="pag"]:checked');
  var obs    = document.getElementById('fObs').value.trim();

  if (!nome || !end || !bairro || !pagEl) {
    formErro.textContent = '⚠️ Preencha nome, endereço, bairro e forma de pagamento.';
    formErro.classList.add('show');
    formErro.scrollIntoView({ behavior:'smooth', block:'center' });
    return;
  }
  formErro.classList.remove('show');

  var grupos = calcularGrupos();
  var listaItens = '';
  var totalValor = 0;

  grupos.forEach(function (g) {
    g.itens.forEach(function (item) {
      var precoUn  = g.plano.preco;
      var precoTot = (precoUn * item.qtd).toFixed(2).replace('.', ',');
      var linha = g.plano.id === 'avulso'
        ? item.qtd + 'x Marmita ' + item.marmita.num + ' (' + item.marmita.proteina + ') – Avulso – R$ ' + precoUn.toFixed(2).replace('.', ',') + '/un = R$ ' + precoTot
        : item.qtd + 'x Marmita ' + item.marmita.num + ' (' + item.marmita.proteina + ') – ' + g.plano.nome + ' – R$ ' + precoUn.toFixed(2).replace('.', ',') + '/un = R$ ' + precoTot;
      listaItens += linha + '\n';
      totalValor += precoUn * item.qtd;
    });
  });

  var msg =
    'Olá! Quero fazer um pedido na Lévi 🍱\n\n' +
    '👤 *Nome:* ' + nome + '\n' +
    '📍 *Endereço:* ' + end + '\n' +
    '🏘️ *Bairro:* ' + bairro + '\n' +
    '💳 *Pagamento:* ' + pagEl.value + '\n\n' +
    '🛍️ *Pedido:*\n' + listaItens + '\n' +
    '💰 *Total: R$ ' + totalValor.toFixed(2).replace('.', ',') + '*' +
    (obs ? '\n\n📝 *Observações:* ' + obs : '');

  window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg), '_blank');
}

// ================================================================
// EVENTOS
// ================================================================
function iniciarEventos() {
  // Cards: adicionar
  productsGrid.addEventListener('click', function (e) {
    var btn = e.target.closest('.btn-add');
    if (!btn) return;
    var id = parseInt(btn.getAttribute('data-id'));
    var m  = MARMITAS.find(function (x) { return x.id === id; });
    if (!m) return;
    adicionarItem(m);
    feedbackBotao(btn);
  });

  // Pop-up sugestão
  popupSim.addEventListener('click', function () {
    if (popupPlanoSugerido) { selecionarPlano(popupPlanoSugerido); }
    fecharPopup();
    abrirSacola();
  });
  popupNao.addEventListener('click', fecharPopup);
  popupBg.addEventListener('click', function (e) { if (e.target === popupBg) fecharPopup(); });

  // Sacola
  sacolaBtn.addEventListener('click', abrirSacola);
  if (heroSacolaBtn) heroSacolaBtn.addEventListener('click', abrirSacola);
  sacolaX.addEventListener('click', fecharSacola);
  overlay.addEventListener('click', fecharSacola);
  btnFinalizar.addEventListener('click', finalizarPedido);

  // Menu mobile
  hamburger.addEventListener('click', function () {
    hamburger.classList.toggle('open');
    nav.classList.toggle('open');
  });
  document.querySelectorAll('.nav-link').forEach(function (l) {
    l.addEventListener('click', function () { hamburger.classList.remove('open'); nav.classList.remove('open'); });
  });

  // Voltar topo
  backTop.addEventListener('click', function () { window.scrollTo({ top:0, behavior:'smooth' }); });

  // Links âncora
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var alvo = document.querySelector(this.getAttribute('href'));
      if (!alvo) return;
      e.preventDefault();
      window.scrollTo({ top: alvo.getBoundingClientRect().top + window.scrollY - header.offsetHeight - 8, behavior:'smooth' });
    });
  });

  // Galeria drag
  var gal = document.querySelector('.gallery-strip');
  if (gal) {
    var drag=false, ix=0, si=0;
    gal.addEventListener('mousedown',  function(e){drag=true;ix=e.pageX-gal.offsetLeft;si=gal.scrollLeft;gal.style.cursor='grabbing'});
    gal.addEventListener('mouseleave', function(){drag=false;gal.style.cursor=''});
    gal.addEventListener('mouseup',    function(){drag=false;gal.style.cursor=''});
    gal.addEventListener('mousemove',  function(e){if(!drag)return;e.preventDefault();gal.scrollLeft=si-(e.pageX-gal.offsetLeft-ix)*1.5});
  }
}

function abrirSacola() {
  sacolaEl.classList.add('open');
  overlay.classList.add('show');
  document.body.style.overflow = 'hidden';
}
function fecharSacola() {
  sacolaEl.classList.remove('open');
  overlay.classList.remove('show');
  document.body.style.overflow = '';
}

// ================================================================
// SCROLL
// ================================================================
function iniciarScroll() {
  var secs  = document.querySelectorAll('section[id]');
  var links = document.querySelectorAll('.nav-link');
  window.addEventListener('scroll', function () {
    var y    = window.scrollY;
    var docH = document.documentElement.scrollHeight - window.innerHeight;
    scrollBarEl.style.width = ((y/docH)*100)+'%';
    header.classList.toggle('scrolled', y > 50);
    backTop.classList.toggle('visible', y > 400);
    document.querySelectorAll('.reveal:not(.visible)').forEach(function(el){
      if(el.getBoundingClientRect().top < window.innerHeight*.9) el.classList.add('visible');
    });
    var off=header.offsetHeight+30;
    secs.forEach(function(s){
      var top=s.offsetTop-off;
      if(y>=top&&y<top+s.offsetHeight){
        links.forEach(function(l){l.classList.remove('active')});
        var a=document.querySelector('.nav-link[href="#'+s.id+'"]');
        if(a) a.classList.add('active');
      }
    });
  },{passive:true});
}

// ================================================================
// FEEDBACK BOTÃO ADICIONAR
// ================================================================
function feedbackBotao(btn) {
  var orig=btn.textContent;
  btn.textContent='✅ Ok!';
  btn.style.background='var(--verde-dk)';
  setTimeout(function(){btn.textContent=orig;btn.style.background='';},1300);
}