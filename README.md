# @kravc/aws

Helpers for making synchronous and asynchronous internal requests to AWS Lambda functions running [`@kravc/dos`](https://www.npmjs.com/package/@kravc/dos) services.

## Installation

```sh
npm install @kravc/aws
```

Requires Node.js 22 or later.

## Configuration

Settings are read with [`config`](https://www.npmjs.com/package/config), e.g. from `config/default.yaml`:

```yaml
aws:
  region: us-east-1
  profile: private

services:
  users-service: users
```

| Key                            | Default   | Description                                                             |
| ------------------------------ | --------- | ----------------------------------------------------------------------- |
| `services.<name>`              | —         | Base name of the Lambda function, required unless `functionName` is set |
| `services.<name>.functionName` | —         | Full name of the Lambda function, used without adding the stage         |
| `aws.region`                   | `local`   | AWS region                                                              |
| `aws.profile`                  | `private` | Profile name from the shared AWS credentials files                      |

Environment variables:

- `NODE_APP_INSTANCE` — stage of the target function, defaults to `dev`. The function name is built as `<base name>-<stage>`, so the example above calls `users-dev`. This matches the names used by [`@kravc/serverless`](https://www.npmjs.com/package/@kravc/serverless) 2.x.
- `NODE_ENV` — when set to `serverless`, `aws.region` and `aws.profile` are ignored, and the AWS SDK resolves the region and credentials from the environment. Use it for code deployed to Lambda.

### Full function name

Set `functionName` to call a function that does not follow the `<base name>-<stage>` pattern, e.g. one deployed with `@kravc/serverless` 1.x. The name is used as written, so set it for each stage, e.g. in `config/serverless-dev.yaml`:

```yaml
services:
  users-service:
    functionName: users-dev-api
```

## Usage

### Synchronous request

`execute` waits for the operation to complete and returns its result:

```ts
import { execute } from '@kravc/aws';

type Parameters = { id: string };
type Result = { data: { id: string; name: string } };

const { data } = await execute<Parameters, Result>('users-service', 'ReadUser', {
  id: '123',
});

console.log(data.name);
```

The `mutation` parameter is sent as the request body, all other parameters are sent as the query:

```ts
await execute('users-service', 'UpdateUser', {
  id: '123',
  mutation: { name: 'John Doe' },
});
```

If the operation returns an error, `execute` throws. The error has the message returned by the service, and the complete error is available as `originalError`.

### Asynchronous request

`executeAsync` queues the request and does not return a result:

```ts
import { executeAsync } from '@kravc/aws';

await executeAsync('users-service', 'SendWelcomeEmail', {
  mutation: { userId: '123' },
});
```

## Testing

While mocks are started, `execute` and `executeAsync` use them instead of calling Lambda. The service name still has to be present in the configuration.

```ts
import { execute, createMockService } from '@kravc/aws';

const { addMock, startMocks, stopMocks, resolveMocks } = createMockService();

beforeEach(() => startMocks());
afterEach(() => stopMocks());

it('reads user', async () => {
  addMock('ReadUser', JSON.stringify({ name: 'John Doe' }));

  const result = await execute('users-service', 'ReadUser', { id: '123' });

  expect(result).toEqual({ data: { name: 'John Doe' } });
  resolveMocks();
});

it('throws if user is not found', async () => {
  addMock('ReadUser', JSON.stringify({ error: { message: 'User not found.' } }));

  await expect(execute('users-service', 'ReadUser', { id: '123' }))
    .rejects.toThrow('User not found.');
  resolveMocks();
});
```

- `startMocks()` — starts the mock service with no mocks registered.
- `addMock(operationId, responseJson?)` — registers a mock for a single request. The response is wrapped in `data`, unless it contains `error`, which is thrown. Without `responseJson` the result is `undefined`.
- `resolveMocks()` — throws if any registered mock has not been requested.
- `stopMocks()` — stops the mock service.
- `getMockService()` — returns the current mock service instance.

## Development

Requires [Bun](https://bun.sh).

```sh
bun install
bun run test
bun run build
```

## License

ISC

---

Revision: December 17, 2026<br/>
By: Oleksandr Kravets (@alexkravets)
