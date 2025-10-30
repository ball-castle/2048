const GRID_SIZE = 4;
const TILE_VALUES = [2, 4];
const gridElement = document.getElementById("grid");
const scoreElement = document.getElementById("score");
const bestScoreElement = document.getElementById("best-score");
const newGameButton = document.getElementById("new-game");

let board = [];
let score = 0;
let bestScore = 0;
let hasWon = false;
let newTilePosition = null;

function init() {
    createBackgroundCells();
    loadBestScore();
    attachControls();
    startNewGame();
}

function createBackgroundCells() {
    gridElement.innerHTML = "";
    for (let i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
        const cell = document.createElement("div");
        cell.className = "cell";
        gridElement.appendChild(cell);
    }
}

function attachControls() {
    document.addEventListener("keydown", handleKeyDown);
    newGameButton.addEventListener("click", startNewGame);
    setupTouchControls();
}

function startNewGame() {
    board = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
    score = 0;
    hasWon = false;
    newTilePosition = null;

    addRandomTile();
    addRandomTile();
    renderBoard();
    updateScore(0);
}

function addRandomTile() {
    const emptyCells = [];
    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            if (board[row][col] === 0) {
                emptyCells.push({ row, col });
            }
        }
    }

    if (emptyCells.length === 0) {
        return false;
    }

    const { row, col } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    const value = Math.random() < 0.9 ? TILE_VALUES[0] : TILE_VALUES[1];
    board[row][col] = value;
    newTilePosition = { row, col };
    return true;
}

function renderBoard() {
    Array.from(gridElement.querySelectorAll(".tile")).forEach(tile => tile.remove());

    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            const value = board[row][col];
            if (value === 0) continue;

            const tile = document.createElement("div");
            tile.classList.add("tile");
            tile.classList.add(value <= 2048 ? `tile-${value}` : "tile-super");
            tile.textContent = value;
            tile.style.gridRowStart = row + 1;
            tile.style.gridColumnStart = col + 1;
            if (newTilePosition && newTilePosition.row === row && newTilePosition.col === col) {
                tile.classList.add("new");
            }
            gridElement.appendChild(tile);
        }
    }

    newTilePosition = null;
}

function handleKeyDown(event) {
    const keyMap = {
        ArrowUp: "up",
        ArrowDown: "down",
        ArrowLeft: "left",
        ArrowRight: "right",
    };

    const direction = keyMap[event.key];
    if (!direction) return;

    event.preventDefault();
    move(direction);
}

function move(direction) {
    const beforeMove = board.map(row => row.slice());

    switch (direction) {
        case "left":
            for (let row = 0; row < GRID_SIZE; row++) {
                const currentRow = board[row];
                const newRow = operateLine(currentRow);
                board[row] = newRow;
            }
            break;
        case "right":
            for (let row = 0; row < GRID_SIZE; row++) {
                const currentRow = board[row].slice().reverse();
                const newRow = operateLine(currentRow).reverse();
                board[row] = newRow;
            }
            break;
        case "up":
            for (let col = 0; col < GRID_SIZE; col++) {
                const column = [];
                for (let row = 0; row < GRID_SIZE; row++) column.push(board[row][col]);
                const newColumn = operateLine(column);
                for (let row = 0; row < GRID_SIZE; row++) board[row][col] = newColumn[row];
            }
            break;
        case "down":
            for (let col = 0; col < GRID_SIZE; col++) {
                const column = [];
                for (let row = 0; row < GRID_SIZE; row++) column.push(board[row][col]);
                const newColumn = operateLine(column.slice().reverse()).reverse();
                for (let row = 0; row < GRID_SIZE; row++) board[row][col] = newColumn[row];
            }
            break;
    }

    if (!boardsEqual(beforeMove, board)) {
        addRandomTile();
        renderBoard();
        updateScore(score);
        checkState();
    }
}

function operateLine(line) {
    const filtered = line.filter(value => value !== 0);
    const merged = [];

    for (let i = 0; i < filtered.length; i++) {
        const current = filtered[i];
        const next = filtered[i + 1];
        if (current === next) {
            const mergedValue = current * 2;
            merged.push(mergedValue);
            score += mergedValue;
            i++;
        } else {
            merged.push(current);
        }
    }

    while (merged.length < GRID_SIZE) {
        merged.push(0);
    }

    return merged;
}

function boardsEqual(a, b) {
    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            if (a[row][col] !== b[row][col]) {
                return false;
            }
        }
    }
    return true;
}

function checkState() {
    if (!hasWon && board.some(row => row.some(value => value === 2048))) {
        hasWon = true;
        setTimeout(() => alert("恭喜达成 2048！继续挑战更高的分数吧！"), 50);
    }

    if (isGameOver()) {
        setTimeout(() => alert("没有可以移动的方块了，游戏结束！"), 50);
    }
}

function isGameOver() {
    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            if (board[row][col] === 0) return false;
            if (col < GRID_SIZE - 1 && board[row][col] === board[row][col + 1]) return false;
            if (row < GRID_SIZE - 1 && board[row][col] === board[row + 1][col]) return false;
        }
    }
    return true;
}

function updateScore(newScore) {
    scoreElement.textContent = newScore;
    if (newScore > bestScore) {
        bestScore = newScore;
        bestScoreElement.textContent = bestScore;
        saveBestScore();
    }
}

function loadBestScore() {
    if (typeof localStorage === "undefined") return;
    const stored = Number(localStorage.getItem("best-score"));
    if (!Number.isNaN(stored)) {
        bestScore = stored;
        bestScoreElement.textContent = bestScore;
    }
}

function saveBestScore() {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem("best-score", String(bestScore));
}

function setupTouchControls() {
    let touchStartX = 0;
    let touchStartY = 0;

    gridElement.addEventListener("touchstart", event => {
        const touch = event.touches[0];
        touchStartX = touch.clientX;
        touchStartY = touch.clientY;
    }, { passive: true });

    gridElement.addEventListener("touchend", event => {
        const touch = event.changedTouches[0];
        const deltaX = touch.clientX - touchStartX;
        const deltaY = touch.clientY - touchStartY;

        if (Math.abs(deltaX) < 30 && Math.abs(deltaY) < 30) return;

        if (Math.abs(deltaX) > Math.abs(deltaY)) {
            move(deltaX > 0 ? "right" : "left");
        } else {
            move(deltaY > 0 ? "down" : "up");
        }
    });
}

document.addEventListener("DOMContentLoaded", init);
