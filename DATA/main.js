// {"name":"Backrooms Menu","author":"Project-GPT","version":"1.2","icon":"","file":"DATA/main.js"}
// Backrooms PS2 - AthenaEnv | v1.2: polling original restaurado
// Assets: DATA/menu_bg.bmp e DATA/Main.wav

Screen.setParam(Screen.DEPTH_TEST_ENABLE, false);
Screen.setVSync(true);

const mode = Screen.getMode();
const W = mode.width;
const H = mode.height;

const WHITE = Color.new(245, 242, 220, 255);
const YELLOW = Color.new(255, 215, 95, 255);
const MUTED = Color.new(205, 195, 165, 255);
const PANEL = Color.new(10, 9, 6, 105);
const SELECTED = Color.new(100, 75, 25, 150);
const VERY_LIGHT_SHADE = Color.new(0, 0, 0, 28);

const font = new Font("default");
font.color = WHITE;
font.outline_color = Color.new(0, 0, 0, 255);
font.outline = 1.0;

let background = null;
let music = null;
let assetsOK = true;

try {
    background = new Image("DATA/menu_bg.bmp");
    background.width = W;
    background.height = H;
    background.color = Color.new(255, 255, 255, 255);
} catch (e) {
    assetsOK = false;
}

try {
    music = Sound.Stream("DATA/Main.wav");
    music.loop = true;
    Sound.setVolume(75);
    music.play();
} catch (e) {
    assetsOK = false;
}

const pad = Pads.get(0);
let page = 0; // 0 menu, 1 opcoes, 2 creditos, 3 iniciar
let selected = 0;
let musicEnabled = true;
let frame = 0;
let lastActionFrame = -10;

const menuItems = ["INICIAR", "OPCOES", "CREDITOS"];

function textAt(text, x, y, color, scale) {
    font.color = color;
    font.scale = scale;
    font.print(Math.floor(x), Math.floor(y), text);
}

function centerText(text, y, color, scale, xOffset) {
    // Largura aproximada conservadora; posição fixa evita cálculos instáveis.
    const width = text.length * 8 * scale;
    const x = Math.max(8, Math.floor((W - width) / 2) + (xOffset || 0));
    textAt(text, x, y, color, scale);
}

function drawBackground() {
    if (background) {
        background.draw(0, 0);
    } else {
        Draw.rect(0, 0, W, H, Color.new(75, 65, 38, 255));
    }
    // Sombra bem leve: preserva a imagem clara.
    Draw.rect(0, 0, W, H, VERY_LIGHT_SHADE);
    Draw.rect(0, H - 38, W, 38, Color.new(0, 0, 0, 85));
}

function drawMainMenu() {
    centerText("BACKROOMS", 48, YELLOW, 1.5);
    centerText("PLAYSTATION 2", 78, WHITE, 1.0);
    Draw.rect(Math.floor(W * 0.28), 125, Math.floor(W * 0.44), 190, PANEL);

    for (let i = 0; i < menuItems.length; i++) {
        const y = 155 + i * 48;
        if (i === selected) {
            Draw.rect(Math.floor(W * 0.32), y - 5, Math.floor(W * 0.36), 32, SELECTED);
            centerText("> " + menuItems[i] + " <", y, YELLOW, 1.0);
        } else {
            centerText(menuItems[i], y, WHITE, 1.0);
        }
    }
    textAt("D-PAD: NAVEGAR   X: SELECIONAR", 12, H - 26, MUTED, 0.8);
}

function drawOptions() {
    centerText("OPCOES", 65, YELLOW, 1.3);
    Draw.rect(Math.floor(W * 0.16), 125, Math.floor(W * 0.68), 155, PANEL);

    // Textos curtos e posições simples para evitar travamento no desenho.
    textAt("MUSICA", Math.floor(W * 0.30), 165, WHITE, 1.0);
    textAt(musicEnabled ? "LIGADA" : "DESLIGADA", Math.floor(W * 0.53), 165,
        musicEnabled ? YELLOW : MUTED, 1.0);
    centerText("X: LIGAR / DESLIGAR", 215, MUTED, 0.9);
    centerText("O: VOLTAR", H - 58, WHITE, 0.9);
}

function drawCredits() {
    centerText("CREDITOS", 65, YELLOW, 1.3);
    Draw.rect(Math.floor(W * 0.16), 120, Math.floor(W * 0.68), 185, PANEL);
    centerText("PROJETO BACKROOMS", 150, WHITE, 1.0);
    centerText("DESENVOLVIMENTO: PROJECT-GPT", 190, WHITE, 0.8);
    centerText("APOIO: CHATGPT", 225, YELLOW, 0.9);
    centerText("ATHENAENV + PLAYSTATION 2", 260, MUTED, 0.8);
    centerText("O: VOLTAR", H - 58, WHITE, 0.9);
}

function drawStartScreen() {
    centerText("BACKROOMS", 65, YELLOW, 1.3);
    Draw.rect(Math.floor(W * 0.13), 140, Math.floor(W * 0.74), 130, PANEL);
    centerText("PRIMEIRA FASE EM", 175, WHITE, 1.0);
    centerText("DESENVOLVIMENTO", 205, WHITE, 1.0);
    centerText("O: VOLTAR AO MENU", H - 58, YELLOW, 0.9);
}

function toggleMusic() {
    musicEnabled = !musicEnabled;
    if (music) {
        try {
            if (musicEnabled) music.play();
            else music.pause();
        } catch (e) {
            // Mantem o menu responsivo mesmo se o controle de audio falhar.
        }
    }
}

function updateInput() {
    pad.update();

    if (page === 0) {
        if (pad.justPressed(Pads.UP)) {
            selected = (selected + 2) % 3;
        } else if (pad.justPressed(Pads.DOWN)) {
            selected = (selected + 1) % 3;
        } else if (pad.justPressed(Pads.CROSS)) {
            if (selected === 0) page = 3;
            else if (selected === 1) page = 1;
            else page = 2;
        }
    } else if (page === 1) {
        if (pad.justPressed(Pads.CIRCLE)) {
            page = 0;
        } else if (pad.justPressed(Pads.CROSS) || pad.justPressed(Pads.LEFT) || pad.justPressed(Pads.RIGHT)) {
            toggleMusic();
        }
    } else {
        if (pad.justPressed(Pads.CIRCLE)) page = 0;
    }
}

os.setInterval(() => {
    frame++;
    updateInput();

    Screen.clear(Color.new(0, 0, 0, 255));
    drawBackground();

    if (page === 0) drawMainMenu();
    else if (page === 1) drawOptions();
    else if (page === 2) drawCredits();
    else drawStartScreen();

    if (!assetsOK) {
        textAt("VERIFIQUE OS ARQUIVOS DA PASTA DATA", 10, 10, YELLOW, 0.8);
    }

    Screen.flip();
}, 0);
