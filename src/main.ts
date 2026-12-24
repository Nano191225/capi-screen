import { system, world } from "@minecraft/server";
import { enqueueScreen, Position } from "@commander-api/screen";

world.afterEvents.chatSend.subscribe((event) => {
    const player = event.sender;
    const message = event.message;
    system.runTimeout(() => {

        enqueueScreen(player, { position: Position.Top, text: message });
    }, 50);
});

system.runInterval(() => {
    const players = world.getPlayers();
    for (const player of players) {
        enqueueScreen(player, { position: Position.Top, text: new Date().getSeconds().toString() });
    }
});