import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, expect, test, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import Detail from './Detail.jsx'
import { KoleksiContext } from '../context/koleksiContext.js'

const tanaman = {
  id: '2',
  judul: 'Keladi Tengkorak',
  kategori: 'Daun',
  namaLatin: 'Alocasia sanderiana',
  frekuensiSiram: '2x seminggu',
  kebutuhanCahaya: 'Sedang',
}

beforeEach(() => {
  vi.restoreAllMocks()
})

function renderDetail() {
  return render(
    <KoleksiContext.Provider value={{ items: [tanaman], loading: false, hapus: vi.fn() }}>
      <MemoryRouter initialEntries={['/koleksi/2']}>
        <Routes><Route path="/koleksi/:id" element={<Detail />} /></Routes>
      </MemoryRouter>
    </KoleksiContext.Provider>,
  )
}

test('memuat saran AI dan membolehkan hasil diedit', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ deskripsi: 'Saran perawatan tanaman yang cukup panjang untuk lolos validasi.' }) }))
  renderDetail()

  fireEvent.click(screen.getByRole('button', { name: 'Buat saran dengan AI' }))
  expect(screen.getByRole('button', { name: 'Batal' })).toBeInTheDocument()
  expect(await screen.findByText('Dibuat AI', { exact: false })).toBeInTheDocument()

  const textarea = screen.getByLabelText('Saran (dapat diedit)')
  fireEvent.change(textarea, { target: { value: 'Saran yang saya edit sendiri.' } })
  expect(textarea).toHaveValue('Saran yang saya edit sendiri.')
})

test('menampilkan galat saat FastAPI tidak dapat dijangkau', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
  renderDetail()

  fireEvent.click(screen.getByRole('button', { name: 'Buat saran dengan AI' }))
  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Tidak dapat terhubung ke API tanaman.'))
})
