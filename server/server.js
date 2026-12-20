import express from "express"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { db } from "./db.js"
import { addReviewRoutes } from "./reviews.js"
import { isCalendarDate } from "./validation.js"
import { isClockTime } from "./validation.js"

const app = express()

app.use(express.json())

if (!process.env.JWT_SECRET) {
  throw new Error("Заполните токен")
}

const statuses = ['new', 'active', 'completed']
const positiveId = value => Number.isSafeInteger(Number(value)) && Number(value) > 0

function publicUser(user) {
  return {
    id: user.id,
    login: user.login,
    role: user.role
  }
}

async function auth(req, res, next) {
  const header = req.headers.authorization || ''

  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ message: "Войдите в систему" })
  }

  let decoded

  try {
    decoded = jwt.verify(header.slice(7), process.env.JWT_SECRET)

    if (!positiveId(decoded.id)) {
      throw new Error("Неверный идентификатор")
    }
  } catch {
    return res.status(401).json({ message: "Войдите повторно: сеанс недействителен" })
  }

  const [rows] = await db.query(
    `SELECT id, login, role
    FROM users
    WHERE id = ?`,
    [decoded.id]
  )

  if (rows.length === 0) {
    return res.status(401).json({ message: "Пользователь не найден" })
  }

  req.user = rows[0]
  next()
}

function admin(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Доступ только администратору" })
  }

  next()
}

app.post("/api/register", async (req, res) => {
  const body = req.body || {}

  const login = typeof body.login === "string" ? body.login.trim() : ""
  const password = typeof body.password === "string" ? body.password : ""
  const full_name = typeof body.full_name === "string" ? body.full_name.trim() : ""
  const phone_number = typeof body.phone_number === "string" ? body.phone_number.trim() : ""
  const email = typeof body.email === "string" ? body.email.trim() : ""
  const errors = {}

  if (!/^[A-Za-z0-9]{6,50}$/.test(login)) {
    errors.login = "Латиница и цифры, 6-50 символов"
  }

  if (password.length < 8) {
    errors.password = "Минимум 8 символов"
  } else if (bcrypt.truncates(password)) {
    errors.password = "Пароль должен занимать не более 72 байт в UTF-8"
  }

  if (!/^[А-Яа-яЁё ]{1,100}$/.test(full_name)) {
    errors.full_name = "Введите ФИО кириллицей и пробелами"
  }

  if (!/^\8\(\d{3}\)\d{3}-\d{2}-\d{2}$/.test(phone_number)) {
    errors.phone_number = "Введите телефон в формате 8(XXX)XXX-XX-XX"
  }

  if (!email) {
    errors.email = "Введите email"
  } else if (email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Введите email в формате name@example.com"
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: "Проверьте поля", errors })
  }

  const hash = await bcrypt.hash(password, 10)

  try {
    await db.query(
      `
        INSERT INTO users (login, password_hash, full_name, phone_number, email)
        VALUES (?, ?, ?, ?, ?)
      `,
      [login, hash, full_name, phone_number, email]
    )
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: "Логин занят", errors: { login: "Логин уже используется" } })
    }
    throw error
  }

  res.status(201).json({ message: "Регистрация завершена. Теперь войдите" })
})

app.post("/api/login", async (req, res) => {
  const body = req.body || {}

  const login = typeof body.login === "string" ? body.login.trim() : ""
  const password = typeof body.password === "string" ? body.password : ""

  if (!login || login.length > 50 || !password) {
    return res.status(400).json({ message: "Проверьте логин и пароль" })
  }

  if (bcrypt.truncates(password)) {
    return res.status(400).json({ message: "Пароль должен занимать не более 72 байт в UTF-8" })
  }

  const [rows] = await db.query(
    `SELECT * FROM users WHERE login = ?`,
    [login]
  )

  const user = rows[0]

  if (!user || !await bcrypt.compare(password, user.password_hash)) {
    return res.status(401).json({ message: "Неверный логин или пароль" })
  }

  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "7h" })

  res.json({ token, user: publicUser(user) })
})

app.get("/api/me", auth, (req, res) => res.json(publicUser(req.user)))

app.get("/api/items", auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      `
        SELECT id, title, care_level, type_procedure, place_service, start_date, start_time, payment_method, status, created_at
        FROM items
        WHERE user_id = ? ORDER BY id DESC
      `,
      [req.user.id]
    )

    res.json(rows)
  } catch {
    res.status(500).json({ message: "Не удалось загрузить заявки" })
  }
})

app.post("/api/items", auth, async (req, res) => {
  const body = req.body || {}

  const title = typeof body.title === "string" ? body.title.trim() : ""
  const care_level = typeof body.care_level === "string" ? body.care_level.trim() : ""
  const type_procedure = typeof body.type_procedure === "string" ? body.type_procedure.trim() : ""
  const place_service = typeof body.place_service === "string" ? body.place_service.trim() : ""
  const start_date = typeof body.start_date === "string" ? body.start_date.trim() : ""
  const start_time = typeof body.start_time === "string" ? body.start_time.trim() : ""
  const payment_method = typeof body.payment_method === "string" ? body.payment_method.trim() : ""

  const careLevels = ["Базовый", "Расширенный", "Комплексный"]
  const typesProcedure = ["Мытьё", "Стрижка", "Вычёсывание", "Уход за лапами"]
  const placesService = ["В салоне", "Выезд мастера"]
  const paymentMethods = ["При посещении", "Переводом по СБП"]

  if (!careLevels.includes(care_level)) {
    return res.status(400).json({ message: "Выберите уровень ухода из списка" })
  }

  if (!typesProcedure.includes(type_procedure)) {
    return res.status(400).json({ message: "Выберите вид процедуры из списка" })
  }

  if (!placesService.includes(place_service)) {
    return res.status(400).json({ message: "Выберите место оказания услуги из списка" })
  }

  if (!isCalendarDate(start_date)) {
    return res.status(400).json({ message: "Введите корректную дату начала визита" })
  }

  if (!isClockTime(start_time)) {
    return res.status(400).json({ message: "Введите корректное время начала визита" })
  }

  if (!paymentMethods.includes(payment_method)) {
    return res.status(400).json({ message: "Выберите способ оплаты из списка" })
  }

  try {
    const [result] = await db.query(
      `
        INSERT INTO items (user_id, title, care_level, type_procedure, place_service, start_date, start_time, payment_method)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [req.user.id, title, care_level, type_procedure, place_service, start_date, start_time, payment_method]
    )

    res.status(201).json({
      id: result.insertId,
      title,
      care_level,
      type_procedure,
      place_service,
      start_date,
      start_time,
      payment_method,
      message: "Заявка добавлена"
    })
  } catch {
    res.status(500).json({ message: "Не удалось сохранить заявку" })
  }
})

app.get("/api/admin/items", auth, admin, async (req, res) => {
  const [rows] = await db.query(
    `
      SELECT i.id, i.title, i.care_level, i.type_procedure, i.place_service, i.start_date, i.start_time, i.payment_method, i.status, i.created_at, u.login
      FROM items i JOIN users u ON u.id = i.user_id ORDER BY i.id DESC
    `
  )

  res.json(rows)
})

app.patch("/api/admin/items/:id/status", auth, admin, async (req, res) => {
  const status = req.body?.status

  if (!positiveId(req.params.id) || !statuses.includes(status)) {
    return res.status(400).json({ message: "Некорректная заявка или статус" })
  }

  const [rows] = await db.query(
    `SELECT id FROM items WHERE id = ?`,
    [req.params.id]
  )

  if (rows.length === 0) {
    return res.status(404).json({ message: "Заявка не найдена" })
  }
  
  await db.query(
    `UPDATE items SET status = ? WHERE id = ?`,
    [status, req.params.id]
  )

  res.json({ message: "Статус сохранён" })
})

addReviewRoutes(app, auth)

app.get("/api/service-options", auth, async (req, res) => {
  const [rows] = await db.query(`
    SELECT DISTINCT TRIM(title) AS title
    FROM items
    WHERE TRIM(title) <> ''
    ORDER BY title
  `)
  res.set('Cache-Control', 'no-store')
  res.json(rows.map(row => row.title))
})

app.use("/api", (req, res) => {
  res.status(404).json({ message: "Маршрут не найден" })
})

app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: "Неверный JSON" })
  }

  console.error('Ошибка API:', error.code || error.name)
  res.status(500).json({ message: "Ошибка сервера. Попробуйте ещё раз." })
})

const port = Number(process.env.API_PORT || 5000)
app.listen(port, () => {
  console.log(`Сервер запущен: http://localhost:${port}`)
})
