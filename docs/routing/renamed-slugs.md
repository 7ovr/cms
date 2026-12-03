# Renamed Slugs

Publishing a new slug records the previous URL in the same transaction. Old URLs redirect directly to the current URL with status 308. A later publication at an old URL takes ownership of that address.

## Acceptance Test

Rename a translation twice and request both previous URLs. Each should redirect once to the latest URL. Publish another translation at the oldest URL and verify it serves the new owner and follows that owner on its next rename.
