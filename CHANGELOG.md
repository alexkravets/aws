# Changelog

Notable changes to `@kravc/aws`, starting from 3.0.0. Versions follow
[Semantic Versioning](https://semver.org).

## 3.1.0 - 2026-12-17

### Added

- `services.<name>` accepts an object with `functionName`, the full name of the
  Lambda function, which is used without adding the stage. Use it to call
  functions that do not follow the `<base name>-<stage>` pattern, such as
  `users-dev-api` deployed with `@kravc/serverless` 1.x.

## 3.0.0 - 2026-12-17

Changes since 2.2.3, including the 3.0.0 alpha releases.

### Breaking

- Remove the `AwsService`, `LambdaService` and `MockService` exports. Use
  `execute`, `executeAsync` and `createMockService` instead.
- Call functions named `<base name>-<stage>`, without the `-api` suffix, to match
  `@kravc/serverless` 2.x. Services deployed under the old names have to be
  redeployed with `@kravc/serverless` 2.x before they can be called.
- Require Node.js 22 or later.
- `execute` sends `mutation` as an object in the request `body`, which was
  previously a JSON string. `@kravc/dos` 1.12.6 and 2.x accept both, but 1.12.6
  does not set `context.bodyJson` for objects.
- Mocks registered without a response return `undefined` instead of `{}`.
- With mocks started, `executeAsync` no longer returns the mock result.

### Added

- `createMockService` with helpers to start, add, resolve and stop mocks.
- TypeScript type declarations, with generic parameters and result types for
  `execute`, and parameters type for `executeAsync`.

### Changed

- Rewrite the package in TypeScript. The published code is compiled to `dist`.
- `config` is now a dependency instead of a peer dependency.
- Use the `dev` stage when `NODE_APP_INSTANCE` is not set.
- `executeAsync` calls Lambda `Invoke` with the `Event` invocation type instead
  of the deprecated `InvokeAsync`.
- Include the response payload in the error message when a Lambda call fails.
- Document configuration, usage and testing in the README.
- Use Bun instead of npm and Jest for development.
