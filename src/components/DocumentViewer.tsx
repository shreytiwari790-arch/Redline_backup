import { useEffect, useRef } from 'react'
import { Ic } from './Icons'

export interface ViewerTarget {
  /** Section reference like "7.1" */
  ref: string
  /** Clause title, for the header */
  title: string
  /** The excerpt to locate + highlight in the full text */
  excerpt: string
}

/** Locate [start,end) of the passage to highlight — exact match, then a
 *  prefix match, then the section-number heading as a last resort. */
export function findRange(text: string, target: ViewerTarget | null): [number, number] | null {
  if (!target) return null
  const { excerpt, ref } = target

  if (excerpt) {
    const exact = text.indexOf(excerpt)
    if (exact >= 0) return [exact, exact + excerpt.length]

    const prefix = excerpt.slice(0, 40)
    if (prefix.length > 12) {
      const p = text.indexOf(prefix)
      if (p >= 0) return [p, Math.min(text.length, p + excerpt.length)]
    }
  }

  if (ref) {
    const re = new RegExp('(^|\\n)\\s*' + ref.replace(/\./g, '\\.') + '\\b')
    const m = re.exec(text)
    if (m) {
      const start = m.index + m[0].length - ref.length
      // highlight to the end of that paragraph
      const nl = text.indexOf('\n', start)
      return [start, nl >= 0 ? nl : text.length]
    }
  }
  return null
}

/**
 * The scrollable contract text with the target clause highlighted and
 * auto-centered. Reused by both the slide-in overlay (DocumentViewer)
 * and the docked draft pane in the Risks tab.
 */
export function ContractDoc({
  fullText,
  target,
  active = true,
}: {
  fullText: string
  target: ViewerTarget | null
  active?: boolean
}) {
  const markRef = useRef<HTMLSpanElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)

  const range = findRange(fullText, target)

  useEffect(() => {
    if (!active) return
    let cancelled = false
    // Center the highlight by computing its offset directly (robust to
    // slide-in transforms, which throw off scrollIntoView mid-animation).
    // Instant, not smooth, so it lands deterministically everywhere.
    const center = () => {
      if (cancelled) return
      const body = bodyRef.current
      const mark = markRef.current
      if (!body) return
      if (mark) {
        const top =
          mark.getBoundingClientRect().top -
          body.getBoundingClientRect().top +
          body.scrollTop -
          body.clientHeight / 2
        body.scrollTop = Math.max(0, top)
      } else {
        body.scrollTop = 0
      }
    }
    // Re-run over several ticks, and again once web fonts finish loading —
    // the Carlito swap reflows the text and moves the target, so a pass that
    // ran against the fallback font would otherwise land off.
    const timers = [120, 360, 600].map((ms) => setTimeout(center, ms))
    const fonts = (document as unknown as { fonts?: { ready?: Promise<unknown> } }).fonts
    fonts?.ready?.then(center)
    return () => {
      cancelled = true
      timers.forEach(clearTimeout)
    }
  }, [active, target, fullText])

  let content
  if (range) {
    const [s, e] = range
    content = (
      <>
        {fullText.slice(0, s)}
        <span className="doc-mark" ref={markRef}>
          {fullText.slice(s, e)}
        </span>
        {fullText.slice(e)}
      </>
    )
  } else {
    content = fullText
  }

  return (
    <div className="doc-body" ref={bodyRef}>
      <pre className="doc-text">{content}</pre>
    </div>
  )
}

/** Full-screen slide-in contract viewer (app bar + non-Risks tabs). */
export function DocumentViewer({
  open,
  onClose,
  fileName,
  fullText,
  target,
}: {
  open: boolean
  onClose: () => void
  fileName: string
  fullText: string
  target: ViewerTarget | null
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    if (open) window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const located = findRange(fullText, target) !== null

  return (
    <div className={'doc-overlay' + (open ? ' open' : '')} onClick={onClose} aria-hidden={!open}>
      <aside className="doc-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Contract document">
        <header className="doc-head">
          <div className="doc-head-file">
            <Ic.file s={16} />
            <span className="doc-head-name">{fileName}</span>
          </div>
          <button className="doc-close" onClick={onClose} aria-label="Close document">
            ✕
          </button>
        </header>
        {target && (
          <div className="doc-subhead">
            <span className="doc-subhead-ref">§{target.ref}</span>
            <span className="doc-subhead-title">{target.title}</span>
            {!located && <span className="doc-subhead-note">clause not located in text</span>}
          </div>
        )}
        <ContractDoc fullText={fullText} target={target} active={open} />
      </aside>
    </div>
  )
}
