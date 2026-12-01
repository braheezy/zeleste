import { Buttons, createZaza } from "./web/zaza.mjs";

const play = document.querySelector("#play");
const screen = document.querySelector("#screen").getContext("2d");
const keys = new Map([
    ["KeyZ", Buttons.A], ["KeyX", Buttons.B],
    ["KeyQ", Buttons.L], ["KeyE", Buttons.R],
    ["Enter", Buttons.START], ["Backspace", Buttons.SELECT],
    ["ArrowUp", Buttons.UP], ["ArrowDown", Buttons.DOWN],
    ["ArrowLeft", Buttons.LEFT], ["ArrowRight", Buttons.RIGHT],
]);
const saveKey = "zeleste.zaza.battery.v1";

play.addEventListener("click", async () => {
    play.disabled = true;
    play.textContent = "Loading…";
    let audio;
    try {
        audio = new AudioContext();
        await audio.resume();
        const response = await fetch("./roms/zeleste.gba");
        if (!response.ok) throw new Error(`ROM request failed (${response.status})`);
        const emu = await createZaza(new Uint8Array(await response.arrayBuffer()));

        let saved;
        try {
            saved = localStorage.getItem(saveKey);
            if (saved) emu.loadSave(Uint8Array.from(atob(saved), byte => byte.charCodeAt(0)));
        } catch (error) {
            console.warn("Could not load Zeleste save", error);
        }

        function persist() {
            try {
                const bytes = emu.readSave();
                if (!bytes.length) return;
                let binary = "";
                for (const byte of bytes) binary += String.fromCharCode(byte);
                const encoded = btoa(binary);
                if (encoded === saved) return;
                localStorage.setItem(saveKey, encoded);
                saved = encoded;
            } catch (error) {
                console.warn("Could not store Zeleste save", error);
            }
        }

        let held = 0;
        for (const type of ["keydown", "keyup"]) {
            addEventListener(type, event => {
                const button = keys.get(event.code);
                if (button === undefined) return;
                event.preventDefault();
                if (type === "keydown") held |= button;
                else held &= ~button;
            });
        }
        addEventListener("blur", () => { held = 0; });
        addEventListener("pagehide", persist);
        setInterval(persist, 2000);

        const gain = audio.createGain();
        gain.gain.value = 0.6;
        gain.connect(audio.destination);
        let audioEnd = 0;

        function queueAudio(pcm) {
            const now = audio.currentTime;
            if (!pcm.length || audio.state !== "running" || audioEnd > now + 0.12) return;
            const buffer = audio.createBuffer(2, pcm.length / 2, emu.sampleRate);
            for (let channel = 0; channel < 2; channel++) {
                const output = buffer.getChannelData(channel);
                for (let i = 0; i < output.length; i++) {
                    output[i] = pcm[i * 2 + channel] / 32768;
                }
            }
            const source = audio.createBufferSource();
            source.buffer = buffer;
            source.connect(gain);
            if (audioEnd < now) audioEnd = now + 0.04;
            source.start(audioEnd);
            audioEnd += buffer.duration;
        }

        let deadline = performance.now();
        function update(now) {
            deadline = Math.max(deadline, now - 3 * emu.framePeriodMs);
            let frame;
            while (now >= deadline) {
                frame = emu.step(held);
                queueAudio(frame.pcm);
                deadline += emu.framePeriodMs;
            }
            if (frame) screen.putImageData(new ImageData(frame.rgba, emu.width, emu.height), 0, 0);
            requestAnimationFrame(update);
        }

        play.hidden = true;
        requestAnimationFrame(update);
    } catch (error) {
        console.error(error);
        if (audio) await audio.close();
        play.disabled = false;
        play.textContent = "Load failed. Retry";
    }
});
