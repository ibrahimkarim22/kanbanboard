import { useEffect, useId, useRef } from 'react'
import Icon from './Icon.jsx'

export default function Dialog({ title, eyebrow, onClose, children, className = '' }) {
  const dialog = useRef(null)
  const heading = useId()
  const pressedBackdrop = useRef(false)

  useEffect(() => {
    const element = dialog.current
    const trigger = document.activeElement
    element.showModal()
    element.querySelector('[data-initial-focus]:enabled')?.focus({ preventScroll: true })
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      element.close()
      document.body.style.overflow = overflow
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true })
    }
  }, [])

  return (
    <dialog ref={dialog} aria-labelledby={heading} className={'study-dialog ' + className}
      onCancel={event => { event.preventDefault(); onClose?.() }}
      onPointerDown={event => { pressedBackdrop.current = event.target === dialog.current }}
      onClick={event => {
        if (pressedBackdrop.current && event.target === dialog.current) onClose?.()
        pressedBackdrop.current = false
      }}>
      <div className="dialog-sheet">
        <header className="dialog-heading">
          <div>{eyebrow && <p className="small-caps">{eyebrow}</p>}<h2 id={heading}>{title}</h2></div>
          <button type="button" className="icon-button dialog-close" aria-label="Close dialog" onClick={onClose}><Icon name="close" /></button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
