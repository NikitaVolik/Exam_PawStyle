export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container grid cols-2">
        <div className="stack">
          <strong>ЛапаСтиль</strong>
        </div>
        <nav className="stack" aria-label="Навигация в подвале">
          <a href="/">Главная</a>
          <a href="/account">Личный кабинет</a>
          <a href="/new">Новая заявка</a>
        </nav>
      </div>
    </footer>
  )
}