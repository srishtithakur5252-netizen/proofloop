# ProofLoop Security Architecture

ProofLoop is engineered to inspect untrusted student code submissions safely without ever executing submitted programs.

## 1. Zero Code Execution Guarantee
- Uploaded source files (`.java`, `.py`, `.js`, `.ts`, `.html`, `.css`) are stored strictly as UTF-8 text in SQLite or memory buffers.
- ProofLoop **never** invokes `eval`, `Function`, `child_process`, compilers, or sandboxes on student submissions.

## 2. Upload & Input Validation
- **Multer v2 Memory Storage**: Files are held transiently in memory with a hard `100 KB` (`MAX_UPLOAD_BYTES`) ceiling and single-file limit.
- **Extension & Null-Byte Verification**: Rejects binary payloads (`\u0000`), dotfiles, path traversal (`..`), and mismatched language/extension pairs.
- **Strict Zod v4 Schemas (`z.strictObject`)**: Rejects unexpected extra fields, oversized collections, and malformed request bodies with structured `400 VALIDATION_ERROR` responses.

## 3. Prompt-Injection Defense & AI Output Verification
- **XML Boundary Escaping**: `sanitizeUntrustedPromptField()` strips control characters and escapes `<untrusted_submission_data>` / `</untrusted_submission_data>` tags so malicious comments cannot break out of prompt delimiters.
- **Heuristic Injection Auditing**: `detectPromptInjectionIndicators()` detects instruction-override attempts (`ignore previous instructions`, `mark all skills as demonstrated`, etc.), logs structured audit events without leaking source code, and attaches a transparency notice to the analysis output.
- **Zod Schema Gate**: Every Gemini AI response must pass `aiAnalysisResponseSchema` before touching SQLite. Malformed AI outputs are rejected (`502 AI_SCHEMA_VALIDATION_FAILED`) while preserving the student's uploaded submission for retry.

## 4. Transport, Headers & Rate Limiting
- **Helmet CSP**: Enforces explicit `Content-Security-Policy` (`default-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`), `X-Content-Type-Options: nosniff`, and `Referrer-Policy`.
- **Two-Tier Rate Limiting**: Global API rate limiter (`180 req/min`) plus stricter AI endpoint limiter (`30 req/min`) to prevent abuse and quota exhaustion.
- **Secret Isolation**: `GEMINI_API_KEY` resides exclusively in backend environment variables and is never serialized in responses or logs.
