import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { api, useApi } from './api'

function useJudul(judul, deskripsi = judul) {
  useEffect(() => {
    document.title = `${judul} | SMP Muhammadiyah 2 Masaran`
    let m = document.querySelector('meta[name=description]')
    if (!m) { m = document.createElement('meta'); m.name = 'description'; document.head.append(m) }
    m.content = deskripsi
  }, [judul, deskripsi])
}
export function NotFound() {
  useJudul('Halaman tidak ditemukan')
  return <><h1>404</h1><p>Halaman tidak ditemukan. <Link to="/">Kembali ke beranda</Link></p></>
}
function Data({ q, children }) {
  if (q.loading) return <p>Memuat...</p>
  if (q.error?.status === 404) return <NotFound />
  if (q.error) return <p className="err">Data tidak bisa diambil. <button onClick={q.reload}>Coba lagi</button></p>
  return children(q.data)
}
const tgl = (t) => new Date(t).toLocaleDateString('id-ID', { dateStyle: 'long' })
const Kartu = ({ gambar, judul, ke, children }) => (
  <div className="card">{gambar && <img src={gambar} alt={judul} />}<h3>{ke ? <Link to={ke}>{judul}</Link> : judul}</h3>{children}</div>
)
const kartuLayanan = (x) => <Kartu key={x.id} gambar={x.gambar} judul={x.nama} ke={`/layanan/${x.slug}`}><p>{x.ringkasan}</p></Kartu>
const kartuBerita = (x) => <Kartu key={x.id} gambar={x.sampul} judul={x.judul} ke={`/berita/${x.slug}`}><small>{tgl(x.tanggal_terbit)}</small><p>{x.ringkasan}</p></Kartu>
const kartuAgenda = (x) => <Kartu key={x.id} judul={x.nama}><p>{tgl(x.waktu_mulai)} · {x.tempat}<br />{x.keterangan}</p></Kartu>
const Daftar = ({ path, kartu, maks }) => {
  const q = useApi(path)
  return <Data q={q}>{(d) => { const list = (d.results || d).slice(0, maks); return list.length ? <div className="grid">{list.map(kartu)}</div> : <p>Belum tersedia.</p> }}</Data>
}

export function Beranda() {
  useJudul('Beranda')
  return <Data q={useApi('profil/')}>{(p) => <>
    {p.hero && <img src={p.hero} alt={p.nama} />}<h1>{p.nama}</h1><p>{p.tagline}</p>
    <div className="grid">{[1, 2, 3].map((i) => <div className="card" key={i}><h2>{p[`angka${i}_nilai`] || '-'}</h2>{p[`angka${i}_label`] || 'Belum tersedia'}</div>)}</div>
    <h2>Program</h2><Daftar path="layanan/" kartu={kartuLayanan} maks={3} />
    <h2>Berita terbaru</h2><Daftar path="berita/" kartu={kartuBerita} maks={3} />
    <h2>Agenda mendatang</h2><Daftar path="agenda/?waktu=akan-datang" kartu={kartuAgenda} maks={3} />
  </>}</Data>
}
export function Profil() {
  useJudul('Profil')
  const q = useApi('profil/')
  return <><Data q={q}>{(p) => <>
    <h1>Profil</h1><p>{p.tentang}</p><h2>Sejarah</h2><p style={{ whiteSpace: 'pre-line' }}>{p.sejarah}</p>
    <h2>Visi</h2><p>{p.visi}</p><h2>Misi</h2><ol>{p.misi.split('\n').filter(Boolean).map((m) => <li key={m}>{m}</li>)}</ol>
  </>}</Data>
    <h2>Pengurus</h2><Daftar path="pengurus/" kartu={(x) => <Kartu key={x.id} gambar={x.foto} judul={x.nama}><p>{x.jabatan}<br />{x.periode}</p></Kartu>} />
  </>
}
export function Layanan() {
  useJudul('Program dan Layanan')
  return <><h1>Program dan Layanan</h1><Daftar path="layanan/" kartu={kartuLayanan} /></>
}
function Isi({ judul, ringkasan, gambar, teks }) {
  useJudul(judul, ringkasan || judul)
  return <article><h1>{judul}</h1>{gambar && <img src={gambar} alt={judul} />}<p style={{ whiteSpace: 'pre-line' }}>{teks}</p></article>
}
export function DetailLayanan() {
  const { slug } = useParams()
  return <Data q={useApi(`layanan/${slug}/`)}>{(x) => <Isi judul={x.nama} ringkasan={x.ringkasan} gambar={x.gambar} teks={x.deskripsi} />}</Data>
}
export function DetailBerita() {
  const { slug } = useParams()
  return <Data q={useApi(`berita/${slug}/`)}>{(x) => <>
    <Isi judul={x.judul} ringkasan={x.ringkasan} gambar={x.sampul} teks={x.isi} />
    <h2>Berita lainnya</h2><Daftar path="berita/" maks={3} kartu={(b) => b.slug !== slug && kartuBerita(b)} />
  </>}</Data>
}
export function Berita() {
  useJudul('Berita')
  const [sp, setSp] = useSearchParams()
  const page = Number(sp.get('page') || 1), cari = sp.get('q') || ''
  const q = useApi(`berita/?page=${page}&search=${encodeURIComponent(cari)}`)
  return <><h1>Berita</h1>
    <form onSubmit={(e) => { e.preventDefault(); setSp({ q: e.target.q.value, page: 1 }) }}><input name="q" key={cari} defaultValue={cari} placeholder="Cari berita, lalu Enter" /></form>
    <Data q={q}>{(d) => <>
      {d.count ? <div className="grid">{d.results.map(kartuBerita)}</div> : <p>Tidak ada berita.</p>}
      <p>{d.previous && <button onClick={() => setSp({ q: cari, page: page - 1 })}>Sebelumnya</button>} Halaman {page} {d.next && <button onClick={() => setSp({ q: cari, page: page + 1 })}>Berikutnya</button>}</p>
    </>}</Data></>
}
export function Agenda() {
  useJudul('Agenda')
  return <><h1>Akan datang</h1><Daftar path="agenda/?waktu=akan-datang" kartu={kartuAgenda} /><h1>Sudah terlaksana</h1><Daftar path="agenda/?waktu=selesai" kartu={kartuAgenda} /></>
}
export function Kontak() {
  useJudul('Kontak')
  const [err, setErr] = useState({})
  const [info, setInfo] = useState('')
  const [sibuk, setSibuk] = useState(false)
  async function kirim(e) {
    e.preventDefault()
    const form = e.target
    setErr({}); setInfo(''); setSibuk(true)
    try {
      await api('pesan/', { method: 'POST', body: Object.fromEntries(new FormData(form)) })
      form.reset(); setInfo('Pesan terkirim. Terima kasih.')
    } catch (x) {
      if (x.status === 400) setErr(x.data)
      else setInfo(x.status === 429 ? 'Terlalu banyak pesan, coba lagi nanti.' : 'Gagal mengirim pesan.')
    }
    setSibuk(false)
  }
  return <><h1>Kontak</h1>
    <Data q={useApi('profil/')}>{(p) => <p>{p.alamat}<br />Jam layanan: {p.jam_layanan || 'belum tersedia'}</p>}</Data>
    <form onSubmit={kirim}>
      {['nama', 'email', 'subjek', 'pesan'].map((f) => <p key={f}><label>{f}{f === 'pesan' ? <textarea name={f} rows="5" /> : <input name={f} />}</label><span className="err">{err[f]?.join(' ')}</span></p>)}
      <button disabled={sibuk}>Kirim</button> {info}
    </form></>
}
