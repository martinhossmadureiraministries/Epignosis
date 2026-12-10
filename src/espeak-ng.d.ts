declare module 'espeak-ng' {
  interface ESpeakModule {
    FS: { readFile(path: string): Uint8Array };
  }
  export default function ESpeakNG(options: {
    arguments: string[];
    locateFile: (path: string) => string;
    print: (...args: unknown[]) => void;
    printErr: (...args: unknown[]) => void;
  }): Promise<ESpeakModule>;
}
