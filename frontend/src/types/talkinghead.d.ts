declare module '@met4citizen/talkinghead' {
    export class TalkingHead {
        constructor(node: HTMLElement, options: any);
        showAvatar(options: any): Promise<void>;
        speakAudio(audio: AudioBuffer, options?: any): void;
        stopAnimation(): void;
        speakText(text: string, options?: any): void;
    }
}
