import { useState } from "react";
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
        <label className="field">
          <span>Услуга</span>
          <input
            name="title"
            value={form.title}
            onChange={change}
            required
            maxLength={150}
            disabled={saving}
          />
        </label>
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