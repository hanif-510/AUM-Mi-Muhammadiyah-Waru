import { Link, NavLink, Route, Routes } from 'react-router-dom'
import { useApi } from './api'
import * as P from './Publik'
import { Masuk, Kelola } from './Admin'

export default function App() {
  const { data: p } = useApi('profil/')
  const { data: tautan } = useApi('tautan/')
  return (<>
    <header>
      <Link to="/"><img src="/logo.svg" alt="" height="36" onError={(e) => e.target.remove()} /> <b>{p?.nama_singkat || 'SMP Muh 2 Masaran'}</b></Link>
      <nav>{['profil', 'layanan', 'berita', 'agenda', 'kontak'].map((x) => <NavLink key={x} to={`/${x}`}>{x[0].toUpperCase() + x.slice(1)}</NavLink>)}</nav>
    </header>
    <main>
      <Routes>
        <Route path="/" element={<P.Beranda />} />
        <Route path="/profil" element={<P.Profil />} />
        <Route path="/layanan" element={<P.Layanan />} />
        <Route path="/layanan/:slug" element={<P.DetailLayanan />} />
        <Route path="/berita" element={<P.Berita />} />
        <Route path="/berita/:slug" element={<P.DetailBerita />} />
        <Route path="/agenda" element={<P.Agenda />} />
        <Route path="/kontak" element={<P.Kontak />} />
        <Route path="/masuk" element={<Masuk />} />
        <Route path="/kelola" element={<Kelola />} />
        <Route path="*" element={<P.NotFound />} />
      </Routes>
    </main>
    <footer>
      <p><b>{p?.nama}</b><br />{p?.alamat}<br />{p?.telepon} {p?.email}</p>
      <p>{tautan?.map((t) => <a key={t.id} href={t.url} style={{ marginRight: 12 }}>{t.nama}</a>)}</p>
      <p>Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework, bukan website resmi SMP Muhammadiyah 2 Masaran.</p>
      <p>Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0</p>
    </footer>
  </>)
}
