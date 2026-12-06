import { useEffect, useMemo, useState } from 'react'
import {
  getAdminServices,
  createService,
  updateService,
  deleteServiceRequest,
} from '../services/api'

const initialForm = {
  nama: '',
  deskripsi: '',
  harga: '',
}

function formatRupiah(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value || 0))
}

export default function Services() {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Semua')
  const [showForm, setShowForm] = useState(false)
  const [editingService, setEditingService] = useState(null)
  const [formData, setFormData] = useState(initialForm)

  async function loadServices() {
    try {
      setError('')
      const data = await getAdminServices()
      setServices(data)
    } catch (err) {
      setError(err.message || 'Gagal mengambil data layanan.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadServices()
  }, [])

  const filteredServices = useMemo(() => {
    return services.filter((service) => {
      const keyword = search.toLowerCase()

      const matchesSearch =
        service.nama?.toLowerCase().includes(keyword) ||
        service.deskripsi?.toLowerCase().includes(keyword)

      const matchesCategory =
        category === 'Semua' || service.kategori === category

      return matchesSearch && matchesCategory
    })
  }, [services, search, category])

  const activeCount = services.filter((item) => item.aktif).length
  const inactiveCount = services.length - activeCount

  function openAddForm() {
    setEditingService(null)
    setFormData(initialForm)
    setShowForm(true)
    setError('')
  }

  function openEditForm(service) {
    setEditingService(service)
    setFormData({
      nama: service.nama || '',
      deskripsi: service.deskripsi || '',
      harga: String(service.harga ?? 0),
    })
    setShowForm(true)
    setError('')
  }

  function closeForm() {
    setShowForm(false)
    setEditingService(null)
    setFormData(initialForm)
  }

  function handleChange(event) {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (!formData.nama.trim()) {
      setError('Nama layanan wajib diisi.')
      return
    }

    if (
      formData.harga === '' ||
      !Number.isFinite(Number(formData.harga)) ||
      Number(formData.harga) < 0
    ) {
      setError('Masukkan harga yang valid.')
      return
    }

    const payload = {
      nama: formData.nama.trim(),
      deskripsi: formData.deskripsi.trim(),
      harga: Number(formData.harga),
    }

    try {
      setSaving(true)
      setError('')

      if (editingService) {
        await updateService(editingService.id, payload)
      } else {
        await createService(payload)
      }

      closeForm()
      await loadServices()
    } catch (err) {
      setError(err.message || 'Gagal menyimpan layanan.')
    } finally {
      setSaving(false)
    }
  }

  async function handleToggleStatus(service) {
    try {
      setError('')

      if (service.aktif) {
        await deleteServiceRequest(service.id)
      } else {
        await updateService(service.id, { aktif: true })
      }

      await loadServices()
    } catch (err) {
      setError(err.message || 'Gagal mengubah status layanan.')
    }
  }

  return (
    <div className="admin-page catalog-page">
      <div className="admin-content">
        <div className="admin-page-heading">
          <div>
            <h1>Kelola Layanan</h1>
            <p>Atur jenis acara dan layanan tambahan Eventify.</p>
          </div>

          <button
            type="button"
            className="admin-primary-button"
            onClick={openAddForm}
          >
            + Tambah Layanan
          </button>
        </div>

        <div className="service-summary-bar">
          <div className="service-summary-item">
            <span>Total Layanan</span>
            <strong>{services.length}</strong>
          </div>

          <div className="service-summary-item">
            <span>Layanan Aktif</span>
            <strong>{activeCount}</strong>
          </div>

          <div className="service-summary-item">
            <span>Layanan Nonaktif</span>
            <strong>{inactiveCount}</strong>
          </div>
        </div>

        {error && (
          <div className="service-error">
            {error}
          </div>
        )}

        {showForm && (
          <form className="service-form" onSubmit={handleSubmit}>
            <h2>
              {editingService ? 'Edit Layanan' : 'Tambah Layanan'}
            </h2>

            <div className="service-form-field">
              <label htmlFor="nama">Nama Layanan</label>
              <input
                id="nama"
                name="nama"
                type="text"
                value={formData.nama}
                onChange={handleChange}
                placeholder="Contoh: Wedding Organizer"
                required
              />
            </div>

            <div className="service-form-field">
              <label htmlFor="deskripsi">Deskripsi</label>
              <textarea
                id="deskripsi"
                name="deskripsi"
                value={formData.deskripsi}
                onChange={handleChange}
                placeholder="Masukkan deskripsi layanan"
                rows="3"
              />
            </div>

            <div className="service-form-field">
              <label htmlFor="harga">Harga (Rp)</label>
              <input
                id="harga"
                name="harga"
                type="number"
                min="0"
                value={formData.harga}
                onChange={handleChange}
                placeholder="Contoh: 5000000"
                required
              />
            </div>

            <div className="service-form-actions">
              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
              >
                Batal
              </button>

              <button
                type="submit"
                className="admin-primary-button"
                disabled={saving}
              >
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </form>
        )}

        <div className="catalog-toolbar">
          <div className="filter-group">
            {['Semua', 'Jenis Acara', 'Layanan Tambahan'].map((item) => (
              <button
                key={item}
                type="button"
                className={`filter-chip ${category === item ? 'active' : ''}`}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari layanan..."
            className="service-search"
          />

          <span className="catalog-count">
            {filteredServices.length} layanan
          </span>
        </div>

        {loading ? (
          <p>Memuat data layanan...</p>
        ) : filteredServices.length === 0 ? (
          <p>Belum ada layanan yang ditemukan.</p>
        ) : (
          <div className="service-grid">
            {filteredServices.map((service) => (
              <article className="service-card" key={service.id}>
                <div className="service-card-top">
                  <div>
                    <span className="service-tag">
                      {service.kategori}
                    </span>

                    <h2>{service.nama}</h2>
                  </div>

                  <span
                    className={`service-status ${
                      service.aktif ? 'active' : 'inactive'
                    }`}
                  >
                    {service.aktif ? 'Aktif' : 'Nonaktif'}
                  </span>
                </div>

                <p>{service.deskripsi || 'Belum ada deskripsi.'}</p>

                <div className="service-highlights">
                  <strong>
                    {service.kategori === 'Jenis Acara' && Number(service.harga) === 0
                      ? 'Harga mengikuti paket'
                      : formatRupiah(service.harga)}
                  </strong>
                </div>

                <div className="service-card-footer">
                  <button
                    type="button"
                    className="service-link-btn"
                    onClick={() => openEditForm(service)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="service-link-btn"
                    onClick={() => handleToggleStatus(service)}
                  >
                    {service.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}