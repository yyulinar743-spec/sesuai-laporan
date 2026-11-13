import {
  actorById,
  approveBatch,
  emptyState,
  hashText,
  registerBatch,
  submitLabReport,
  validateChain,
  STATUS,
  type BatchInput,
} from "./engine";

export interface TestCase {
  id: string;
  name: string;
  expected: string;
  actual: string;
  pass: boolean;
}

const base = (o: Partial<BatchInput> = {}): BatchInput => ({
  batchId: "UJI-001",
  product: "Gula kelapa cetak",
  producerName: "Kelompok Produsen A",
  producerId: "P-001",
  productionDate: "2026-10-20",
  origin: "Desa contoh",
  ingredients: "Nira kelapa",
  compositionClaim: false,
  docProducerName: "Kelompok Produsen A",
  photoRgb: [138, 88, 44],
  ...o,
});

const P = () => actorById("P-001");
const K1 = () => actorById("K-01");
const K2 = () => actorById("K-02");

export function runAllTests(): TestCase[] {
  const out: TestCase[] = [];
  const t = (id: string, name: string, expected: string, actual: string) =>
    out.push({ id, name, expected, actual, pass: expected === actual });

  // S1
  let r = registerBatch(emptyState(), P(), base());
  t("S1", "Data lengkap, foto mirip rujukan", STATUS.WAITING, r.state.batches["UJI-001"]?.status ?? "-");

  // S2
  const s0 = emptyState();
  r = registerBatch(s0, P(), base({ productionDate: "", producerId: "" }));
  t("S2", "Tanggal produksi & ID produsen kosong", `${STATUS.INCOMPLETE}; blok ledger=1`, `${r.ok ? "TERCATAT" : STATUS.INCOMPLETE}; blok ledger=${r.state.ledger.length}`);

  // S3
  r = registerBatch(emptyState(), P(), base({ photoRgb: [245, 240, 230] }));
  t("S3", "Warna foto jauh dari rujukan", STATUS.REVIEW, r.state.batches["UJI-001"]?.status ?? "-");

  // S4
  r = registerBatch(emptyState(), P(), base({ docProducerName: "Usaha Lain" }));
  t("S4", "Nama produsen di dokumen berbeda", STATUS.REVIEW, r.state.batches["UJI-001"]?.status ?? "-");

  // S5
  r = registerBatch(emptyState(), P(), base({ compositionClaim: true }));
  r = approveBatch(r.state, K1(), "UJI-001");
  r = approveBatch(r.state, K2(), "UJI-001");
  t("S5", "Klaim komposisi, 2 pengesah, tanpa lab", STATUS.UNVERIFIED, r.state.batches["UJI-001"]?.status ?? "-");

  // S6
  r = registerBatch(emptyState(), P(), base({ compositionClaim: true }));
  r = approveBatch(r.state, K1(), "UJI-001");
  r = approveBatch(r.state, K2(), "UJI-001");
  r = submitLabReport(r.state, actorById("L-01"), "UJI-001", "Tidak terdeteksi campuran gula lain (simulasi)");
  const found = r.state.ledger.filter((b) => b.data["batchId"] === "UJI-001").length;
  t("S6", "QR dibuka konsumen (catatan batch)", `4 catatan; ${STATUS.VERIFIED}`, `${found} catatan; ${r.state.batches["UJI-001"]?.status}`);

  // S7
  r = registerBatch(emptyState(), P(), base({ fileHash: hashText("isi file bukti asli") }));
  const changed = hashText("isi file bukti DIUBAH") !== r.state.batches["UJI-001"]?.fileHash;
  const tampered = r.state.ledger.map((b) => ({ ...b, data: { ...b.data } }));
  const blockToTamper = tampered[1];
  if (blockToTamper) blockToTamper.data["verificationStatus"] = STATUS.VERIFIED;
  const v = validateChain(tampered);
  t("S7", "File bukti & catatan ledger diubah", "hash berubah=true; valid=false; blok=1", `hash berubah=${changed}; valid=${v.valid}; blok=${v.badBlocks.join(",")}`);

  // Uji tambahan
  r = registerBatch(emptyState(), P(), base());
  const dup = registerBatch(r.state, P(), base());
  t("T1", "Batch ganda ditolak", "DITOLAK", dup.ok ? "DITERIMA" : "DITOLAK");

  const insp = registerBatch(emptyState(), actorById("I-01"), base());
  t("T2", "Pemeriksa tidak boleh mendaftarkan batch", "DITOLAK", insp.ok ? "DITERIMA" : "DITOLAK");

  const self = approveBatch(r.state, P(), "UJI-001");
  t("T3", "Produsen tidak boleh mengesahkan batch sendiri", "DITOLAK", self.ok ? "DITERIMA" : "DITOLAK");

  const one = approveBatch(r.state, K1(), "UJI-001");
  t("T4", "Satu pengesah belum cukup", STATUS.WAITING, one.state.batches["UJI-001"]?.status ?? "-");

  const affiliatedBatch = registerBatch(emptyState(), actorById("P-002"), base({ producerId: "P-002" }));
  const affiliated = approveBatch(affiliatedBatch.state, actorById("K-03"), "UJI-001");
  t("T5", "Pengesah berafiliasi ditolak", "Ditolak: pengesah berafiliasi dengan produsen batch ini.", affiliated.message);
  return out;
}
