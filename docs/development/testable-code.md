# Testable Code

Give each operation explicit inputs and a result or state change a test can observe. Keep validation independent of infrastructure. Test persistence against a disposable database and exercise external integrations through a controlled service boundary.

## Acceptance Test

Exercise the behavior through its normal entry point with controlled inputs. Assert the returned value or persisted change.
