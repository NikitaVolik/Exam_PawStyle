const imageNames = new Map([
  ["Мытьё", "washing.webp"],
  ["Стрижка", "haircut.webp"],
  ["Вычёсывание", "brushing.webp"],
  ["Уход за лапами", "paws.webp"]
])

export default function ItemCard({item, children}) {
  const image = imageNames.get(item.type_procedure)
  
  return (
    <article className="card item-card">
      <img className="card-cover" src={"/images/" + image} alt="" loading="lazy" />
      <div className="card-body">
        {children}
      </div>
    </article>
  )
}