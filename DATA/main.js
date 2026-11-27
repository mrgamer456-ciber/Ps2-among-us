// {"name":"Backrooms Menu","author":"Project-GPT","version":"1.0","icon":"","file":"DATA/main.js"}
// Backrooms PS2 - AthenaEnv
// Assets esperados: DATA/menu_bg.bmp e DATA/Main.wav

Screen.setParam(Screen.DEPTH_TEST_ENABLE, false);
Screen.setVSync(true);

const mode = Screen.getMode();
const W = mode.width;
const H = mode.height;

const WHITE = Color.new(245, 242, 220, 255);
const YELLOW = Color.new(255, 210, 80, 255);
const DARK = Color.new(8, 7, 5, 170);
const PANEL = Color.new(15, 13, 8, 210);
const MUTED = Color.new(190, 180, 150, 255);

const font = new Font("default");
font.color = WHITE;
font.outline_color = Color.new(0, 0, 0, 255);
font.outline = 2.0;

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

const menuItems = ["INICIAR", "OPCOES", "CREDITOS"];

function drawText(text, x, y, color, scale) {
    font.color = color;
    font.scale = scale;
    font.print(x, y, text);
}

function drawCentered(text, y, color, scale) {
    const approximateWidth = text.length * 11 * scale;
    drawText(text, (W - approximateWidth) / 2, y, color, scale);
}

function drawBackground() {
    if (background) {
        background.draw(0, 0);
    } else {
        Draw.rect(0, 0, W, H, Color.new(65, 55, 30, 255));
    }

    Draw.rect(0, 0, W, H, DARK);
    Draw.rect(0, H - 54, W, 54, Color.new(0, 0, 0, 155));
}

function drawMainMenu() {
    drawCentered("BACKROOMS", 58, YELLOW, 2.0);
    drawCentered("PLAYSTATION 2", 91, WHITE, 0.8);

    Draw.rect(W * 0.29, 145, W * 0.42, 190, PANEL);

    for (let i = 0; i < menuItems.length; i++) {
        const y = 174 + i * 52;
        if (i === selected) {
            const pulse = 185 + Math.floor((Math.sin(frame * 0.12) + 1) * 35);
            Draw.rect(W * 0.33, y - 8, W * 0.34, 37, Color.new(125, 91, 30, pulse));
            drawCentered("> " + menuItems[i] + " <", y, YELLOW, 1.15);
        } else {
            drawCentered(menuItems[i], y, WHITE, 1.0);
        }
    }

    drawText("D-PAD: NAVEGAR     X: SELECIONAR", 18, H - 34, MUTED, 0.72);
}

function drawOptions() {
    drawCentered("OPCOES", 70, YELLOW, 1.7);
    Draw.rect(W * 0.18, 145, W * 0.64, 150, PANEL);

    drawCentered("MUSICA: " + (musicEnabled ? "LIGADA" : "DESLIGADA"), 185,
        musicEnabled ? YELLOW : WHITE, 1.0);
    drawCentered("X OU ESQUERDA/DIREITA: ALTERAR", 235, MUTED, 0.7);
    drawCentered("O: VOLTAR", H - 75, WHITE, 0.8);
}

function drawCredits() {
    drawCentered("CREDITOS", 70, YELLOW, 1.7);
    Draw.rect(W * 0.18, 135, W * 0.64, 185, PANEL);
    drawCentered("PROJETO BACKROOMS", 165, WHITE, 0.95);
    drawCentered("DESENVOLVIMENTO: PROJECT-GPT", 205, WHITE, 0.78);
    drawCentered("APOIO: CHATGPT", 240, YELLOW, 0.9);
    drawCentered("ATHENAENV + PLAYSTATION 2", 275, MUTED, 0.72);
    drawCentered("O: VOLTAR", H - 75, WHITE, 0.8);
}

function drawStartScreen() {
    drawCentered("BACKROOMS", 75, YELLOW, 1.7);
    Draw.rect(W * 0.15, 155, W * 0.70, 130, PANEL);
    drawCentered("PRIMEIRA FASE EM DESENVOLVIMENTO", 190, WHITE, 0.82);
    drawCentered("ESTE MENU E A BASE DO PROJETO", 225, MUTED, 0.72);
    drawCentered("O: VOLTAR AO MENU", H - 75, YELLOW, 0.8);
}

function updateInput() {
    pad.update();

    if (page === 0) {
        if (pad.justPressed(Pads.UP)) {
            selected = (selected + menuItems.length - 1) % menuItems.length;
        }
        if (pad.justPressed(Pads.DOWN)) {
            selected = (selected + 1) % menuItems.length;
        }
        if (pad.justPressed(Pads.CROSS)) {
            if (selected === 0) page = 3;
            if (selected === 1) page = 1;
            if (selected === 2) page = 2;
        }
    } else if (page === 1) {
        if (pad.justPressed(Pads.CROSS) || pad.justPressed(Pads.LEFT) || pad.justPressed(Pads.RIGHT)) {
            musicEnabled = !musicEnabled;
            if (music) {
                if (musicEnabled) music.play();
                else music.pause();
            }
        }
        if (pad.justPressed(Pads.CIRCLE)) page = 0;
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
        drawText("AVISO: VERIFIQUE OS ARQUIVOS DA PASTA DATA", 12, 12, YELLOW, 0.62);
    }

    Screen.flip();
}, 0);
