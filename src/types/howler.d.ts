declare module 'howler' {
  interface HowlOptions {
    src: string[]
    html5?: boolean
    rate?: number
    onload?: () => void
    onend?: () => void
    onplay?: () => void
    onpause?: () => void
    onstop?: () => void
  }

  export class Howl {
    constructor(options: HowlOptions)
    play(): number
    pause(): void
    stop(): void
    unload(): void
    seek(pos?: number): number
    duration(): number
    playing(): boolean
    rate(rate?: number): number
  }
}
