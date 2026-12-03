import React from 'react';
import { createPortal } from 'react-dom';
import './demo-select.css';

/* Custom dropdown for the booking form, replacing the native <select> so the
   open menu matches the page instead of the OS. Behaviour follows the
   SelectMenu on the Production branch: the menu opens in a fixed top layer,
   flips upward when there is no room below, and works with the keyboard.
   The chosen value is posted through a hidden input, so the form is unchanged. */
export default function DemoSelect({ id, name, value, onChange, options }) {
  const [open, setOpen] = React.useState(false);
  const [menuStyle, setMenuStyle] = React.useState(null);
  const trigger = React.useRef(null);
  const menu = React.useRef(null);
  const optionRefs = React.useRef([]);
  const menuId = `${id}-menu`;
  const selectedIndex = Math.max(0, options.indexOf(value));

  const placeMenu = React.useCallback(() => {
    const rect = trigger.current?.getBoundingClientRect();
    if (!rect) return;
    const height = Math.min(options.length * 40 + 14, 320);
    const below = window.innerHeight - rect.bottom - 8;
    const above = below < height && rect.top > below;
    setMenuStyle({
      left: rect.left,
      width: rect.width,
      top: above ? Math.max(8, rect.top - height - 6) : rect.bottom + 6,
      maxHeight: Math.max(120, Math.min(320, above ? rect.top - 14 : below)),
    });
  }, [options.length]);

  const close = (refocus) => {
    setOpen(false);
    if (refocus) trigger.current?.focus();
  };
  const openMenu = () => { placeMenu(); setOpen(true); };
  const choose = (option) => { onChange(option); close(true); };

  React.useEffect(() => {
    if (!open) return undefined;
    requestAnimationFrame(() => optionRefs.current[selectedIndex]?.focus({ preventScroll: true }));
    const onPointerDown = (event) => {
      if (!trigger.current?.contains(event.target) && !menu.current?.contains(event.target)) close(false);
    };
    const onEscape = (event) => {
      if (event.key === 'Escape') { event.preventDefault(); close(true); }
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onEscape);
    window.addEventListener('resize', placeMenu);
    window.addEventListener('scroll', placeMenu, true);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onEscape);
      window.removeEventListener('resize', placeMenu);
      window.removeEventListener('scroll', placeMenu, true);
    };
  }, [open, selectedIndex, placeMenu]);

  const onTriggerKeyDown = (event) => {
    if (!open && ['ArrowDown', 'ArrowUp'].includes(event.key)) { event.preventDefault(); openMenu(); }
  };
  const onMenuKeyDown = (event) => {
    const items = optionRefs.current;
    const current = items.indexOf(document.activeElement);
    const go = (index) => { event.preventDefault(); items[(index + items.length) % items.length]?.focus(); };
    if (event.key === 'ArrowDown') go(current + 1);
    else if (event.key === 'ArrowUp') go(current - 1);
    else if (event.key === 'Home') go(0);
    else if (event.key === 'End') go(items.length - 1);
    else if (event.key === 'Tab') close(false);
  };

  return <>
    <button ref={trigger} id={id} type="button" className="demo-select-trigger"
      aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? menuId : undefined}
      onClick={() => (open ? close(false) : openMenu())} onKeyDown={onTriggerKeyDown}>
      <span>{value}</span>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
    </button>
    <input type="hidden" name={name} value={value}/>
    {open && menuStyle && createPortal(
      <div ref={menu} id={menuId} className="demo-select-menu" role="listbox" aria-labelledby={id} style={menuStyle} onKeyDown={onMenuKeyDown}>
        {options.map((option, index) => {
          const selected = option === value;
          return <button key={option} ref={(node) => { optionRefs.current[index] = node; }} type="button" role="option"
            aria-selected={selected} className="demo-select-option" onClick={() => choose(option)}>
            <span className="demo-select-check" aria-hidden="true">{selected &&
              <svg width="16" height="16" viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>}</span>
            <span>{option}</span>
          </button>;
        })}
      </div>,
      document.body,
    )}
  </>;
}
