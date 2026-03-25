// --- VARIABLES DE ESTADO ---
let deck = [];
const suits = ["♠", "♣", "♥", "♦"];
const values = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

let playerHand = [];
let dealerHand = [];
let balance = 1000;
let currentBet = 0;
let gameOver = true; // Empieza en true para forzar apuesta inicial

// --- ELEMENTOS DEL DOM ---
const btnHit = document.getElementById("btn-hit");
const btnStay = document.getElementById("btn-stay");
const btnStart = document.getElementById("btn-start-round");
const msgDisplay = document.getElementById("message");

// --- LÓGICA DEL MAZO ---
function createDeck() {
    deck = [];
    for (let s of suits) {
        for (let v of values) {
            deck.push({ v, s });
        }
    }
    // Mezcla Fisher-Yates
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
}

// --- LÓGICA DE PUNTUACIÓN ---
function calculateScore(hand) {
    let score = 0;
    let aces = 0;
    for (let card of hand) {
        if (card.v === "A") {
            aces += 1;
            score += 11;
        } else if (["J", "Q", "K"].includes(card.v)) {
            score += 10;
        } else {
            score += parseInt(card.v);
        }
    }
    while (score > 21 && aces > 0) {
        score -= 10;
        aces -= 1;
    }
    return score;
}

// --- SISTEMA DE APUESTAS ---
function placeBet(amount) {
    if (!gameOver) return; // No apostar a mitad de mano
    if (balance >= amount) {
        balance -= amount;
        currentBet += amount;
        updateUI();
    } else {
        alert("Saldo insuficiente");
    }
}

function updateUI() {
    document.getElementById("balance").innerText = balance;
    document.getElementById("current-bet").innerText = currentBet;
}

// --- CONTROL DE RONDAS ---
btnStart.addEventListener("click", () => {
    if (currentBet === 0) return alert("¡Haz una apuesta!");
    
    // Resetear mesa
    gameOver = false;
    playerHand = [];
    dealerHand = [];
    document.getElementById("player-cards").innerHTML = "";
    document.getElementById("dealer-cards").innerHTML = "";
    msgDisplay.innerText = "¡Buena suerte!";
    
    // Bloquear botones de apuesta y activar juego
    btnStart.disabled = true;
    btnHit.disabled = false;
    btnStay.disabled = false;

    createDeck();
    dealCard('player');
    dealCard('dealer');
    dealCard('player');
    dealCard('dealer'); // En Blackjack real una queda oculta, aquí las mostramos para simplificar
});

function dealCard(target) {
    const card = deck.pop();
    const cardDiv = document.createElement("div");
    cardDiv.className = "card";
    cardDiv.innerText = `${card.v}${card.s}`;
    
    if (target === 'player') {
        playerHand.push(card);
        document.getElementById("player-cards").appendChild(cardDiv);
        let score = calculateScore(playerHand);
        document.getElementById("player-score").innerText = score;
        if (score > 21) endGame("¡Te pasaste! Pierdes tu apuesta.");
    } else {
        dealerHand.push(card);
        document.getElementById("dealer-cards").appendChild(cardDiv);
        document.getElementById("dealer-score").innerText = calculateScore(dealerHand);
    }
}

// --- TURNO DEL CRUPIER (IA) ---
btnStay.addEventListener("click", () => {
    btnHit.disabled = true;
    btnStay.disabled = true;

    let dScore = calculateScore(dealerHand);
    while (dScore < 17) {
        dealCard('dealer');
        dScore = calculateScore(dealerHand);
    }

    const pScore = calculateScore(playerHand);
    if (dScore > 21) endGame("¡Crupier se pasó! Ganas el doble.");
    else if (dScore > pScore) endGame("El Crupier gana.");
    else if (dScore < pScore) endGame("¡Ganaste la mano!");
    else endGame("Empate (Push). Te devolvemos tu dinero.");
});

btnHit.addEventListener("click", () => dealCard('player'));

// --- FINALIZACIÓN ---
function endGame(msg) {
    gameOver = true;
    msgDisplay.innerText = msg;
    btnHit.disabled = true;
    btnStay.disabled = true;
    btnStart.disabled = false;

    if (msg.includes("Ganas") || msg.includes("Ganaste")) {
        balance += currentBet * 2;
    } else if (msg.includes("Empate")) {
        balance += currentBet;
    }
    
    currentBet = 0;
    updateUI();

    if (balance <= 0) {
        alert("Bancarrota. ¡Recarga de $500 de cortesía!");
        balance = 500;
        updateUI();
    }
}

// Inicializar interfaz
updateUI();
btnHit.disabled = true;
btnStay.disabled = true;