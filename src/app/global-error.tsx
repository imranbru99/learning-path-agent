"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Georgia, serif", background: "#f4efe4", color: "#1f2937", margin: 0 }}>
        <main style={{ maxWidth: 640, margin: "4rem auto", padding: "0 1.5rem" }}>
          <p style={{ letterSpacing: "0.14em", textTransform: "uppercase", color: "#ca8a04" }}>Station missed</p>
          <h1 style={{ fontSize: "2.4rem", lineHeight: 1.1 }}>Waymark could not render this page.</h1>
          <p>The trail file is unchanged. Try again, or open /server-error once the app responds.</p>
          <button type="button" onClick={() => reset()} style={{ marginTop: "1rem", padding: "0.6rem 1rem", background: "#1f2937", color: "#f4efe4", border: 0 }}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
