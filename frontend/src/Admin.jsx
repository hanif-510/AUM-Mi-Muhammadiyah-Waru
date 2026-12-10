import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { api, token, useApi } from './api'

export function Masuk() {
  const [err, setErr] = useState('')
  const nav = useNavigate()
  async function login(e) {
    e.preventDefault()
    try {
      token.set(await api('auth/token/', { method: 'POST', body: Object.fromEntries(new FormData(e.target)) }))
      nav('/kelola')
    } catch (x) { setErr(x.status === 401 ? 'Username atau password salah.' : 'Server tidak bisa dihubungi.') }
  }
  return <form onSubmit={login}><title>Masuk</title><h1>Masuk</h1>
    <p><input name="username" placeholder="Username" required /></p>
    <p><input name="password" type="password" placeholder="Password" required /></p>
    <button>Masuk</button> <span className="err">{err}</span></form>
}
export function Kelola() {
  return token.get('access') ? <Dashboard /> : <Navigate to="/masuk" replace />
}
function Dashboard() {
  const nav = useNavigate()
  const [page, setPage] = useState(1)
  const [edit, setEdit] = useState({})
  const [err, setErr] = useState('')
  const berita = useApi(`kelola/berita/?page=${page}`, true)
  const pesan = useApi('kelola/pesan/', true)
  async function aksi(path, opt) {
    try { await api(path, { auth: true, ...opt }); setErr(''); berita.reload(); pesan.reload(); return true }
    catch (x) { setErr(JSON.stringify(x.data) || 'Gagal'); return false }
  }
  async function simpan(e) {
    e.preventDefault()
    const body = new FormData(e.target)
    if (!body.get('sampul').size) body.delete('sampul')
    if (await aksi(edit.id ? `kelola/berita/${edit.id}/` : 'kelola/berita/', { method: edit.id ? 'PATCH' : 'POST', body })) { setEdit({}); e.target.reset() }
  }
  if (berita.error?.status === 403) return <p className="err">Akun ini bukan staf. <button onClick={() => { token.clear(); nav('/masuk') }}>Keluar</button></p>
  return <><title>Kelola</title><h1>Kelola</h1>
    <button onClick={() => { token.clear(); nav('/masuk') }}>Keluar</button>
    <h2>{edit.id ? 'Ubah' : 'Tambah'} berita</h2>
    <form key={edit.id || 'baru'} onSubmit={simpan}>
      <p><input name="judul" placeholder="Judul" defaultValue={edit.judul} required /></p>
      <p><input name="ringkasan" placeholder="Ringkasan" defaultValue={edit.ringkasan} /></p>
      <p><textarea name="isi" rows="6" placeholder="Isi" defaultValue={edit.isi} required /></p>
      <p><select name="status" defaultValue={edit.status || 'draf'}><option value="draf">Draf</option><option value="terbit">Terbit</option></select></p>
      <p><input type="file" name="sampul" accept="image/*" /></p>
      <button>Simpan</button> {edit.id && <button type="button" onClick={() => setEdit({})}>Batal</button>}
      <p className="err">{err}</p>
    </form>
    <h2>Berita</h2>
    {berita.loading ? <p>Memuat...</p> : berita.error ? <p className="err">Gagal memuat berita.</p> : <>
      <div className="scroll"><table><tbody>{berita.data.results.map((b) => <tr key={b.id}><td>{b.judul}</td><td>{b.status}</td>
        <td><button onClick={() => { setEdit(b); scrollTo(0, 0) }}>Ubah</button></td>
        <td><button onClick={(e) => { if (e.target.textContent === 'Hapus') e.target.textContent = 'Yakin hapus?'; else aksi(`kelola/berita/${b.id}/`, { method: 'DELETE' }) }}>Hapus</button></td></tr>)}</tbody></table></div>
      {berita.data.previous && <button onClick={() => setPage(page - 1)}>Sebelumnya</button>} {berita.data.next && <button onClick={() => setPage(page + 1)}>Berikutnya</button>}
    </>}
    <h2>Pesan masuk</h2>
    {pesan.loading ? <p>Memuat...</p> : pesan.error ? <p className="err">Gagal memuat pesan.</p> : pesan.data.map((m) => <div className="card" key={m.id}>
      <b>{!m.dibaca && '● Belum dibaca: '}{m.subjek}</b><br />{m.nama} ({m.email})<p>{m.pesan}</p>
      {!m.dibaca && <button onClick={() => aksi(`kelola/pesan/${m.id}/dibaca/`, { method: 'POST' })}>Tandai sudah dibaca</button>}</div>)}
  </>
}
