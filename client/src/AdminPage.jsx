import { useEffect, useState } from "react";
import { api } from "./api.js";
import { statuses } from "./statuses.js";
import ItemCard from "./ItemCard.jsx";

export default function AdminPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('')
  const [careLevel, setCareLevel] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [savingId, setSavingId] = useState(null)

  useEffect(() => {
    let active = true

    api('/admin/items').then(data => { if (active) setItems(data) })
      .catch(err => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    
    return () => {
      active = false
    }
  }, [])

  const rangeError = dateFrom && dateTo && dateFrom > dateTo ? 'Дата «с» не должна быть позже даты «по»' : ''

  function toISODate(value) {
    if (typeof value !== "string") {
      return ""
    }

    const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value)

    return match ? `${match[3]}-${match[2]}-${match[1]}` : ''
  }

  const filtered = rangeError ? [] : items.filter(item => {
    const date = toISODate(item.start_date)
    return (!status || item.status === status) && (!careLevel || item.care_level === careLevel) && (!dateFrom || (date !== '' && date >= dateFrom)) && (!dateTo || (date !== '' && date <= dateTo))
  })

  async function saveStatus(id, nextStatus) {
    if (savingId !== null) return

    setSavingId(id)
    setError('')
    setMessage('')
    
    try {
      await api(`/admin/items/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus })
      })

      setItems(current => current.map(item => item.id == id ? { ...item, status: nextStatus } : item))
      setMessage(`Статус заявки № ${id} сохранён`)
    } catch (err) {
      setError(err.message)
      if (err.status === 409) {
        try {
          const freshItems = await api('/admin/items')
          setItems(freshItems)
        } catch (loadError) {
          setError(loadError.message)
        }
      }
    } finally {
      setSavingId(null)
    }
  }

  return (
    <>
      <h1>Администратор</h1>
      <div className="card row">
        <label className="field">
          <span>Фильтр по статусу</span>
          <select
            value={status}
            onChange={event => {
              setStatus(event.target.value)
            }}
          >
            <option value="">Все статусы</option>
            {statuses.map(status => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Фильтр по уровню ухода</span>
          <select
            value={careLevel}
            onChange={event => {
              setCareLevel(event.target.value)
            }}
          >
            <option value="">Все уровни ухода</option>
            <option value="Базовый">Базовый</option>
            <option value="Расширенный">Расширенный</option>
            <option value="Комплексный">Комплексный</option>
          </select>
        </label>
        <fieldset className="date-range">
          <legend>Фильтр по дате</legend>
          <div className="row">
            <label className="field">
              <span>С</span>
              <input
                type="date"
                value={dateFrom}
                max={dateTo || undefined}
                onChange={event => setDateFrom(event.target.value)}
              />
            </label>
            <label className="field">
              <span>По</span>
              <input
                type="date"
                value={dateTo}
                min={dateFrom || undefined}
                onChange={event => setDateTo(event.target.value)}
              />
            </label>
          </div>
        </fieldset>
        <button type="button" className="btn" onClick={() => {
          setStatus('')
          setCareLevel('')
          setDateFrom('')
          setDateTo('')
        }}>
          Сбросить фильтры
        </button>
        <a href="/admin">Обновить список</a>
      </div>

      {rangeError && <p className="form-error" role="alert">{rangeError}</p>}

      {loading && <p>Загрузка...</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      {message && 
        <div className="notice row" role="status">
          <span>{message}</span>
          <button type="button" className="btn" onClick={() => setMessage('')}>
            Закрыть
          </button>
        </div>
      }

      {!loading && !error && filtered.length === 0 && (
        <p>Заявок не найдено</p>
      )}

      <div className="grid cols-2">
        {filtered.map(item => (
          <ItemCard key={item.id} item={item}>
            <h2>Заявка № {item.id}</h2>
            <h3>{item.title}</h3>
            <p>Пользователь: {item.login}</p>
            <p>Уровень ухода: {item.care_level}</p>
            <p>Вид процедуры: {item.type_procedure}</p>
            <p>Место оказания услуги: {item.place_service}</p>
            <p>Дата начала визита: {item.start_date}</p>
            <p>Время начала визита: {item.start_time}</p>
            <p>Способ оплаты: {item.payment_method}</p>
            <div className="stack">
              <span>Статус (сохраняется сразу)</span>
              <div className="status-options" role="group" aria-label={'Статус заявки № ' + item.id}>
                {statuses.map(option => (
                  <button
                    type="button"
                    className="status-option"
                    key={option.value}
                    aria-pressed={option.value === item.status}
                    disabled={savingId !== null || option.value === item.status}
                    onClick={() => saveStatus(item.id, option.value)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </ItemCard>
        ))}
      </div>
    </>
  )
}