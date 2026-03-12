# rubicsjs
Rubics cube as a javascript object.

## Test Environment

Recommended default: built-in Node.js test runner (`node:test`) with `node --test`.

- No external dependencies.
- Fast startup for small libraries.
- Works well with CommonJS in this repo.

### Requirements

- Node.js 20+ (Node 18+ also works for basic usage).

### Run Tests

```bash
npm test
```

Watch mode:

```bash
npm run test:watch
```

## Project Structure

- `rubiks.js`: library implementation.
- `index.js`: package entrypoint (re-exports `rubiks.js`).
- `test/rubiks.test.js`: assertions migrated to formal tests.
