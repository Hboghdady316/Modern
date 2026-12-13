export const closeIcon = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6 6 12 12M18 6 6 18" /></svg>';

const bound = new WeakSet();

// Require both ends of a primary click/tap to be outside the dialog frame.
// Content clicks, padding, text selection and cancelled touch gestures stay open.
export function bindBackdropClose(dialog, close = () => dialog.close()) {
    if (!dialog || bound.has(dialog)) return;
    bound.add(dialog);
    let pressedBackdrop = false;
    const outside = event => {
        const bounds = dialog.getBoundingClientRect();
        return event.clientX < bounds.left || event.clientX > bounds.right
            || event.clientY < bounds.top || event.clientY > bounds.bottom;
    };
    dialog.addEventListener('pointerdown', event => {
        pressedBackdrop = dialog.open && event.isPrimary && event.button === 0
            && event.target === dialog && outside(event);
    });
    const reset = () => { pressedBackdrop = false; };
    dialog.addEventListener('pointercancel', reset);
    dialog.addEventListener('close', reset);
    dialog.addEventListener('click', event => {
        const startedOutside = pressedBackdrop;
        reset();
        if (startedOutside && dialog.open && event.button === 0 && event.target === dialog && outside(event)) close();
    });
}
