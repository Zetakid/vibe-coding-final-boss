import { describe, expect, it } from "vitest";

import { encodeGif, type GifFrameInput } from "./gif-frames";

function solidFrame(width: number, height: number, r: number, g: number, b: number, delay: number): GifFrameInput {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
    data[i + 3] = 255;
  }
  return { data, delay };
}

describe("encodeGif", () => {
  it("produces a byte stream starting with the GIF magic header", () => {
    const bytes = encodeGif([solidFrame(4, 4, 255, 0, 0, 100)], 4, 4);
    const header = String.fromCharCode(...bytes.slice(0, 6));
    expect(header).toMatch(/^GIF8[79]a$/);
  });

  it("grows the output as more frames are added", () => {
    const one = encodeGif([solidFrame(8, 8, 0, 255, 0, 50)], 8, 8);
    const three = encodeGif(
      [solidFrame(8, 8, 0, 255, 0, 50), solidFrame(8, 8, 0, 0, 255, 50), solidFrame(8, 8, 255, 255, 0, 50)],
      8,
      8,
    );
    expect(three.length).toBeGreaterThan(one.length);
  });

  it("is deterministic for identical input", () => {
    const frame = () => [solidFrame(6, 6, 10, 20, 30, 40)];
    expect(encodeGif(frame(), 6, 6)).toEqual(encodeGif(frame(), 6, 6));
  });
});
