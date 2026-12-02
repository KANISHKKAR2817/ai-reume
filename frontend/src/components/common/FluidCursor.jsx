import React, { useEffect, useRef } from "react";
import { useTheme } from "../../context/ThemeContext";

/**
 * Parses Hex color string to [r, g, b] in [0, 1] range.
 */
function hexToRgb(hex) {
  let clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    clean = clean.split("").map((c) => c + c).join("");
  }
  const num = parseInt(clean, 16);
  return [
    ((num >> 16) & 255) / 255,
    ((num >> 8) & 255) / 255,
    (num & 255) / 255,
  ];
}

/**
 * FluidCursor: Premium, Ultra-Smooth Liquid Ink & Fluid Animation Engine.
 * Features:
 * - Sub-step trajectory interpolation for silky continuous ink ribbons
 * - Navier-Stokes incompressible fluid simulation (advection, divergence, pressure Poisson solver, vorticity confinement)
 * - Organic liquid surface shading and cosmic glow
 * - Click splash burst & introductory spiral flourish
 * - Guaranteed non-blocking interaction (pointer-events: none)
 * - 60-120 FPS performance with full cleanup on unmount
 */
export default function FluidCursor({
  rainbow = false,
  colors = ["#4f8cff", "#8b5cf6", "#2dd4bf"],
  colorSpeed = 0.8,
  intensity = 0.7,
  size = 0.45,
  force = 0.65,
  swirl = 2.2,
  trail = 1.1,
  momentum = 0.85,
  shading = 0.8,
  glow = 0.35,
  quality = "high",
  clickSplash = true,
  intro = true,
  contained = false,
  theme = "dark",
  zIndex = 0,
}) {
  const canvasRef = useRef(null);
  const { isDark } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Palette & color interpolation
    const palette = colors.map(hexToRgb);
    let colorProgress = 0;
    let colorIdx = 0;

    function getInterpolatedColor(dt) {
      if (rainbow) {
        const t = performance.now() * 0.001 * colorSpeed;
        return [
          Math.sin(t) * 0.5 + 0.5,
          Math.sin(t + 2.0) * 0.5 + 0.5,
          Math.sin(t + 4.0) * 0.5 + 0.5,
        ];
      }
      colorProgress += dt * colorSpeed * 0.7;
      if (colorProgress >= 1.0) {
        colorProgress %= 1.0;
        colorIdx = (colorIdx + 1) % palette.length;
      }
      const c1 = palette[colorIdx];
      const c2 = palette[(colorIdx + 1) % palette.length];
      return [
        c1[0] + (c2[0] - c1[0]) * colorProgress,
        c1[1] + (c2[1] - c1[1]) * colorProgress,
        c1[2] + (c2[2] - c1[2]) * colorProgress,
      ];
    }

    // Attempt WebGL2 or WebGL
    const glParams = {
      alpha: true,
      depth: false,
      stencil: false,
      antialias: false,
      preserveDrawingBuffer: false,
      premultipliedAlpha: false,
      powerPreference: "high-performance",
    };

    let gl = null;
    try {
      gl = canvas.getContext("webgl2", glParams) || canvas.getContext("webgl", glParams);
    } catch {
      gl = null;
    }

    if (!gl) {
      return run2DFallbackFluid(canvas);
    }

    try {
      return runWebGLFluid(canvas, gl);
    } catch (err) {
      console.warn("WebGL fluid initialization error:", err);
      return run2DFallbackFluid(canvas);
    }

    // =============================================================
    // ULTRA-SMOOTH WEBGL NAVIER-STOKES FLUID SIMULATION
    // =============================================================
    function runWebGLFluid(canvas, gl) {
      const isWebGL2 = Boolean(gl.texImage3D);

      // Texture format negotiation
      let halfFloatTexType;
      let formatRGBA;

      if (isWebGL2) {
        gl.getExtension("EXT_color_buffer_float");
        gl.getExtension("OES_texture_float_linear");
        halfFloatTexType = gl.HALF_FLOAT;
        formatRGBA = { internalFormat: gl.RGBA16F, format: gl.RGBA };
      } else {
        const halfFloat = gl.getExtension("OES_texture_half_float");
        gl.getExtension("OES_texture_half_float_linear");
        halfFloatTexType = halfFloat ? halfFloat.HALF_FLOAT_OES : gl.UNSIGNED_BYTE;
        formatRGBA = { internalFormat: gl.RGBA, format: gl.RGBA };
      }

      // Simulation grid sizes
      const simRes = quality === "high" ? 256 : quality === "medium" ? 128 : 96;
      const dyeRes = quality === "high" ? 1024 : quality === "medium" ? 512 : 384;

      function compileShader(type, src) {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
          const info = gl.getShaderInfoLog(s);
          gl.deleteShader(s);
          throw new Error("Shader compile error: " + info);
        }
        return s;
      }

      function buildProgram(vsSrc, fsSrc) {
        const vs = compileShader(gl.VERTEX_SHADER, vsSrc);
        const fs = compileShader(gl.FRAGMENT_SHADER, fsSrc);
        const p = gl.createProgram();
        gl.attachShader(p, vs);
        gl.attachShader(p, fs);
        gl.bindAttribLocation(p, 0, "aPosition");
        gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
          const info = gl.getProgramInfoLog(p);
          throw new Error("Program link error: " + info);
        }
        return p;
      }

      const vsBase = `
        precision highp float;
        attribute vec2 aPosition;
        varying vec2 vUv;
        varying vec2 vL;
        varying vec2 vR;
        varying vec2 vT;
        varying vec2 vB;
        uniform vec2 texelSize;
        void main () {
            vUv = aPosition * 0.5 + 0.5;
            vL = vUv - vec2(texelSize.x, 0.0);
            vR = vUv + vec2(texelSize.x, 0.0);
            vT = vUv + vec2(0.0, texelSize.y);
            vB = vUv - vec2(0.0, texelSize.y);
            gl_Position = vec4(aPosition, 0.0, 1.0);
        }
      `;

      const fsClear = `
        precision mediump float;
        varying vec2 vUv;
        uniform sampler2D uTexture;
        uniform float value;
        void main () {
            gl_FragColor = value * texture2D(uTexture, vUv);
        }
      `;

      const fsSplat = `
        precision highp float;
        varying vec2 vUv;
        uniform sampler2D uTarget;
        uniform float aspectRatio;
        uniform vec3 color;
        uniform vec2 point;
        uniform float radius;
        void main () {
            vec2 p = vUv - point;
            p.x *= aspectRatio;
            vec3 splat = exp(-dot(p, p) / radius) * color;
            vec3 base = texture2D(uTarget, vUv).xyz;
            gl_FragColor = vec4(base + splat, 1.0);
        }
      `;

      const fsAdvection = `
        precision highp float;
        varying vec2 vUv;
        uniform sampler2D uVelocity;
        uniform sampler2D uSource;
        uniform vec2 texelSize;
        uniform float dt;
        uniform float dissipation;
        void main () {
            vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
            gl_FragColor = dissipation * texture2D(uSource, coord);
        }
      `;

      const fsDivergence = `
        precision mediump float;
        varying vec2 vUv;
        varying vec2 vL;
        varying vec2 vR;
        varying vec2 vT;
        varying vec2 vB;
        uniform sampler2D uVelocity;
        void main () {
            float L = texture2D(uVelocity, vL).x;
            float R = texture2D(uVelocity, vR).x;
            float T = texture2D(uVelocity, vT).y;
            float B = texture2D(uVelocity, vB).y;
            vec2 C = texture2D(uVelocity, vUv).xy;
            if (vL.x < 0.0) { L = -C.x; }
            if (vR.x > 1.0) { R = -C.x; }
            if (vT.y > 1.0) { T = -C.y; }
            if (vB.y < 0.0) { B = -C.y; }
            float div = 0.5 * (R - L + T - B);
            gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
        }
      `;

      const fsCurl = `
        precision mediump float;
        varying vec2 vUv;
        varying vec2 vL;
        varying vec2 vR;
        varying vec2 vT;
        varying vec2 vB;
        uniform sampler2D uVelocity;
        void main () {
            float L = texture2D(uVelocity, vL).y;
            float R = texture2D(uVelocity, vR).y;
            float T = texture2D(uVelocity, vT).x;
            float B = texture2D(uVelocity, vB).x;
            float vorticity = R - L - T + B;
            gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
        }
      `;

      const fsVorticity = `
        precision highp float;
        varying vec2 vUv;
        varying vec2 vL;
        varying vec2 vR;
        varying vec2 vT;
        varying vec2 vB;
        uniform sampler2D uVelocity;
        uniform sampler2D uCurl;
        uniform float curl;
        uniform float dt;
        void main () {
            float L = texture2D(uCurl, vL).x;
            float R = texture2D(uCurl, vR).x;
            float T = texture2D(uCurl, vT).x;
            float B = texture2D(uCurl, vB).x;
            float C = texture2D(uCurl, vUv).x;
            vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
            force /= length(force) + 0.0001;
            force *= curl * C;
            force.y *= -1.0;
            vec2 vel = texture2D(uVelocity, vUv).xy;
            gl_FragColor = vec4(vel + force * dt, 0.0, 1.0);
        }
      `;

      const fsPressure = `
        precision mediump float;
        varying vec2 vUv;
        varying vec2 vL;
        varying vec2 vR;
        varying vec2 vT;
        varying vec2 vB;
        uniform sampler2D uPressure;
        uniform sampler2D uDivergence;
        void main () {
            float L = texture2D(uPressure, vL).x;
            float R = texture2D(uPressure, vR).x;
            float T = texture2D(uPressure, vT).x;
            float B = texture2D(uPressure, vB).x;
            float divergence = texture2D(uDivergence, vUv).x;
            float pressure = (L + R + B + T - divergence) * 0.25;
            gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
        }
      `;

      const fsGradSubtract = `
        precision mediump float;
        varying vec2 vUv;
        varying vec2 vL;
        varying vec2 vR;
        varying vec2 vT;
        varying vec2 vB;
        uniform sampler2D uPressure;
        uniform sampler2D uVelocity;
        void main () {
            float L = texture2D(uPressure, vL).x;
            float R = texture2D(uPressure, vR).x;
            float T = texture2D(uPressure, vT).x;
            float B = texture2D(uPressure, vB).x;
            vec2 velocity = texture2D(uVelocity, vUv).xy;
            velocity.xy -= vec2(R - L, T - B) * 0.5;
            gl_FragColor = vec4(velocity, 0.0, 1.0);
        }
      `;

      const fsDisplay = `
        precision highp float;
        varying vec2 vUv;
        uniform sampler2D uTexture;
        uniform float uIntensity;
        uniform float uGlow;
        uniform float uShading;
        uniform vec2 texelSize;
        void main () {
            vec3 c = texture2D(uTexture, vUv).rgb;
            if (uShading > 0.0) {
                vec3 lc = texture2D(uTexture, vUv - vec2(texelSize.x, 0.0)).rgb;
                vec3 rc = texture2D(uTexture, vUv + vec2(texelSize.x, 0.0)).rgb;
                vec3 tc = texture2D(uTexture, vUv + vec2(0.0, texelSize.y)).rgb;
                vec3 bc = texture2D(uTexture, vUv - vec2(0.0, texelSize.y)).rgb;
                vec3 dx = rc - lc;
                vec3 dy = tc - bc;
                vec3 n = normalize(vec3(dx.r + dx.g + dx.b, dy.r + dy.g + dy.b, 0.22));
                vec3 light = normalize(vec3(0.5, 0.8, 1.0));
                float diff = clamp(dot(n, light), 0.0, 1.0);
                c += diff * 0.26 * uShading * c;
            }
            float brightness = max(c.r, max(c.g, c.b));
            c += c * brightness * uGlow * 0.65;
            c *= uIntensity;
            float a = clamp(brightness * uIntensity * 1.25, 0.0, 0.82);
            gl_FragColor = vec4(c, a);
        }
      `;

      const progClear = buildProgram(vsBase, fsClear);
      const progSplat = buildProgram(vsBase, fsSplat);
      const progAdvection = buildProgram(vsBase, fsAdvection);
      const progDivergence = buildProgram(vsBase, fsDivergence);
      const progCurl = buildProgram(vsBase, fsCurl);
      const progVorticity = buildProgram(vsBase, fsVorticity);
      const progPressure = buildProgram(vsBase, fsPressure);
      const progGradSubtract = buildProgram(vsBase, fsGradSubtract);
      const progDisplay = buildProgram(vsBase, fsDisplay);

      const quadVbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quadVbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.enableVertexAttribArray(0);

      function blit(dest) {
        gl.bindBuffer(gl.ARRAY_BUFFER, quadVbo);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(0);
        if (!dest) {
          gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        } else {
          gl.viewport(0, 0, dest.width, dest.height);
          gl.bindFramebuffer(gl.FRAMEBUFFER, dest.fbo);
        }
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      function createFBO(w, h, format) {
        gl.activeTexture(gl.TEXTURE0);
        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, format.internalFormat, w, h, 0, format.format, halfFloatTexType, null);

        const fbo = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);

        return {
          texture,
          fbo,
          width: w,
          height: h,
          texelSizeX: 1.0 / w,
          texelSizeY: 1.0 / h,
          attach(id) {
            gl.activeTexture(gl.TEXTURE0 + id);
            gl.bindTexture(gl.TEXTURE_2D, texture);
            return id;
          },
        };
      }

      function createDoubleFBO(w, h, format) {
        let fbo1 = createFBO(w, h, format);
        let fbo2 = createFBO(w, h, format);
        return {
          width: w,
          height: h,
          texelSizeX: fbo1.texelSizeX,
          texelSizeY: fbo1.texelSizeY,
          get read() {
            return fbo1;
          },
          get write() {
            return fbo2;
          },
          swap() {
            const temp = fbo1;
            fbo1 = fbo2;
            fbo2 = temp;
          },
        };
      }

      let density = createDoubleFBO(dyeRes, dyeRes, formatRGBA);
      let velocity = createDoubleFBO(simRes, simRes, formatRGBA);
      let divergence = createFBO(simRes, simRes, formatRGBA);
      let curl = createFBO(simRes, simRes, formatRGBA);
      let pressure = createDoubleFBO(simRes, simRes, formatRGBA);

      function splat(x, y, dx, dy, col, radMultiplier = 1.0) {
        gl.useProgram(progSplat);
        gl.uniform1i(gl.getUniformLocation(progSplat, "uTarget"), velocity.read.attach(0));
        gl.uniform1f(gl.getUniformLocation(progSplat, "aspectRatio"), canvas.width / canvas.height);
        gl.uniform2f(gl.getUniformLocation(progSplat, "point"), x, y);
        gl.uniform3f(gl.getUniformLocation(progSplat, "color"), dx * force, dy * force, 0.0);
        gl.uniform1f(
          gl.getUniformLocation(progSplat, "radius"),
          (0.0016 * size * radMultiplier) / (canvas.width / canvas.height)
        );
        blit(velocity.write);
        velocity.swap();

        gl.uniform1i(gl.getUniformLocation(progSplat, "uTarget"), density.read.attach(0));
        gl.uniform3f(
          gl.getUniformLocation(progSplat, "color"),
          col[0] * intensity,
          col[1] * intensity,
          col[2] * intensity
        );
        blit(density.write);
        density.swap();
      }

      function splashBurst(x, y) {
        const count = 12;
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count;
          const speed = 100 + Math.random() * 140;
          const dx = Math.cos(angle) * speed;
          const dy = Math.sin(angle) * speed;
          const col = palette[i % palette.length];
          splat(x, y, dx, dy, col, 1.0);
        }
      }

      // Pointer tracking with high-performance frame-rate synchronization
      let targetX = 0.5;
      let targetY = 0.5;
      let currX = 0.5;
      let currY = 0.5;
      let isPointerMoving = false;
      let hasInit = false;

      function onMouseMove(e) {
        const rect = canvas.getBoundingClientRect();
        targetX = (e.clientX - rect.left) / rect.width;
        targetY = 1.0 - (e.clientY - rect.top) / rect.height;
        if (!hasInit) {
          currX = targetX;
          currY = targetY;
          hasInit = true;
        }
        isPointerMoving = true;
      }

      function onMouseDown(e) {
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = 1.0 - (e.clientY - rect.top) / rect.height;
        if (clickSplash) {
          splashBurst(x, y);
        }
      }

      function onTouchMove(e) {
        if (!e.touches.length) return;
        const rect = canvas.getBoundingClientRect();
        targetX = (e.touches[0].clientX - rect.left) / rect.width;
        targetY = 1.0 - (e.touches[0].clientY - rect.top) / rect.height;
        if (!hasInit) {
          currX = targetX;
          currY = targetY;
          hasInit = true;
        }
        isPointerMoving = true;
      }

      function onTouchStart(e) {
        if (!e.touches.length) return;
        const rect = canvas.getBoundingClientRect();
        const x = (e.touches[0].clientX - rect.left) / rect.width;
        const y = 1.0 - (e.touches[0].clientY - rect.top) / rect.height;
        if (clickSplash) {
          splashBurst(x, y);
        }
      }

      window.addEventListener("mousemove", onMouseMove, { passive: true });
      window.addEventListener("mousedown", onMouseDown, { passive: true });
      window.addEventListener("touchmove", onTouchMove, { passive: true });
      window.addEventListener("touchstart", onTouchStart, { passive: true });

      function resize() {
        const w = contained ? canvas.clientWidth : window.innerWidth;
        const h = contained ? canvas.clientHeight : window.innerHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
          canvas.width = w * dpr;
          canvas.height = h * dpr;
        }
      }
      resize();
      window.addEventListener("resize", resize);

      const introStart = performance.now();
      let lastTime = performance.now();
      let animId;

      function step(now) {
        animId = requestAnimationFrame(step);
        if (document.hidden) return;

        const dt = Math.min((now - lastTime) / 1000, 0.033) || 0.016;
        lastTime = now;

        // Intro planetary spiral flourish (compact & gentle)
        if (intro && now - introStart < 1400) {
          const prog = (now - introStart) / 1400;
          const a = prog * Math.PI * 4;
          const r = 0.22 * (1.0 - prog * 0.45);
          const ix = 0.5 + Math.cos(a) * r;
          const iy = 0.5 + Math.sin(a) * (r * 0.6);
          const col = palette[Math.floor(prog * palette.length) % palette.length];
          splat(ix, iy, Math.cos(a) * 50, Math.sin(a) * 50, col, 0.9);
        }

        // Smooth trajectory interpolation with controlled compact velocity
        if (isPointerMoving && hasInit) {
          const dx = targetX - currX;
          const dy = targetY - currY;
          const dist = Math.hypot(dx, dy);

          if (dist > 0.0001) {
            const stepDist = 0.008 / Math.max(size, 0.3);
            const steps = Math.min(Math.max(Math.ceil(dist / stepDist), 1), 10);

            const speed = Math.min(dist * 2000.0, 110.0) * momentum;
            const vx = (dx / dist) * speed;
            const vy = (dy / dist) * speed;

            for (let s = 1; s <= steps; s++) {
              const t = s / steps;
              const px = currX + dx * t;
              const py = currY + dy * t;
              const col = getInterpolatedColor(0.016 / steps);
              splat(px, py, vx, vy, col, 1.0);
            }
          }

          currX = targetX;
          currY = targetY;
          isPointerMoving = false;
        }

        // 1. Curl & Vorticity Confinement
        gl.useProgram(progCurl);
        gl.uniform2f(gl.getUniformLocation(progCurl, "texelSize"), velocity.read.texelSizeX, velocity.read.texelSizeY);
        gl.uniform1i(gl.getUniformLocation(progCurl, "uVelocity"), velocity.read.attach(0));
        blit(curl);

        gl.useProgram(progVorticity);
        gl.uniform2f(gl.getUniformLocation(progVorticity, "texelSize"), velocity.read.texelSizeX, velocity.read.texelSizeY);
        gl.uniform1i(gl.getUniformLocation(progVorticity, "uVelocity"), velocity.read.attach(0));
        gl.uniform1i(gl.getUniformLocation(progVorticity, "uCurl"), curl.attach(1));
        gl.uniform1f(gl.getUniformLocation(progVorticity, "curl"), swirl * 14.0);
        gl.uniform1f(gl.getUniformLocation(progVorticity, "dt"), dt);
        blit(velocity.write);
        velocity.swap();

        // 2. Divergence
        gl.useProgram(progDivergence);
        gl.uniform2f(gl.getUniformLocation(progDivergence, "texelSize"), velocity.read.texelSizeX, velocity.read.texelSizeY);
        gl.uniform1i(gl.getUniformLocation(progDivergence, "uVelocity"), velocity.read.attach(0));
        blit(divergence);

        // 3. Clear Pressure
        gl.useProgram(progClear);
        gl.uniform1i(gl.getUniformLocation(progClear, "uTexture"), pressure.read.attach(0));
        gl.uniform1f(gl.getUniformLocation(progClear, "value"), 0.8);
        blit(pressure.write);
        pressure.swap();

        // 4. Pressure Poisson Solver
        gl.useProgram(progPressure);
        gl.uniform2f(gl.getUniformLocation(progPressure, "texelSize"), velocity.read.texelSizeX, velocity.read.texelSizeY);
        gl.uniform1i(gl.getUniformLocation(progPressure, "uDivergence"), divergence.attach(0));
        for (let k = 0; k < 20; k++) {
          gl.uniform1i(gl.getUniformLocation(progPressure, "uPressure"), pressure.read.attach(1));
          blit(pressure.write);
          pressure.swap();
        }

        // 5. Gradient Subtract
        gl.useProgram(progGradSubtract);
        gl.uniform2f(gl.getUniformLocation(progGradSubtract, "texelSize"), velocity.read.texelSizeX, velocity.read.texelSizeY);
        gl.uniform1i(gl.getUniformLocation(progGradSubtract, "uPressure"), pressure.read.attach(0));
        gl.uniform1i(gl.getUniformLocation(progGradSubtract, "uVelocity"), velocity.read.attach(1));
        blit(velocity.write);
        velocity.swap();

        // 6. Advect Velocity
        gl.useProgram(progAdvection);
        gl.uniform2f(gl.getUniformLocation(progAdvection, "texelSize"), velocity.read.texelSizeX, velocity.read.texelSizeY);
        gl.uniform1i(gl.getUniformLocation(progAdvection, "uVelocity"), velocity.read.attach(0));
        gl.uniform1i(gl.getUniformLocation(progAdvection, "uSource"), velocity.read.attach(0));
        gl.uniform1f(gl.getUniformLocation(progAdvection, "dt"), dt);
        gl.uniform1f(gl.getUniformLocation(progAdvection, "dissipation"), 0.982);
        blit(velocity.write);
        velocity.swap();

        // 7. Advect Dye (clean & responsive decay)
        const dyeDissipation = Math.min(0.985, 0.94 + trail * 0.02);
        gl.uniform2f(gl.getUniformLocation(progAdvection, "texelSize"), density.read.texelSizeX, density.read.texelSizeY);
        gl.uniform1i(gl.getUniformLocation(progAdvection, "uVelocity"), velocity.read.attach(0));
        gl.uniform1i(gl.getUniformLocation(progAdvection, "uSource"), density.read.attach(1));
        gl.uniform1f(gl.getUniformLocation(progAdvection, "dissipation"), dyeDissipation);
        blit(density.write);
        density.swap();

        // 8. Render to screen with glow & specular shading
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.useProgram(progDisplay);
        gl.uniform2f(gl.getUniformLocation(progDisplay, "texelSize"), 1.0 / canvas.width, 1.0 / canvas.height);
        gl.uniform1i(gl.getUniformLocation(progDisplay, "uTexture"), density.read.attach(0));
        gl.uniform1f(gl.getUniformLocation(progDisplay, "uIntensity"), intensity);
        gl.uniform1f(gl.getUniformLocation(progDisplay, "uGlow"), glow);
        gl.uniform1f(gl.getUniformLocation(progDisplay, "uShading"), shading);
        blit(null);
        gl.disable(gl.BLEND);
      }

      animId = requestAnimationFrame(step);

      return () => {
        cancelAnimationFrame(animId);
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("mousedown", onMouseDown);
        window.removeEventListener("touchmove", onTouchMove);
        window.removeEventListener("touchstart", onTouchStart);
        window.removeEventListener("resize", resize);
        gl.deleteBuffer(quadVbo);
        gl.deleteProgram(progClear);
        gl.deleteProgram(progSplat);
        gl.deleteProgram(progAdvection);
        gl.deleteProgram(progDivergence);
        gl.deleteProgram(progCurl);
        gl.deleteProgram(progVorticity);
        gl.deleteProgram(progPressure);
        gl.deleteProgram(progGradSubtract);
        gl.deleteProgram(progDisplay);
      };
    }

    // =============================================================
    // 2D CANVAS FALLBACK ENGINE (when WebGL is not available)
    // =============================================================
    function run2DFallbackFluid(canvas) {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      function resize() {
        const w = contained ? canvas.clientWidth : window.innerWidth;
        const h = contained ? canvas.clientHeight : window.innerHeight;
        canvas.width = w;
        canvas.height = h;
      }
      resize();
      window.addEventListener("resize", resize);

      const drops = [];
      const maxDrops = 180;

      function addDrop(x, y, vx, vy, color, r = 12) {
        drops.push({
          x,
          y,
          vx,
          vy,
          radius: r * size,
          alpha: 0.7 * intensity,
          color,
        });
        if (drops.length > maxDrops) drops.shift();
      }

      function splashBurst(x, y) {
        const count = 12;
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count;
          const spd = 1.8 + Math.random() * 2.8;
          const col = palette[i % palette.length];
          addDrop(x, y, Math.cos(angle) * spd, Math.sin(angle) * spd, col, 14);
        }
      }

      let lastX = window.innerWidth / 2;
      let lastY = window.innerHeight / 2;
      let hasInit2D = false;

      function onMove(clientX, clientY) {
        const rect = canvas.getBoundingClientRect();
        const x = clientX - rect.left;
        const y = clientY - rect.top;

        if (!hasInit2D) {
          lastX = x;
          lastY = y;
          hasInit2D = true;
          return;
        }

        const dx = x - lastX;
        const dy = y - lastY;
        const dist = Math.hypot(dx, dy);

        if (dist < 1) return;

        const steps = Math.min(Math.max(Math.ceil(dist / 12), 1), 8);
        for (let s = 1; s <= steps; s++) {
          const t = s / steps;
          const px = lastX + dx * t;
          const py = lastY + dy * t;
          const col = getInterpolatedColor(0.016 / steps);
          addDrop(px, py, (dx / dist) * 2.8, (dy / dist) * 2.8, col, 26);
        }

        lastX = x;
        lastY = y;
      }

      function handleMouseMove(e) {
        onMove(e.clientX, e.clientY);
      }

      function handleMouseDown(e) {
        const rect = canvas.getBoundingClientRect();
        if (clickSplash) {
          splashBurst(e.clientX - rect.left, e.clientY - rect.top);
        }
      }

      function handleTouchMove(e) {
        if (!e.touches.length) return;
        onMove(e.touches[0].clientX, e.touches[0].clientY);
      }

      function handleTouchStart(e) {
        if (!e.touches.length) return;
        const t = e.touches[0];
        const rect = canvas.getBoundingClientRect();
        if (clickSplash) {
          splashBurst(t.clientX - rect.left, t.clientY - rect.top);
        }
      }

      window.addEventListener("mousemove", handleMouseMove, { passive: true });
      window.addEventListener("mousedown", handleMouseDown, { passive: true });
      window.addEventListener("touchmove", handleTouchMove, { passive: true });
      window.addEventListener("touchstart", handleTouchStart, { passive: true });

      let animId;
      function loop() {
        animId = requestAnimationFrame(loop);
        if (document.hidden) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (let i = drops.length - 1; i >= 0; i--) {
          const d = drops[i];
          d.x += d.vx;
          d.y += d.vy;
          d.vx *= 0.96;
          d.vy *= 0.96;
          d.radius += 0.45;
          d.alpha -= 0.008 / trail;

          if (d.alpha <= 0) {
            drops.splice(i, 1);
            continue;
          }

          const grad = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.radius);
          const r = Math.round(d.color[0] * 255);
          const g = Math.round(d.color[1] * 255);
          const b = Math.round(d.color[2] * 255);

          grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${d.alpha})`);
          grad.addColorStop(0.65, `rgba(${r}, ${g}, ${b}, ${d.alpha * 0.45})`);
          grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(loop);

      return () => {
        cancelAnimationFrame(animId);
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mousedown", handleMouseDown);
        window.removeEventListener("touchmove", handleTouchMove);
        window.removeEventListener("touchstart", handleTouchStart);
        window.removeEventListener("resize", resize);
      };
    }
  }, [
    rainbow,
    colors,
    colorSpeed,
    intensity,
    size,
    force,
    swirl,
    trail,
    momentum,
    shading,
    glow,
    quality,
    clickSplash,
    intro,
    contained,
    theme,
  ]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: contained ? "absolute" : "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: typeof zIndex === "number" ? zIndex : 0,
        mixBlendMode: isDark ? "screen" : "normal",
        display: "block",
      }}
      aria-hidden="true"
    />
  );
}
