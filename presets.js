// Ejemplos de partida. Cada regla: si <c> entonces <a>, con probabilidad p (%).
(function (root) {
  const R = (c, a, p = 100) => ({ c: Object.assign({ t: 'always', of: 'self', op: 'ge', a: 1, b: 3 }, c), a: Object.assign({ t: 'stay', dir: 'random', to: 'self', mode: 'repro' }, a), p });
  const Presets = [
    {
      name: 'Juego de la vida',
      note: 'Clásico de Conway: sobrevive con 2 o 3 vecinos y nace con exactamente 3.',
      cfg: { w: 90, h: 60, cell: 9, neigh: 'moore', wrap: true, bg: '#0f1a14', lines: false },
      species: [
        { id: 'vida', name: 'Célula', color: '#7cf29a', density: 28, birth: { on: true, min: 3, max: 3 },
          rules: [ R({ t: 'nb', of: 'self', op: 'bt', a: 2, b: 3 }, { t: 'stay' }), R({}, { t: 'die' }) ] }
      ]
    },
    {
      name: 'Ecosistema',
      note: 'La hierba crece, los conejos la comen y los zorros cazan conejos. Todos envejecen.',
      cfg: { w: 110, h: 75, cell: 7, neigh: 'moore', wrap: true, bg: '#1b140c', lines: false },
      species: [
        { id: 'hierba', name: 'Hierba', color: '#4caf3a', density: 25, birth: { on: false, min: 3, max: 3 },
          rules: [ R({}, { t: 'repro' }, 15) ] },
        { id: 'conejo', name: 'Conejo', color: '#f3ead8', density: 3, birth: { on: false, min: 3, max: 3 },
          rules: [
            R({ t: 'hunger', op: 'ge', a: 14 }, { t: 'die' }),
            R({ t: 'age', op: 'ge', a: 70 }, { t: 'die' }),
            R({ t: 'nb', of: 'zorro', op: 'ge', a: 1 }, { t: 'move', dir: 'away', to: 'zorro' }, 60),
            R({ t: 'nb', of: 'hierba', op: 'ge', a: 1 }, { t: 'eat', to: 'hierba', mode: 'repro' }, 5),
            R({ t: 'nb', of: 'hierba', op: 'ge', a: 1 }, { t: 'eat', to: 'hierba', mode: 'move' }, 20),
            R({}, { t: 'move', dir: 'toward', to: 'hierba' })
          ] },
        { id: 'zorro', name: 'Zorro', color: '#ff7a2f', density: 0.5, birth: { on: false, min: 3, max: 3 },
          rules: [
            R({ t: 'hunger', op: 'ge', a: 25 }, { t: 'die' }),
            R({ t: 'age', op: 'ge', a: 120 }, { t: 'die' }),
            R({ t: 'nb', of: 'conejo', op: 'ge', a: 1 }, { t: 'eat', to: 'conejo', mode: 'repro' }, 10),
            R({ t: 'nb', of: 'conejo', op: 'ge', a: 1 }, { t: 'eat', to: 'conejo', mode: 'move' }, 50),
            R({}, { t: 'move', dir: 'toward', to: 'conejo' })
          ] }
      ]
    },
    {
      name: 'Piedra, papel, tijera',
      note: 'Tres colonias que se comen en círculo: forman espirales que nunca se detienen.',
      cfg: { w: 120, h: 80, cell: 6, neigh: 'moore', wrap: true, bg: '#111111', lines: false },
      species: [
        { id: 'a', name: 'Roja', color: '#ff4d5e', density: 20, birth: { on: false, min: 3, max: 3 },
          rules: [ R({ t: 'nb', of: 'b', op: 'ge', a: 1 }, { t: 'eat', to: 'b' }, 50), R({}, { t: 'repro' }, 30) ] },
        { id: 'b', name: 'Azul', color: '#3d8bff', density: 20, birth: { on: false, min: 3, max: 3 },
          rules: [ R({ t: 'nb', of: 'c', op: 'ge', a: 1 }, { t: 'eat', to: 'c' }, 50), R({}, { t: 'repro' }, 30) ] },
        { id: 'c', name: 'Amarilla', color: '#ffd23f', density: 20, birth: { on: false, min: 3, max: 3 },
          rules: [ R({ t: 'nb', of: 'a', op: 'ge', a: 1 }, { t: 'eat', to: 'a' }, 50), R({}, { t: 'repro' }, 30) ] }
      ]
    }
  ];
  if (typeof module !== 'undefined') module.exports = Presets; else root.Presets = Presets;
})(this);
