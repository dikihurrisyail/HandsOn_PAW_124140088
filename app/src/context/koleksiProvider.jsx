import { useEffect, useState } from 'react'
import { KoleksiContext } from './koleksiContext.js'

const API = 'http://localhost:8000'

async function jsonDari(response) {
    const data = await response.json()
    if (!response.ok) {
        throw new Error(typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail))
    }
    return data
}

export function KoleksiProvider({ children }) {
    const [items, setItems] = useState([])
    const [kategori, setKategori] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    async function muat() {
        const [daftarKategori, daftarItem] = await Promise.all([
            fetch(`${API}/kategori`).then(jsonDari),
            fetch(`${API}/item`).then(jsonDari),
        ])

        setKategori(daftarKategori)
        setItems(daftarItem.map((item) => ({
            id: String(item.id),
            judul: item.nama,
            kategori: daftarKategori.find((k) => k.id === item.kategori_id)?.nama ?? '',
            namaLatin: item.nama_latin,
            frekuensiSiram: `${item.siram_kali_per_minggu}x seminggu`,
            kebutuhanCahaya: item.kebutuhan_cahaya,
        })))
    }

    useEffect(() => {
        muat()
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false))
    }, [])

    async function tambah(item) {
        const kategoriId = kategori.find((k) => k.nama === item.kategori)?.id
        if (!kategoriId) throw new Error('Kategori tidak ditemukan di API')

        const jumlahSiram = Number.parseInt(item.frekuensiSiram, 10)
        if (!Number.isInteger(jumlahSiram) || jumlahSiram < 1) {
            throw new Error('Frekuensi siram harus berupa angka kali per minggu')
        }

        await jsonDari(await fetch(`${API}/item`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                kategori_id: kategoriId,
                nama: item.judul,
                nama_latin: item.namaLatin,
                siram_kali_per_minggu: jumlahSiram,
                kebutuhan_cahaya: item.kebutuhanCahaya,
            }),
        }))

        await muat()
    }

    async function hapus(id) {
        const response = await fetch(`${API}/item/${id}`, { method: 'DELETE' })
        if (!response.ok) {
            const data = await response.json()
            throw new Error(data.detail ?? 'Gagal menghapus tanaman')
        }
        setItems((lama) => lama.filter((item) => item.id !== String(id)))
    }

    return (
        <KoleksiContext.Provider value={{ items, kategori, loading, error, tambah, hapus }}>
            {children}
        </KoleksiContext.Provider>
    )
}