/*
 * Changes one roof into another on a canvas laid exactly over the roof in the photo. The change
 * climbs from the gutter to the ridge as a soft, uneven front: ahead of it the old roof is sharp,
 * inside it the old roof blurs away and the new one comes out of the blur, behind it the new roof is
 * sharp. The front has four shapes that take turns, so no two changes in a row look alike. The
 * roof's outline is never blurred, so nothing around it is touched.
 */
const VERTEX = `#version 300 es
in vec2 p; out vec2 uv;
void main() { uv = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform sampler2D was, next;
uniform vec2 size;
uniform float time;
uniform int kind;

// a blurred look at a picture whose colors are already multiplied by its shape
vec3 soft(sampler2D s, float r) {
  vec4 sum = vec4(0.);
  float lod = max(0., log2(r * .5 + 1.));
  for (int i = 0; i < 20; i++) {
    float f = (float(i) + .5) / 20.;
    float a = float(i) * 2.39996;
    sum += textureLod(s, uv + vec2(cos(a), sin(a)) * sqrt(f) * r / size, lod);
  }
  return sum.rgb / max(sum.a, .001);
}

void main() {
  float shape = texture(next, uv).a;
  if (shape < .004) { color = vec4(0.); return; }
  // how far up the slope this is: 0 at the gutter, 1 at the ridge (both lean in the photo)
  float up = 1. - clamp((uv.y - mix(.26, .02, uv.x)) / mix(.57, .93, uv.x), 0., 1.);
  float x = uv.x;
  // how long each part waits for the front, how deep the front is, and how much it blurs
  float late, deep, most;
  if (kind == 0) {
    // from the left, with a push through the middle
    late = .42 * smoothstep(0., 1., x) - .2 * exp(-pow((x - .56) / .13, 2.))
      + .035 * sin(x * 17. + 1.) + .02 * sin(x * 39. + up * 5.);
    deep = .56; most = 26.;
  } else if (kind == 1) {
    // out from the center toward both ends, wide and very soft
    late = .46 * smoothstep(0., .52, abs(x - .47)) + .03 * sin(x * 13. + up * 3.);
    deep = .85; most = 40.;
  } else if (kind == 2) {
    // in from the right as rolling swells
    late = .3 * (1. - x) + .1 + .1 * sin(x * 21. + up * 2.5);
    deep = .45; most = 20.;
  } else {
    // up in uneven streaks, both ends ahead of the middle
    late = .2 * exp(-pow((x - .42) / .24, 2.)) + .13
      + .08 * sin(x * 31. + 2.) + .05 * sin(x * 67. + up * 2.);
    deep = .66; most = 32.;
  }
  late = clamp(late, 0., .5);
  float k = clamp((time * (1.52 + deep) - .02 - late - up) / deep, 0., 1.);
  float r = most * pow(sin(k * 3.14159), 1.3);
  vec3 c = mix(soft(was, r), soft(next, r), smoothstep(.3, .7, k));
  color = vec4(c * shape, shape);
}`

export type RoofWave = { to: (src: string) => void; stop: () => void }

/** Seconds from the first change at the gutter to the last at the ridge. */
const LENGTH = 1.7
/** How many shapes of front the shader knows. */
const KINDS = 4

/** Null when the browser cannot draw it; the caller then simply fades between pictures. */
export function roofWave(canvas: HTMLCanvasElement, first: string): RoofWave | null {
  const gl = canvas.getContext("webgl2", { premultipliedAlpha: true, antialias: false })
  if (!gl) return null
  const { width, height } = canvas
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const p = gl.getAttribLocation(program, "p")
  gl.enableVertexAttribArray(p)
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
  gl.viewport(0, 0, width, height)
  gl.uniform2f(gl.getUniformLocation(program, "size"), width, height)
  const time = gl.getUniformLocation(program, "time")
  const kind = gl.getUniformLocation(program, "kind")
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)

  const texture = (unit: number, name: string) => {
    const t = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.uniform1i(gl.getUniformLocation(program, name), unit)
  }
  texture(0, "was")
  texture(1, "next")
  const fill = (unit: number, picture: TexImageSource) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture)
    gl.generateMipmap(gl.TEXTURE_2D)
  }

  const load = async (src: string) => {
    const img = new Image()
    img.src = src
    await img.decode()
    return img
  }
  const start = load(first)
  // what the canvas shows right now, so a new choice can begin from the middle of the last change
  const held = document.createElement("canvas")
  held.width = width
  held.height = height
  const hold = held.getContext("2d")!

  let ready = false
  let frame = 0
  let at = 1
  let choice = 0
  let turn = 0
  const draw = () => {
    gl.uniform1f(time, at)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  return {
    to(src) {
      const mine = ++choice
      void Promise.all([load(src), start])
        .then(([img, old]) => {
          if (mine !== choice) return
          cancelAnimationFrame(frame)
          if (ready) {
            draw()
            hold.clearRect(0, 0, width, height)
            hold.drawImage(canvas, 0, 0)
            fill(0, held)
          } else fill(0, old)
          fill(1, img)
          gl.uniform1i(kind, turn++ % KINDS)
          ready = true
          at = 0
          let last = 0
          const step = (now: number) => {
            // a slow frame slows the change down rather than skipping part of it
            if (last) at = Math.min(1, at + Math.min(now - last, 50) / 1000 / LENGTH)
            last = now
            draw()
            if (at < 1) frame = requestAnimationFrame(step)
          }
          draw()
          frame = requestAnimationFrame(step)
        })
        .catch(() => undefined)
    },
    stop() {
      choice++
      cancelAnimationFrame(frame)
    },
  }
}
