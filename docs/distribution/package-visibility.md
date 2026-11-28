# Package visibility

## Rule

Maintain the TypeScript source in a private 7ovr/cms repository. Distribute releases as the public scoped npm package @7ovr/cms.

## Why

Client deployments can install releases without access to the development repository.

## Acceptance test

Install a released version into a clean project without private registry credentials.
