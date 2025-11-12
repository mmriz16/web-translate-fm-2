---

> Build a full-stack web application called **FM26 Language Translator** that allows users to upload, translate, and download `.ltc` language files from Football Manager 2026.

---

### ⚙️ **Core Features**

1. **Upload & Parsing**

   * Users can upload `.ltc` files (text-based key–value structure, e.g. `KEY-227312: Worldwide[COMMENT club reputation]` and `STR-1:`).
   * Parse the file into a two-column table: **Key** (ID + metadata) and **Value** (text to translate).
   * Preserve structure lines (e.g., headers such as `LANGNAME`, `GENDERS`, and comments).

2. **Translation**

   * Integrate with **OpenAI GPT-5 API** (or Emergent LLM key if chosen).
   * Each `STR-1:` text should be translated to the target language while keeping comments and placeholders intact (`[%nation#1]`, `[%team#1-short]`, etc.).
   * Include a “Translate All” button with a visible progress bar and translation count (e.g., ✅ 10,000 / 1,000,000 lines).

3. **Editing Interface**

   * Show parsed content in a table with editable cells for manual corrections.
   * Add “Filter”, “Search”, and “Batch Edit” capabilities.

4. **Download & Export**

   * Reconstruct the translated text into the same `.ltc` structure:

     ```text
     # Language Text File Generated for Football Manager
     LANGNAME: Bahasa Indonesia
     GENDERS: 0
     BASESTRINGS: 0

     KEY-227312: Worldwide[COMMENT club reputation]
     STR-1: Seluruh Dunia[COMMENT club reputation]
     ```
   * Preserve original order, spacing, and comment syntax.

5. **Progress & Batching**

   * Handle batching intelligently to respect token limits and RPD.
   * Include **pause / resume translation** and **failed-line retry** logic.

6. **Optional Features (MVP later)**

   * Local history (IndexedDB or Supabase).
   * Auth (Supabase or Clerk).
   * Rate-limit dashboard with API usage stats.

---

### 🎨 **UI/UX Requirements**

* **Framework:** Next.js + Tailwind CSS + TypeScript
* **Style:** Clean, minimal look inspired by Cursor AI / Vercel dashboard
* **Elements:** Upload area, translation progress card, editable table, dark mode
* **Icons:** Use Lucide / Heroicons for simplicity
* **Animation:** Lightweight loading transitions using Framer Motion

---

### 🧩 **Tech Stack**

| Layer        | Technology                             |
| ------------ | -------------------------------------- |
| Frontend     | Next.js 15 + TailwindCSS + TypeScript  |
| Backend      | Node.js 20 / Express                   |
| Database     | Supabase (optional for auth & storage) |
| AI           | OpenAI GPT-5 API / Emergent LLM Key    |
| Deployment   | Vercel                                 |
| File Storage | Local (IndexedDB) or Supabase Storage  |

---

### 🧠 **File Example**

Use the attached example to parse structure (from my uploaded `example_1.txt`):

```text
# Language Text File Generated for Football Manager
LANGNAME: Example Language
GENDERS: 0
BASESTRINGS: 0

KEY-227312: Worldwide[COMMENT club reputation]
STR-1:
KEY-227313: Continental[COMMENT club reputation]
STR-1:
```

---

### 🧾 **Before Building — Questions & Clarifications**

#### 🔑 API Key & Integration

**1. For OpenAI GPT-5 translation, which option would you prefer?**

* a. Use **Emergent LLM Key** (works with OpenAI, Anthropic, Google — already available)
* b. Provide your own **OpenAI API key**

**2. Do you have sample `.ltc` files I can test with?**

* ✅ Yes, I’ve attached one (`example_1.txt`).

**3. What’s the typical size of these files?**

* Over **1 million lines** (~147 million characters total).

**4. For the initial MVP, should I focus on:**

* ✅ Core flow only — *Upload → Translate → Download* (no auth/history yet).

---

### ⚙️ **User-Provided Notes**

1. I have my own **OpenAI API Key**, but the **RPD (Requests Per Day) limit is 10 000**, so batching is essential.
2. The attached file represents the actual FM26 language structure.
3. File size exceeds **1 million entries** — optimize reading/streaming.
4. For the **initial MVP**, keep it simple:

   ```
   from:
   KEY-227312: Worldwide[COMMENT club reputation]
   STR-1:
   to:
   KEY-227312: Worldwide[COMMENT club reputation]
   STR-1: Seluruh Dunia[COMMENT club reputation]
   ```

---

### ✅ **Expected Outcome**

A production-ready web app that:

* Uploads `.ltc` files
* Displays key/value pairs
* Translates using GPT-5 (preserving placeholders)
* Allows editing
* Exports back to `.ltc`

---