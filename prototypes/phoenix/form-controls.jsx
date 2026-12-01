// shadcn/ui's input, textarea and Radix Select anatomy, styled with Phoenix CSS.
import { useRef, useState } from 'react';
import * as Select from '@radix-ui/react-select';
import { CaretDown, CaretUp, Check } from '@phosphor-icons/react';

export function Input(props) {
  return <input data-slot="input" {...props} />;
}

export function Textarea(props) {
  return <textarea data-slot="textarea" {...props} />;
}

export function FormSelect({ id, name, placeholder, options, value, onValueChange, required }) {
  const trigger = useRef(null);
  const [invalid, setInvalid] = useState(false);
  const errorId = id + '-error';

  function handleInvalid(event) {
    event.preventDefault();
    setInvalid(true);
    if (event.target.form?.querySelector(':invalid') === event.target) trigger.current?.focus();
  }

  function select(option) {
    setInvalid(false);
    onValueChange?.(option);
  }

  return <div className="pf-select-field" onInvalid={handleInvalid}>
    <Select.Root name={name} value={value} onValueChange={select} required={required}>
      <Select.Trigger ref={trigger} id={id} data-slot="select-trigger" aria-invalid={invalid || undefined} aria-describedby={invalid ? errorId : undefined}>
        <Select.Value placeholder={placeholder} />
        <Select.Icon asChild><CaretDown size={16} aria-hidden="true" /></Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content position="popper" sideOffset={6} collisionPadding={12} className="pf-select-content" data-slot="select-content">
          <Select.ScrollUpButton className="pf-select-scroll"><CaretUp size={16} /></Select.ScrollUpButton>
          <Select.Viewport className="pf-select-viewport">
            {options.map(([optionValue, label]) => <Select.Item key={optionValue} value={optionValue} className="pf-select-item" data-slot="select-item">
              <Select.ItemText>{label}</Select.ItemText>
              <Select.ItemIndicator className="pf-select-check"><Check size={16} weight="bold" /></Select.ItemIndicator>
            </Select.Item>)}
          </Select.Viewport>
          <Select.ScrollDownButton className="pf-select-scroll"><CaretDown size={16} /></Select.ScrollDownButton>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
    {invalid && <p id={errorId} className="pf-select-error">{placeholder}.</p>}
  </div>;
}
