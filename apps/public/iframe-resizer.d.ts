declare module 'iframe-resizer' {
  export interface IframeResizerOptions {
    log?: boolean;
    checkOrigin?: boolean | string[];
    heightCalculationMethod?:
      | 'bodyOffset'
      | 'bodyScroll'
      | 'documentElementOffset'
      | 'documentElementScroll'
      | 'max'
      | 'min'
      | 'grow'
      | 'lowestElement'
      | 'taggedElement';
    minHeight?: number;
    maxHeight?: number;
    scrolling?: boolean | 'auto';
    sizeWidth?: boolean;
    tolerance?: number;
    autoResize?: boolean;
    resizeFrom?: 'parent' | 'child';
    [key: string]: unknown;
  }

  export function iframeResize(
    options: IframeResizerOptions,
    target: string | HTMLElement | HTMLIFrameElement
  ): void;

  export default iframeResize;
}
