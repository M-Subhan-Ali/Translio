import type { TranslationResult, TranslatePayload } from "~types"
import { sleep } from "~utils"

const getApiUrl = (apiKey: string): string =>
  apiKey.endsWith(":fx")
    ? "https://api-free.deepl.com/v2/translate"
    : "https://api.deepl.com/v2/translate"

export async function translateWithDeepL(
  payload: TranslatePayload,
  apiKey: string,
  retries = 2
): Promise<TranslationResult> {
  if (!apiKey) {
    throw new Error("DeepL API key not configured. Add your TRANSLIO key to .env")
  }

  const apiUrl = getApiUrl(apiKey)

  const body = new URLSearchParams({ text: payload.text, target_lang: payload.targetLang })
  if (payload.sourceLang && payload.sourceLang !== "auto") {
    body.append("source_lang", payload.sourceLang)
  }

  let lastError: Error | null = null

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: {
          Authorization: `DeepL-Auth-Key ${apiKey}`,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: body.toString()
      })

      if (res.status === 429) {
        if (attempt < retries) {
          await sleep(1000 * (attempt + 1))
          continue
        }
        throw new Error("Rate limit exceeded. Please try again in a moment.")
      }
      if (res.status === 403) throw new Error("Invalid API key. Check your DeepL credentials.")
      if (res.status === 456) throw new Error("Monthly translation quota exceeded.")
      if (!res.ok) throw new Error(`Translation failed (${res.status})`)

      const data = await res.json()
      const t = data.translations?.[0]
      if (!t) throw new Error("Unexpected API response.")

      return {
        translatedText: t.text,
        detectedSourceLang: t.detected_source_language ?? "unknown"
      }
    } catch (err) {
      if (err instanceof TypeError && err.message.toLowerCase().includes("fetch")) {
        lastError = new Error("Network error. Check your internet connection.")
      } else {
        lastError = err instanceof Error ? err : new Error("Unknown error.")
      }
      if (attempt < retries) await sleep(500 * (attempt + 1))
    }
  }

  throw lastError ?? new Error("Translation failed after multiple attempts.")
}
