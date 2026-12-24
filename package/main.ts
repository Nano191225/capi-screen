import { Player, system, world } from "@minecraft/server";

declare module "@minecraft/server" {
    interface System {
        isCapiScreenLoaded: boolean;
    }
}

Object.defineProperty(system, "isCapiScreenLoaded", {
    get() {
        return world.getDimension("overworld").runCommand("function capi/73e8fa11-4503-43ed-af27-c009b42aa9fd").successCount > 0;
    },
});

export enum Position {
    Top = "t",
    TopRight = "tr",
    Right = "r",
    BottomRight = "br",
    BottomLeft = "bl",
    Left = "l",
    TopLeft = "tl",
}

export interface ScreenParams {
    position: Position;
    index?: number;
    text?: string;
}

const SCREEN_SYMBOL = "§Ø";
const data = new Map<string, Map<string, string>>();
const queue = new Map<string, Map<string, string>>();

system.runInterval(() => {
    for (const player of world.getAllPlayers()) {
        const playerQueue = queue.get(player.id);
        if (!playerQueue?.size) continue;
        const [code, text] = playerQueue.entries().next().value as [string, string];
        playerQueue.delete(code);
        if (!playerQueue.size) queue.delete(player.id);
        player.onScreenDisplay.setTitle(SCREEN_SYMBOL + code + text);
    }
});

export function enqueueScreen(player: Player, params: ScreenParams): void {
    const { position, index = 1, text = "" } = params;
    const code = position.padStart(2, " ").concat(index.toString());

    const playerData = getOrCreate(data, player.id);
    if ((playerData.get(code) ?? "") === text) return;
    playerData.set(code, text);
    getOrCreate(queue, player.id).set(code, text);
}

function getOrCreate(map: Map<string, Map<string, string>>, id: string): Map<string, string> {
    let inner = map.get(id);
    if (!inner) {
        inner = new Map();
        map.set(id, inner);
    }
    return inner;
}

export function clearAllScreens(player: Player): void {
    const playerData = data.get(player.id);
    if (!playerData?.size) return;
    const playerQueue = getOrCreate(queue, player.id);
    for (const code of playerData.keys()) {
        playerQueue.set(code, "");
    }
    playerData.clear();
}

world.afterEvents.playerLeave.subscribe(({ playerId: id }) => data.delete(id) && queue.delete(id));