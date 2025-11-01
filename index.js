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

var campo = [
  { emoji: "👨🏽‍🦱", bit: "0" },
  { emoji: "👨🏿‍🦱", bit: "1" },
  { emoji: "👨🏻‍🦰", bit: "0" },
  { emoji: "👨🏾‍🦰", bit: "1" },
  { emoji: "🧔🏼", bit: "1" },
];

var reserva_players = [
  { emoji: "👨🏿‍🦱", bit: "0" },
  { emoji: "👨🏾‍🦰", bit: "0" },
];

const campo_jogo = document.getElementById("campo_jogo");

campo_jogo.innerHTML = "";

campo.forEach((player) => {
  const playerDiv = document.createElement("div");
  playerDiv.className = "player";

  const emojiDiv = document.createElement("div");
  emojiDiv.className = "player-emoji";
  emojiDiv.textContent = player.emoji;

  playerDiv.appendChild(emojiDiv);

  if (player.bit === "1") {
    const starDiv = document.createElement("div");
    starDiv.className = "star";
    starDiv.textContent = "⭐";
    playerDiv.appendChild(starDiv);
  }

  campo_jogo.appendChild(playerDiv);
});

const reserva_jogo = document.getElementById("reserva_campo");

reserva_jogo.innerHTML = "";

reserva_players.forEach((player) => {
  const playerDiv = document.createElement("div");
  playerDiv.className = "player";

  const emojiDiv = document.createElement("div");
  emojiDiv.className = "player-emoji";
  emojiDiv.textContent = player.emoji;

  playerDiv.appendChild(emojiDiv);

  if (player.bit === "1") {
    const starDiv = document.createElement("div");
    starDiv.className = "star";
    starDiv.textContent = "⭐";
    playerDiv.appendChild(starDiv);
  }
  reserva_jogo.appendChild(playerDiv)
});


function fifo_movement(){
  var campo_length = campo.length;
  var reserva_length = reserva_players.length;

  var movement = campo.splice(0);

  reserva_players.push(movement)

  console.log(reserva_players)
}