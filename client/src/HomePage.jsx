export default function HomePage({user}) {
  return (
    <>
      <section className="grid cols-2 home-hero">
        <img className="hero-image" src="/images/home-hero.webp" alt="" />
        <div className="hero-content stack">
          <h1>ЛапаСтиль</h1>
          <p>Выберите услугу груминг-салона для записи собаки и оформите заявку.</p>
          <a className="btn" href={user ? "/new" : "/login?next=/new"}>
            Оформить заявку
          </a>
        </div>
      </section>
      <section className="stack">
        <h2>Популярные услуги</h2>
        <div className="grid cols-2">
          <img className="grid-image" src="/images/reserve-care.webp" alt="" />
          <img className="grid-image" src="/images/reserve-towel.webp" alt="" />
          <img className="grid-image" src="/images/reserve-trimming.webp" alt="" />
        </div>
      </section>
    </>
  )
}