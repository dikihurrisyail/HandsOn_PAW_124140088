"use client";
import { useEffect, useRef, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";
const KATEGORI = ["Akademik", "Kemahasiswaan", "Administrasi", "Acara", "Lainnya"];

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [hasil, setHasil] = useState(null);
  const [memuat, setMemuat] = useState(false);
  const [detik, setDetik] = useState(0);
  const [status, setStatus] = useState("");
  const [galat, setGalat] = useState("");
  const controller = useRef(null);

  useEffect(() => () => controller.current?.abort(), []);

  async function ringkas(event) {
    event.preventDefault();
    setMemuat(true);
    setDetik(0);
    setGalat("");
    setHasil(null);
    setStatus("Memproses; biasanya perlu beberapa detik.");

    const abortController = new AbortController();
    controller.current = abortController;
    const timer = setInterval(() => setDetik((lama) => lama + 1), 1000);

    try {
      const response = await fetch(`${API}/ringkas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: abortController.signal,
      });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 502) throw new Error("Model gagal membuat ringkasan valid (502). Coba lagi.");
        const detail = Array.isArray(data.detail)
          ? data.detail.map((item) => item.msg).join("; ")
          : data.detail;
        throw new Error(detail || `Permintaan gagal (${response.status}).`);
      }
      setHasil(data);
      setStatus("Ringkasan selesai. Hasil dapat diedit.");
    } catch (error) {
      if (error.name === "AbortError") {
        setStatus("Permintaan dibatalkan.");
      } else {
        setGalat(error instanceof TypeError
          ? "Tidak dapat terhubung ke API. Pastikan server FastAPI berjalan."
          : error.message);
        setStatus("");
      }
    } finally {
      clearInterval(timer);
      controller.current = null;
      setMemuat(false);
    }
  }

  function batalkan() {
    controller.current?.abort();
  }

  return (
    <main>
      <h1>Ringkas pengumuman</h1>
      <form onSubmit={ringkas}>
        <label htmlFor="teks-pengumuman">Teks pengumuman (50–4.800 karakter)</label>
        <textarea
          id="teks-pengumuman"
          value={teks}
          onChange={(event) => setTeks(event.target.value)}
          minLength={50}
          maxLength={4800}
          required
          rows={10}
        />
        <p>{teks.length}/4800 karakter</p>
        <button type="submit" disabled={memuat || teks.trim().length < 50}>
          {memuat ? "Merangkum…" : "Ringkas"}
        </button>
        {memuat && <button type="button" onClick={batalkan}>Batal</button>}
      </form>

      {memuat && <p role="status" aria-live="polite">{status} Waktu berlalu: {detik} detik.</p>}
      {!memuat && status && <p role="status" aria-live="polite">{status}</p>}
      {galat && <p role="alert">{galat}</p>}

      {hasil && (
        <section aria-labelledby="hasil-ringkasan">
          <h2 id="hasil-ringkasan">Dibuat AI</h2>
          <p>Periksa dan sunting hasil sebelum digunakan.</p>
          <label htmlFor="poin-ringkasan">Poin ringkasan (satu poin per baris)</label>
          <textarea
            id="poin-ringkasan"
            rows={4}
            value={hasil.poin.join("\n")}
            onChange={(event) => setHasil({ ...hasil, poin: event.target.value.split("\n").slice(0, 3) })}
          />
          <label htmlFor="kategori-ringkasan">Kategori</label>
          <select
            id="kategori-ringkasan"
            value={hasil.kategori}
            onChange={(event) => setHasil({ ...hasil, kategori: event.target.value })}
          >
            {KATEGORI.map((kategori) => <option key={kategori}>{kategori}</option>)}
          </select>
        </section>
      )}
    </main>
  );
}
