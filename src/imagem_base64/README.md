# ImagemBase64

Validates a base64-encoded image, given as plain base64 or as a data URI, and detects its
format.

```typescript
import { ImagemBase64 } from '@devix-tecnologia/value-objects'
```

## Usage

```typescript
// Plain base64 (shortened here)
new ImagemBase64('iVBORw0KGgoAAAANSUhEUgAAAAUA...')

// Data URI
new ImagemBase64('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA...')

// Invalid input does not throw: isValid() returns false
new ImagemBase64('not an image')
new ImagemBase64('')
```

## How it validates

- **Plain base64**: the string must be valid base64 (RFC 4648 alphabet and padding), and the
  format comes from the signature in the first bytes of the file (WHATWG MIME Sniffing and
  each format's specification).
- **Data URI**: `data:image/<subtype>[;parameters];base64,<content>`. The format comes from
  the MIME type in the header (`image/png`, `image/svg+xml`, `image/x-icon`…); an unknown type
  makes the object invalid. Without `;base64` the data URI is refused, as RFC 2397 defines.

Supported formats: JPEG, PNG, GIF, WebP, BMP, TIFF, ICO, SVG, HEIC, AVIF and PSD.

## Properties

```typescript
const img = new ImagemBase64('data:image/png;base64,iVBORw0KGgo...')

img.type // 'BASE64_IMAGE'
img.version // '1.0.0'
img.formatted // the full data URI ('data:image/png;base64,iVBORw0KGgo...')
img.content // only the base64, without the data URI prefix
img.format // 'PNG' (or another detected format)
img.formatInfo // { name, extension, mimeType, base64Prefix }
```

`formatted`, `content`, `format` and `formatInfo` throw an `Error` when the image is invalid.

## Methods

```typescript
img.isValid() // true
img.isValid({ raiseException: true }) // throws Error('Invalid base64 image') if invalid
img.toString() // the data URI ('' if invalid)
img.toJSON() // { type, formatted, format, isValid, version, mimeType, isDataUri }
img.equals(other) // compares the base64 content: another ImagemBase64 or a string
```

`equals` ignores whether each side is plain base64 or a data URI: a PNG given both ways is
equal.

```typescript
const png = 'iVBORw0KGgo...'
new ImagemBase64(png).formatted // 'data:image/png;base64,iVBORw0KGgo...'
new ImagemBase64(png).equals(`data:image/png;base64,${png}`) // true
```
