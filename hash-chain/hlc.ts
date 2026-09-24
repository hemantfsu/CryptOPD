export interface HLCTimestamp {
  wallTime: number;
  logical: number;
}

export class HLC {
  private last: HLCTimestamp = { wallTime: 0, logical: 0 };

  tick(now = Date.now()): HLCTimestamp {
    if (now > this.last.wallTime) this.last = { wallTime: now, logical: 0 };
    else this.last = { wallTime: this.last.wallTime, logical: this.last.logical + 1 };
    return { ...this.last };
  }

  now(): HLCTimestamp {
    return this.tick();
  }

  receive(received: HLCTimestamp): HLCTimestamp {
    const wallTime = Math.max(Date.now(), this.last.wallTime, received.wallTime);
    const logical = wallTime === this.last.wallTime && wallTime === received.wallTime
      ? Math.max(this.last.logical, received.logical) + 1
      : wallTime === received.wallTime ? received.logical + 1 : 0;
    this.last = { wallTime, logical };
    return { ...this.last };
  }

  static compare(a: HLCTimestamp, b: HLCTimestamp): number {
    return a.wallTime !== b.wallTime ? Math.sign(a.wallTime - b.wallTime) : Math.sign(a.logical - b.logical);
  }

  static toNumber(value: HLCTimestamp): number {
    return value.wallTime * 10000 + value.logical;
  }

  static fromNumber(value: number): HLCTimestamp {
    return { wallTime: Math.floor(value / 10000), logical: value % 10000 };
  }
}

export const hlc = new HLC();
export function now(): number { return HLC.toNumber(hlc.now()); }
