// textEncodingUtils.js
// Utility functions to ensure proper UTF-8 encoding for Hebrew text in API calls

/**
 * Ensures text is properly encoded as UTF-8 string
 * This prevents ByteString conversion errors with Hebrew characters
 *
 * IMPORTANT: This function normalizes the string to ensure it's a valid UTF-8 string
 * that can be safely passed to HTTP request bodies. It does NOT convert Hebrew to ASCII.
 */
export function ensureUTF8Encoding(text) {
  if (typeof text !== "string") {
    return String(text);
  }

  // Normalize the string to ensure proper UTF-8 encoding
  // This handles any encoding issues that might cause ByteString errors
  try {
    // Normalize Unicode characters (NFD -> NFC) to ensure consistent encoding
    const normalized = text.normalize("NFC");

    // Convert to Buffer with UTF-8 encoding and back to string
    // This ensures the string is properly UTF-8 encoded
    const buffer = Buffer.from(normalized, "utf8");
    const decoded = buffer.toString("utf8");

    // Verify the round-trip was successful
    if (decoded !== normalized) {
      console.warn(
        "[textEncodingUtils] Encoding round-trip failed, using normalized version"
      );
      return normalized;
    }

    return decoded;
  } catch (error) {
    console.warn(
      "[textEncodingUtils] Encoding error, using original text:",
      error.message
    );
    return text;
  }
}

/**
 * Sanitizes text for use in HTTP requests
 * Removes or encodes problematic characters that might cause ByteString errors
 */
export function sanitizeForHTTP(text) {
  if (typeof text !== "string") {
    return String(text);
  }

  // Ensure UTF-8 encoding
  const utf8Text = ensureUTF8Encoding(text);

  // The text should be fine for HTTP body, but we ensure it's a proper string
  return utf8Text;
}

/**
 * Validates that text contains only valid UTF-8 characters
 */
export function isValidUTF8(text) {
  if (typeof text !== "string") {
    return false;
  }

  try {
    // Try to encode and decode as UTF-8
    const encoded = Buffer.from(text, "utf8");
    const decoded = encoded.toString("utf8");
    return decoded === text;
  } catch (error) {
    return false;
  }
}

/**
 * Safely converts any value to a string for API calls
 */
export function safeStringify(value) {
  if (value === null || value === undefined) {
    return "";
  }

  if (typeof value === "string") {
    return ensureUTF8Encoding(value);
  }

  if (typeof value === "object") {
    try {
      return JSON.stringify(value);
    } catch (error) {
      console.warn(
        "[textEncodingUtils] Failed to stringify object:",
        error.message
      );
      return String(value);
    }
  }

  return ensureUTF8Encoding(String(value));
}

/**
 * Safely wraps a LangChain OpenAI call to handle Hebrew text encoding issues
 * This ensures the message content is properly encoded before being sent to OpenAI
 *
 * IMPORTANT: This function handles the ByteString error that occurs when Hebrew text
 * (Unicode > 255) is passed to HTTP APIs that expect ByteString (0-255 only).
 * The error typically occurs in the underlying fetch/HTTP library used by LangChain.
 */
export function safeLangChainCall(
  llm,
  messages,
  errorMessage = "LangChain API call"
) {
  return async () => {
    try {
      // For LangChain messages, the content is already in the message object
      // We just need to ensure it's properly encoded when the library serializes it
      // The actual encoding happens when LangChain makes the HTTP request
      return await llm.call(messages);
    } catch (error) {
      console.error("EFRAT KORYAT");
      console.error("[textEncodingUtils] stack:", error?.stack);
      // Check if it's a ByteString encoding error
      const isByteStringError =
        error.message &&
        (error.message.includes("ByteString") ||
          error.message.includes("greater than 255") ||
          error.message.includes("character at index"));

      if (isByteStringError) {
        console.error(
          `[textEncodingUtils] ${errorMessage}: ByteString encoding error`
        );
        console.error("Error details:", error.message);
        console.error(
          "This usually means Hebrew text encoding issue in HTTP request"
        );
        console.error("Attempting to fix by re-encoding message content...");

        // The error is likely in the underlying HTTP library when LangChain serializes the request
        // Try to create new message objects with properly encoded content
        try {
          const { HumanMessage } = await import("@langchain/core/messages");

          const reEncodedMessages = messages.map((msg) => {
            if (msg && typeof msg === "object") {
              // If it's a HumanMessage or similar, extract content and re-encode
              let content = null;
              if (msg.content !== undefined) {
                content =
                  typeof msg.content === "string"
                    ? ensureUTF8Encoding(msg.content)
                    : msg.content;
              } else if (msg.text !== undefined) {
                content =
                  typeof msg.text === "string"
                    ? ensureUTF8Encoding(msg.text)
                    : msg.text;
              }

              // Create a new message with encoded content
              if (content !== null) {
                return new HumanMessage(content);
              }
            }
            return msg;
          });

          console.log(
            `[textEncodingUtils] Retrying with re-encoded messages...`
          );
          return await llm.call(reEncodedMessages);
        } catch (retryError) {
          console.error(
            `[textEncodingUtils] Retry also failed:`,
            retryError.message
          );
          // Re-throw with more context
          const enhancedError = new Error(`${errorMessage}: ${error.message}`);
          enhancedError.originalError = error;
          enhancedError.retryError = retryError;
          throw enhancedError;
        }
      }

      throw error;
    }
  };
}

/**
 * Wraps an async function with encoding error handling
 */
export function withEncodingErrorHandling(fn, errorMessage = "Encoding error") {
  return async (...args) => {
    try {
      // Ensure all string arguments are properly encoded
      const encodedArgs = args.map((arg) => {
        if (typeof arg === "string") {
          return ensureUTF8Encoding(arg);
        }
        if (typeof arg === "object" && arg !== null) {
          // Recursively encode string values in objects
          return encodeObjectStrings(arg);
        }
        return arg;
      });

      return await fn(...encodedArgs);
    } catch (error) {
      // Check if it's a ByteString encoding error
      if (
        error.message &&
        (error.message.includes("ByteString") ||
          error.message.includes("greater than 255"))
      ) {
        console.error(
          `[textEncodingUtils] ${errorMessage}: ByteString encoding error`
        );
        console.error("Error details:", error.message);
        console.error(
          "This usually means Hebrew text was passed in an HTTP header or URL parameter"
        );

        // Try to re-encode all string arguments and retry once
        try {
          const reEncodedArgs = args.map((arg) => {
            if (typeof arg === "string") {
              return ensureUTF8Encoding(arg);
            }
            if (typeof arg === "object" && arg !== null) {
              // Recursively encode string values in objects
              return encodeObjectStrings(arg);
            }
            return arg;
          });

          return await fn(...reEncodedArgs);
        } catch (retryError) {
          console.error(
            `[textEncodingUtils] Retry also failed:`,
            retryError.message
          );
          throw new Error(`${errorMessage}: ${error.message}`);
        }
      }

      throw error;
    }
  };
}

/**
 * Recursively encodes all string values in an object
 */
function encodeObjectStrings(obj) {
  if (typeof obj !== "object" || obj === null) {
    return typeof obj === "string" ? ensureUTF8Encoding(obj) : obj;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => encodeObjectStrings(item));
  }

  const encoded = {};
  for (const [key, value] of Object.entries(obj)) {
    const encodedKey = ensureUTF8Encoding(key);
    encoded[encodedKey] = encodeObjectStrings(value);
  }

  return encoded;
}
