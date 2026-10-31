// Focused-time tracking for one lesson run. Counts a second as active when the
// tab is visible and she touched the page in the last minute; otherwise inactive.
// Every 15 seconds it hands a time window to TimeBack, like the SDK's heartbeats.
import type { ActivityRef, TimebackAdapter, TimeWindow } from '../timeback/adapter';

export const IDLE_AFTER_MS = 60_000;
export const HEARTBEAT_SECONDS = 15;

export class FocusTimer {
  private activeTotal = 0;
  private window = this.freshWindow();
  private lastInput = Date.now();
  private tick?: ReturnType<typeof setInterval>;
  private onInput = () => {
    this.lastInput = Date.now();
  };

  constructor(
    private activity: ActivityRef,
    private reporter: TimebackAdapter,
    /** Seconds already focused (a resumed session), and a callback every second. */
    private opts: { initialSeconds?: number; onSecond?: (focused: number, active: boolean) => void } = {},
  ) {
    this.activeTotal = opts.initialSeconds ?? 0;
  }

  start() {
    for (const ev of ['pointerdown', 'keydown', 'pointermove'] as const) {
      window.addEventListener(ev, this.onInput, { passive: true });
    }
    this.tick = setInterval(() => this.second(), 1000);
  }

  /** Stop, flush the last partial window, and return total focused seconds. */
  stop(): number {
    clearInterval(this.tick);
    for (const ev of ['pointerdown', 'keydown', 'pointermove'] as const) {
      window.removeEventListener(ev, this.onInput);
    }
    this.flush();
    return this.activeTotal;
  }

  get focusedSeconds() {
    return this.activeTotal;
  }

  private second() {
    const active = document.visibilityState === 'visible' && Date.now() - this.lastInput < IDLE_AFTER_MS;
    if (active) {
      this.window.activeSeconds++;
      this.activeTotal++;
    } else {
      this.window.inactiveSeconds++;
    }
    if (this.window.activeSeconds + this.window.inactiveSeconds >= HEARTBEAT_SECONDS) this.flush();
    this.opts.onSecond?.(this.activeTotal, active);
  }

  /** Flush the current window now (the page is going away). */
  flushNow() {
    this.flush();
  }

  private flush() {
    const w = this.window;
    if (w.activeSeconds + w.inactiveSeconds === 0) return;
    this.reporter.timeSpent(this.activity, { ...w, endTime: new Date().toISOString() });
    this.window = this.freshWindow();
  }

  private freshWindow(): TimeWindow {
    return {
      startTime: new Date().toISOString(),
      endTime: '',
      activeSeconds: 0,
      inactiveSeconds: 0,
      wasteSeconds: 0,
      unknownSeconds: 0,
      antiPatternSeconds: 0,
    };
  }
}
