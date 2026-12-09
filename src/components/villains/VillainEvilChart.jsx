import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from 'recharts'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/shared/Feedback'
import VillainPortrait from '@/components/shared/VillainPortrait'

const chartConfig = {
  evilLevel: { label: 'Nivel de maldad', color: 'var(--primary)' },
}

function formatLevel(value) {
  return Number(value).toLocaleString('es-ES')
}

// Recharts entrega la posición de cada marca; componemos el retrato existente y el nombre.
function VillainAxisTick({ x, y, payload, villains }) {
  const villain = villains.find((item) => item._id === payload.value)
  if (!villain) return null

  return (
    <g transform={`translate(${x},${y})`}>
      {villain.evilLevel === 0 && (
        <text
          className="evil-chart-zero-value"
          y={-10}
          textAnchor="middle"
          fill="var(--foreground)"
        >
          0
        </text>
      )}
      <foreignObject x={-60} y={10} width={120} height={136}>
        <div className="evil-chart-tick">
          <div className="evil-chart-portrait">
            <VillainPortrait villain={villain} />
          </div>
          <span>{villain.name}</span>
        </div>
      </foreignObject>
    </g>
  )
}

export default function VillainEvilChart({ villains, error }) {
  // Copiamos antes de ordenar: las props pertenecen a ArchivePage.
  const data = [...(villains || [])].sort(
    (a, b) => b.evilLevel - a.evilLevel || a.name.localeCompare(b.name, 'es'),
  )
  const maximum = Math.max(10000, ...data.map((villain) => villain.evilLevel))

  return (
    <section className="evil-chart-section" aria-labelledby="evil-chart-title">
      <Card>
        <CardHeader>
          <CardTitle>
            <h2 id="evil-chart-title">El mal, en perspectiva</h2>
          </CardTitle>
          <CardDescription>
            Nivel de maldad de todos los villanos, de mayor a menor. Cada barra es un expediente.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!villains ? (
            error ? (
              <p role="status">
                No se ha podido cargar la gráfica. Usa «Actualizar archivo» para reintentar.
              </p>
            ) : (
              <div role="status" aria-label="Cargando gráfica de maldad">
                <Skeleton className="h-96 w-full" />
              </div>
            )
          ) : !data.length ? (
            <EmptyState
              title="Aún no hay maldad que comparar"
              description="Crea un expediente para ver su nivel en la gráfica."
            />
          ) : (
            <>
              <div
                className="evil-chart-scroll"
                role="region"
                aria-label="Gráfica de niveles de maldad"
                tabIndex={0}
              >
                <ChartContainer
                  id="villain-evil-levels"
                  config={chartConfig}
                  className="h-[440px] w-full"
                  style={{ minWidth: Math.max(560, data.length * 132 + 72) }}
                >
                  <BarChart
                    accessibilityLayer
                    data={data}
                    margin={{ top: 28, right: 12, bottom: 8, left: 0 }}
                  >
                    <CartesianGrid vertical={false} />
                    <YAxis
                      domain={[0, maximum]}
                      width={60}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={formatLevel}
                    />
                    <XAxis
                      dataKey="_id"
                      interval={0}
                      height={150}
                      tickLine={false}
                      axisLine={false}
                      tick={<VillainAxisTick villains={data} />}
                    />
                    <ChartTooltip
                      content={
                        <ChartTooltipContent
                          labelFormatter={(_label, payload) => payload[0]?.payload.name}
                        />
                      }
                    />
                    <Bar
                      dataKey="evilLevel"
                      fill="var(--color-evilLevel)"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={56}
                      isAnimationActive={false}
                    >
                      <LabelList
                        dataKey="evilLevel"
                        position="top"
                        formatter={formatLevel}
                        fill="var(--foreground)"
                      />
                    </Bar>
                  </BarChart>
                </ChartContainer>
              </div>
              <table className="sr-only">
                <caption>Niveles de maldad de todos los villanos</caption>
                <thead>
                  <tr>
                    <th scope="col">Villano</th>
                    <th scope="col">Nivel de maldad</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((villain) => (
                    <tr key={villain._id}>
                      <th scope="row">{villain.name}</th>
                      <td>{formatLevel(villain.evilLevel)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </CardContent>
        <CardFooter>
          <p className="text-sm text-muted-foreground">
            {villains ? `${data.length} villanos. ` : ''}
            Desplaza la gráfica horizontalmente para verlos todos. La búsqueda de abajo solo filtra
            las fichas.
          </p>
        </CardFooter>
      </Card>
    </section>
  )
}
