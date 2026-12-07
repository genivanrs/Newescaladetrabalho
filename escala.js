/* ============================
   URL DO APPS SCRIPT (cole a sua)
============================ */
const API_URL = "https://script.google.com/macros/s/AKfycbyCgD0RcagkUMehxAH8cAQjWeRv_AmTYPcyRzgozuVlMKV25nFqSBDLGPIKXPL_h1LKMA/exec";

/* Configuração usada se ainda não houver nada salvo */
const CONFIG_PADRAO = {
  motoristas: ["Fabiano", "Junior", "Hiago"],
  dataInicio: "2025-01-01", // 1º dia de um bloco de 3 dias
  ordem: [0, 1, 2],         // nessa data: [quem está de Dia, Noite, Folga]
  trocas: {}                // ajustes: { "2025-03-10": { dia: 1, noite: 0 } }
};

async function carregarConfig() {
  try {
    const res = await fetch(API_URL, { cache: "no-store" });
    const cfg = await res.json();
    if (cfg && cfg.motoristas) {
      localStorage.setItem("configEscala", JSON.stringify(cfg));
      return cfg;
    }
  } catch (e) {
    console.warn("Sem conexão, usando config salva no aparelho", e);
  }
  const salvo = localStorage.getItem("configEscala");
  return salvo ? JSON.parse(salvo) : structuredClone(CONFIG_PADRAO);
}

/* Date -> "AAAA-MM-DD" */
function isoData(d) {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${dia}`;
}

function paraUTC(iso) {
  const [a, m, d] = iso.split("-").map(Number);
  return Date.UTC(a, m - 1, d);
}

function diasEntre(isoA, isoB) {
  return Math.round((paraUTC(isoB) - paraUTC(isoA)) / 86400000);
}

/* Retorna o ÍNDICE do motorista em cada turno numa data */
function escalaDoDia(config, iso, ignorarTrocas = false) {
  const t = config.trocas && config.trocas[iso];
  if (t && !ignorarTrocas) {
    return { dia: t.dia, noite: t.noite, folga: 3 - t.dia - t.noite, alterado: true };
  }

  const ordem = config.ordem || [0, 1, 2];
  const diff = diasEntre(config.dataInicio, iso);
  const bloco = ((Math.floor(diff / 3) % 3) + 3) % 3; // 0, 1 ou 2

  // A cada 3 dias: Dia -> Noite -> Folga -> Dia
  return {
    dia:   ordem[(3 - bloco) % 3],
    noite: ordem[(4 - bloco) % 3],
    folga: ordem[(5 - bloco) % 3],
    alterado: false
  };
}
