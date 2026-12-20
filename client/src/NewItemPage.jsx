import { useState, useEffect } from "react";
import { api } from "./api.js";

export default function NewItemPage() {
  const [form, setForm] = useState({
    title: '',
    care_level: '',
    type_procedure: '',
    place_service: '',
    start_date: '',
    start_time: '',
    payment_method: ''
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [serviceTitles, setServiceTitles] = useState([])
  const [servicesLoading, setServicesLoading] = useState(true)
  const [servicesError, setServicesError] = useState('')
  const [servicesVersion, setServicesVersion] = useState(0)
  const [servicesOpen, setServicesOpen] = useState(false)

  useEffect(() => {
    let active = true
    api('/service-options')
      .then(data => {
        if (active) setServiceTitles(data)
      })
      .catch(err => {
        if (active) {
          setServiceTitles([])
          setServicesError(err.message)
        }
      })
      .finally(() => {
        if (active) setServicesLoading(false)
      })
    return () => { active = false }
  }, [servicesVersion])

  function change(event) {
    const { name, value } = event.target
    setForm(current => ({ ...current, [name]: value }))
    setMessage('')
  }

  async function submit(event) {
    event.preventDefault()

    if (saving) return

    setSaving(true)
    setError('')
    setMessage('')
    
    try {
      const data = await api('/items', {
        method: 'POST',
        body: JSON.stringify(form)
      })

      setForm({
        title: '',
        care_level: '',
        type_procedure: '',
        place_service: '',
        start_date: '',
        start_time: '',
        payment_method: ''
      })
      setMessage(`${data.message}. Номер: ${data.id}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (message) {
    return (
      <section className="card stack">
        <h1>Заявка оформлена</h1>
        <p role="status">{message}</p>
        <button type="button" className="btn" onClick={() => window.location.assign("/account")}>Мои заявки</button>
      </section>
    )
  }

  return (
    <>
      <h1>Новая заявка</h1>
      <form className="card stack" onSubmit={submit}>
        <div className="field">
          <label htmlFor="service-title">Услуга</label>
          <div className="service-control">
            <input
              id="service-title"
              name="title"
              list="service-suggestions"
              autoComplete="off"
              value={form.title}
              onChange={event => {
                change(event)
                setServicesOpen(false)
              }}
              required
              maxLength={150}
              disabled={saving}
            />
            <button
              type="button"
              className="service-arrow"
              aria-label="Все услуги"
              aria-expanded={servicesOpen}
              aria-controls="all-services"
              disabled={saving || servicesLoading}
              onClick={() => {
                if (servicesOpen) {
                  setServicesOpen(false)
                  return
                }
                setServicesOpen(true)
                setServicesLoading(true)
                setServicesError('')
                setServicesVersion(current => current + 1)
              }}
            >
              ▾
            </button>
            {servicesOpen && !servicesLoading && !servicesError && serviceTitles.length > 0 && (
              <select
                id="all-services"
                className="service-all-list"
                aria-label="Все услуги"
                size={Math.max(2, Math.min(serviceTitles.length + 1, 6))}
                value={serviceTitles.includes(form.title.trim()) ? form.title.trim() : ''}
                disabled={saving}
                onChange={event => {
                  setForm(current => ({ ...current, title: event.target.value }))
                  setMessage('')
                  setServicesOpen(false)
                }}
                onKeyDown={event => {
                  if (event.key === 'Escape') setServicesOpen(false)
                }}
              >
                <option value="" disabled hidden>Выберите услугу</option>
                {serviceTitles.map(title => (
                  <option key={title} value={title}>{title}</option>
                ))}
              </select>
            )}
          </div>
          <datalist id="service-suggestions">
            {serviceTitles.map(title => (
              <option key={title} value={title} />
            ))}
          </datalist>
        </div>
        {servicesLoading && <p role="status">Загрузка услуг...</p>}
        {servicesError && <p className="form-error" role="alert">{servicesError}</p>}
        {!servicesLoading && !servicesError && serviceTitles.length === 0 && (
          <p role="status">Подсказок пока нет. Введите название услуги вручную.</p>
        )}
        <label className="field">
          <span>Уровень ухода</span>
          <select
            name="care_level"
            value={form.care_level}
            onChange={change}
            required
            disabled={saving}
          >
            <option value="" disabled hidden>Выберите уровень ухода</option>
            <option value="Базовый">Базовый</option>
            <option value="Расширенный">Расширенный</option>
            <option value="Комплексный">Комплексный</option>
          </select>
        </label>
        <label className="field">
          <span>Вид процедуры</span>
          <select
            name="type_procedure"
            value={form.type_procedure}
            onChange={change}
            required
            disabled={saving}
          >
            <option value="" disabled hidden>Выберите вид процедуры</option>
            <option value="Мытьё">Мытьё</option>
            <option value="Стрижка">Стрижка</option>
            <option value="Вычёсывание">Вычёсывание</option>
            <option value="Уход за лапами">Уход за лапами</option>
          </select>
        </label>
        <label className="field">
          <span>Место оказания услуги</span>
          <select
            name="place_service"
            value={form.place_service}
            onChange={change}
            required
            disabled={saving}
          >
            <option value="" disabled hidden>Выберите место оказания услуги</option>
            <option value="В салоне">В салоне</option>
            <option value="Выезд мастера">Выезд мастера</option>
          </select>
        </label>
        <label className="field">
          <span>Дата начала визита</span>
          <input
            name="start_date"
            value={form.start_date}
            onChange={change}
            required
            maxLength={10}
            disabled={saving}
          />
        </label>
        <label className="field">
          <span>Время начала визита</span>
          <input
            name="start_time"
            value={form.start_time}
            onChange={change}
            required
            maxLength={10}
            disabled={saving}
          />
        </label>
        <label className="field">
          <span>Способ оплаты</span>
          <select
            name="payment_method"
            value={form.payment_method}
            onChange={change}
            required
            disabled={saving}
          >
            <option value="" disabled hidden>Выберите способ оплаты</option>
            <option value="При посещении">При посещении</option>
            <option value="Переводом по СБП">Переводом по СБП</option>
          </select>
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <p className="form-message" role="status">{message} <a href="/account">Мои заявки</a></p>}
        <button className="btn" disabled={saving}>
          {saving ? "Сохранение.." : "Добавить"}
        </button>
      </form>
    </>
  )
}