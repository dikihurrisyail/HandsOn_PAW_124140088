import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function Detail() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { items, loading, hapus } = useKoleksi()
    const item = items.find((i) => String(i.id) === id)
    const [galat, setGalat] = useState('')
    const [saran, setSaran] = useState('')
    const [memuatSaran, setMemuatSaran] = useState(false)
    const [statusSaran, setStatusSaran] = useState('')
    const controller = useRef(null)

    useEffect(() => () => controller.current?.abort(), [])

    if (loading) return <p>Memuat data...</p>
    if (!item) {
        return (
            <section>
                <h1>Item tidak ditemukan</h1>
                <Link to="/koleksi">Kembali ke koleksi</Link>
            </section>
        )
    }

    const konfirmasiHapus = async () => {
        if (!window.confirm(`Hapus "${item.judul}"?`)) return
        try {
            await hapus(item.id)
            navigate('/koleksi')
        } catch (err) {
            setGalat(err.message)
        }
    }

    const mintaSaran = async () => {
        const abortController = new AbortController()
        controller.current = abortController
        setMemuatSaran(true)
        setGalat('')
        setStatusSaran('Meminta saran AI; perkiraan 5–60 detik, tergantung layanan.')
        try {
            const response = await fetch(`${API}/item/${item.id}/saran-deskripsi`, {
                method: 'POST',
                signal: abortController.signal,
            })
            const data = await response.json()
            if (!response.ok) throw new Error(data.detail || `Permintaan gagal (${response.status})`)
            setSaran(data.deskripsi)
            setStatusSaran('Saran AI siap. Periksa dan edit sebelum digunakan.')
        } catch (err) {
            if (err.name === 'AbortError') setStatusSaran('Permintaan saran dibatalkan.')
            else {
                setStatusSaran('')
                setGalat(err instanceof TypeError ? 'Tidak dapat terhubung ke API tanaman.' : err.message)
            }
        } finally {
            controller.current = null
            setMemuatSaran(false)
        }
    }

    return (
        <section>
            <h1>{item.judul}</h1>
            <dl>
                <dt>Kategori</dt>
                <dd>{item.kategori}</dd>
                <dt>Nama Latin</dt>
                <dd>{item.namaLatin}</dd>
                <dt>Frekuensi Siram</dt>
                <dd>{item.frekuensiSiram}</dd>
                <dt>Kebutuhan Cahaya</dt>
                <dd>{item.kebutuhanCahaya}</dd>
            </dl>
            <section aria-labelledby="saran-ai">
                <h2 id="saran-ai">Saran perawatan tanaman</h2>
                <button type="button" disabled={memuatSaran} onClick={mintaSaran}>
                    {memuatSaran ? 'Meminta saran…' : 'Buat saran dengan AI'}
                </button>
                {memuatSaran && <button type="button" onClick={() => controller.current?.abort()}>Batal</button>}
                {statusSaran && <p role="status" aria-live="polite">{statusSaran}</p>}
                {saran && (
                    <>
                        <p><strong>Dibuat AI</strong> - periksa sebelum digunakan.</p>
                        <label htmlFor="saran-perawatan">Saran (dapat diedit)</label>
                        <textarea id="saran-perawatan" rows={4} value={saran} onChange={(event) => setSaran(event.target.value)} />
                    </>
                )}
            </section>
            {galat && <p role="alert">{galat}</p>}
            <div className='aksi'>
                <button type='button' onClick={konfirmasiHapus}>
                    Hapus
                </button>
                <Link to="/koleksi">Kembali</Link>
            </div>
        </section>
    )
}
