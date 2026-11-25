import textileTrim from '../assets/textile-trim.jpg'

/**
 * Thin tiled band cut from the AI-generated indigo/gold textile plate
 * (diamond-lattice sunburst-eye motif). Used as a literal woven trim at
 * section borders, the "pops of indigo" called for on top of the existing
 * gold hairline borders. Fades to transparent at both edges via a mask so
 * it reads as a texture bleeding in, not a hard-edged rectangle.
 */
export default function TextileTrim({ className = '', flip = false }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 h-9 bg-repeat-x opacity-80 ${
        flip ? 'scale-y-[-1]' : ''
      } ${className}`}
      style={{
        backgroundImage: `url(${textileTrim})`,
        backgroundSize: 'auto 100%',
        maskImage:
          'linear-gradient(to right, transparent, black 12%, black 88%, transparent), linear-gradient(to bottom, black, black)',
        maskComposite: 'intersect',
        WebkitMaskImage:
          'linear-gradient(to right, transparent, black 12%, black 88%, transparent)',
      }}
    />
  )
}
