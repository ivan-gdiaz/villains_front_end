import { test, expect } from '@playwright/test'

async function login(page) {
  await page.goto('/login')
  await page.getByLabel('Nombre de agente').fill('agente_demo')
  await page.getByLabel('Contraseña', { exact: true }).fill('Mision_de_prueba_2026')
  await page.getByRole('button', { name: 'Entrar en la central' }).click()
  await expect(page).toHaveURL(/\/archivo$/)
  await expect(
    page.locator('.dossier-card').getByText('Dr. Nefario', { exact: true }),
  ).toBeVisible()
}

test('acceso protegido, error de login y registro real', async ({ page }) => {
  await page.goto('/guaridas')
  await expect(page).toHaveURL(/\/login$/)
  await page.screenshot({ path: 'test-results/login-desktop.png', fullPage: true })
  await page.getByLabel('Nombre de agente').fill('no_existe')
  await page.getByLabel('Contraseña', { exact: true }).fill('Incorrecta_2026')
  await page.getByRole('button', { name: 'Entrar en la central' }).click()
  await expect(page.getByRole('alert')).toContainText('Credenciales incorrectas')
  await page.getByRole('link', { name: 'Crea tu cuenta' }).click()
  await page.getByLabel('Nombre completo').fill('Agente nuevo')
  await page.getByLabel('Nombre de agente').fill('agente_nuevo')
  await page.getByLabel('Correo electrónico').fill('nuevo@example.test')
  await page.getByLabel('Contraseña', { exact: true }).fill('Acreditacion_2026')
  await page.getByRole('button', { name: 'Crear acreditación' }).click()
  await expect(page.getByText('Acreditación creada.')).toBeVisible()
  await page.getByRole('link', { name: 'Ir al acceso' }).click()
  await page.getByLabel('Nombre de agente').fill('agente_nuevo')
  await page.getByLabel('Contraseña', { exact: true }).fill('Acreditacion_2026')
  await page.getByRole('button', { name: 'Entrar en la central' }).click()
  await expect(page).toHaveURL(/\/archivo$/)
})

test('CRUD de villanos persiste en MongoDB; borrar requiere confirmación', async ({ page }) => {
  const browserErrors = []
  page.on('pageerror', (error) => browserErrors.push(error.message))
  await login(page)
  await page.screenshot({ path: 'test-results/archive-desktop.png', fullPage: true })
  await page.getByRole('button', { name: 'Nuevo expediente' }).click()
  await page.getByLabel('Nombre del villano').fill('Señora Paradoja')
  await page.getByLabel('Alias', { exact: true }).fill('La que llega ayer')
  await page.getByLabel('Nivel de maldad').fill('9500')
  await page.getByRole('button', { name: 'Crear expediente' }).click()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await expect(
    page.getByRole('table', { name: 'Niveles de maldad de todos los villanos' }),
  ).toContainText('Señora Paradoja')
  await page.reload()
  await page.getByLabel('Buscar por nombre o alias').fill('paradoja')
  await expect(page.getByText('1 expediente localizado')).toBeVisible()
  await page.getByRole('button', { name: 'Abrir expediente' }).click()
  await page.getByRole('button', { name: 'Editar expediente' }).click()
  await page.getByLabel('Nombre del villano').fill('Doctora Paradoja')
  await page.getByLabel('Alias', { exact: true }).fill('La que llega mañana')
  await page.getByRole('button', { name: 'Guardar cambios' }).click()
  await expect(page.getByRole('dialog')).toContainText('La que llega mañana')
  await expect(page.getByRole('heading', { name: 'Doctora Paradoja' })).toBeVisible()
  await expect(page.locator('.evil-chart-section table')).toContainText('Doctora Paradoja')
  await page.getByRole('button', { name: 'Eliminar', exact: true }).click()
  await expect(page.getByText('Esta acción es permanente.', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: 'Conservar expediente' }).click()
  await expect(page.getByRole('dialog')).toContainText('Doctora Paradoja')
  await page.getByRole('button', { name: 'Eliminar', exact: true }).click()
  await page.getByRole('button', { name: 'Eliminar definitivamente' }).click()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await page.reload()
  await page.getByLabel('Buscar por nombre o alias').fill('paradoja')
  await expect(page.getByText('Sin coincidencias')).toBeVisible()
  await expect(
    page.getByRole('table', { name: 'Niveles de maldad de todos los villanos' }),
  ).not.toContainText('Paradoja')
  expect(browserErrors).toEqual([])
})

test('rutas, guaridas, recursos anidados, perfil y cierre de sesión', async ({ page }) => {
  await login(page)
  await page.getByRole('link', { name: /^Guaridas/ }).click()
  await page
    .getByLabel('Expediente que quieres investigar')
    .selectOption({ label: 'Dr. Nefario · El Científico Loco' })
  await expect(page.getByText('Volcán Inactivo #4')).toBeVisible()
  await page.reload()
  await page.getByRole('button', { name: 'Inspeccionar recursos' }).click()
  await expect(page.getByText('Bob', { exact: true })).toBeVisible()
  await expect(page.getByText('Rayo Encogedor', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Nueva guarida' }).click()
  await page.getByLabel('Nombre de la guarida').fill('Observatorio nocturno')
  await page.getByLabel('Ubicación', { exact: true }).fill('Cara oculta de la Luna')
  await page.getByRole('button', { name: 'Registrar guarida' }).click()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await page.reload()
  await expect(page.getByText('Observatorio nocturno')).toBeVisible()
  await page.getByRole('link', { name: /^Mi acreditación/ }).click()
  await expect(page.getByText('alex@example.test')).toBeVisible()
  await page.getByRole('button', { name: 'Finalizar mi turno' }).click()
  await expect(page).toHaveURL(/\/login$/)
  await page.goto('/archivo')
  await expect(page).toHaveURL(/\/login$/)
})

test('token inválido se rechaza al recargar; la API exige Bearer', async ({ page, request }) => {
  expect(
    (
      await request.post('/api/villains', {
        data: { name: 'Intruso', alias: 'Sin permiso', evilLevel: 1 },
      })
    ).status(),
  ).toBe(401)
  await login(page)
  await page.evaluate(() => sessionStorage.setItem('villainlair.jwt', 'invalid-token'))
  await page.reload()
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByText('Tu sesión ha caducado. Identifícate de nuevo.')).toBeVisible()
})

test('un 401 durante la sesión devuelve al login', async ({ page }) => {
  await login(page)
  await page.route('**/api/villains/*', (route) =>
    route.fulfill({
      status: 401,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'Token caducado' }),
    }),
  )
  await page.getByRole('button', { name: 'Abrir expediente' }).first().click()
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByText('Tu sesión ha caducado. Identifícate de nuevo.')).toBeVisible()
})

test('error de red sin pantalla en blanco y recuperación', async ({ page }) => {
  await login(page)
  await page.route('**/api/villains', (route) => route.fulfill({ status: 503, body: '' }))
  await page.getByRole('button', { name: 'Actualizar archivo' }).click()
  await expect(page.getByRole('alert')).toContainText('La central no responde')
  await page.unroute('**/api/villains')
  await page.getByRole('button', { name: 'Actualizar archivo' }).click()
  await expect(page.getByRole('alert')).not.toBeVisible()
  await expect(
    page.locator('.dossier-card').getByText('Dr. Nefario', { exact: true }),
  ).toBeVisible()
})

test('pantalla móvil sin desbordamientos y navegación funcional', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/login')
  await page.screenshot({ path: 'test-results/login-mobile.png', fullPage: true })
  await login(page)
  await page.screenshot({ path: 'test-results/archive-mobile.png', fullPage: true })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
  await page.getByRole('link', { name: /^Mi acreditación/ }).click()
  await expect(page.getByText('alex@example.test')).toBeVisible()
})

test('mapa: marcadores, edición, persistencia, ceros y quitar coordenadas', async ({ page }) => {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await login(page)
  await page.getByRole('link', { name: /^Guaridas/ }).click()
  await page
    .getByLabel('Expediente que quieres investigar')
    .selectOption({ label: 'Dr. Nefario · El Científico Loco' })
  const map = page.getByRole('region', { name: 'Mapa de guaridas' })
  await expect(map.locator('.dungeon-pin')).toHaveCount(1)
  await map.getByRole('button', { name: 'Ubicación de Volcán Inactivo #4' }).click()
  await expect(page.getByRole('button', { name: 'Editar ubicación seleccionada' })).toBeVisible()
  await page.getByRole('button', { name: 'Nueva guarida' }).click()
  await page.getByLabel('Nombre de la guarida').fill('Mazmorra Carmesí')
  await page.getByLabel('Ubicación', { exact: true }).fill('Toledo')
  await page.getByLabel('Latitud', { exact: true }).fill('39.8628')
  await page.getByRole('button', { name: 'Registrar guarida' }).click()
  await expect(page.getByRole('dialog')).toContainText('Introduce latitud y longitud juntas')
  await page.getByLabel('Longitud', { exact: true }).fill('-4.0273')
  await page.getByRole('button', { name: 'Registrar guarida' }).click()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await page.reload()
  await expect(map.locator('.dungeon-pin')).toHaveCount(2)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect
    .poll(() =>
      map.evaluate((element) => {
        const area = element.getBoundingClientRect()
        return [...element.querySelectorAll('.dungeon-pin')].every((marker) => {
          const point = marker.getBoundingClientRect()
          return (
            point.left >= area.left &&
            point.right <= area.right &&
            point.top >= area.top &&
            point.bottom <= area.bottom
          )
        })
      }),
    )
    .toBe(true)
  await page.setViewportSize({ width: 1440, height: 1000 })
  const card = page.locator('.lair-grid [data-slot="card"]').filter({ hasText: 'Mazmorra Carmesí' })
  await expect(card).toContainText('39.8628°, -4.0273°')
  await map.getByRole('button', { name: 'Ubicación de Mazmorra Carmesí' }).click()
  await page.getByRole('button', { name: 'Editar ubicación seleccionada' }).click()
  await page.getByLabel('Latitud', { exact: true }).fill('0')
  await page.getByLabel('Longitud', { exact: true }).fill('0')
  await page.getByRole('button', { name: 'Guardar ubicación' }).click()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await page.reload()
  await expect(card).toContainText('0.0000°, 0.0000°')
  await expect(map.locator('.dungeon-pin')).toHaveCount(2)
  await card.getByRole('button', { name: 'Editar ubicación', exact: true }).click()
  await page.getByLabel('Latitud', { exact: true }).fill('')
  await page.getByLabel('Longitud', { exact: true }).fill('')
  await page.getByRole('button', { name: 'Guardar ubicación' }).click()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await page.reload()
  await expect(card).toContainText('Sin coordenadas')
  await expect(map.locator('.dungeon-pin')).toHaveCount(1)
  expect(errors).toEqual([])
})

test('mapa vacío, cartografía sin conexión y diseño móvil', async ({ page }) => {
  await page.route('https://tile.openstreetmap.org/**', (route) => route.abort())
  await page.setViewportSize({ width: 390, height: 844 })
  await login(page)
  await page.getByRole('link', { name: /^Guaridas/ }).click()
  await page
    .getByLabel('Expediente que quieres investigar')
    .selectOption({ label: 'Dr. Nefario · El Científico Loco' })
  const map = page.getByRole('region', { name: 'Mapa de guaridas' })
  await expect(map.locator('.dungeon-pin')).toHaveCount(1)
  await expect(
    page.getByText('No se ha podido cargar parte de la cartografía.', { exact: false }),
  ).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
  await page
    .getByLabel('Expediente que quieres investigar')
    .selectOption({ label: 'Gru · El Ladrón de la Luna' })
  await expect(map.locator('.dungeon-pin')).toHaveCount(0)
  await expect(
    page.getByText('Ninguna guarida tiene coordenadas todavía.', { exact: false }),
  ).toBeVisible()
  await page.getByRole('link', { name: /^Archivo de villanos/ }).click()
  await page.getByRole('link', { name: /^Guaridas/ }).click()
  await page
    .getByLabel('Expediente que quieres investigar')
    .selectOption({ label: 'Dr. Nefario · El Científico Loco' })
  await expect(map.locator('.dungeon-pin')).toHaveCount(1)
})

test('retratos: URL persistida, formato cuadrado y respaldo ante enlaces rotos', async ({
  page,
}) => {
  // Red de imágenes controlada: se prueba éxito y fallo sin depender del proveedor.
  await page.route('https://api.dicebear.com/**', (route) =>
    route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" fill="#4c1324"/></svg>',
    }),
  )
  await login(page)
  const card = page.locator('.dossier-card').filter({ hasText: 'Dr. Nefario' })
  const photo = card.getByRole('img', { name: 'Retrato de Dr. Nefario' })
  await expect(photo).toBeVisible()
  await expect.poll(() => photo.evaluate((img) => img.naturalWidth)).toBe(512)
  const dimensions = await photo.boundingBox()
  expect(Math.abs(dimensions.width - dimensions.height)).toBeLessThan(1)
  await card.getByRole('button', { name: 'Abrir expediente' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('img', { name: 'Retrato de Dr. Nefario' })).toBeVisible()
  await page.route('https://images.example.test/**', (route) => route.abort())
  await dialog.getByRole('button', { name: 'Editar expediente' }).click()
  await page.getByLabel('URL de la imagen').fill('https://images.example.test/missing.svg')
  await page.getByRole('button', { name: 'Guardar cambios' }).click()
  await expect(dialog.locator('.portrait svg')).toBeVisible()
  await page.reload()
  await expect(card.locator('.portrait svg')).toBeVisible()
  await card.getByRole('button', { name: 'Abrir expediente' }).click()
  await dialog.getByRole('button', { name: 'Editar expediente' }).click()
  await expect(page.getByLabel('URL de la imagen')).toHaveValue(
    'https://images.example.test/missing.svg',
  )
  const replacement = 'https://api.dicebear.com/9.x/bottts/svg?seed=updated&size=512'
  await page.getByLabel('URL de la imagen').fill(replacement)
  await page.getByRole('button', { name: 'Guardar cambios' }).click()
  await expect(dialog.getByRole('img')).toHaveAttribute('src', replacement)
  await page.reload()
  await expect(photo).toHaveAttribute('src', replacement)
})

test('gráfica: 50 villanos, nombres repetidos, valores reales y desplazamiento móvil', async ({
  page,
}) => {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  const villains = Array.from({ length: 50 }, (_, index) => ({
    _id: `chart-villain-${index}`,
    name: index === 0 ? 'Dr. Nefario' : index < 3 ? 'Barón Sombra' : `Villano ${index + 1}`,
    alias: `Alias ${index + 1}`,
    evilLevel: index === 0 ? 12500 : index === 49 ? 0 : 10000 - index * 100,
    imageUrl: `https://images.example.test/villain-${index}.svg`,
  }))
  await page.route('**/api/villains', (route) => route.fulfill({ json: { data: villains } }))
  await page.route('https://images.example.test/**', (route) =>
    route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" fill="#ab122b"/></svg>',
    }),
  )
  await login(page)
  const chart = page.getByRole('region', { name: 'Gráfica de niveles de maldad' })
  const table = page.getByRole('table', { name: 'Niveles de maldad de todos los villanos' })
  await expect(chart.locator('.evil-chart-tick')).toHaveCount(50)
  // Un nivel cero conserva etiqueta y retrato, pero no dibuja una barra con altura ficticia.
  await expect(chart.locator('.recharts-bar-rectangle')).toHaveCount(49)
  await expect(chart.locator('.recharts-label-list text')).toHaveCount(49)
  await expect(chart.locator('.evil-chart-zero-value')).toHaveText('0')
  await expect(table.getByRole('row')).toHaveCount(51)
  await expect(table.getByRole('row').nth(1)).toContainText('12.500')
  await expect(table.getByRole('row').last()).toContainText('Villano 50')
  await expect(table.getByRole('row').last()).toContainText('0')
  await expect(chart.locator('.evil-chart-tick').filter({ hasText: 'Barón Sombra' })).toHaveCount(2)
  const firstTick = chart.locator('.evil-chart-tick').first()
  await expect(firstTick).toHaveText('Dr. Nefario')
  await expect(firstTick.getByRole('img')).toHaveAttribute('src', villains[0].imageUrl)
  await chart.scrollIntoViewIfNeeded()
  await expect.poll(() => firstTick.getByRole('img').evaluate((img) => img.naturalWidth)).toBe(512)
  const bars = chart.locator('.recharts-bar-rectangle path')
  const tallest = await bars.nth(0).boundingBox()
  const next = await bars.nth(1).boundingBox()
  expect(tallest.height).toBeGreaterThan(next.height)
  await bars.first().hover()
  await expect(chart.locator('.recharts-tooltip-wrapper')).toContainText('Dr. Nefario')
  await expect(chart.locator('.recharts-tooltip-wrapper')).toContainText('Nivel de maldad')
  await page.mouse.move(0, 0)
  await chart.screenshot({ path: 'test-results/evil-chart-desktop.png' })

  await page.getByLabel('Buscar por nombre o alias').fill('Nefario')
  await expect(page.locator('.dossier-card')).toHaveCount(1)
  await expect(chart.locator('.evil-chart-tick')).toHaveCount(50)
  await page.setViewportSize({ width: 390, height: 844 })
  await chart.scrollIntoViewIfNeeded()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
  expect(await chart.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true)
  await chart.focus()
  await page.keyboard.press('ArrowRight')
  await expect.poll(() => chart.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
  await chart.evaluate((element) => {
    element.scrollLeft = element.scrollWidth
  })
  await expect(chart.locator('.evil-chart-tick').last()).toBeInViewport()
  await chart.screenshot({ path: 'test-results/evil-chart-mobile.png' })
  expect(errors).toEqual([])
})

test('gráfica: error inicial, recuperación y catálogo vacío', async ({ page }) => {
  await page.route('**/api/villains', (route) => route.fulfill({ status: 503, body: '' }))
  await page.goto('/login')
  await page.getByLabel('Nombre de agente').fill('agente_demo')
  await page.getByLabel('Contraseña', { exact: true }).fill('Mision_de_prueba_2026')
  await page.getByRole('button', { name: 'Entrar en la central' }).click()
  await expect(page.getByText('No se ha podido cargar la gráfica.', { exact: false })).toBeVisible()
  await page.unroute('**/api/villains')
  await page.route('**/api/villains', (route) => route.fulfill({ json: { data: [] } }))
  await page.getByRole('button', { name: 'Actualizar archivo' }).click()
  await expect(page.getByText('Aún no hay maldad que comparar')).toBeVisible()
  await expect(page.getByRole('region', { name: 'Gráfica de niveles de maldad' })).toHaveCount(0)
  await page.unroute('**/api/villains')
  await page.getByRole('button', { name: 'Actualizar archivo' }).click()
  await expect(page.getByRole('region', { name: 'Gráfica de niveles de maldad' })).toBeVisible()
})
