import { useEffect, useState } from 'react'
import { createVoucher, deleteVoucher, getVouchers, updateVoucher } from './lib/api'

const empty = { code: '', type: 'percent', value: '', minOrder: '', maxDiscount: '', usageLimit: 100, startAt: '', endAt: '', active: true }
export default function ManageVouchers() {
  const [items, setItems] = useState([]); const [form, setForm] = useState(empty); const [editing, setEditing] = useState(null)
  const load = async () => setItems(await getVouchers())
  useEffect(() => { void Promise.resolve().then(load) }, [])
  const save = async (event) => { event.preventDefault(); try { if (editing) await updateVoucher(editing, form); else await createVoucher(form); setForm(empty); setEditing(null); await load() } catch (error) { alert(error.message) } }
  const edit = (item) => { setEditing(item.id); setForm({ ...item }) }
  return <div className="admin-feature-page"><div className="feature-page-head"><div><h2>Voucher</h2><p>Tạo ưu đãi theo chiến dịch và giới hạn lượt sử dụng.</p></div></div>
    <form className="voucher-form" onSubmit={save}>
      <input required placeholder="Mã voucher" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
      <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}><option value="percent">Giảm %</option><option value="fixed">Giảm tiền</option></select>
      <input required type="number" min="1" placeholder="Giá trị" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} />
      <input type="number" min="0" placeholder="Đơn tối thiểu" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: e.target.value })} />
      <input type="number" min="0" placeholder="Giảm tối đa" value={form.maxDiscount} onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })} />
      <input type="number" min="1" placeholder="Lượt dùng" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} />
      <label><span>Bắt đầu</span><input type="datetime-local" value={form.startAt || ''} onChange={(e) => setForm({ ...form, startAt: e.target.value })} /></label>
      <label><span>Kết thúc</span><input type="datetime-local" value={form.endAt || ''} onChange={(e) => setForm({ ...form, endAt: e.target.value })} /></label>
      <label className="voucher-active"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Kích hoạt</label>
      <button type="submit">{editing ? 'Cập nhật' : 'Tạo voucher'}</button>{editing && <button type="button" onClick={() => { setEditing(null); setForm(empty) }}>Hủy sửa</button>}
    </form>
    <div className="voucher-grid">{items.map((item) => <article key={item.id} className="voucher-card"><div><span>{item.active ? 'Đang bật' : 'Đã tắt'}</span><h3>{item.code}</h3><strong>{item.type === 'percent' ? `${item.value}%` : `${Number(item.value).toLocaleString('vi-VN')}đ`}</strong></div><p>Đơn tối thiểu: {Number(item.minOrder).toLocaleString('vi-VN')}đ · Đã dùng {item.used}/{item.usageLimit}</p><footer><button onClick={() => edit(item)}>Sửa</button><button onClick={async () => { if (confirm('Xóa voucher này?')) { await deleteVoucher(item.id); await load() } }}>Xóa</button></footer></article>)}</div>
  </div>
}
