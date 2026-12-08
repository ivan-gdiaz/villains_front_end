import { test, expect } from '@playwright/test'

async function login(page) {
  await page.goto('/login')
  await page.getByLabel('Nombre de agente').fill('agente_demo')
  await page.getByLabel('Contraseña', { exact: true }).fill('Mision_de_prueba_2026')
  await page.getByRole('button', { name: 'Entrar en la central' }).click()
  await expect(page).toHaveURL(/\/archivo$/)
  await expect(page.getByText('Dr. Nefario', { exact: true })).toBeVisible()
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
  expect(browserErrors).toEqual([])
})

test('rutas, guaridas, recursos anidados, perfil y cierre de sesión', async ({ page }) => {
  await login(page)
  await page.getByRole('link', { name: /^Guaridas/ }).click()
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
  await expect(page.getByText('Dr. Nefario', { exact: true })).toBeVisible()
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
