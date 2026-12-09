import { useState } from "react"
import { useNavigate } from "react-router-dom"
import useKoleksi from "../hooks/useKoleksi"

const AWAL = { judul: '', kategori: 'Daun', namaLatin: '', frekuensiSiram: '', kebutuhanCahaya: 'Sedang'}

export default function Tambah() {
    const { tambah, kategori } = useKoleksi()
    const navigate = useNavigate()
    const [form, setForm] = useState(AWAL)
    const [galat, setGalat] = useState('')

    const ubah = (e) => setForm({...form, [e.target.name]: e.target.value})

    const simpan = async (e) => {
    e.preventDefault()
    setGalat('')
    if (form.judul.trim().length < 3) {
        setGalat('Nama tanaman wajib diisi, minimal 3 karakter.')
        return
    }
    try {
        await tambah({ ...form, judul: form.judul.trim() })
        navigate('/koleksi')
    } catch (err) {
        setGalat(err.message)
    }
}

    return (
        <form className="formulir" onSubmit={simpan} noValidate>
            <h1>Tambah Tanaman</h1>

            <label htmlFor="judul">Judul</label>
            <input id="judul" name="judul" value={form.judul} onChange={ubah} placeholder="Contoh: Lidah Buaya"/>
            {galat && <p role="alert">{galat}</p>}

            <label htmlFor="kategori">Kategori</label>
            <select id="kategori" name="kategori" value={form.kategori} onChange={ubah}>
                {kategori.map((k) => <option key={k.id}>{k.nama}</option>)}
            </select>

            <label htmlFor="namaLatin">Nama Latin</label>
            <input id="namaLatin" name="namaLatin" value={form.namaLatin} onChange={ubah}/>

            <label htmlFor="frekuensiSiram">Frekuensi Siram</label>
            <input id="frekuensiSiram" name="frekuensiSiram" value={form.frekuensiSiram} onChange={ubah}/>

            <label htmlFor="kebutuhanCahaya">Kebutuhan Cahaya</label>
            <select id="kebutuhanCahaya" name="kebutuhanCahaya" value={form.kebutuhanCahaya} onChange={ubah}>
                <option>Rendah</option>
                <option>Sedang</option>
                <option>Tinggi</option>
            </select>

            <button type="submit">Simpan</button>
        </form>
    )
}