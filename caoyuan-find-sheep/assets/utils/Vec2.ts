// Simple 2D vector
export class Vec2 {
  constructor(public x: number = 0, public y: number = 0) {}

  add(v: Vec2): Vec2 {
    return new Vec2(this.x + v.x, this.y + v.y);
  }

  sub(v: Vec2): Vec2 {
    return new Vec2(this.x - v.x, this.y - v.y);
  }

  scale(s: number): Vec2 {
    return new Vec2(this.x * s, this.y * s);
  }

  length(): number {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }

  normalize(): Vec2 {
    const len = this.length();
    if (len === 0) return new Vec2(0, 0);
    return new Vec2(this.x / len, this.y / len);
  }

  distanceTo(v: Vec2): number {
    return this.sub(v).length();
  }

  clone(): Vec2 {
    return new Vec2(this.x, this.y);
  }

  static random(minX: number, maxX: number, minY: number, maxY: number): Vec2 {
    return new Vec2(
      minX + Math.random() * (maxX - minX),
      minY + Math.random() * (maxY - minY),
    );
  }
}