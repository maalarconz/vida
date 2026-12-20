// Motor de la simulación: cuadrícula, vecinos y reglas por especie.
(function (root) {
  const OFFS = {
    moore: [[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]],
    vn: [[0,-1],[-1,0],[1,0],[0,1]]
  };

  function makeWorld(cfg) {
    const N = cfg.w * cfg.h;
    const W = { w: cfg.w, h: cfg.h, grid: new Uint8Array(N), age: new Uint16Array(N), hunger: new Uint16Array(N), gen: 0, order: new Uint32Array(N) };
    for (let i = 0; i < N; i++) W.order[i] = i;
    setNeighbors(W, cfg.neigh, cfg.wrap);
    return W;
  }

  function setNeighbors(W, neigh, wrap) {
    const o = OFFS[neigh] || OFFS.moore, k = o.length, { w, h } = W;
    const t = new Int32Array(w * h * k);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      o.forEach(([dx, dy], q) => {
        let nx = x + dx, ny = y + dy;
        if (wrap) { nx = (nx + w) % w; ny = (ny + h) % h; }
        t[i * k + q] = nx < 0 || ny < 0 || nx >= w || ny >= h ? -1 : ny * w + nx;
      });
    }
    W.nb = { k, t };
  }

  function cmp(v, op, a, b) {
    a = +a || 0; b = +b || 0;
    if (op === 'ge') return v >= a;
    if (op === 'le') return v <= a;
    if (op === 'eq') return v === a;
    return v >= Math.min(a, b) && v <= Math.max(a, b);
  }

  function step(W, species, rng) {
    rng = rng || Math.random;
    const { w, h, grid: old, age, hunger, nb, order } = W, N = w * h, k = nb.k, T = nb.t;
    const nxt = old.slice(), nage = new Int32Array(age), nh = new Int32Array(hunger);
    // mueve edad y hambre de i a j; vacía i
    const carry = (i, j) => { nage[j] = nage[i]; nh[j] = nh[i]; nage[i] = 0; nh[i] = 0; };
    const fresh = j => { nage[j] = -1; nh[j] = -1; };
    const idx = {};
    species.forEach((s, i) => (idx[s.id] = i + 1));
    // -1 = cualquier organismo, 0 = vacío, -2 = especie inexistente
    const tgt = (v, self) => v === 'self' ? self : v === 'empty' ? 0 : v === 'any' ? -1 : (idx[v] ?? -2);
    const cnt = (i, t) => {
      let c = 0;
      for (let q = i * k, e = q + k; q < e; q++) {
        const j = T[q];
        if (j < 0) continue;
        const v = old[j];
        if (t === -1 ? v > 0 : v === t) c++;
      }
      return c;
    };
    const pickEmpty = (i, dir, to, self) => {
      let best = -1, bs = 0, n = 0;
      const t = dir === 'random' ? 0 : tgt(to, self);
      for (let q = i * k, e = q + k; q < e; q++) {
        const j = T[q];
        if (j < 0 || old[j] || nxt[j]) continue;
        let sc = 0;
        if (dir === 'toward') sc = cnt(j, t);
        else if (dir === 'away') sc = -cnt(j, t);
        if (best < 0 || sc > bs) { best = j; bs = sc; n = 1; }
        else if (sc === bs && rng() * ++n < 1) best = j;
      }
      return best;
    };
    const cond = (c, i, s) => {
      if (c.t === 'nb') return cmp(cnt(i, tgt(c.of, s)), c.op, c.a, c.b);
      if (c.t === 'age') return cmp(age[i], c.op, c.a, c.b);
      if (c.t === 'hunger') return cmp(hunger[i], c.op, c.a, c.b);
      return true;
    };
    const act = (a, i, s) => {
      switch (a.t) {
        case 'stay': return true;
        case 'die': nxt[i] = 0; nage[i] = 0; nh[i] = 0; return true;
        case 'become': {
          const t = tgt(a.to, s);
          if (t <= 0 || t === s) return false;
          nxt[i] = t; fresh(i); return true;
        }
        case 'move': {
          const j = pickEmpty(i, a.dir || 'random', a.to, s);
          if (j < 0) return false;
          nxt[j] = s; carry(i, j); nxt[i] = 0; return true;
        }
        case 'repro': {
          const j = pickEmpty(i, 'random', null, s);
          if (j < 0) return false;
          nxt[j] = s; fresh(j); return true;
        }
        case 'eat': {
          const X = tgt(a.to, s);
          if (X <= 0 || X === s) return false;
          let j = -1, n = 0;
          for (let q = i * k, e = q + k; q < e; q++) {
            const m = T[q];
            if (m >= 0 && old[m] === X && nxt[m] === X && rng() * ++n < 1) j = m;
          }
          if (j < 0) return false;
          nh[i] = -1; // comer quita el hambre
          if (a.mode === 'move') { nxt[j] = s; carry(i, j); nxt[i] = 0; }
          else { nxt[j] = s; fresh(j); }
          return true;
        }
      }
      return false;
    };

    for (let i = N - 1; i > 0; i--) {
      const j = (rng() * (i + 1)) | 0, t = order[i];
      order[i] = order[j]; order[j] = t;
    }
    for (let o = 0; o < N; o++) {
      const i = order[o], s = old[i];
      if (!s || nxt[i] !== s) continue;
      const sp = species[s - 1];
      if (!sp) continue;
      for (const r of sp.rules) {
        if (!cond(r.c, i, s)) continue;
        if (r.p < 100 && rng() * 100 >= r.p) continue;
        if (act(r.a, i, s)) break;
      }
    }
    // Nacimientos en celdas vacías (se calculan sobre la generación anterior)
    const born = species.map((s, n) => s.birth && s.birth.on ? n + 1 : 0).filter(Boolean);
    if (born.length) for (let i = 0; i < N; i++) {
      if (old[i] || nxt[i]) continue;
      let pick = 0, n = 0;
      for (const s of born) {
        const b = species[s - 1].birth;
        if (cmp(cnt(i, s), 'bt', b.min, b.max) && rng() * ++n < 1) pick = s;
      }
      if (pick) { nxt[i] = pick; fresh(i); }
    }
    for (let i = 0; i < N; i++) {
      age[i] = nxt[i] ? Math.min(65535, nage[i] + 1) : 0;
      hunger[i] = nxt[i] ? Math.min(65535, nh[i] + 1) : 0;
    }
    W.grid = nxt;
    W.gen++;
    return census(W, species.length);
  }

  function census(W, S) {
    const c = new Array(S + 1).fill(0);
    for (const v of W.grid) if (v <= S) c[v]++;
    return c;
  }

  function encode(g) {
    const out = [];
    for (let i = 0; i < g.length;) {
      let j = i;
      while (j < g.length && g[j] === g[i]) j++;
      out.push(g[i].toString(36) + '.' + (j - i).toString(36));
      i = j;
    }
    return out.join(',');
  }

  function decode(s, N) {
    const g = new Uint8Array(N);
    let p = 0;
    for (const run of String(s || '').split(',')) {
      const [v, n] = run.split('.').map(x => parseInt(x, 36));
      if (!(n > 0)) continue;
      g.fill(v || 0, p, Math.min(N, p + n));
      p += n;
      if (p >= N) break;
    }
    return g;
  }

  const Sim = { makeWorld, setNeighbors, step, census, encode, decode };
  if (typeof module !== 'undefined') module.exports = Sim;
  else root.Sim = Sim;
})(this);
