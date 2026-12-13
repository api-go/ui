/**
 * ColorPicker Component
 */
globalThis.Component.register('ColorPicker', container => {
        container.state = globalThis.NewState({ value: '#000000' })
        container.sm = container.hasAttribute('sm') || container.closest('AutoForm')?.sm || false
        Object.defineProperty(container, 'value', {
                get: () => container.state.value,
                set: value => { container.state.value = value || '#000000'; }
        })
        container.addEventListener('bind', event => { container.value = event.detail })
        const text = container.querySelector('input[type="text"]')
        const color = container.querySelector('input[type="color"]')
        const validate = () => {
                const valid = CSS.supports('color', text.value.trim())
                text.setCustomValidity(valid ? '' : text.dataset.invalidMessage || 'Enter a valid CSS color.')
                return valid
        }
        container.state.__watch('value', () => text.setCustomValidity(''))
        const commit = input => {
                if (input === text && !validate()) return
                const value = input.value.trim()
                if (value === container.value) return
                container.value = value
                container.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: value }))
        }
        text.addEventListener('input', () => commit(text))
        container.addEventListener('change', event => {
                if (event.target !== text && event.target !== color) return
                event.stopImmediatePropagation()
                commit(event.target)
        })
}, globalThis.Util.makeDom(/*html*/`
<div class="d-flex align-items-center gap-2 w-100">
  <input type="color" aria-label="{#Choose color#}" class="form-control form-control-color flex-shrink-0" $class="this.sm?'form-control-sm':''" $value="this.state.value">
  <input type="text" aria-label="{#Color value#}" $data-invalid-message="'{#Enter a valid CSS color.#}'" class="form-control" $class="this.sm?'form-control-sm':''" $value="this.state.value">
</div>
`))

if (globalThis.AutoForm) {
    globalThis.AutoForm.register('ColorPicker')
}
