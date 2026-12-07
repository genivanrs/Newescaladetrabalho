let config;
let ano = new Date().getFullYear();
let mes = new Date().getMonth();

async function iniciarAdmin() {
  config = await carregarConfig();
  config.trocas = config.trocas || {};
  config.ordem = config.ordem || [0, 1, 2];

  config.motoristas.forEach((n, i) => document.getElementById("nome" + i).value = n);
  document.getElementById("dataInicio").value = config.dataInicio;
  atualizarSelectsBase();
  desenharMes();
}

function atualizarNomes() {
  config.motoristas = [0, 1, 2].map(i =>
    document.getElementById("nome" + i).value.trim() || `Motorista ${i + 1}`);
  atualizarSelectsBase();
  desenharMes();
}

function atualizarSelectsBase() {
  ["baseDia", "baseNoite", "baseFolga"].forEach((id, p) => {
    const sel = document.getElementById(id);
    sel.innerHTML = "";
    config.motoristas.forEach((n, i) => sel.add(new Option(n, i)));
    sel.value = config.ordem[p];
  });
}

function lerBase() {
  const ordem = ["baseDia", "baseNoite", "baseFolga"]
    .map(id => Number(document.getElementById(id).value));

  if (new Set(ordem).size !== 3) {
    alert("Cada motorista deve aparecer uma única vez na escala base.");
    atualizarSelectsBase();
    return;
  }
  config.ordem = ordem;
  config.dataInicio = document.getElementById("dataInicio").value || config.dataInicio;
  desenharMes();
}

function mudarMes(delta) {
  mes += delta;
  if (mes < 0)  { mes = 11; ano--; }
  if (mes > 11) { mes = 0;  ano++; }
  desenharMes();
}

function criarSelect(valor) {
  const sel = document.createElement("select");
  config.motoristas.forEach((n, i) => sel.add(new Option(n, i)));
  sel.value = valor;
  return sel;
}

function desenharMes() {
  document.getElementById("mesAdmin").textContent =
    new Date(ano, mes).toLocaleString("pt-BR", { month: "long", year: "numeric" });

  const lista = document.getElementById("listaAdmin");
  lista.innerHTML = "";
  const total = new Date(ano, mes + 1, 0).getDate();

  for (let d = 1; d <= total; d++) {
    const data = new Date(ano, mes, d);
    const iso = isoData(data);
    const e = escalaDoDia(config, iso);

    const linha = document.createElement("div");
    linha.className = "linha-admin" + (e.alterado ? " alterado" : "");

    const rotulo = document.createElement("span");
    rotulo.textContent = data.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", weekday: "short" });

    const selDia = criarSelect(e.dia);
    const selNoite = criarSelect(e.noite);
    const mudar = () => alterarDia(iso, Number(selDia.value), Number(selNoite.value));
    selDia.onchange = mudar;
    selNoite.onchange = mudar;

    const folga = document.createElement("small");
    folga.textContent = "💤 " + config.motoristas[e.folga];

    linha.append(rotulo, "☀️", selDia, "🌙", selNoite, folga);

    if (e.alterado) {
      const btn = document.createElement("button");
      btn.textContent = "↩";
      btn.title = "Voltar ao automático";
      btn.onclick = () => { delete config.trocas[iso]; desenharMes(); };
      linha.append(btn);
    }
    lista.appendChild(linha);
  }
}

function alterarDia(iso, dia, noite) {
  if (dia === noite) {
    alert("A mesma pessoa não pode estar de Dia e de Noite.");
    desenharMes();
    return;
  }
  const auto = escalaDoDia(config, iso, true);
  if (auto.dia === dia && auto.noite === noite) delete config.trocas[iso];
  else config.trocas[iso] = { dia, noite };
  desenharMes();
}

async function salvar() {
  const senha = document.getElementById("senhaAdmin").value;
  const status = document.getElementById("status");
  if (!senha) { alert("Digite a senha de admin"); return; }

  // Remove ajustes com mais de 90 dias (o armazenamento tem limite de ~9 KB)
  const limite = isoData(new Date(Date.now() - 90 * 86400000));
  Object.keys(config.trocas).forEach(k => { if (k < limite) delete config.trocas[k]; });

  status.textContent = "Salvando...";
  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" }, // evita erro de CORS
      body: JSON.stringify({ senha, config })
    });
    const r = await res.json();
    if (r.ok) {
      localStorage.setItem("configEscala", JSON.stringify(config));
      status.textContent = "✅ Salvo! Todos já veem a nova escala.";
    } else {
      status.textContent = "❌ " + r.erro;
    }
  } catch (e) {
    status.textContent = "❌ Erro ao salvar: " + e.message;
  }
}

iniciarAdmin();