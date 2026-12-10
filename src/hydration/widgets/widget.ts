/** Something that can release its resources (timers, listeners, libraries attached to the DOM). */
export interface Destroy {
  destroy(): void;
}

/** Something that attaches its behavior to an element already in the HTML. */
export interface Mount {
  mount(element: HTMLElement): Destroy;
}

/**
 * The base of the interactive parts of the site: a plain class with `mount` and `destroy`, like the views of an app.
 *
 * @remarks
 * The markup is rendered at build time; `mount` attaches the behavior to it and `destroy` releases everything the
 * widget registered with `listen`, `every` and `cleanup`. The widgets registry mounts the widgets of a page when it
 * opens and destroys them when it closes, so nothing keeps running on a hidden page. State that must survive a page
 * change lives in the DOM (positions, counters) or in a store, never in the widget.
 */
export default abstract class Widget<E extends HTMLElement = HTMLElement> implements Mount, Destroy {
  #element: E | undefined;
  #cleanups: (() => void)[] = [];

  /** The element the widget is mounted on. */
  protected get element(): E {
    if (!this.#element) throw new Error(`${this.constructor.name} is not mounted`);
    return this.#element;
  }

  mount(element: HTMLElement): Destroy {
    this.#element = element as E;
    this.setup();
    return this;
  }

  destroy(): void {
    for (const cleanup of this.#cleanups.reverse()) cleanup();
    this.#cleanups = [];
    this.#element = undefined;
  }

  /** Attaches the behavior, called by `mount`. */
  protected abstract setup(): void;

  /** Registers a release step, run by `destroy` (the last registered runs first). */
  protected cleanup(release: () => void): void {
    this.#cleanups.push(release);
  }

  /** Adds an event listener that `destroy` removes. */
  protected listen<K extends keyof HTMLElementEventMap>(target: HTMLElement, type: K, listener: (event: HTMLElementEventMap[K]) => void): void {
    target.addEventListener(type, listener);
    this.cleanup(() => target.removeEventListener(type, listener));
  }

  /**
   * Runs `tick` every `milliseconds` until the returned function is called or the widget is destroyed.
   *
   * @returns The function that stops it.
   */
  protected every(milliseconds: number, tick: () => void): () => void {
    let timer: number | undefined = window.setInterval(tick, milliseconds);
    const stop = () => {
      if (timer !== undefined) window.clearInterval(timer);
      timer = undefined;
    };
    this.cleanup(stop);
    return stop;
  }

  /** The first element inside the widget that matches `selector`. */
  protected find<T extends HTMLElement = HTMLElement>(selector: string, parent: ParentNode = this.element): T | null {
    return parent.querySelector<T>(selector);
  }

  /** Writes `value` as the text of the first element inside `parent` that matches `selector`. */
  protected write(selector: string, value: string | number, parent: ParentNode = this.element): void {
    const target = this.find(selector, parent);
    if (target) target.textContent = String(value);
  }
}
