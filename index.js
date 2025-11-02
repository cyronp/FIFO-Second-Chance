document.addEventListener("DOMContentLoaded", function () {
  const modal = document.getElementById("modal");
  const infoButton = document.getElementById("infoButton");
  const closeButton = document.getElementById("closeModal");

  infoButton.addEventListener("click", function () {
    modal.classList.add("active");
  });

  closeButton.addEventListener("click", function () {
    modal.classList.remove("active");
  });

  modal.addEventListener("click", function (e) {
    if (e.target === modal) {
      modal.classList.remove("active");
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal.classList.contains("active")) {
      modal.classList.remove("active");
    }
  });
});

const initialCampo = [
  { emoji: "👨🏽‍🦱", bit: 0 },
  { emoji: "👨🏿‍🦱", bit: 1 },
  { emoji: "👨🏻‍🦰", bit: 0 },
  { emoji: "👨🏾‍🦰", bit: 1 },
  { emoji: "🧔🏼", bit: 1 },
];

const initialReserva = [
  { emoji: "👨🏿‍🦱", bit: 0 },
  { emoji: "👨🏾‍🦰", bit: 0 },
  { emoji: "👩🏽‍🦱", bit: 0 },
  { emoji: "👨🏽‍🦲", bit: 0 },
];

let campo = [...initialCampo.map((p) => ({ ...p }))];
let reserva_players = [...initialReserva.map((p) => ({ ...p }))];

let stats = {
  moveCount: 0,
  secondChanceCount: 0,
  evictionCount: 0,
};

let isAnimating = false;

const campo_jogo = document.getElementById("campo_jogo");
const reserva_jogo = document.getElementById("reserva_campo");
const logContent = document.getElementById("logContent");

function addLog(message, type = "") {
  const entry = document.createElement("p");
  entry.className = `log-entry ${type}`;
  entry.textContent = message;

  if (
    logContent.children.length > 0 &&
    logContent.children[0].textContent === "Aguardando ação"
  ) {
    logContent.innerHTML = "";
  }

  logContent.insertBefore(entry, logContent.firstChild);

  while (logContent.children.length > 10) {
    logContent.removeChild(logContent.lastChild);
  }
}

function updateStats() {
  document.getElementById("moveCount").textContent = stats.moveCount;
  document.getElementById("secondChanceCount").textContent =
    stats.secondChanceCount;
  document.getElementById("evictionCount").textContent = stats.evictionCount;
}

function render() {
  campo_jogo.innerHTML = "";
  reserva_jogo.innerHTML = "";

  campo.forEach((player, idx) => {
    const playerDiv = document.createElement("div");
    playerDiv.className = "player";
    playerDiv.dataset.index = idx;

    const emojiDiv = document.createElement("div");
    emojiDiv.className = "player-emoji";
    emojiDiv.textContent = player.emoji;

    playerDiv.appendChild(emojiDiv);

    if (player.bit === 1) {
      const starDiv = document.createElement("div");
      starDiv.className = "star";
      starDiv.textContent = "⭐";
      playerDiv.appendChild(starDiv);
    }

    const posLabel = document.createElement("div");
    posLabel.style.position = "absolute";
    posLabel.style.top = "0";
    posLabel.style.left = "0";
    posLabel.style.fontSize = "0.8rem";
    posLabel.style.color = "white";
    posLabel.style.background = "rgba(0,0,0,0.5)";
    posLabel.style.padding = "2px 5px";
    posLabel.style.borderRadius = "3px";
    posLabel.textContent = idx + 1;
    playerDiv.appendChild(posLabel);

    campo_jogo.appendChild(playerDiv);
  });

  reserva_players.forEach((player) => {
    const playerDiv = document.createElement("div");
    playerDiv.className = "player";

    const emojiDiv = document.createElement("div");
    emojiDiv.className = "player-emoji";
    emojiDiv.textContent = player.emoji;

    playerDiv.appendChild(emojiDiv);

    if (player.bit === 1) {
      const starDiv = document.createElement("div");
      starDiv.className = "star";
      starDiv.textContent = "⭐";
      playerDiv.appendChild(starDiv);
    }

    reserva_jogo.appendChild(playerDiv);
  });
}

function addStar() {
  if (campo.length === 0) {
    addLog("Não há jogadores no campo!", "");
    return;
  }

  const idx = Math.floor(Math.random() * campo.length);
  const player = campo[idx];

  if (player.bit === 1) {
    addLog(
      `ℹJogador ${player.emoji} na posição ${idx + 1} já tem estrela!`,
      ""
    );
  } else {
    campo[idx].bit = 1;
    addLog(
      `Estrela adicionada ao jogador ${player.emoji} na posição ${idx + 1}!`,
      ""
    );
  }

  render();

  const players = campo_jogo.querySelectorAll(".player");
  if (players[idx]) {
    players[idx].classList.add("highlight");
    setTimeout(() => players[idx].classList.remove("highlight"), 800);
  }
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fifo_movement() {
  if (campo.length === 0) {
    addLog("Não há jogadores no campo para mover!", "");
    return;
  }

  if (isAnimating) {
    addLog("Aguarde a animação anterior terminar", "");
    return;
  }

  isAnimating = true;
  stats.moveCount++;
  updateStats();

  addLog(
    `Iniciando processo FIFO Second Chance (Movimento #${stats.moveCount})`,
    ""
  );

  const maxIter = campo.length * 2 + 5;
  let iter = 0;
  let foundVictim = false;

  while (iter < maxIter && !foundVictim) {
    iter++;
    const candidate = campo[0];

    if (!candidate) break;

    render();
    await wait(100);
    const players = campo_jogo.querySelectorAll(".player");
    if (players[0]) {
      players[0].classList.add("highlight");
    }
    await wait(600);

    if (candidate.bit === 1) {
      stats.secondChanceCount++;
      updateStats();

      addLog(
        `Jogador ${candidate.emoji} tem bit=1 → Segunda chance! (Limpando bit e movendo para o final)`,
        "second-chance"
      );

      if (players[0]) {
        players[0].classList.add("moving");
      }

      await wait(600);

      candidate.bit = 0;
      campo.push(campo.shift());

      render();
      await wait(400);
    } else {
      foundVictim = true;
      stats.evictionCount++;
      updateStats();

      addLog(
        `Jogador ${candidate.emoji} tem bit=0 → Será expulso para a reserva!`,
        "eviction"
      );

      if (players[0]) {
        players[0].classList.add("evicting");
      }

      await wait(800);

      const evicted = campo.shift();
      render();
      await wait(300);
      const incoming = reserva_players.shift();
      if (incoming) {
        addLog(
          `Jogador ${incoming.emoji} entra do banco de reserva para o campo!`,
          "incoming"
        );

        await wait(400);

        campo.push(incoming);
        render();

        await wait(300);

        const newPlayers = campo_jogo.querySelectorAll(".player");
        const lastPlayer = newPlayers[newPlayers.length - 1];
        if (lastPlayer) {
          lastPlayer.classList.add("incoming");
        }

        await wait(600);
      } else {
        addLog(`ℹNão há jogadores na reserva para entrar.`, "");
      }

      reserva_players.push(evicted);
      render();
      addLog(`Jogador ${evicted.emoji} foi movido para a reserva.`, "");

      await wait(400);
    }
  }

  if (!foundVictim && iter >= maxIter) {
    addLog(
      "Limite de iterações atingido (proteção contra loop infinito).",
      ""
    );
  }

  isAnimating = false;
  addLog(`Processo FIFO Second Chance concluído!`, "");
}

function resetSimulation() {
  campo = [...initialCampo.map((p) => ({ ...p }))];
  reserva_players = [...initialReserva.map((p) => ({ ...p }))];

  stats = {
    moveCount: 0,
    secondChanceCount: 0,
    evictionCount: 0,
  };

  updateStats();
  render();

  logContent.innerHTML =
    '<p class="log-entry">Simulação resetada! Aguardando ação</p>';
  addLog("🔄 Simulação resetada para o estado inicial.", "");
}

document.addEventListener("DOMContentLoaded", function () {
  const moveButton = document.getElementById("moveButton");
  const priorityButton = document.getElementById("priorityButton");
  const resetButton = document.getElementById("resetButton");

  if (moveButton) moveButton.addEventListener("click", fifo_movement);
  if (priorityButton) priorityButton.addEventListener("click", addStar);
  if (resetButton) resetButton.addEventListener("click", resetSimulation);

  render();
  updateStats();
});

window.fifo_movement = fifo_movement;
window.addStar = addStar;
window.resetSimulation = resetSimulation;
