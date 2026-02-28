document.addEventListener("DOMContentLoaded", () => {

    // =====================
    // TURN SYSTEM
    // =====================

    const turnContainer = document.getElementById("turnContainer");
    const turnNumber = document.getElementById("turnNumber");

    // Obtener turno guardado o iniciar en 1
    let currentTurn = parseInt(localStorage.getItem("clueTurn")) || 1;

    // Mostrar turno actual
    turnNumber.textContent = currentTurn;

    // Incrementar turno al hacer click
    turnContainer.addEventListener("click", () => {
        currentTurn++;
        turnNumber.textContent = currentTurn;
        localStorage.setItem("clueTurn", currentTurn);
    });

    // =============================
    // VARIABLES GLOBALES DEL TABLERO
    // =============================

    const allDots = document.querySelectorAll(".status-dot");

    // =============================
    // PLAYER INPUTS SYSTEM
    // =============================

    const playerInputs = document.querySelectorAll(".player-input");

    // Restaurar valores al cargar
    const savedPlayersRaw = localStorage.getItem("cluePlayers");
    let playersState = savedPlayersRaw ? JSON.parse(savedPlayersRaw) : {};

    playerInputs.forEach(input => {

        const key = input.dataset.player;
        if (!key) return;

        // Restaurar
        if (playersState[key]) {
            input.value = playersState[key];
        }

        // Guardar al escribir
        input.addEventListener("input", function () {

            const value = this.value.toUpperCase().slice(0, 3);
            this.value = value;

            playersState[key] = value;

            localStorage.setItem("cluePlayers", JSON.stringify(playersState));

            console.log("Saved:", playersState); // DEBUG
        });

    });

    const states = [
        { name: "empty", icon: "", border: "border-slate-700", bg: "bg-slate-800/50", text: "" },
        { name: "mine", icon: "lock", border: "border-gold", bg: "bg-gold/10", text: "text-gold" },
        { name: "no", icon: "close", border: "border-[#bd0f2c]", bg: "bg-[#bd0f2c]/10", text: "text-[#bd0f2c]" },
        { name: "maybe", icon: "help", border: "border-yellow-500", bg: "bg-yellow-500/10", text: "text-yellow-500" },
        { name: "info", icon: "search", border: "border-blue-500", bg: "bg-blue-500/10", text: "text-blue-500" },
        { name: "yes", icon: "check", border: "border-green-500", bg: "bg-green-500/10", text: "text-green-500" }
    ];

    let boardState = loadGame() || {};



    // =============================
    // INICIALIZACIÓN
    // =============================

    allDots.forEach((dot, index) => {

        if (boardState[index] === undefined) {
            boardState[index] = 0;
        }

        applyState(dot, states[boardState[index]]);

        dot.addEventListener("click", () => {

            boardState[index]++;
            if (boardState[index] >= states.length) {
                boardState[index] = 0;
            }

            applyState(dot, states[boardState[index]]);
            saveGame();

        });

    });

    // =============================
    // FUNCIONES
    // =============================

    function applyState(dot, state) {
        dot.className = "status-dot";
        dot.classList.add("border-2", state.border, state.bg);

        dot.innerHTML = state.icon
            ? `<span class="material-symbols-outlined text-[16px] ${state.text}">${state.icon}</span>`
            : "";
    }

    function saveGame() {
        localStorage.setItem("clueGameState", JSON.stringify(boardState));
    }

    function loadGame() {
        const saved = localStorage.getItem("clueGameState");
        return saved ? JSON.parse(saved) : null;
    }

    // =============================
    // RESET CON MODAL (AHORA SÍ EN EL MISMO SCOPE)
    // =============================

    const resetBtn = document.getElementById("resetBoard");
    const resetModal = document.getElementById("resetModal");
    const confirmResetBtn = document.getElementById("confirmReset");
    const cancelResetBtn = document.getElementById("cancelReset");

    resetBtn.addEventListener("click", () => {
        resetModal.classList.remove("hidden");
    });

    cancelResetBtn.addEventListener("click", () => {
        resetModal.classList.add("hidden");
    });

    confirmResetBtn.addEventListener("click", () => {

        // Vaciar estado
        boardState = {};

        // Reset visual
        allDots.forEach((dot, index) => {
            boardState[index] = 0;
            applyState(dot, states[0]);
        });

        // Borrar almacenamiento
        localStorage.removeItem("clueGameState");

        // Reset jugadores
        localStorage.removeItem("cluePlayers");
        playersState = {};
        playerInputs.forEach(input => input.value = "");

        resetModal.classList.add("hidden");

        // Reset turno
        localStorage.removeItem("clueTurn");
        currentTurn = 1;
        turnNumber.textContent = currentTurn;

    });

});


// =====================
// THEME SYSTEM
// =====================

const colorOptions = document.querySelectorAll(".color-option");

// Cargar color guardado
const savedTheme = localStorage.getItem("clueTheme");
if (savedTheme) {
    applyTheme(savedTheme);
}

// Evento click
colorOptions.forEach(option => {
    option.addEventListener("click", () => {
        const newColor = option.getAttribute("data-color");
        applyTheme(newColor);
        localStorage.setItem("clueTheme", newColor);
    });
});

function applyTheme(color) {
    // Cambiar variable CSS
    document.documentElement.style.setProperty("--tw-color-primary", color);

    // Actualizar todos los elementos que usan primary
    updateTailwindPrimary(color);

    // Efecto visual selección
    colorOptions.forEach(o => o.classList.remove("ring-2", "ring-offset-2"));
    const active = document.querySelector(`[data-color="${color}"]`);
    if (active) {
        active.classList.add("ring-2", "ring-offset-2", "ring-white");
    }
}

function updateTailwindPrimary(color) {
    const root = document.documentElement;

    root.style.setProperty("--primary", color);
    root.style.setProperty("--tw-primary", color);

    // Truco importante:
    document.querySelectorAll("*").forEach(el => {
        el.style.setProperty("--tw-ring-color", color);
    });

    // Cambiar meta dinámicamente
    tailwind.config.theme.extend.colors.primary = color;
}