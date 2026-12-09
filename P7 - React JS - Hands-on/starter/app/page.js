"use client";

import { useEffect, useState } from "react";

const API = "http://localhost:8000";

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [sks, setSks] = useState(3);
  const [pesan, setPesan] = useState("Memuat...");
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    fetch(`${API}/matkul`)
      .then((r) => {
        if (!r.ok) throw new Error("Gagal mengambil data");
        return r.json();
      })
      .then((data) => {
        setMatkul(data);
        setPesan("");
      })
      .catch((e) => setPesan(e.message));
  }, []);

  async function tambah(event) {
    event.preventDefault();
    setPesan("");
    setFieldErrors({});

    try {
      const r = await fetch(`${API}/matkul`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kode, nama, sks: Number(sks) }),
      });
      const data = await r.json();

      if (r.status === 422) {
        setFieldErrors(
          Object.fromEntries(data.detail.map((error) => [error.loc.at(-1), error.msg]))
        );
        return;
      }
      if (!r.ok) {
        setPesan(JSON.stringify(data.detail));
        return;
      }

      setMatkul((daftar) => [...daftar, data]);
      setPesan("Mata kuliah berhasil ditambahkan");
      setKode("");
      setNama("");
    } catch {
      setPesan("Tidak dapat terhubung ke API");
    }
  }

  return (
    <main>
      <h1>Mata kuliah</h1>
      {matkul.map((m) => (
        <p key={m.kode}>{m.kode} — {m.nama} ({m.sks} SKS)</p>
      ))}

      <form onSubmit={tambah}>
        <input placeholder="Kode, contoh IF25-12345" value={kode}
          onChange={(e) => setKode(e.target.value)} required />
          {fieldErrors.kode && <p role="alert">{fieldErrors.kode}</p>}
        
        <input placeholder="Nama mata kuliah" value={nama}
          onChange={(e) => setNama(e.target.value)} required />
          {fieldErrors.nama && <p role="alert">{fieldErrors.nama}</p>}
        
        <input type="number" value={sks}
          onChange={(e) => setSks(e.target.value)} required />
          {fieldErrors.sks && <p role="alert">{fieldErrors.sks}</p>}
        
        <button type="submit">Tambah</button>
      </form>

      {pesan && <p role="status">{pesan}</p>}
    </main>
  );
}