declare module "d3-tile" {
  type Tiles = [number, number, number][] & { translate: [number, number]; scale: number }
  interface TileLayout {
    (): Tiles
    size(s: [number, number]): TileLayout
    scale(k: number): TileLayout
    translate(t: [number, number]): TileLayout
    clampX(c: boolean): TileLayout
    tileSize(n: number): TileLayout
  }
  export function tile(): TileLayout
}
