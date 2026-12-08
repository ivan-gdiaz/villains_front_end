import { useState } from 'react'
import Portrait from './Portrait'

// La URL llega de MongoDB a través de la API. Si falla, conservamos el retrato local.
export default function VillainPortrait({ villain }) {
  const [failedUrl, setFailedUrl] = useState('')
  const imageUrl = villain.imageUrl || ''
  return (
    <div className="villain-portrait">
      {imageUrl && failedUrl !== imageUrl ? (
        <img
          src={imageUrl}
          alt={`Retrato de ${villain.name}`}
          width={512}
          height={512}
          loading="lazy"
          decoding="async"
          onError={() => setFailedUrl(imageUrl)}
        />
      ) : (
        <Portrait name={villain.name} />
      )}
    </div>
  )
}
