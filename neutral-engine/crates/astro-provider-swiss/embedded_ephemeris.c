/* 7mlabs: pinned, read-only Swiss asteroid and fixed star data; no ambient filesystem lookup. */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "astro_ephemeris.h"
#include "astro_stars.h"
static int enabled = 0; /* Only changed while the Rust provider mutex is held. */
void astro_enable_builtin_asteroids(int value) { enabled = value; }
#ifdef __APPLE__
struct reader { size_t offset, size; const unsigned char *bytes; };
static int read_bytes(void *cookie, char *buffer, int count) {
  struct reader *r = cookie;
  size_t n = (size_t)count;
  if (n > r->size - r->offset) n = r->size - r->offset;
  memcpy(buffer, r->bytes + r->offset, n); r->offset += n; return (int)n;
}
static fpos_t seek_bytes(void *cookie, fpos_t offset, int origin) {
  struct reader *r = cookie;
  fpos_t base = origin == SEEK_SET ? 0 : origin == SEEK_CUR ? (fpos_t)r->offset : origin == SEEK_END ? (fpos_t)r->size : -1;
  if (base < 0 || offset < -base || offset > (fpos_t)r->size - base) return -1;
  r->offset = (size_t)(base + offset); return (fpos_t)r->offset;
}
static int close_bytes(void *cookie) { free(cookie); return 0; }
#endif
FILE *astro_builtin_ephemeris_open(const char *name) {
  const unsigned char *bytes;
  size_t size;
  if (enabled && strcmp(name, "seas_18.se1") == 0) {
    bytes = astro_ephemeris; size = sizeof(astro_ephemeris);
  } else if (strcmp(name, "sefstars.txt") == 0) {
    bytes = astro_stars; size = sizeof(astro_stars);
  } else return NULL;
#ifdef __APPLE__
  struct reader *r = calloc(1, sizeof(*r));
  if (!r) return NULL;
  r->bytes = bytes; r->size = size;
  FILE *f = funopen(r, read_bytes, NULL, seek_bytes, close_bytes);
  if (!f) free(r);
  return f;
#elif defined(__linux__)
  return fmemopen((void *)bytes, size, "rb");
#else
  /* Portable fallback contains embedded bytes only; never reads user files. */
  FILE *f = tmpfile();
  if (!f) return NULL;
  if (fwrite(bytes, 1, size, f) != size) { fclose(f); return NULL; }
  rewind(f); return f;
#endif
}
