import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'

export default function Detail() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { items, loading, hapus } = useKoleksi()
    const item = items.find((i) => String(i.id) === id)
    const [galat, setGalat] = useState('')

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