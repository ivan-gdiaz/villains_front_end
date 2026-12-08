// Arranca el backend ORIGINAL con MongoDB temporal y datos de prueba.
// Nunca lee .env del backend ni conecta con Atlas.
const path = require('node:path')
const { createRequire } = require('node:module')
const { randomBytes } = require('node:crypto')
const backendPath = path.resolve(process.env.API_BACKEND_PATH || '../supervillain-api-jwt')
const backend = createRequire(path.join(backendPath, 'package.json'))
process.env.NODE_ENV = 'test'
process.env.TOKEN_SECRET = randomBytes(48).toString('hex')
const { MongoMemoryServer } = backend('mongodb-memory-server')
const mongoose = backend('mongoose')
const User = backend('./models/User')
const Villain = backend('./models/Villain')
const Lair = backend('./models/Lair')
const Minion = backend('./models/Minion')
const Device = backend('./models/Device')

async function main() {
  const mongo = await MongoMemoryServer.create()
  await mongoose.connect(mongo.getUri('villains_frontend_e2e'))
  await User.init()
  await User.create({
    username: 'agente_demo',
    password: 'Mision_de_prueba_2026',
    fullname: 'Alex Vega',
    email: 'alex@example.test',
  })
  const villains = await Villain.insertMany([
    {
      name: 'Dr. Nefario',
      alias: 'El Científico Loco',
      evilLevel: 9000,
      imageUrl: backend('./scripts/data/catalog')[0].imageUrl,
    },
    { name: 'Gru', alias: 'El Ladrón de la Luna', evilLevel: 8000 },
    { name: 'Doctora Eclipse', alias: 'La ladrona de soles', evilLevel: 7200 },
    { name: 'Barón Silencio', alias: 'El eco que no vuelve', evilLevel: 3500 },
  ])
  const lair = await Lair.create({
    villain: villains[0]._id,
    name: 'Volcán Inactivo #4',
    location: 'Isla de Pascua',
    latitude: -27.1127,
    longitude: -109.3497,
  })
  await Minion.create({ lair: lair._id, name: 'Bob', eyeCount: 2, expendable: true })
  await Device.create({
    lair: lair._id,
    name: 'Rayo Encogedor',
    status: 'Cargando',
    power: '1.21 Gigawatts',
  })
  const server = backend('./app').listen(5105, '127.0.0.1', () =>
    console.log('API real + MongoDB temporal: 5105'),
  )
  async function stop() {
    await new Promise((resolve) => server.close(resolve))
    await mongoose.disconnect()
    await mongo.stop()
    process.exit(0)
  }
  process.on('SIGTERM', stop)
  process.on('SIGINT', stop)
}
main().catch((error) => {
  console.error(error.message)
  process.exit(1)
})
