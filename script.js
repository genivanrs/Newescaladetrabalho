let config = null;
let motoristaAtual = null; // índice do motorista
let ano = new Date().getFullYear();
let mes = new Date().getMonth();

async function iniciar() {
  config = await carregarConfig();
  preencherSelect();
  mostrarHoje();
}

function preencherSelect() {
  const sel = document.getElementById("motorista");
  sel.innerHTML = '<option value="">Selecione</option>';
  config.motoristas.forEach((nome, i) => sel.add(new Option(nome, i)));
}

function mostrarHoje() {
  const e = escalaDoDia(config, isoData(new Date()));
  document.getElementById("hojeDia").innerText = config.motoristas[e.dia];
  document.getElementById("hojeNoite").innerText = config.motoristas[e.noite];
}

function login() {
  const valor = document.getElementById("motorista").value;
  const senha = document.getElementById("senha").value;

  if (valor === "" || senha !== "1234") {
    alert("Motorista ou senha inválidos");
    return;
  }

  motoristaAtual = Number(valor);
  document.getElementById("login").classList.add("hidden");
  document.getElementById("escala").classList.remove("hidden");
  document.getElementById("titulo").innerText = "Escala de " + config.motoristas[motoristaAtual];
  gerarEscala();
}

function mudarMes(delta) {
  mes += delta;
  if (mes < 0)  { mes = 11; ano--; }
  if (mes > 11) { mes = 0;  ano++; }
  gerarEscala();
}

function gerarEscala() {
  document.getElementById("mes").innerText =
    new Date(ano, mes).toLocaleString("pt-BR", { month: "long", year: "numeric" });

  const lista = document.getElementById("lista");
  lista.innerHTML = "";

  const hojeIso = isoData(new Date());
  const totalDias = new Date(ano, mes + 1, 0).getDate();

  for (let d = 1; d <= totalDias; d++) {
    const data = new Date(ano, mes, d);
    const iso = isoData(data);
    const e = escalaDoDia(config, iso);

    let turno = "💤 Folga";
    if (e.dia === motoristaAtual) turno = "☀️ Dia";
    else if (e.noite === motoristaAtual) turno = "🌙 Noite";

    const semana = data.toLocaleDateString("pt-BR", { weekday: "short" });
    const div = document.createElement("div");
    div.className = "dia" + (iso === hojeIso ? " dia-hoje" : "");
    div.textContent = `${data.toLocaleDateString("pt-BR")} (${semana}) - ${turno}${e.alterado ? " ✏️" : ""}`;
    lista.appendChild(div);
  }
}

function logout() { location.reload(); }
function baixarPDF() { window.print(); }
function toggleModo() { document.body.classList.toggle("dark"); }

document.getElementById("verSenha").onclick = () => {
  const s = document.getElementById("senha");
  s.type = s.type === "password" ? "text" : "password";
};

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("service-worker.js");
}

iniciar();