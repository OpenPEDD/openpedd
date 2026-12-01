import { Button } from './button';
import { Input } from './input';
/** A text field. Use when a person types one value. */
const meta = { component: Input };
export default meta;
export const Default = { render: () => <Input /> };
export const WithAction = { render: () => <form><Input /><Button /></form> };
