import { useEffect, useState } from "react";
import { api } from "./api.js";
import { statusLabel } from "./statuses.js";
import Review from "./Review.jsx";
import ItemCard from "./ItemCard.jsx";

export default function Dashboard({ user }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    api('/items').then(data => { if (active) setItems(data) })
      .catch(err => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    
    return () => {
      active = false
    }
  }, [])

  return (
    <>
      <div className="row">
        <h1>Личный кабинет</h1>
        <p>Пользователь: {user.login}</p>
      </div>
      <div className="row">
        <h2>Мои заявки</h2>
        <a href="/account">Обновить список</a>
      </div>

      {loading && <p>Загрузка...</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      {!loading && !error && items.length === 0 && (
        <p>Заявок пока нет. <a href="/new">Добавить заявку</a></p>
      )}
      <div className="grid cols-2">
        {items.map(item => (
          <ItemCard key={item.id} item={item}>
            <h3>{item.title}</h3>
            <p>Уровень ухода: {item.care_level}</p>
            <p>Вид процедуры: {item.type_procedure}</p>
            <p>Место оказания услуги: {item.place_service}</p>
            <p>Дата начала визита: {item.start_date}</p>
            <p>Время начала визита: {item.start_time}</p>
            <p>Способ оплаты: {item.payment_method}</p>
            <p>Статус: {statusLabel(item.status)}</p>
            <Review item={item} />
          </ItemCard>
        ))}
      </div>
    </>
  )
}