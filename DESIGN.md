## Endpoints

### POST /notes (Create)
- Input: { title, body }
- Success (201): { id, title, body, createdAt, updatedAt }
- Validation fails (400): { error: "..." }
- Validation: title required and not empty, body required and not empty

### GET /notes (List all)
- Input: none
- Success (200): [{ id, title, body, createdAt, updatedAt }, ...]

### GET /notes/:id (Get one)
- Input: id in URL
- Success (200): { id, title, body, createdAt, updatedAt }
- Not found (404): { error: "Note not found" }

### PUT /notes/:id (Update)
- Input: { title, body } (or just one of them?)
- Success (200): { id, title, body, createdAt, updatedAt }
- Not found (404): { error: "Note not found" }
- Validation fails (400): { error: "..." }

### DELETE /notes/:id (Delete)
- Input: id in URL
- Success (200): { message: "Note deleted" } or empty?
- Not found (404): { error: "Note not found" }

