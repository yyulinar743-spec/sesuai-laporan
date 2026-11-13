import { sha256 } from "js-sha256";

export type Role = "PRODUSEN" | "PEMERIKSA" | "PENGESAH" | "LAB" | "ADMIN" | "KONSUMEN";

export interface Actor {
  id: string;
  name: string;
  role: Role;
  affiliation?: string;
}

export const ROLE_LABEL: Record<Role, string> = {
  PRODUSEN: "Produsen",
  PEMERIKSA: "Petugas Pemeriksa",
  PENGESAH: "Pengesah Komunitas",
  LAB: "Laboratorium",
  ADMIN: "Administrator",
  KONSUMEN: "Konsumen (publik)",
};

export const ACTORS: Actor[] = [
  { id: "P-001", name: "Kelompok Produsen A", role: "PRODUSEN" },
  { id: "P-002", name: "Kelompok Produsen B", role: "PRODUSEN" },
  { id: "I-01", name: "Petugas Pemeriksa 1", role: "PEMERIKSA" },
  { id: "I-02", name: "Petugas Pemeriksa 2", role: "PEMERIKSA" },
  { id: "I-03", name: "Petugas Pemeriksa 3", role: "PEMERIKSA" },
  { id: "K-01", name: "Pengesah Komunitas 1", role: "PENGESAH" },
  { id: "K-02", name: "Pengesah Komunitas 2", role: "PENGESAH" },
  { id: "K-03", name: "Pengesah Komunitas 3", role: "PENGESAH", affiliation: "P-002" },
  { id: "L-01", name: "Laboratorium Uji (simulasi)", role: "LAB" },
  { id: "A-01", name: "Administrator Sistem", role: "ADMIN" },
  { id: "PUBLIK", name: "Konsumen", role: "KONSUMEN" },
];

export const STATUS = {
  INCOMPLETE: "DATA BELUM LENGKAP",
  REVIEW: "PERLU PEMERIKSAAN LANJUT",
  WAITING: "MENUNGGU PENGESAHAN",
  UNVERIFIED: "BELUM TERVERIFIKASI",
  VERIFIED: "TERVERIFIKASI SESUAI RUANG LINGKUP PEMERIKSAAN",
} as const;
export type Status = (typeof STATUS)[keyof typeof STATUS];

/** Warna rujukan gula kelapa (contoh, harus dikalibrasi bersama komunitas). */
export const REFERENCE_RGB: [number, number, number] = [140, 85, 40];
/** Ambang jarak Euclid RGB (angka contoh). */
export const COLOR_THRESHOLD = 60;
export const AI_VERSION = "aturan-v1.0";

export interface BatchInput {
  batchId: string;
  product: string;
  producerName: string;
  producerId: string;
  productionDate: string; // yyyy-mm-dd
  distributionDate?: string | undefined;
  origin: string;
  ingredients: string;
  compositionClaim: boolean;
  docProducerName?: string | undefined;
  photoRgb?: [number, number, number] | null | undefined;
  fileName?: string | undefined;
  fileHash?: string | undefined;
}

export interface AiResult {
  version: string;
  indication: string;
  anomaly: boolean;
  reasons: string[];
  colorDistance: number | null;
}

export interface HistoryItem {
  time: string;
  event: string;
  by: string;
}

export type Score = "sesuai" | "meragukan" | "tidak sesuai";
export interface InspectionInput {
  color: Score; aroma: Score; texture: Score;
  moisture: { value: number; unit: string; tool: string; calibrated: boolean };
  shape: { samples: number; weight: number; dimensions: string };
  productionComplete: boolean;
}
export interface InspectionRecord extends InspectionInput { by: string; time: string; hash: string }
export interface ColorConfig { reference: [number, number, number]; threshold: number }
export const DEFAULT_COLOR_CONFIG: ColorConfig = { reference: REFERENCE_RGB, threshold: COLOR_THRESHOLD };
export function aromaStatus(records: InspectionRecord[] = []) {
  if (records.length < 2) return "menunggu 2 pemeriksa berbeda";
  if (records[0]?.aroma !== records[1]?.aroma && records.length < 3) return "perlu pemeriksaan ulang";
  return "penilaian lengkap";
}
export interface Batch extends BatchInput {
  inspections?: InspectionRecord[];
  ai: AiResult;
  approvals: string[];
  labReport: { by: string; summary: string; time: string } | null;
  reviewed: boolean;
  history: HistoryItem[];
  status: Status;
  createdAt: string;
}

export interface Block {
  index: number;
  timestamp: string;
  type: string;
  sender: string;
  data: Record<string, unknown>;
  prevHash: string;
  hash: string;
}

export interface State {
  ledger: Block[];
  batches: Record<string, Batch>;
  rejected: { time: string; reason: string; input: Partial<BatchInput>; by: string }[];
}

export interface Result {
  ok: boolean;
  message: string;
  state: State;
}

// ---------- hashing / ledger ----------
export function hashText(text: string): string {
  return sha256(text);
}

export function blockHash(b: Omit<Block, "hash">): string {
  return sha256(
    JSON.stringify({
      index: b.index,
      timestamp: b.timestamp,
      type: b.type,
      sender: b.sender,
      data: b.data,
      prevHash: b.prevHash,
    }),
  );
}

export function genesis(timestamp = "2026-10-01T00:00:00.000Z"): Block {
  const base = {
    index: 0,
    timestamp,
    type: "Blok awal (genesis)",
    sender: "SISTEM",
    data: { note: "VerifiKelapa ledger simulasi" },
    prevHash: "0".repeat(64),
  };
  return { ...base, hash: blockHash(base) };
}

export function appendBlock(
  ledger: Block[],
  type: string,
  sender: string,
  data: Record<string, unknown>,
  timestamp = new Date().toISOString(),
): Block[] {
  const prev = ledger[ledger.length - 1];
  if (!prev) throw new Error("Ledger harus memiliki blok genesis.");
  const base = { index: ledger.length, timestamp, type, sender, data, prevHash: prev.hash };
  return [...ledger, { ...base, hash: blockHash(base) }];
}

export function validateChain(ledger: Block[]): { valid: boolean; badBlocks: number[] } {
  const bad: number[] = [];
  ledger.forEach((b, i) => {
    const { hash, ...rest } = b;
    const hashOk = blockHash(rest) === hash;
    const linkOk = i === 0 ? true : b.prevHash === ledger[i - 1]?.hash;
    if (!hashOk || !linkOk) bad.push(i);
  });
  return { valid: bad.length === 0, badBlocks: bad };
}

// ---------- AI berbasis aturan ----------
export function colorDistance(a: [number, number, number], b: [number, number, number]) {
  return Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
}

export function missingFields(i: BatchInput): string[] {
  const m: string[] = [];
  if (!i.batchId?.trim()) m.push("ID batch");
  if (!i.producerName?.trim()) m.push("Nama produsen");
  if (!i.producerId?.trim()) m.push("ID produsen");
  if (!i.productionDate?.trim()) m.push("Tanggal produksi");
  if (!i.origin?.trim()) m.push("Asal produksi");
  if (!i.ingredients?.trim()) m.push("Bahan");
  return m;
}

export function runAi(i: BatchInput, config: ColorConfig = DEFAULT_COLOR_CONFIG): AiResult {
  const reasons: string[] = [];
  let anomaly = false;
  const missing = missingFields(i);
  if (missing.length) reasons.push(`Kolom belum lengkap: ${missing.join(", ")}`);

  if (i.distributionDate && i.productionDate && i.distributionDate < i.productionDate) {
    anomaly = true;
    reasons.push("Tanggal distribusi lebih awal daripada tanggal produksi");
  }
  if (
    i.docProducerName?.trim() &&
    i.docProducerName.trim().toLowerCase() !== i.producerName.trim().toLowerCase()
  ) {
    anomaly = true;
    reasons.push("Nama produsen pada dokumen berbeda dari data batch");
  }
  let dist: number | null = null;
  if (i.photoRgb) {
    dist = Math.round(colorDistance(i.photoRgb, config.reference) * 10) / 10;
    if (dist > config.threshold) {
      anomaly = true;
      reasons.push(`Warna rata-rata foto jauh dari rujukan (jarak ${dist} > ${config.threshold})`);
    } else {
      reasons.push(`Warna rata-rata foto dekat dengan rujukan (jarak ${dist} ≤ ${config.threshold})`);
    }
  } else {
    reasons.push("Tidak ada foto; analisis warna tidak dilakukan");
  }
  const indication = missing.length
    ? "Data belum cukup untuk dianalisis"
    : anomaly
      ? "Ada indikasi ketidaksesuaian — perlu pemeriksaan manusia (bukan pernyataan palsu)"
      : "Indikasi visual sesuai contoh rujukan; bukan bukti keaslian final";
  return { version: AI_VERSION, indication, anomaly, reasons, colorDistance: dist };
}

/** Pseudocode BAB 3.3 */
export function computeStatus(b: Pick<Batch, "ai" | "approvals" | "compositionClaim" | "labReport" | "reviewed" | "inspections"> & BatchInput): Status {
  if (missingFields(b).length) return STATUS.INCOMPLETE;
  if (b.inspections?.length && (aromaStatus(b.inspections) !== "penilaian lengkap" || b.inspections.some((r) => r.color !== "sesuai" || r.texture !== "sesuai" || r.aroma !== "sesuai" || !r.productionComplete || !r.moisture.calibrated))) return STATUS.REVIEW;
  if (b.ai.anomaly && !b.reviewed) return STATUS.REVIEW;
  if (b.approvals.length < 2) return STATUS.WAITING;
  if (b.compositionClaim && !b.labReport) return STATUS.UNVERIFIED;
  return STATUS.VERIFIED;
}

// ---------- aturan kontrak ----------
export function emptyState(): State {
  return { ledger: [genesis()], batches: {}, rejected: [] };
}

function fail(state: State, message: string): Result {
  return { ok: false, message, state };
}

export function registerBatch(state: State, actor: Actor, input: BatchInput, now = new Date().toISOString(), config: ColorConfig = DEFAULT_COLOR_CONFIG): Result {
  if (actor.role !== "PRODUSEN") return fail(state, "Ditolak: hanya produsen yang boleh mendaftarkan batch.");
  const id = input.batchId?.trim();
  if (id && state.batches[id]) return fail(state, `Ditolak: batchId ${id} sudah terdaftar (duplikat).`);
  const ai = runAi(input, config);
  const draft = { ...input, batchId: id, ai, approvals: [], labReport: null, reviewed: false };
  const status = computeStatus(draft);
  if (status === STATUS.INCOMPLETE) {
    return {
      ok: false,
      message: `${STATUS.INCOMPLETE}: ${missingFields(input).join(", ")}. Tidak dicatat ke ledger.`,
      state: { ...state, rejected: [{ time: now, reason: STATUS.INCOMPLETE, input, by: actor.id }, ...state.rejected] },
    };
  }
  const batch: Batch = {
    ...draft,
    status,
    createdAt: now,
    history: [
      { time: now, event: "Pendaftaran batch", by: actor.id },
      { time: now, event: `Analisis AI: ${ai.indication}`, by: AI_VERSION },
      { time: now, event: `Status: ${status}`, by: "SISTEM" },
    ],
  };
  const ledger = appendBlock(
    state.ledger,
    "Pendaftaran batch + hasil AI",
    actor.id,
    {
      batchId: id,
      producerId: input.producerId,
      productionDate: input.productionDate,
      originRecordHash: input.fileHash ?? null,
      aiResult: { indication: ai.indication, anomaly: ai.anomaly, version: ai.version },
      verificationStatus: status,
    },
    now,
  );
  return { ok: true, message: `Batch ${id} terdaftar. Status: ${status}`, state: { ...state, ledger, batches: { ...state.batches, [id]: batch } } };
}

function update(state: State, batch: Batch, type: string, actor: Actor, event: string, extra: Record<string, unknown>, now: string): State {
  const status = computeStatus(batch);
  const b: Batch = {
    ...batch,
    status,
    history: [...batch.history, { time: now, event, by: actor.id }, ...(status !== batch.status ? [{ time: now, event: `Status: ${status}`, by: "SISTEM" }] : [])],
  };
  const ledger = appendBlock(state.ledger, type, actor.id, { batchId: b.batchId, ...extra, verificationStatus: status }, now);
  return { ...state, ledger, batches: { ...state.batches, [b.batchId]: b } };
}

export function approveBatch(state: State, actor: Actor, batchId: string, now = new Date().toISOString()): Result {
  const b = state.batches[batchId];
  if (!b) return fail(state, "Batch tidak ditemukan.");
  if (actor.role === "PRODUSEN" || actor.id === b.producerId) return fail(state, "Ditolak: produsen tidak boleh mengesahkan batch sendiri.");
  if (actor.role !== "PENGESAH") return fail(state, "Ditolak: hanya pengesah komunitas yang boleh mengesahkan.");
  if (actor.affiliation === b.producerId) return fail(state, "Ditolak: pengesah berafiliasi dengan produsen batch ini.");
  if (b.status === STATUS.REVIEW) return fail(state, "Ditolak: batch PERLU PEMERIKSAAN LANJUT, belum dapat disahkan sebelum ditinjau.");
  if (b.approvals.includes(actor.id)) return fail(state, "Ditolak: pengesah ini sudah memberi pengesahan.");
  const nb = { ...b, approvals: [...b.approvals, actor.id] };
  const s = update(state, nb, "Pengesahan komunitas", actor, `Pengesahan oleh ${actor.id} (${nb.approvals.length}/2)`, { communityApproverIds: nb.approvals }, now);
  return { ok: true, message: `Pengesahan dicatat. Status: ${s.batches[batchId]?.status}`, state: s };
}

export function submitLabReport(state: State, actor: Actor, batchId: string, summary: string, now = new Date().toISOString()): Result {
  const b = state.batches[batchId];
  if (!b) return fail(state, "Batch tidak ditemukan.");
  if (actor.role !== "LAB") return fail(state, "Ditolak: hanya laboratorium yang boleh mengirim laporan uji.");
  const nb = { ...b, labReport: { by: actor.id, summary, time: now } };
  const s = update(state, nb, "Laporan uji laboratorium", actor, `Laporan lab: ${summary}`, { labReportHash: hashText(summary) }, now);
  return { ok: true, message: `Laporan uji dicatat. Status: ${s.batches[batchId]?.status}`, state: s };
}

export function reviewBatch(state: State, actor: Actor, batchId: string, note: string, now = new Date().toISOString()): Result {
  const b = state.batches[batchId];
  if (!b) return fail(state, "Batch tidak ditemukan.");
  if (actor.role !== "PEMERIKSA") return fail(state, "Ditolak: hanya petugas pemeriksa yang boleh mengirim hasil pemeriksaan.");
  if (b.inspections?.length) return fail(state, "Gunakan pemeriksaan terstruktur untuk melengkapi penilaian aroma.");
  const nb = { ...b, reviewed: true };
  const s = update(state, nb, "Hasil pemeriksaan petugas", actor, `Pemeriksaan: ${note}`, { inspectionSummaryHash: hashText(note) }, now);
  return { ok: true, message: `Hasil pemeriksaan dicatat. Status: ${s.batches[batchId]?.status}`, state: s };
}

export function addDistribution(state: State, actor: Actor, batchId: string, place: string, now = new Date().toISOString()): Result {
  const b = state.batches[batchId];
  if (!b) return fail(state, "Batch tidak ditemukan.");
  if (actor.role !== "PRODUSEN" || actor.id !== b.producerId) return fail(state, "Ditolak: hanya produsen pemilik batch yang mencatat distribusi.");
  const s = update(state, b, "Riwayat distribusi", actor, `Distribusi ke ${place}`, { distribution: place }, now);
  return { ok: true, message: "Distribusi dicatat.", state: s };
}

export function actorById(id: string): Actor {
  return ACTORS.find((a) => a.id === id) ?? { id: "PUBLIK", name: "Konsumen", role: "KONSUMEN" };
}

/** Contoh batch GK-2026-001 (status MENUNGGU PENGESAHAN). */
export function seedState(): State {
  const r = registerBatch(
    emptyState(),
    actorById("P-001"),
    {
      batchId: "GK-2026-001",
      product: "Gula kelapa cetak",
      producerName: "Kelompok Produsen A",
      producerId: "P-001",
      productionDate: "2026-10-20",
      origin: "Desa contoh, Kabupaten contoh",
      ingredients: "Nira kelapa",
      compositionClaim: false,
      docProducerName: "Kelompok Produsen A",
      photoRgb: [138, 88, 44],
      fileName: "dokumen-asal-GK-2026-001.pdf",
      fileHash: hashText("dokumen asal-usul GK-2026-001 (simulasi)"),
    },
    "2026-10-20T08:00:00.000Z",
  );
  let state = r.state;
  const registeredExample = state.batches["GK-2026-001"];
  if (!registeredExample) return state;
  const base = { ...registeredExample };
  state = registerBatch(state, actorById("P-002"), { ...base, batchId: "GK-2026-002", producerId: "P-002", producerName: "Kelompok Produsen B", docProducerName: "Kelompok Produsen B", photoRgb: [245,240,230] }, "2026-10-21T08:00:00.000Z").state;
  state = registerBatch(state, actorById("P-001"), { ...base, batchId: "GK-2026-003", compositionClaim: true }, "2026-10-22T08:00:00.000Z").state;
  state = approveBatch(state, actorById("K-01"), "GK-2026-003", "2026-10-22T09:00:00.000Z").state;
  return approveBatch(state, actorById("K-02"), "GK-2026-003", "2026-10-22T10:00:00.000Z").state;
}

export function submitInspection(state: State, actor: Actor, batchId: string, input: InspectionInput, now = new Date().toISOString()): Result {
  const b = state.batches[batchId];
  if (!b) return fail(state, "Batch tidak ditemukan.");
  if (actor.role !== "PEMERIKSA") return fail(state, "Ditolak: hanya petugas pemeriksa yang boleh mengirim hasil pemeriksaan.");
  if (b.inspections?.some((r) => r.by === actor.id)) return fail(state, "Ditolak: pemeriksa ini sudah menilai; gunakan pemeriksa berbeda.");
  if (![input.color,input.aroma,input.texture].every((v) => ["sesuai","meragukan","tidak sesuai"].includes(v)) || !Number.isFinite(input.moisture.value) || input.moisture.value < 0 || !input.moisture.tool.trim() || !input.moisture.unit.trim() || !Number.isInteger(input.shape.samples) || input.shape.samples < 1 || !Number.isFinite(input.shape.weight) || input.shape.weight <= 0 || !input.shape.dimensions.trim()) return fail(state,"Lengkapi nilai ukur, alat, satuan dan sampel pemeriksaan.");
  const record = { ...input, by: actor.id, time: now, hash: hashText(JSON.stringify({ ...input, by: actor.id, time: now })) };
  const inspections = [...(b.inspections ?? []), record];
  const nb = { ...b, inspections, reviewed: aromaStatus(inspections) === "penilaian lengkap" };
  const next = update(state, nb, "Pemeriksaan terstruktur", actor, `Pemeriksaan: ${aromaStatus(inspections)}`, { inspectionSummaryHash: record.hash, evidenceTypes: ["Diamati langsung","Alat ukur","Dokumen+pengesahan"], inspection: record }, now);
  return { ok: true, message: `Pemeriksaan dicatat — ${aromaStatus(inspections)}.`, state: next };
}
