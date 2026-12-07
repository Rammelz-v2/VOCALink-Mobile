/**
 * On-device next-icon LSTM.
 *
 * A pure TypeScript port of the forward pass of the backend's NextIconLSTM
 * (Vocalink-FastAPI/lstm_model.py): embedding -> one LSTM layer -> softmax
 * over the icon vocabulary. The weights are exported from the backend to
 * assets/model/lstm_weights.json, so a prediction needs no network request.
 *
 * JSON layout (all matrices flattened row-major):
 *   vocab      V icon ids, vocab[0] = "<bos>"
 *   embed_dim  D,  hidden_dim  H
 *   E   V x D          embeddings
 *   W   4H x (D + H)   gates in order i, f, o, g; input z = [embedding, h_prev]
 *   b   4H
 *   Wy  V x H          output projection
 *   by  V
 */
import rawWeights from "../assets/model/lstm_weights.json";

const BOS = "<bos>";

export interface LSTMModel {
  vocab: string[];
  index: Map<string, number>;
  V: number;
  D: number;
  H: number;
  E: Float64Array;
  W: Float64Array;
  b: Float64Array;
  Wy: Float64Array;
  by: Float64Array;
}

export interface IconPrediction {
  id: string;
  probability: number;
}

// undefined = not loaded yet, null = failed to load (don't retry every tap)
let cached: LSTMModel | null | undefined;

function toFloat64(raw: any, name: string, expected: number): Float64Array {
  if (!Array.isArray(raw) || raw.length !== expected) {
    throw new Error(`${name} has length ${Array.isArray(raw) ? raw.length : "n/a"}, expected ${expected}`);
  }
  const out = Float64Array.from(raw as number[]);
  for (let k = 0; k < out.length; k++) {
    if (!Number.isFinite(out[k])) throw new Error(`${name}[${k}] is not a finite number`);
  }
  return out;
}

function buildModel(json: any): LSTMModel {
  const vocab = json?.vocab;
  if (!Array.isArray(vocab) || vocab.length < 2 || vocab[0] !== BOS) {
    throw new Error(`vocab must be a list starting with "${BOS}"`);
  }
  const D = json.embed_dim;
  const H = json.hidden_dim;
  if (!Number.isInteger(D) || D <= 0 || !Number.isInteger(H) || H <= 0) {
    throw new Error("embed_dim and hidden_dim must be positive integers");
  }
  const V = vocab.length;
  return {
    vocab,
    index: new Map(vocab.map((tok: string, i: number) => [tok, i])),
    V, D, H,
    E:  toFloat64(json.E,  "E",  V * D),
    W:  toFloat64(json.W,  "W",  4 * H * (D + H)),
    b:  toFloat64(json.b,  "b",  4 * H),
    Wy: toFloat64(json.Wy, "Wy", V * H),
    by: toFloat64(json.by, "by", V),
  };
}

/** The cached model, built on first use. Returns null (and warns once) if the weights are invalid. */
export function getModel(): LSTMModel | null {
  if (cached !== undefined) return cached;
  try {
    cached = buildModel(rawWeights);
  } catch (err) {
    console.warn("[lstmPredict] could not load on-device LSTM weights:", err);
    cached = null;
  }
  return cached;
}

const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));

/** Probability distribution over the vocab for the icon after `sequence`. */
export function nextProbs(model: LSTMModel, sequence: string[]): Float64Array {
  const { index, V, D, H, E, W, b, Wy, by } = model;
  const Z = D + H;

  // <bos> first, then the known icons (unknown ids and stray <bos> are dropped)
  const inputs = [0];
  for (const tok of sequence) {
    const idx = index.get(tok);
    if (idx !== undefined && tok !== BOS) inputs.push(idx);
  }

  let h = new Float64Array(H);
  const c = new Float64Array(H);
  const z = new Float64Array(Z);
  const a = new Float64Array(4 * H);

  for (const x of inputs) {
    // z = [E[x], h_prev]
    z.set(E.subarray(x * D, x * D + D), 0);
    z.set(h, D);
    // a = W·z + b
    for (let r = 0; r < 4 * H; r++) {
      let sum = b[r];
      const row = r * Z;
      for (let k = 0; k < Z; k++) sum += W[row + k] * z[k];
      a[r] = sum;
    }
    const hNext = new Float64Array(H);
    for (let j = 0; j < H; j++) {
      const i = sigmoid(a[j]);
      const f = sigmoid(a[H + j]);
      const o = sigmoid(a[2 * H + j]);
      const g = Math.tanh(a[3 * H + j]);
      c[j] = f * c[j] + i * g;
      hNext[j] = o * Math.tanh(c[j]);
    }
    h = hNext;
  }

  // logits = Wy·h + by, then a numerically stable softmax
  const probs = new Float64Array(V);
  let max = -Infinity;
  for (let v = 0; v < V; v++) {
    let sum = by[v];
    const row = v * H;
    for (let j = 0; j < H; j++) sum += Wy[row + j] * h[j];
    probs[v] = sum;
    if (sum > max) max = sum;
  }
  let total = 0;
  for (let v = 0; v < V; v++) {
    probs[v] = Math.exp(probs[v] - max);
    total += probs[v];
  }
  for (let v = 0; v < V; v++) probs[v] /= total;
  return probs;
}

/**
 * Top-k next icons, skipping <bos>, the icon just tapped and any excluded ids.
 * Returns null if the on-device model is unavailable (caller should fall back).
 */
export function predictNextIcons(
  sequence: string[],
  topK = 3,
  exclude: string[] = [],
): IconPrediction[] | null {
  const model = getModel();
  if (!model) return null;

  const probs = nextProbs(model, sequence);
  const skip = new Set<string>([BOS, ...sequence.slice(-1), ...exclude]);
  const order = Array.from(probs.keys()).sort((p, q) => probs[q] - probs[p]);

  const out: IconPrediction[] = [];
  for (const v of order) {
    if (out.length >= topK) break;
    const id = model.vocab[v];
    if (!skip.has(id)) out.push({ id, probability: probs[v] });
  }
  return out;
}
