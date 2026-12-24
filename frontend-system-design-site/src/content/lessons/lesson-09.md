---
title: "Component API Guides"
description: "Good DX rules: clear, consistent, and impossible states made impossible."
number: 9
group: "Components"
duration: "32:02"
---


Working with frontend components can be a great experience or a daily headache. It depends on how you design and maintain their APIs.

A well-designed component API improves **Developer Experience (DX)**. It prevents bugs and makes the component easy to maintain for a long time.

> A good component is easy to use correctly and hard to use in a wrong way.

## Good DX vs Bad DX

### Good Experience (Good DX)

- **Works out of the box:** It works immediately with sensible default values. It does not need complex setup.
- **Behaves consistently:** It acts in a predictable way everywhere in the app.
- **Intuitive and clear API:** It uses familiar, standard names. Developers can guess them without reading docs.
- **Highly customizable:** It is flexible. You can change content and styling without breaking the component.
- **Zero unexpected side effects:** It stays self-contained. It never leaks styles or breaks the layout outside it.

### Bad Experience (Bad DX)

- **Too many dependencies:** It relies on too many external packages. This makes the project heavy.
- **Inconsistent behavior:** It changes how it works from one page to another.
- **Confusing and overloaded API:** It uses strange prop names, conflicting flags, or too many props.
- **Hard to customize:** Its structure is closed. You must edit the original component file for small changes.
- **Unexpected side effects:** It causes layout shifts, breaks global scroll, or changes shared state silently.

## 1. Make Impossible States Impossible

Never let your component accept options that conflict with each other. If two states cannot exist together in real life, your component must make them impossible to use at the same time.

### The Problem

Using many boolean flags makes conflicting states possible. This creates confusing behavior:

```js
// Bad DX: Conflicting props - which one wins?
<Alert success warning>Data saved successfully</Alert>
```

Here, the alert is both `success` and `warning` at the same time. Nobody knows which one will win.

### The Solution

Replace many boolean props with a single prop that accepts specific values:

```js
// Good DX: Only one state can be selected at a time
<Alert type="success">Data saved successfully</Alert>
```

Now only one state can be selected. The wrong state is impossible.

## 2. Less Is More (Avoid the "God Component")

Do not build one giant component that tries to handle all data, permissions, and layout logic through dozens of props.

When a component does too much, it becomes difficult to read, maintain, and test.

### The Problem

A bloated component with an endless list of props:

```js
// Bad DX: Hard to remember all props, rigid, and easy to break
<UserProfileCard
  name="John Doe"
  showAvatar={true}
  canEdit={true}
  isLoading={false}
  onEdit={handleEdit}
/>
```

### The Solution

Follow the **Single Responsibility Principle**. Break the component into smaller, composable pieces. These are called **Compound Components**:

```js
// Good DX: Clean, modular, and easy to adjust
<UserCard>
  <UserCard.Avatar src="/avatar.png" />
  <UserCard.Details name="John Doe" email="john@example.com" />
  <UserCard.Actions>
    <Button onClick={handleEdit}>Edit</Button>
  </UserCard.Actions>
</UserCard>
```

Each small piece does one job. You can use only the pieces you need, and you can arrange them freely.

## 3. Be Consistent

Always use predictable and consistent names for props across all components in your project.

When many components share the same function, their prop names must match.

### The Problem

Using different names for the exact same function confuses developers:

```js
// Bad DX: Different names for the disabled state
<Button disabled={true}>Submit</Button>
<Input enabled={false} placeholder="Enter name" />
```

### The Solution

Standardize the prop name across your whole component library:

```js
// Good DX: Predictable and consistent everywhere
<Button disabled={true}>Submit</Button>
<Input disabled={true} placeholder="Enter name" />
```

Now a developer learns the name once and uses it everywhere.

## 4. Use Types / Prop Validation

Even when using plain JavaScript, always validate the props your component accepts.

Restricting values helps prevent silent bugs and annoying typos.

### The Problem

Allowing plain, open strings lets typos slip through unnoticed. This breaks styling silently:

```js
// Bad DX: A simple typo silently breaks the layout
<Alert type="dangar">Server error occurred</Alert>
```

### The Solution

Define a clear list of allowed values to catch errors early:

```js
// Good DX: Explicit allowed values and safe fallbacks
const ALLOWED_TYPES = ['info', 'success', 'warning', 'danger'];

function Alert({ type = 'info', children }) {
  const safeType = ALLOWED_TYPES.includes(type) ? type : 'info';
  return <div className={`alert alert-${safeType}`}>{children}</div>;
}
```

If the value is not in the allowed list, the component uses a safe fallback instead of breaking.

## 5. Be Clear (Avoid Fancy Slang)

Give your props explicit names. The name must state exactly what it changes.

Clever or slang names might look fun at first, but they quickly create confusion for anyone else reading the code.

### The Problem

Vague, decorative names make it impossible to guess what the prop actually does:

```js
// Bad DX: What do 'fluffy' or 'slim' actually control?
<Card fluffy />
<Button slim />
```

### The Solution

Use direct, self-explanatory names:

```js
// Good DX: Clear, direct, and self-explanatory
<Card padding="large" />
<Button noMargin={true} />
```

## Summary

- Good DX means: works out of the box, consistent, clear, customizable, and no side effects.
- **Make impossible states impossible:** one prop with specific values instead of conflicting boolean flags.
- **Less is more:** avoid the God Component. Use small compound components.
- **Be consistent:** the same function must have the same prop name everywhere.
- **Use types and validation:** define allowed values and safe fallbacks.
- **Be clear:** prop names must say exactly what they do. No fancy slang.

> A good component API is like a good tool: you understand how to use it just by looking at it.
