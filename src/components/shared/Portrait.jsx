// Retratos geométricos propios. Decorativos: los datos reales están en la ficha.
export default function Portrait({ name = '', large = false }) {
  const variant =
    [...name].reduce((sum, char, index) => sum + char.charCodeAt(0) * (index + 1), 0) % 3
  return (
    <div
      className={`portrait portrait-${variant}${large ? ' portrait-large' : ''}`}
      aria-hidden="true"
    >
      <span className="portrait-grid" />
      <svg viewBox="0 0 300 230" fill="none">
        <circle cx="150" cy="110" r="81" className="portrait-orbit" />
        <path d="M37 230L64 182L118 158H182L236 182L263 230" className="portrait-cape" />
        <path
          d="M103 88L113 48L150 34L187 48L197 88L183 146L150 170L117 146Z"
          className="portrait-face"
        />
        {variant === 0 && (
          <>
            <path d="M96 80L116 23L150 44L184 23L204 80Z" className="portrait-mask" />
            <path
              d="M103 94L145 106L134 117L110 111ZM197 94L155 106L166 117L190 111Z"
              className="portrait-eyes"
            />
          </>
        )}
        {variant === 1 && (
          <>
            <path d="M98 82H202V118L164 124L150 108L136 124L98 118Z" className="portrait-mask" />
            <circle cx="123" cy="102" r="12" className="portrait-eyes" />
            <circle cx="177" cy="102" r="12" className="portrait-eyes" />
            <path d="M142 140H160" stroke="currentColor" strokeWidth="4" />
          </>
        )}
        {variant === 2 && (
          <>
            <path
              d="M94 85L110 35L150 20L190 35L206 85L174 72L150 90L126 72Z"
              className="portrait-mask"
            />
            <path d="M110 100L136 108M164 108L190 100" stroke="currentColor" strokeWidth="7" />
            <path d="M130 136L150 146L170 136" stroke="currentColor" strokeWidth="3" />
          </>
        )}
        <path d="M119 170L150 211L181 170M150 211V230" stroke="currentColor" strokeOpacity=".3" />
        <path
          d="M22 30V18H34M266 18H278V30M22 200V212H34M266 212H278V200"
          stroke="currentColor"
          strokeOpacity=".5"
        />
      </svg>
      <span className="portrait-caption">RETRATO SIMBÓLICO / A.A.I.</span>
    </div>
  )
}
