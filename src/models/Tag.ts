import { Entity, type RawEntity } from "./base/Entity";

export interface RawTag extends RawEntity {
  name: string;
  color: string | null;
}

export class Tag extends Entity<RawTag> {
  readonly name: string;
  readonly color: string | null;

  private constructor(raw: RawTag) {
    super(raw);
    this.name = raw.name;
    this.color = raw.color;
  }

  static fromRaw(raw: RawTag): Tag {
    return new Tag(raw);
  }
}
